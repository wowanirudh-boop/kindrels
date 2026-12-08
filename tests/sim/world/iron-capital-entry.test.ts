/**
 * The Iron Capital's entry (track ENTRY-iron-capital): the hub arch opens on Cinder Gate, a
 * friendly village with a mending house (the healer inside, the door a short walk from the gate,
 * with a sign), a store and people but no hall, no wild grass and no trainers; every town's
 * healer and clerk work indoors (track WD-iron-capital, owner direction v0.62);
 * every town has at least six townsfolk; the main routes have a traveller with a tip; every
 * person stands on open ground someone can walk up to; the towns have no sealed-off walkable
 * pockets; and the region intro plays once, in short boxes, and ends on a first goal.
 */
import { describe, expect, it } from 'vitest';
import { mendingHouseId, SERVICE_DOOR, storeId } from '../../../content/_lib/services';
import { TOWN_HEAL_COMMAND, type TownTrigger } from '../../../content/_lib/townsfolk';
import { IRON_CAPITAL_REGION } from '../../../content/regions/iron-capital/region';
import {
  IRON_CAPITAL_FIRST_GOAL,
  IRON_CAPITAL_GREETER,
  IRON_CAPITAL_GREETER_BOXES,
  IRON_CAPITAL_INTRO,
  IRON_CAPITAL_INTRO_FLAG,
  IRON_CAPITAL_TITLE,
  ironCapitalStoryTriggers,
} from '../../../content/regions/iron-capital/story';
import { IRON_CAPITAL_TRAINER_SPOTS } from '../../../content/regions/iron-capital/trainers';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import type { AreaId, FlagId, RegionId } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import type { FlagState } from '../../../src/contracts/world';
import { type EventRuntime, ScriptEngine, type TriggerDef } from '../../../src/engine/script';
import { lintScriptTone } from '../../../src/engine/story/tone';
import { type CompiledArea, DIR_DELTA, type Direction, TILE_FLAGS } from '../../../src/engine/world/format';
import { floodFill } from '../../../src/engine/world/validate/reach';
import { regionPacks } from '../../../src/game/campaign/regions';
import { allAreas } from './allAreas';

const ALL_CAPS = new Set(['water', 'climb', 'light', 'sand', 'dig'] as const);
const areas = allAreas();
const area = (id: string): CompiledArea => {
  const a = areas.get(id as AreaId);
  if (!a) throw new Error(`no area ${id}`);
  return a;
};
const pack = regionPacks().get('iron-capital' as RegionId);
const town = (pack?.triggers ?? []) as unknown as TownTrigger[];
const spots = IRON_CAPITAL_TRAINER_SPOTS;

const TOWNS = [
  'cinder-gate',
  'foundry-ward',
  'canal-ward',
  'old-quarter',
  'grainhold',
  'quarrytown',
  'portwatch',
  'timberfall',
];
const ROUTES = [
  'smelter-road',
  'slagfield',
  'depot-row',
  'frostline-pass',
  'harvest-lane',
  'quarry-track',
  'sawmill-trail',
];

/** Every tile of an area reachable from its spawn with every travel item. */
function reachable(a: CompiledArea): Set<number> {
  return (
    floodFill(
      { areaId: a.meta.id, x: a.spawn.x, y: a.spawn.y },
      areas,
      ALL_CAPS as never,
      (x) => x.meta.regionId === a.meta.regionId,
    ).get(a.meta.id as AreaId) ?? new Set<number>()
  );
}

describe('Cinder Gate, the friendly entry village', () => {
  const gate = area('cinder-gate');

  it('is where the hub arch and the hub gate lead, and is the region’s gate town', () => {
    const campus = area('campus');
    const toRegion = [...campus.warps, ...campus.gates].filter((w) =>
      ['iron-capital-arch', 'iron-capital-gate'].includes(w.id),
    );
    expect(toRegion).toHaveLength(2);
    for (const w of toRegion) expect(w.to.areaId).toBe('cinder-gate');
    expect(IRON_CAPITAL_REGION.hubArea).toBe('cinder-gate');
    expect(gate.meta.kind).toBe('town');
  });

  it('holds no hall, no wild grass and no trainers, and leads east into the Foundry Ward', () => {
    expect(gate.warps.every((w) => area(w.to.areaId).meta.kind !== 'hall')).toBe(true);
    expect(gate.habitats).toEqual([]);
    expect([...gate.flags].some((f) => (f & TILE_FLAGS.ENCOUNTER) !== 0)).toBe(false);
    expect(spots.filter((s) => s.areaId === 'cinder-gate')).toEqual([]);
    expect(gate.seams.map((s) => s.areaId)).toEqual(['foundry-ward']);
  });

  it('has a mending house near the gate, with a sign, and a store', () => {
    const here = town.filter((t) => t.areaId === 'cinder-gate');
    expect(here.filter((t) => t.role === 'healer' || t.role === 'shop')).toEqual([]);
    const door = gate.warps.find((w) => w.id === SERVICE_DOOR.care);
    expect(door?.to.areaId).toBe(mendingHouseId('cinder-gate'));
    expect(gate.warps.find((w) => w.id === SERVICE_DOOR.store)?.to.areaId).toBe(storeId('cinder-gate'));
    // One short walk: the door's front step is at most a dozen steps from where the player arrives.
    const d = door as { x: number; y: number };
    expect(Math.abs(d.x - gate.spawn.x) + Math.abs(d.y + 1 - gate.spawn.y)).toBeLessThanOrEqual(12);
    const sign = gate.objects.find((o) => o.id === 'mending-house-sign');
    expect(sign).toBeDefined();
    expect(Math.abs((sign?.x ?? 99) - d.x) + Math.abs((sign?.y ?? 99) - d.y)).toBeLessThanOrEqual(2);
    // The town sign by the gate names the red roof.
    const townSign = gate.objects.find((o) => o.id === 'town-sign') as { text?: string } | undefined;
    expect(townSign?.text).toContain('red roof');
    // The greeter's lines point at the red roof, not at an outdoor healer.
    const greeter = JSON.stringify(here.find((t) => t.target === 'gate-greeter')?.script);
    expect(greeter).toContain('red roof');
  });
});

