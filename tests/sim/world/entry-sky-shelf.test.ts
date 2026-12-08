/**
 * Sky Shelf entry (track ENTRY-sky-shelf): the university's arch leads into Tethergreen, a small
 * gate village with no hall and no wild ground, and from there into Anchorrest (Starstone Hall).
 * Every town has a mending house (the healer inside) and a store (a clerk at a counter inside),
 * each with two people giving tips, and at least six townsfolk; the routes have
 * travellers with tips; every person stands on open, reachable ground, out of trainers' sight;
 * boxes are short; and the region intro plays once, on the first step into the village.
 */
import { describe, expect, it } from 'vitest';
import { mendingHouseId, SERVICE_DOOR, storeId } from '../../../content/_lib/services';
import { TOWN_HEAL_COMMAND } from '../../../content/_lib/townsfolk';
import {
  SKY_SHELF_AREAS,
  SKY_SHELF_GATE_VILLAGE,
  SKY_SHELF_HALL_AREAS,
  SKY_SHELF_REGION,
  SKY_SHELF_ROUTES,
  SKY_SHELF_TOWNS,
} from '../../../content/regions/sky-shelf/region';
import {
  SKY_SHELF_GREETER,
  SKY_SHELF_GREETING,
  SKY_SHELF_INTRO_AREA,
  SKY_SHELF_INTRO_FLAG,
  SKY_SHELF_TITLE_CARD,
  skyShelfIntroScript,
  skyShelfStoryTriggers,
} from '../../../content/regions/sky-shelf/story';
import { SKY_SHELF_TRAINER_PLACEMENTS } from '../../../content/regions/sky-shelf/trainers';
import {
  SKY_SHELF_HOOKS,
  SKY_SHELF_NPC_LIFE,
  SKY_SHELF_TOWNSFOLK as TOWNSFOLK_ONLY,
} from '../../../content/regions/sky-shelf/world/scripts';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import type { AreaId, FlagId } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import type { Capability, FlagState } from '../../../src/contracts/world';
import { type EventRuntime, ScriptEngine, type TriggerDef } from '../../../src/engine/script';
import { lintScriptTone } from '../../../src/engine/story/tone';
import { type CompiledArea, DIR_DELTA, flagsAt, TILE_FLAGS } from '../../../src/engine/world/format';
import { floodFill } from '../../../src/engine/world/validate';
import { sightLine } from '../../../src/game/campaign/trainers';
import { allAreas } from './allAreas';

const areas = allAreas();
const area = (id: string): CompiledArea => {
  const a = areas.get(id as AreaId);
  if (!a) throw new Error(`no area ${id}`);
  return a;
};

/** Every person's trigger: the townsfolk and the living NPCs of track NPC-REGION. */
const SKY_SHELF_TOWNSFOLK = [...TOWNSFOLK_ONLY, ...SKY_SHELF_NPC_LIFE];

const TOWNS: readonly string[] = [SKY_SHELF_GATE_VILLAGE, ...SKY_SHELF_TOWNS];
const ALL_CAPS = new Set<Capability>(['water', 'climb', 'light', 'sand', 'dig']);
const NEAR = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;
/** Interact targets the story owns (they speak through the story hooks, not as townsfolk). */
const STORY_TARGETS = new Set(
  SKY_SHELF_HOOKS.flatMap((h) => (h.on === 'interact' ? [`${h.areaId}#${h.target}`] : [])),
);
const byArea = (id: string) => SKY_SHELF_TOWNSFOLK.filter((t) => t.areaId === id);
const npcsIn = (a: CompiledArea) => a.objects.filter((o) => o.kind === 'npc');
const tileKey = (a: CompiledArea, x: number, y: number) => a.tiles[a.ground[y * a.width + x] ?? -1]?.key;

/** Every tile reached from the university hub, with every travel item. */
const campus = area('campus');
const REACHED = floodFill(
  { areaId: campus.meta.id, x: campus.spawn.x, y: campus.spawn.y },
  areas,
  ALL_CAPS,
  (a) => a.meta.regionId === 'sky-shelf' || a.meta.id === campus.meta.id,
);

