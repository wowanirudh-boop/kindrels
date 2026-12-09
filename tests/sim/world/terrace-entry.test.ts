/**
 * The Terrace Highlands' entry and towns (track ENTRY-terrace): the arch from the university
 * opens into Barleygate, a friendly gate village with no hall and no wild grass; every Terrace
 * town has a mending house with the healer inside, a store with the clerk at a counter inside
 * (track WD-terrace) and at least six townsfolk; everyone stands on a walkable, dry tile that
 * the player can reach and talk to; every route has a traveller with a tip; lines are short (two lines a box at most) and read only Terrace flags; and the region
 * intro plays once, with a title card and four to six greeter boxes.
 */
import { describe, expect, it } from 'vitest';
import { mendingHouseId, SERVICE_DOOR, storeId } from '../../../content/_lib/services';
import { TOWN_HEAL_COMMAND, type TownTrigger } from '../../../content/_lib/townsfolk';
import { AREA as CAMPUS } from '../../../content/hub/world/campus.area';
import { TERRACE_REGION } from '../../../content/regions/terrace/region';
import {
  TERRACE_GREETER,
  TERRACE_GREETER_NAME,
  TERRACE_INTRO_BOXES,
  TERRACE_INTRO_FLAG,
  TERRACE_TITLE_CARD,
  terraceStoryTriggers,
} from '../../../content/regions/terrace/story';
import {
  TERRACE_NPC_LIFE,
  TERRACE_QUEST_FOLK,
  TERRACE_ROADSIDE_HEALERS,
  TERRACE_ROOM_FOLK,
  TERRACE_ROUTE_EVENTS,
  TERRACE_TOWNLIFE_FOLK,
  TERRACE_TOWNSFOLK,
  TERRACE_TRAVELLERS,
  TERRACE_TRIGGERS,
} from '../../../content/regions/terrace/world/scripts';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import type { AreaId } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import type { Capability, FlagState } from '../../../src/contracts/world';
import { type EventRuntime, ScriptEngine, type TriggerDef } from '../../../src/engine/script';
import { lintScriptTone } from '../../../src/engine/story/tone';
import { type CompiledArea, TILE_FLAGS } from '../../../src/engine/world/format';
import { floodFill } from '../../../src/engine/world/validate/reach';
import { regionPacks } from '../../../src/game/campaign/regions';
import { allAreas } from './allAreas';

const areas = allAreas();
const area = (id: string): CompiledArea => {
  const a = areas.get(id as AreaId);
  if (!a) throw new Error(`no area ${id}`);
  return a;
};
const own = [...areas.values()].filter((a) => a.meta.regionId === 'terrace');
const towns = own.filter((a) => a.meta.kind === 'town');
const routes = own.filter((a) => a.meta.kind === 'route');
/**
 * Track NPC-REGION's gift givers, tutor and quest folk live in their own block; track
 * TOWNLIFE-terrace's town quests, new townsfolk, room folk and route events in theirs.
 */
const LIVING: readonly TownTrigger[] = [...TERRACE_NPC_LIFE, ...TERRACE_QUEST_FOLK, ...TERRACE_TOWNLIFE_FOLK];
const PEOPLE: readonly TownTrigger[] = [
  ...TERRACE_TOWNSFOLK,
  ...TERRACE_TRAVELLERS,
  ...LIVING,
  ...TERRACE_ROOM_FOLK,
  ...TERRACE_ROUTE_EVENTS,
  ...TERRACE_ROADSIDE_HEALERS,
];
/** Flags people may read: the region's own, a Terrace crest (`hall-terrace-<id>-won`). */
const ownFlag = (f: string): boolean => f.startsWith('terrace-') || /^hall-terrace-[a-z]+-won$/.test(f);
const trainerIds = new Set(
  (regionPacks().get('terrace')?.placements ?? []).map((p) => p.trainerId as string),
);
const ALL_CAPS = new Set<Capability>(['water', 'climb', 'light', 'sand', 'dig']);