describe('the Iron Capital’s people', () => {
  for (const id of TOWNS) {
    it(`${id} has a mending house and a store with two tip givers each, and at least six townsfolk`, () => {
      const here = town.filter((t) => t.areaId === id);
      // No healer or clerk outdoors: they work inside (track WD-iron-capital).
      expect(here.filter((t) => t.role === 'healer' || t.role === 'shop')).toEqual([]);
      expect(here.filter((t) => t.role === 'townsfolk').length, 'townsfolk').toBeGreaterThanOrEqual(6);
      const care = town.filter((t) => t.areaId === mendingHouseId(id));
      const healers = care.filter((t) => t.role === 'healer');
      expect(healers).toHaveLength(1);
      for (const h of healers) {
        expect(h.script.some((c) => c.cmd === TOWN_HEAL_COMMAND)).toBe(true);
        expect(h.script.some((c) => c.cmd === 'setRespawn' && c.area === mendingHouseId(id))).toBe(true);
      }
      expect(care.filter((t) => t.role === 'townsfolk')).toHaveLength(2);
      const store = town.filter((t) => t.areaId === storeId(id));
      const clerks = store.filter((t) => t.role === 'shop');
      expect(clerks).toHaveLength(1);
      for (const c of clerks) expect(c.script.some((x) => x.cmd === 'shop' && x.shop === id)).toBe(true);
      expect(store.filter((t) => t.role === 'townsfolk')).toHaveLength(2);
      for (const t of [...care, ...store]) {
        expect(lintScriptTone(t.script, { banned: STORY_BANNED_WORDS }), t.id).toEqual([]);
        for (const c of t.script as readonly { cmd: string; lines?: string[] }[])
          if (c.cmd === 'say') expect(c.lines?.length ?? 0, t.id).toBeLessThanOrEqual(2);
      }
    });

    it(`${id} has no sealed-off walkable pocket`, () => {
      const a = area(id);
      const reached = reachable(a);
      const taken = new Set(a.objects.map((o) => o.y * a.width + o.x));
      const sealed: string[] = [];
      for (let i = 0; i < a.width * a.height; i++) {
        const f = a.flags[i] ?? 0;
        if ((f & TILE_FLAGS.SOLID) !== 0 || (f & TILE_FLAGS.WATER) !== 0 || taken.has(i)) continue;
        if (!reached.has(i)) sealed.push(`${i % a.width},${Math.floor(i / a.width)}`);
      }
      expect(sealed).toEqual([]);
    });
  }

  for (const id of ROUTES)
    it(`${id} has a traveller with a tip, not only trainers`, () => {
      const folk = town.filter((t) => t.areaId === id && t.role === 'townsfolk');
      expect(folk.length).toBeGreaterThanOrEqual(1);
      for (const t of folk) expect(lintScriptTone(t.script, { banned: STORY_BANNED_WORDS })).toEqual([]);
    });

  it('stands every person on open, dry ground that can be walked up to', () => {
    const interiors = TOWNS.flatMap((t) => [mendingHouseId(t), storeId(t)]);
    for (const id of [...TOWNS, ...ROUTES, ...interiors]) {
      const a = area(id);
      const reached = reachable(a);
      for (const t of town.filter((x) => x.areaId === id)) {
        const o = a.objects.find((n) => n.kind === 'npc' && n.id === t.target);
        expect(o, `${t.id}: no NPC`).toBeDefined();
        if (!o) continue;
        const f = a.flags[o.y * a.width + o.x] ?? 0;
        expect(f & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER), `${t.id} stands on a wall or water`).toBe(0);
        expect(
          spots.some((s) => s.areaId === id && s.x === o.x && s.y === o.y),
          `${t.id} shares a tile with a trainer`,
        ).toBe(false);
        const next = (['up', 'down', 'left', 'right'] as Direction[]).some((d) => {
          const { dx, dy } = DIR_DELTA[d];
          return reached.has((o.y + dy) * a.width + o.x + dx);
        });
        expect(next, `${t.id} cannot be reached`).toBe(true);
      }
    }
  });
});