function sayBoxes(script: readonly EventCmd[]): string[][] {
  const out: string[][] = [];
  for (const c of script) {
    if (c.cmd === 'say') out.push([...((c.lines as string[]) ?? [])]);
    for (const k of ['then', 'else'] as const)
      if (Array.isArray(c[k])) out.push(...sayBoxes(c[k] as EventCmd[]));
  }
  return out;
}

describe('the gate village', () => {
  const v = area(SKY_SHELF_GATE_VILLAGE);

  it('is where the hub arch leads, and the region’s arrival area', () => {
    const arch = campus.warps.find((w) => w.id === 'sky-shelf-arch');
    expect(arch?.to.areaId).toBe(SKY_SHELF_GATE_VILLAGE);
    expect(campus.gates.find((g) => g.leadsTo === 'sky-shelf')?.to.areaId).toBe(SKY_SHELF_GATE_VILLAGE);
    expect(SKY_SHELF_REGION.hubArea).toBe(SKY_SHELF_GATE_VILLAGE);
    expect(SKY_SHELF_AREAS as readonly string[]).toContain(SKY_SHELF_GATE_VILLAGE);
  });

  it('is a small friendly town: no hall door, no wild ground, and Anchorrest next door', () => {
    expect(v.meta.kind).toBe('town');
    expect(v.warps.filter((w) => (SKY_SHELF_HALL_AREAS as readonly string[]).includes(w.to.areaId))).toEqual(
      [],
    );
    expect(v.habitats).toEqual([]);
    for (let y = 0; y < v.height; y++)
      for (let x = 0; x < v.width; x++) expect(flagsAt(v, x, y) & TILE_FLAGS.ENCOUNTER, `${x},${y}`).toBe(0);
    expect(v.seams.map((s) => s.areaId)).toEqual(['anchorrest']);
    // Anchorrest no longer holds the hub gate: it is reached through the village.
    expect(area('anchorrest').gates).toEqual([]);
  });
});

describe('every Sky Shelf town', () => {
  for (const id of TOWNS) {
    describe(id, () => {
      const a = area(id);
      const here = byArea(id);

      it('has a mending house with a healer inside who heals and sets the respawn there', () => {
        const inside = mendingHouseId(id);
        expect(a.warps.find((w) => w.id === SERVICE_DOOR.care)?.to.areaId).toBe(inside);
        expect(here.filter((t) => t.role === 'healer')).toEqual([]);
        const healers = byArea(inside).filter((t) => t.role === 'healer');
        expect(healers).toHaveLength(1);
        for (const h of healers) {
          expect(h.script.some((c) => c.cmd === TOWN_HEAL_COMMAND)).toBe(true);
          expect(h.script.some((c) => c.cmd === 'setRespawn' && c.area === inside)).toBe(true);
        }
      });

      it('has a store with a clerk at a counter inside', () => {
        const inside = storeId(id);
        expect(a.warps.find((w) => w.id === SERVICE_DOOR.store)?.to.areaId).toBe(inside);
        expect(here.filter((t) => t.role === 'shop')).toEqual([]);
        const shops = byArea(inside).filter((t) => t.role === 'shop');
        expect(shops).toHaveLength(1);
        const store = area(inside);
        for (const s of shops) {
          expect(s.script.some((c) => c.cmd === 'shop' && c.shop === id)).toBe(true);
          const o = npcsIn(store).find((n) => n.id === s.target);
          expect(o, s.target).toBeDefined();
          if (!o) continue;
          expect(
            NEAR.some(([dx, dy]) => tileKey(store, o.x + dx, o.y + dy) === 'counter'),
            `${s.target} at a counter`,
          ).toBe(true);
        }
      });

      it('has two people with tips in each of its mending house and store', () => {
        for (const inside of [mendingHouseId(id), storeId(id)]) {
          expect(byArea(inside).filter((t) => t.role === 'townsfolk').length, inside).toBe(2);
          for (const n of npcsIn(area(inside)))
            expect(
              byArea(inside).some((t) => t.target === n.id),
              `${inside}#${n.id} has no lines`,
            ).toBe(true);
        }
      });

      it('has at least six townsfolk with lines, and three signs', () => {
        expect(here.filter((t) => t.role === 'townsfolk').length).toBeGreaterThanOrEqual(6);
        expect(a.objects.filter((o) => o.kind === 'sign').length).toBeGreaterThanOrEqual(3);
      });

      it('gives every person standing here something to say', () => {
        const spoken = new Set(here.map((t) => t.target));
        const trainers = new Set(SKY_SHELF_TRAINER_PLACEMENTS.map((p) => p.trainerId as string));
        for (const n of npcsIn(a)) {
          if (trainers.has(n.id) || STORY_TARGETS.has(`${id}#${n.id}`)) continue;
          expect(spoken.has(n.id), `${n.id} has no lines`).toBe(true);
        }
      });
    });
  }
});

