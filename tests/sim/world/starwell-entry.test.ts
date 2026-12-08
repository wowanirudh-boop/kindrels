/**
 * The Starwell Desert's way in (track ENTRY-starwell): the hub's arch opens into Wayspring, a
 * friendly gate village with no hall; the region intro plays once there; every town has an
 * enterable mending house and store with the healer and clerk inside (owner direction v0.62),
 * and at least six townsfolk; Wayspring's mending house is a short walk from the arch; every route has a traveller with tips; and every person
 * stands on a floor tile the player can reach and talk to.
 */
import { describe, expect, it } from 'vitest';
import { mendingHouseId, SERVICE_DOOR, SERVICE_NPCS, storeId } from '../../../content/_lib/services';
import { TOWN_HEAL_COMMAND, type TownTrigger } from '../../../content/_lib/townsfolk';
import { STARWELL_REGION } from '../../../content/regions/starwell/region';
import { STARWELL_PLACEMENTS } from '../../../content/regions/starwell/trainers/placements';
import { STARWELL_HALL_ORDER } from '../../../content/regions/starwell/trainers/progress';
import {
  GATE_WARDEN,
  STARWELL_INTRO,
  STARWELL_INTRO_FLAG,
  STARWELL_TOWNSFOLK,
} from '../../../content/regions/starwell/world/scripts';
import type { AreaId } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import type { Capability, FlagState } from '../../../src/contracts/world';
import { type EventRuntime, ScriptEngine, type TriggerDef } from '../../../src/engine/script';
import { sayBoxes } from '../../../src/engine/story/commands';
import {
  type CompiledArea,
  DIR_DELTA,
  type Direction,
  TILE_FLAGS,
  tryStep,
} from '../../../src/engine/world/format';
import { floodFill } from '../../../src/engine/world/validate/reach';
import { gameStoryTriggers } from '../../../src/game/story/triggers';
import { allAreas } from './allAreas';

const areas = allAreas();
const area = (id: string): CompiledArea => {
  const a = areas.get(id as AreaId);
  if (!a) throw new Error(`no area ${id}`);
  return a;
};
const OWN = [...areas.values()].filter((a) => a.meta.regionId === 'starwell');
const TOWNS = OWN.filter((a) => a.meta.kind === 'town');
const ROUTES = OWN.filter((a) => a.meta.kind === 'route');
const ALL_CAPS = new Set<Capability>(['water', 'climb', 'light', 'sand', 'dig']);
const byArea = (id: string) => STARWELL_TOWNSFOLK.filter((t) => t.areaId === id);
const ofRole = (id: string, role: TownTrigger['role']) => byArea(id).filter((t) => t.role === role);

const flagAt = (a: CompiledArea, x: number, y: number) => a.flags[y * a.width + x] ?? 0;
const keyAt = (a: CompiledArea, x: number, y: number) => a.tiles[a.ground[y * a.width + x] ?? -1]?.key;

describe('Wayspring, the gate village', () => {
  const w = area('wayspring');

  it('is where the hub’s arch opens, and it is a town with no hall', () => {
    expect(STARWELL_REGION.hubArea).toBe('wayspring');
    const arch = area('campus').warps.find((x) => x.id === 'starwell-arch');
    expect(arch?.to.areaId).toBe('wayspring');
    expect(area('campus').gates.find((g) => g.leadsTo === 'starwell')?.to.areaId).toBe('wayspring');
    expect(w.meta.kind).toBe('town');
    const hallAreas = new Set(OWN.filter((a) => a.meta.kind === 'hall').map((a) => a.meta.id as string));
    expect(w.warps.filter((x) => hallAreas.has(x.to.areaId as string))).toEqual([]);
    expect(STARWELL_HALL_ORDER.map((h): string => h.area)).not.toContain('wayspring-hall');
    // Oasis Rest, with its hall, is the next town east, on the same road.
    expect(w.seams.some((s) => s.areaId === 'oasis-rest' && s.edge === 'right')).toBe(true);
  });

  it('has no wild grass and no trainers', () => {
    for (let i = 0; i < w.width * w.height; i++) expect((w.flags[i] ?? 0) & TILE_FLAGS.ENCOUNTER).toBe(0);
    expect(w.habitats).toEqual([]);
    expect(STARWELL_PLACEMENTS.filter((p) => p.area === 'wayspring')).toEqual([]);
  });

  it('has a mending house and a store with the healer and clerk inside, and six townsfolk', () => {
    const house = mendingHouseId('wayspring');
    expect(ofRole('wayspring', 'healer')).toEqual([]);
    expect(ofRole('wayspring', 'shop')).toEqual([]);
    expect(ofRole(house, 'healer')).toHaveLength(1);
    const healer = ofRole(house, 'healer')[0];
    expect(healer?.script.some((c) => c.cmd === TOWN_HEAL_COMMAND)).toBe(true);
    expect(healer?.script.some((c) => c.cmd === 'setRespawn' && c.area === house)).toBe(true);
    expect(ofRole(storeId('wayspring'), 'shop')).toHaveLength(1);
    expect(ofRole('wayspring', 'townsfolk').length).toBeGreaterThanOrEqual(6);
  });

  it('puts the mending house a short walk from the arch, with a sign by its door', () => {
    const door = w.warps.find((x) => x.id === SERVICE_DOOR.care);
    expect(door?.to.areaId).toBe(mendingHouseId('wayspring'));
    if (!door) return;
    // The player arrives at the spawn by the arch; the door is a short walk away, with no detour.
    const steps = Math.abs(door.x - w.spawn.x) + Math.abs(door.y + 1 - w.spawn.y);
    expect(steps).toBeLessThanOrEqual(12);
    const reached = floodFill(
      { areaId: 'wayspring' as AreaId, x: w.spawn.x, y: w.spawn.y },
      areas,
      new Set(),
      (a) => a.meta.id === 'wayspring',
    ).get('wayspring' as AreaId);
    expect(reached?.has((door.y + 1) * w.width + door.x)).toBe(true);
    const sign = w.objects.find((o) => o.kind === 'sign' && o.id === 'mending-house-sign');
    expect(sign).toBeDefined();
    if (sign) expect(Math.abs(sign.x - door.x) + Math.abs(sign.y - door.y)).toBeLessThanOrEqual(2);
  });

  it('has townsfolk who say where to rest, where to catch, where the first hall is, and the trouble', () => {
    const text = byArea('wayspring')
      .flatMap((t) => sayBoxes(t.script).map((b) => b.lines.join(' ')))
      .join('\n');
    expect(text).toMatch(/mending house/i);
    expect(text).toMatch(/red roof/i);
    expect(text).toMatch(/catch/i);
    expect(text).toMatch(/Canyonmouth/);
    expect(text).toMatch(/Rock/);
    expect(text).toMatch(/wells?|spring/i);
  });
});