describe('the Iron Capital intro', () => {
  const says = IRON_CAPITAL_INTRO.script.filter((c) => c.cmd === 'say') as (EventCmd & { lines: string[] })[];

  it('is the region’s first world trigger, on entering Cinder Gate, until its flag is set', () => {
    expect(ironCapitalStoryTriggers()[0]).toBe(IRON_CAPITAL_INTRO);
    expect(IRON_CAPITAL_INTRO.on).toBe('enterArea');
    expect(IRON_CAPITAL_INTRO.areaId).toBe('cinder-gate');
    expect(IRON_CAPITAL_INTRO.when).toBe(`!${IRON_CAPITAL_INTRO_FLAG} && !iron-capital-arrived`);
    expect(IRON_CAPITAL_INTRO.script.at(-1)).toEqual({ cmd: 'setFlag', flag: IRON_CAPITAL_INTRO_FLAG });
    expect(IRON_CAPITAL_INTRO_FLAG.startsWith('iron-capital-')).toBe(true);
  });

  it('opens on a title card: a fade, the region’s name as the heading and one line of flavour', () => {
    const [fadeOut, title, fadeIn] = IRON_CAPITAL_INTRO.script;
    expect(fadeOut).toMatchObject({ cmd: 'fade', to: 'out' });
    expect(title).toEqual({
      cmd: 'say',
      speaker: IRON_CAPITAL_TITLE,
      lines: ['Forges that never go out, and trains that are never late.'],
    });
    expect(IRON_CAPITAL_TITLE).toContain('Iron Capital');
    expect(fadeIn).toMatchObject({ cmd: 'fade', to: 'in' });
  });

  it('has the greeter say 4–6 short boxes: the region, the trouble, the healer, the first hall', () => {
    const greeter = says.filter((c) => c.speaker === IRON_CAPITAL_GREETER.name);
    expect(greeter.length).toBeGreaterThanOrEqual(4);
    expect(greeter.length).toBeLessThanOrEqual(6);
    for (const b of greeter) expect(b.lines.length).toBeLessThanOrEqual(2);
    expect(greeter.map((b) => b.lines)).toEqual(IRON_CAPITAL_GREETER_BOXES.map((b) => [...b]));
    const text = greeter.map((b) => b.lines.join(' ')).join(' ');
    for (const word of ['lottery', 'healer', 'first hall', 'metal', 'Foundry Ward'])
      expect(text).toContain(word);
    expect(lintScriptTone(IRON_CAPITAL_INTRO.script, { banned: STORY_BANNED_WORDS })).toEqual([]);
    // The story budget: at most six boxes before the player acts again.
    expect(says.length).toBeLessThanOrEqual(6);
  });

  it('ends on one clear first goal', () => {
    expect(says.at(-1)?.lines).toEqual([IRON_CAPITAL_FIRST_GOAL]);
    expect(IRON_CAPITAL_FIRST_GOAL).toMatch(/^Goal: .*Foundry Ward/);
  });

  it('walks the greeter from her post to the gate over open ground', () => {
    const a = area('cinder-gate');
    const o = a.objects.find((n) => n.kind === 'npc' && n.id === IRON_CAPITAL_GREETER.id);
    expect(o).toBeDefined();
    const move = IRON_CAPITAL_INTRO.script.find((c) => c.cmd === 'moveActor') as unknown as {
      path: Direction[];
    };
    let { x, y } = o as { x: number; y: number };
    for (const d of move.path) {
      x += DIR_DELTA[d].dx;
      y += DIR_DELTA[d].dy;
      expect(a.flags[y * a.width + x] ?? TILE_FLAGS.SOLID, `${x},${y}`).not.toBe(TILE_FLAGS.SOLID);
      expect(a.objects.some((n) => n.x === x && n.y === y)).toBe(false);
    }
    // She ends next to the spawn tile, on the gate road.
    expect(Math.abs(x - a.spawn.x) + Math.abs(y - a.spawn.y)).toBeLessThanOrEqual(1);
  });

  it('plays once: entering Cinder Gate again says nothing', async () => {
    const said: string[] = [];
    const flags: FlagState = {};
    const runtime = new Proxy(
      {
        say: async (speaker: string | undefined, lines: string[]) => {
          said.push(`${speaker ?? ''}: ${lines.join(' ')}`);
        },
      },
      { get: (t, k) => (k in t ? t[k as keyof typeof t] : async () => undefined) },
    ) as unknown as EventRuntime;
    const engine = new ScriptEngine({
      runtime,
      flags,
      quests: {},
      triggers: ironCapitalStoryTriggers() as TriggerDef[],
    });
    engine.enterArea('cinder-gate');
    await engine.idle();
    expect(flags[IRON_CAPITAL_INTRO_FLAG as FlagId]).toBe(true);
    const first = said.length;
    expect(first).toBe(says.length);
    engine.enterArea('cinder-gate');
    await engine.idle();
    expect(said.length).toBe(first);
  });
});