describe('Sky Shelf people', () => {
  const trainerTiles = new Map<string, { x: number; y: number }[]>();
  const sight = new Map<string, Set<string>>();
  for (const p of SKY_SHELF_TRAINER_PLACEMENTS) {
    if (!('x' in p)) continue;
    const a = area(p.areaId);
    trainerTiles.set(p.areaId, [...(trainerTiles.get(p.areaId) ?? []), { x: p.x, y: p.y }]);
    const s = sight.get(p.areaId) ?? new Set<string>();
    for (const t of sightLine(a, { x: p.x, y: p.y, facing: p.facing })) s.add(`${t.x},${t.y}`);
    sight.set(p.areaId, s);
  }

  it('has a trigger for each of its townsfolk, in a real area, on a real person', () => {
    const ids = new Set<string>();
    for (const t of SKY_SHELF_TOWNSFOLK) {
      expect(ids.has(t.id), `${t.id} twice`).toBe(false);
      ids.add(t.id);
      const a = area(t.areaId);
      expect(
        npcsIn(a).some((n) => n.id === t.target),
        `${t.areaId}#${t.target}`,
      ).toBe(true);
    }
  });

  it('stands everyone on open, dry, reachable ground, on a tile of their own and out of sight lines', () => {
    for (const t of SKY_SHELF_TOWNSFOLK) {
      const a = area(t.areaId);
      const o = npcsIn(a).find((n) => n.id === t.target);
      if (!o) continue;
      const at = `${t.areaId}#${t.target}`;
      const f = flagsAt(a, o.x, o.y);
      expect(f & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER), at).toBe(0);
      expect(
        a.objects.filter((x) => x.x === o.x && x.y === o.y),
        at,
      ).toHaveLength(1);
      expect(
        (trainerTiles.get(t.areaId) ?? []).some((p) => p.x === o.x && p.y === o.y),
        `${at} on a trainer`,
      ).toBe(false);
      expect(sight.get(t.areaId)?.has(`${o.x},${o.y}`) ?? false, `${at} in a sight line`).toBe(false);
      const set = REACHED.get(a.meta.id as AreaId);
      expect(
        NEAR.some(([dx, dy]) => set?.has((o.y + dy) * a.width + o.x + dx)),
        `${at} can be talked to`,
      ).toBe(true);
    }
  });

  it('puts a traveller with tips on at least five routes', () => {
    const routes = SKY_SHELF_ROUTES.filter((r) => byArea(r).some((t) => t.role === 'townsfolk'));
    expect(routes.length).toBeGreaterThanOrEqual(5);
  });

  it('speaks in short, plain boxes that pass the tone lint, switching only on Sky Shelf flags and crests', () => {
    for (const t of SKY_SHELF_TOWNSFOLK) {
      expect(lintScriptTone(t.script, { banned: STORY_BANNED_WORDS }), t.id).toEqual([]);
      for (const box of sayBoxes(t.script)) {
        expect(box.length, t.id).toBeGreaterThan(0);
        expect(box.length, t.id).toBeLessThanOrEqual(2);
        for (const line of box) expect(line.length, `${t.id}: ${line}`).toBeLessThanOrEqual(72);
      }
      for (const c of t.script)
        if (c.cmd === 'if') expect(String(c.when), t.id).toMatch(/^(sky-shelf-|hall-[a-z-]+-won$)/);
    }
  });
});