describe('the Starwell intro', () => {
  const intro = STARWELL_INTRO[0];

  it('is one enterArea trigger on Wayspring, gated by its flag and run once', () => {
    expect(STARWELL_INTRO).toHaveLength(1);
    expect(intro?.on).toBe('enterArea');
    expect(intro?.areaId).toBe('wayspring');
    expect(intro?.once).toBe(true);
    expect(intro?.when).toBe(`!${STARWELL_INTRO_FLAG}`);
    expect(intro?.script.at(-1)).toEqual({ cmd: 'setFlag', flag: STARWELL_INTRO_FLAG });
  });

  it('reaches the game: the world triggers the game runs include it', () => {
    expect(gameStoryTriggers().filter((t) => t.id === 'starwell-intro')).toHaveLength(1);
  });

  it('opens with a fade and a title card: the region’s name and one line of flavour', () => {
    const s = intro?.script ?? [];
    expect(s[0]).toMatchObject({ cmd: 'fade', to: 'out' });
    expect(s[1]).toMatchObject({ cmd: 'say', speaker: 'The Starwell Desert', lines: [expect.any(String)] });
    expect(s[2]).toMatchObject({ cmd: 'fade', to: 'in' });
  });

  it('has the gate warden meet the player in 4–6 short boxes, then gives a clear goal', () => {
    const boxes = sayBoxes(intro?.script ?? []).filter((b) => b.speaker === 'Gate warden');
    expect(boxes.length).toBeGreaterThanOrEqual(4);
    expect(boxes.length).toBeLessThanOrEqual(6);
    for (const b of boxes) {
      expect(b.lines.length).toBeLessThanOrEqual(2);
      for (const l of b.lines) expect([...l].length, l).toBeLessThanOrEqual(64);
    }
    const said = boxes.map((b) => b.lines.join(' ')).join('\n');
    expect(said).toMatch(/Starwell Desert/); // what the region is like
    expect(said).toMatch(/wells/); // the trouble now (the "Stone Rush" hook)
    expect(said).toMatch(/mending house is the red roof/); // where to rest
    expect(said).toMatch(/first hall is in Canyonmouth/); // where the first hall is
    expect(said).toMatch(/Rock types/); // what to train for
    // The last box is the goal, in the narrator's voice.
    const goal = (intro?.script ?? []).filter((c) => c.cmd === 'say').at(-1);
    expect(goal?.speaker).toBeUndefined();
    expect(((goal?.lines ?? []) as string[]).join(' ')).toMatch(/^Goal: head east to Oasis Rest/);
  });

  it('names the first hall in story order and its type', () => {
    expect(STARWELL_HALL_ORDER[0]?.hall).toBe('canyonmouth');
  });

  it('walks the warden over and back on floor tiles, and stands beside the arriving player', () => {
    const w = area('wayspring');
    const o = w.objects.find((x) => x.id === GATE_WARDEN);
    expect(o).toBeDefined();
    const moves = (intro?.script ?? []).filter((c) => c.cmd === 'moveActor');
    expect(moves).toHaveLength(2);
    let x = o?.x ?? 0;
    let y = o?.y ?? 0;
    const walk = (path: Direction[]) => {
      for (const d of path) {
        const r = tryStep(w, x, y, 0, d, { caps: new Set() });
        expect(r.ok, `${d} from ${x},${y}`).toBe(true);
        if (r.ok) ({ x, y } = r);
      }
    };
    walk(moves[0]?.path as Direction[]);
    // The player arrives one tile past the hub gate's exit: the warden stands right above.
    const gate = w.warps.find((g) => g.id === 'hub-gate');
    const { dx, dy } = DIR_DELTA[gate?.exit ?? 'right'];
    expect([x, y + 1]).toEqual([(gate?.x ?? 0) + dx, (gate?.y ?? 0) + dy]);
    expect([w.spawn.x, w.spawn.y]).toEqual([x, y + 1]);
    walk(moves[1]?.path as Direction[]);
    expect([x, y]).toEqual([o?.x, o?.y]);
  });

  it('plays once in the script engine and sets its flag', async () => {
    const said: string[] = [];
    const runtime = new Proxy({} as EventRuntime, {
      get: (_t, k) =>
        k === 'say'
          ? async (_s: string | undefined, lines: string[]) => void said.push(lines.join(' '))
          : async () => undefined,
    });
    const flags: FlagState = {};
    const e = new ScriptEngine({
      runtime,
      flags,
      quests: {},
      triggers: STARWELL_INTRO as unknown as TriggerDef[],
    });
    expect(e.enterArea('oasis-rest')).toBe(0);
    expect(e.enterArea('wayspring')).toBe(1);
    await e.idle();
    expect(flags[STARWELL_INTRO_FLAG as never]).toBe(true);
    expect(said[0]).toMatch(/^Dunes by day/);
    expect(e.enterArea('wayspring')).toBe(0);
  });
});