/** Every tile reachable from the area's own spawn, with every travel item. */
function reachedIn(a: CompiledArea): Set<number> {
  const from = { areaId: a.meta.id as AreaId, x: a.spawn.x, y: a.spawn.y };
  return (
    floodFill(from, areas, ALL_CAPS, (x) => x.meta.regionId === 'terrace').get(a.meta.id as AreaId) ??
    new Set<number>()
  );
}

const SIDES = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

/** Every box a script says, branches included. */
function boxes(script: readonly EventCmd[]): string[][] {
  const out: string[][] = [];
  for (const c of script) {
    if (c.cmd === 'say') out.push([...((c.lines as string[]) ?? [])]);
    if (c.cmd === 'if')
      out.push(...boxes((c.then as EventCmd[]) ?? []), ...boxes((c.else as EventCmd[]) ?? []));
  }
  return out;
}

describe('the entry to the Terrace Highlands', () => {
  it('opens the university arch into Barleygate, the region’s arrival town', () => {
    const arch = CAMPUS.warps?.find((w) => w.id === 'terrace-arch');
    expect(arch?.to.areaId).toBe('barleygate');
    expect(CAMPUS.gates?.find((g) => g.id === 'terrace-gate')?.to.areaId).toBe('barleygate');
    expect(TERRACE_REGION.hubArea).toBe('barleygate');
  });

  it('makes Barleygate a friendly town: no hall, no wild grass, Stepvale next door', () => {
    const v = area('barleygate');
    expect(v.meta.kind).toBe('town');
    expect(v.warps.filter((w) => w.to.areaId.endsWith('-hall'))).toEqual([]);
    expect(v.habitats).toEqual([]);
    expect(v.flags.some((f) => (f & TILE_FLAGS.ENCOUNTER) !== 0)).toBe(false);
    expect(v.seams.map((s) => s.areaId)).toEqual(['stepvale']);
    expect(v.objects.filter((o) => o.kind === 'sign').length).toBeGreaterThanOrEqual(3);
  });

  it('puts Barleygate’s mending house a short walk from the arch, with a sign at its door', () => {
    const v = area('barleygate');
    const door = v.warps.find((w) => w.id === SERVICE_DOOR.care);
    const gate = v.warps.find((w) => w.to.areaId === 'campus');
    if (!door || !gate) throw new Error('no mending house door or no arch');
    // Shortest walk from the step inside the arch to the step in front of the door.
    const open = (x: number, y: number) =>
      x >= 0 &&
      y >= 0 &&
      x < v.width &&
      y < v.height &&
      ((v.flags[y * v.width + x] ?? 0) & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER)) === 0;
    const goal = (door.y + 1) * v.width + door.x;
    const dist = new Map<number, number>([[gate.y * v.width + gate.x + 1, 0]]);
    const queue = [...dist.keys()];
    while (queue.length > 0 && !dist.has(goal)) {
      const at = queue.shift() as number;
      const [x, y] = [at % v.width, Math.floor(at / v.width)];
      for (const [dx, dy] of SIDES) {
        const next = (y + dy) * v.width + x + dx;
        if (open(x + dx, y + dy) && !dist.has(next)) {
          dist.set(next, (dist.get(at) ?? 0) + 1);
          queue.push(next);
        }
      }
    }
    expect(dist.get(goal)).toBeLessThanOrEqual(12);
    const sign = v.objects.find((o) => o.kind === 'sign' && o.id === 'mending-house-sign');
    expect(sign).toBeDefined();
    if (sign) expect(Math.abs(sign.x - door.x) + Math.abs(sign.y - door.y)).toBeLessThanOrEqual(2);
  });
});