describe('the Sky Shelf intro', () => {
  function fakeRuntime(log: string[]): EventRuntime {
    const target = {
      say: async (speaker: string | undefined, lines: readonly string[]) => {
        log.push(`say ${speaker ?? ''}: ${lines.join(' | ')}`);
      },
      fade: async (to: string) => {
        log.push(`fade ${to}`);
      },
      moveActor: async (actor: string, path: readonly string[]) => {
        log.push(`move ${actor} ${path.join(',')}`);
      },
      choose: async () => 0,
      battle: async () => 'won' as const,
    };
    return new Proxy(target, {
      get: (t, k) => (k in t ? t[k as keyof typeof t] : async () => undefined),
    }) as unknown as EventRuntime;
  }

  it('plays once, on the first step into the gate village: title card, the warden, then the goal', async () => {
    const log: string[] = [];
    const flags: FlagState = {};
    const engine = new ScriptEngine({
      runtime: fakeRuntime(log),
      flags,
      quests: {},
      triggers: skyShelfStoryTriggers() as TriggerDef[],
    });
    for (const s of ['story.clue', 'story.regard', 'story.rivalSlot']) engine.registerCommand(s, () => {});
    expect(SKY_SHELF_INTRO_AREA).toBe(SKY_SHELF_GATE_VILLAGE);
    engine.enterArea(SKY_SHELF_INTRO_AREA);
    await engine.idle();
    expect(log[0]).toBe('fade out');
    expect(log[1]).toBe(`say ${SKY_SHELF_TITLE_CARD.title}: ${SKY_SHELF_TITLE_CARD.line}`);
    expect(log[2]).toBe('fade in');
    expect(log[3]).toMatch(new RegExp(`^move ${SKY_SHELF_GREETER.id} `));
    const greet = log.filter((l) => l.startsWith(`say ${SKY_SHELF_GREETER.name}:`));
    expect(greet.length).toBeGreaterThanOrEqual(4);
    expect(greet.length).toBeLessThanOrEqual(6);
    expect(flags[SKY_SHELF_INTRO_FLAG as FlagId]).toBe(true);
    const before = log.length;
    engine.enterArea(SKY_SHELF_INTRO_AREA);
    await engine.idle();
    expect(log.length).toBe(before);
  });

  it('says what the region is, the trouble, the healer, the first hall and the first goal', () => {
    const text = SKY_SHELF_GREETING.map((b) => b.join(' ')).join('\n');
    expect(text).toMatch(/sinking/);
    expect(text).toMatch(/healer/);
    expect(text).toMatch(/Starstone Hall/);
    expect(text).toMatch(/Astra/);
    expect(SKY_SHELF_GREETING.at(-1)?.join(' ')).toMatch(/^Head east to Anchorrest/);
    for (const box of [[SKY_SHELF_TITLE_CARD.line], ...SKY_SHELF_GREETING]) {
      expect(box.length).toBeLessThanOrEqual(2);
      for (const line of box) expect(line.length).toBeLessThanOrEqual(64);
    }
    expect(lintScriptTone(skyShelfIntroScript(), { banned: STORY_BANNED_WORDS })).toEqual([]);
  });

  it('walks the warden over open ground to stand beside the arrival tile, facing it', () => {
    const v = area(SKY_SHELF_GATE_VILLAGE);
    const o = npcsIn(v).find((n) => n.id === SKY_SHELF_GREETER.id);
    if (!o) throw new Error('no greeter');
    const move = skyShelfIntroScript().find((c) => c.cmd === 'moveActor');
    let { x, y } = o;
    for (const d of (move?.path as (keyof typeof DIR_DELTA)[]) ?? []) {
      x += DIR_DELTA[d].dx;
      y += DIR_DELTA[d].dy;
      expect(flagsAt(v, x, y) & TILE_FLAGS.SOLID, `${x},${y}`).toBe(0);
      expect(v.objects.some((b) => b.x === x && b.y === y && b.kind !== 'npc')).toBe(false);
    }
    expect(Math.abs(x - v.spawn.x) + Math.abs(y - v.spawn.y)).toBe(1);
  });
});