describe('Starwell towns and routes', () => {
  it('has a mending house and a store in every town, two folk in each, and six or more townsfolk', () => {
    expect(TOWNS.map((a) => a.meta.id).sort()).toEqual(
      ['canyonmouth', 'fogwharf', 'grassreach', 'oasis-rest', 'starwell', 'wayspring'].sort(),
    );
    for (const t of TOWNS) {
      const id = t.meta.id as string;
      expect(ofRole(id, 'healer'), id).toEqual([]);
      expect(ofRole(id, 'shop'), id).toEqual([]);
      expect(ofRole(mendingHouseId(id), 'healer').length, id).toBe(1);
      expect(ofRole(storeId(id), 'shop').length, id).toBe(1);
      // Two folk with tips in each building, each standing in the room.
      for (const inside of [mendingHouseId(id), storeId(id)]) {
        const folk = ofRole(inside, 'townsfolk');
        expect(folk.length, inside).toBe(2);
        const room = area(inside);
        for (const f of folk)
          expect(
            room.objects.some((o) => o.kind === 'npc' && o.id === f.target),
            f.id,
          ).toBe(true);
      }
      expect(area(mendingHouseId(id)).objects.some((o) => o.id === SERVICE_NPCS.healer)).toBe(true);
      expect(ofRole(id, 'townsfolk').length, id).toBeGreaterThanOrEqual(6);
    }
  });

  it('has a traveller with tips on every route, not only trainers', () => {
    const trainers = new Set(STARWELL_PLACEMENTS.map((p) => p.npc ?? p.trainer));
    for (const r of ROUTES) {
      const id = r.meta.id as string;
      const people = r.objects.filter((o) => o.kind === 'npc' && !trainers.has(o.id));
      const talkers = byArea(id).filter((t) => people.some((p) => p.id === t.target));
      expect(talkers.length, id).toBeGreaterThanOrEqual(1);
    }
  });

  it('keeps every line short: at most two lines a box', () => {
    for (const t of STARWELL_TOWNSFOLK)
      for (const b of sayBoxes(t.script as EventCmd[])) expect(b.lines.length, t.id).toBeLessThanOrEqual(2);
  });

  it('stands every person on a reachable floor tile, never on water, and each can be talked to', () => {
    for (const a of OWN) {
      if (a.meta.kind === 'hall' || a.meta.kind === 'venue') continue;
      const reached =
        floodFill(
          { areaId: a.meta.id, x: a.spawn.x, y: a.spawn.y },
          areas,
          ALL_CAPS,
          (x) => x.meta.regionId === 'starwell',
        ).get(a.meta.id as AreaId) ?? new Set<number>();
      const placed = STARWELL_PLACEMENTS.filter((p) => p.area === a.meta.id);
      for (const o of a.objects.filter((x) => x.kind === 'npc')) {
        const where = `${a.meta.id}/${o.id}`;
        const f = flagAt(a, o.x, o.y);
        expect(f & TILE_FLAGS.SOLID, where).toBe(0);
        expect(f & TILE_FLAGS.WATER, where).toBe(0);
        expect(keyAt(a, o.x, o.y), where).not.toBe('brine');
        expect(
          a.objects.filter((x) => x.x === o.x && x.y === o.y),
          where,
        ).toHaveLength(1);
        expect(
          placed.some((p) => p.x === o.x && p.y === o.y && (p.npc ?? '') !== o.id),
          where,
        ).toBe(false);
        const near = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].some(([dx = 0, dy = 0]) => reached.has((o.y + dy) * a.width + o.x + dx));
        expect(near, `${where} cannot be reached`).toBe(true);
      }
    }
  });
});