describe('Terrace towns', () => {
  it('has six towns', () => {
    expect(towns.map((t) => t.meta.id).sort()).toEqual(
      ['barleygate', 'mirrormere', 'mistcloister', 'ropehang', 'saltstair', 'stepvale'].sort(),
    );
  });

  for (const t of towns) {
    describe(t.meta.id, () => {
      const id = t.meta.id;
      const here = [...TERRACE_TOWNSFOLK, ...LIVING].filter((p) => p.areaId === id);
      const npcs = t.objects.filter((o) => o.kind === 'npc');

      it('has a mending house with a healer inside who heals and sets the respawn there', () => {
        const inside = mendingHouseId(id);
        expect(t.warps.find((w) => w.id === SERVICE_DOOR.care)?.to.areaId).toBe(inside);
        expect(here.filter((p) => p.role === 'healer')).toEqual([]);
        const healers = TERRACE_TOWNSFOLK.filter((p) => p.areaId === inside && p.role === 'healer');
        expect(healers).toHaveLength(1);
        for (const h of healers) {
          expect(h.script.some((c) => c.cmd === TOWN_HEAL_COMMAND)).toBe(true);
          expect(h.script.some((c) => c.cmd === 'setRespawn' && c.area === inside)).toBe(true);
        }
        // Two people with tips wait inside.
        expect(TERRACE_TOWNSFOLK.filter((p) => p.areaId === inside && p.role === 'townsfolk')).toHaveLength(
          2,
        );
      });

      it('has a store with a clerk standing at a counter inside', () => {
        const inside = storeId(id);
        expect(t.warps.find((w) => w.id === SERVICE_DOOR.store)?.to.areaId).toBe(inside);
        expect(here.filter((p) => p.role === 'shop')).toEqual([]);
        const shops = TERRACE_TOWNSFOLK.filter((p) => p.areaId === inside && p.role === 'shop');
        expect(shops).toHaveLength(1);
        const store = area(inside);
        for (const s of shops) {
          expect(s.script.some((c) => c.cmd === 'shop' && c.shop === id)).toBe(true);
          const o = store.objects.find((n) => n.kind === 'npc' && n.id === s.target);
          expect(o, s.target).toBeDefined();
          if (!o) continue;
          const nearCounter = SIDES.some(
            ([dx, dy]) =>
              store.tiles[store.ground[(o.y + dy) * store.width + o.x + dx] ?? -1]?.key === 'counter',
          );
          expect(nearCounter, `${s.target} stands at a counter`).toBe(true);
        }
      });

      it('has at least six townsfolk with lines', () => {
        expect(here.filter((p) => p.role === 'townsfolk').length).toBeGreaterThanOrEqual(6);
      });

      it('gives every person here lines, once each', () => {
        const spoken = [
          ...here.map((p) => p.target),
          ...TERRACE_TRIGGERS.filter((x) => x.areaId === id).map((x) => x.target as string),
        ];
        expect(new Set(spoken).size, 'one trigger per person').toBe(spoken.length);
        for (const n of npcs) if (!trainerIds.has(n.id)) expect(spoken, n.id).toContain(n.id);
        for (const p of here) expect(npcs.map((n) => n.id)).toContain(p.target);
      });
    });
  }
});

describe('Terrace routes', () => {
  it('has a traveller with a tip on every route', () => {
    for (const r of routes)
      expect(
        TERRACE_TRAVELLERS.filter((p) => p.areaId === r.meta.id).length,
        r.meta.id,
      ).toBeGreaterThanOrEqual(1);
  });
});

describe('Terrace people', () => {
  it('stand on walkable, dry tiles, alone, and each can be reached and talked to', () => {
    for (const a of own) {
      const people = a.objects.filter((o) => o.kind === 'npc');
      if (people.length === 0) continue;
      const reached = reachedIn(a);
      const trainers = (regionPacks().get('terrace')?.placements ?? []).filter((p) => p.areaId === a.meta.id);
      for (const o of people) {
        const at = `${a.meta.id}/${o.id}`;
        const f = a.flags[o.y * a.width + o.x] ?? 0;
        expect(f & TILE_FLAGS.SOLID, `${at} stands on a solid tile`).toBe(0);
        expect(f & TILE_FLAGS.WATER, `${at} stands on water`).toBe(0);
        expect(a.objects.filter((x) => x.x === o.x && x.y === o.y).length, `${at} shares its tile`).toBe(1);
        expect(
          trainers.some((p) => p.x === o.x && p.y === o.y),
          `${at} stands on a trainer`,
        ).toBe(false);
        expect(
          SIDES.some(([dx, dy]) => reached.has((o.y + dy) * a.width + o.x + dx)),
          `${at} cannot be reached`,
        ).toBe(true);
      }
    }
  });

  it('speak in short boxes that pass the tone lint and read only Terrace flags', () => {
    for (const p of PEOPLE) {
      expect(lintScriptTone(p.script, { banned: STORY_BANNED_WORDS }), p.id).toEqual([]);
      for (const b of boxes(p.script)) {
        expect(b.length, p.id).toBeLessThanOrEqual(2);
        for (const line of b) expect([...line].length, `${p.id}: ${line}`).toBeLessThanOrEqual(75);
      }
      for (const c of p.script)
        if (c.cmd === 'if')
          for (const f of String(c.when)
            .split(/[^a-z0-9-]+/)
            .filter(Boolean))
            expect(ownFlag(f), `${p.id} reads ${f}`).toBe(true);
    }
    expect(new Set(PEOPLE.map((p) => p.id)).size).toBe(PEOPLE.length);
  });
});

describe('the Terrace intro', () => {
  /** A world runtime that records each box and every other command it is asked to run. */
  function fakeRuntime(said: string[], other: string[]): EventRuntime {
    const target = {
      say: async (speaker: string | undefined, lines: readonly string[]) => {
        said.push(`${speaker ?? ''}: ${lines.join(' ')}`);
      },
      fade: async (to: string) => {
        other.push(`fade ${to}`);
      },
      moveActor: async (actor: string) => {
        other.push(`move ${actor}`);
      },
    };
    return new Proxy(target, {
      get: (t, k) => (k in t ? t[k as keyof typeof t] : async () => undefined),
    }) as unknown as EventRuntime;
  }

  async function enter(times: number) {
    const said: string[] = [];
    const other: string[] = [];
    const flags: FlagState = {};
    const engine = new ScriptEngine({
      runtime: fakeRuntime(said, other),
      flags,
      quests: {},
      triggers: terraceStoryTriggers() as TriggerDef[],
    });
    for (const s of ['story.clue', 'story.regard', 'story.rivalSlot']) engine.registerCommand(s, () => {});
    for (let i = 0; i < times; i++) {
      engine.enterArea('barleygate');
      await engine.idle();
    }
    return { said, other, flags };
  }

  it('plays on the first entry to Barleygate: a title card, then the greeter', async () => {
    const { said, other, flags } = await enter(1);
    expect(flags[TERRACE_INTRO_FLAG as never]).toBe(true);
    expect(said[0]).toBe(`: ${TERRACE_TITLE_CARD.join(' ')}`);
    expect(other.slice(0, 2)).toEqual(['fade out', 'fade in']);
    expect(other).toContain(`move ${TERRACE_GREETER}`);
    const greeter = said.slice(1);
    expect(greeter.length).toBeGreaterThanOrEqual(4);
    expect(greeter.length).toBeLessThanOrEqual(6);
    for (const line of greeter) expect(line.startsWith(`${TERRACE_GREETER_NAME}: `)).toBe(true);
  });

  it('runs once', async () => {
    const once = await enter(1);
    const twice = await enter(2);
    expect(twice.said).toEqual(once.said);
  });

  it('covers the region, its trouble, the healer, the first hall and a first goal, in short boxes', () => {
    expect(TERRACE_INTRO_BOXES.length).toBeGreaterThanOrEqual(4);
    expect(TERRACE_INTRO_BOXES.length).toBeLessThanOrEqual(6);
    for (const b of [TERRACE_TITLE_CARD, ...TERRACE_INTRO_BOXES]) {
      expect(b.length).toBeLessThanOrEqual(2);
      expect(
        lintScriptTone([{ cmd: 'say', speaker: 'x', lines: [...b] }], { banned: STORY_BANNED_WORDS }),
      ).toEqual([]);
    }
    const text = TERRACE_INTRO_BOXES.map((b) => b.join(' ')).join('\n');
    for (const want of [
      'Terrace Highlands',
      'glacier lake',
      'ice caves',
      'healer',
      'mending house',
      'red roof',
      'hall',
    ])
      expect(text).toContain(want);
    expect(TERRACE_INTRO_BOXES.at(-1)?.join(' ')).toMatch(/^First goal: head east to Stepvale/);
    // The greeter stands in Barleygate.
    expect(area('barleygate').objects.some((o) => o.id === TERRACE_GREETER)).toBe(true);
  });
});
