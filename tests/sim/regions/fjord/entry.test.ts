/**
 * The Fjord Isles' way in (track ENTRY-fjord): the hub's arch opens on Gullwick, a friendly gate
 * village with no hall and no wild grass; every Fjord town has a mending house (the healer inside)
 * and a store (the clerk at a counter inside), track WD-fjord, and at least six townsfolk, each standing on a walkable, reachable tile; and the region intro
 * plays once, on the first walk in: a title card, the gatekeeper's 4–6 short boxes and a goal.
 */
import { describe, expect, it } from 'vitest';
import { mendingHouseId, SERVICE_DOOR, storeId } from '../../../../content/_lib/services';
import { TOWN_HEAL_COMMAND, type TownTrigger } from '../../../../content/_lib/townsfolk';
import {
  FJORD_HALL_BUILDINGS,
  FJORD_REGION,
  FJORD_SERVICE_TOWNS,
} from '../../../../content/regions/fjord/region';
import { fjordStoryTriggers } from '../../../../content/regions/fjord/story';
import {
  FJORD_INTRO_FLAG,
  FJORD_INTRO_SCRIPT,
  FJORD_INTRO_TRIGGER,
  FJORD_NPC_LIFE,
  FJORD_QUEST_FOLK,
  FJORD_TOWNSFOLK,
} from '../../../../content/regions/fjord/world/scripts';
import { STORY_BANNED_WORDS } from '../../../../content/story/tone';
import type { AreaId, FlagId, RegionId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import type { Capability, FlagState } from '../../../../src/contracts/world';
import { type EventRuntime, ScriptEngine, type TriggerDef } from '../../../../src/engine/script';
import { lintScriptTone } from '../../../../src/engine/story/tone';
import { type CompiledArea, TILE_FLAGS } from '../../../../src/engine/world/format';
import { floodFill } from '../../../../src/engine/world/validate/reach';
import { regionPacks } from '../../../../src/game/campaign/regions';
import { allAreas } from '../../world/allAreas';

const GATE = 'gullwick';
const TOWNS = FJORD_SERVICE_TOWNS;
const ALL_CAPS = new Set<Capability>(['water', 'climb', 'light', 'dive', 'dig', 'sand']);
/** New lines are held to two lines a box (the tone lint allows three). */
/** A town may also react to the region's own crests (`hall-<id>-won`, track NPC-CORE). */
const CREST_FLAGS = new Set(FJORD_HALL_BUILDINGS.map((h) => `hall-${h.hall}-won`));
const BOX = { banned: STORY_BANNED_WORDS, maxBoxLines: 2 };

const areas = allAreas();
const area = (id: string): CompiledArea => {
  const a = areas.get(id as AreaId);
  if (!a) throw new Error(`no area ${id}`);
  return a;
};
const tileHas = (a: CompiledArea, x: number, y: number, flag: number) =>
  ((a.flags[y * a.width + x] ?? 0) & flag) !== 0;

describe('the way into the Fjord Isles', () => {
  it('takes the hub’s north-west arch to Gullwick, the region’s hub area', () => {
    expect(FJORD_REGION.hubArea).toBe(GATE);
    const campus = area('campus');
    const arch = campus.warps.find((w) => w.id === 'fjord-arch');
    expect(arch?.to.areaId).toBe(GATE);
    const gate = area(GATE).warps.find((w) => w.id === 'hub-gate');
    expect(gate?.to).toMatchObject({ areaId: 'campus', warpId: 'fjord-arch' });
  });

  it('makes Gullwick a town with no hall, no wild grass and no habitat', () => {
    const g = area(GATE);
    expect(g.meta.kind).toBe('town');
    for (const w of g.warps) expect(area(w.to.areaId).meta.kind, w.id).not.toBe('hall');
    expect(g.habitats).toEqual([]);
    for (let i = 0; i < g.flags.length; i++) expect((g.flags[i] ?? 0) & TILE_FLAGS.ENCOUNTER).toBe(0);
  });

  it('walks from Gullwick into Harrowhaven with no item', () => {
    const g = area(GATE);
    const reached = floodFill(
      { areaId: GATE as AreaId, x: g.spawn.x, y: g.spawn.y },
      areas,
      new Set(),
      (a) => a.meta.regionId === 'fjord',
    );
    expect(reached.has('harrowhaven' as AreaId)).toBe(true);
  });
});

const pack = regionPacks().get('fjord' as RegionId);
const triggers = pack?.triggers ?? [];
const trainerIds = new Set((pack?.placements ?? []).map((p) => p.trainerId as string));

describe('Fjord towns', () => {
  it('loads every town trigger through the region pack', () => {
    const loaded = new Set(triggers.map((t) => t.id));
    for (const t of FJORD_TOWNSFOLK) expect(loaded.has(t.id), t.id).toBe(true);
  });

  for (const id of TOWNS)
    describe(id, () => {
      const a = area(id);
      const npcs = a.objects.filter((o) => o.kind === 'npc');
      const here = triggers.filter((t) => t.areaId === id);
      const town = [...FJORD_TOWNSFOLK, ...FJORD_NPC_LIFE, ...FJORD_QUEST_FOLK].filter(
        (t) => t.areaId === id,
      ) as TownTrigger[];
      const reached =
        floodFill(
          { areaId: id as AreaId, x: a.spawn.x, y: a.spawn.y },
          areas,
          ALL_CAPS,
          (x) => x.meta.regionId === 'fjord',
        ).get(id as AreaId) ?? new Set<number>();
      const talkable = (x: number, y: number) =>
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].some(([dx = 0, dy = 0]) => reached.has((y + dy) * a.width + x + dx));

      it('has a mending house with the healer inside, who heals and sets the respawn there', () => {
        const inside = mendingHouseId(id);
        expect(a.warps.find((w) => w.id === SERVICE_DOOR.care)?.to.areaId).toBe(inside);
        expect(here.filter((t) => t.role === 'healer')).toEqual([]);
        const healers = FJORD_TOWNSFOLK.filter((t) => t.areaId === inside && t.role === 'healer');
        expect(healers.length).toBe(1);
        for (const h of healers) {
          expect(h.script.some((c) => c.cmd === TOWN_HEAL_COMMAND)).toBe(true);
          expect(h.script.some((c) => c.cmd === 'setRespawn' && c.area === inside)).toBe(true);
        }
        // Two visitors with tips (owner direction v0.62).
        expect(FJORD_TOWNSFOLK.filter((t) => t.areaId === inside && t.role === 'townsfolk').length).toBe(2);
      });

      it('has a store with the clerk at a counter inside, and two customers with tips', () => {
        const inside = storeId(id);
        expect(a.warps.find((w) => w.id === SERVICE_DOOR.store)?.to.areaId).toBe(inside);
        expect(here.filter((t) => t.role === 'shop')).toEqual([]);
        const shops = FJORD_TOWNSFOLK.filter((t) => t.areaId === inside && t.role === 'shop');
        expect(shops.length).toBe(1);
        const store = area(inside);
        for (const s of shops) {
          expect(s.script.some((c) => c.cmd === 'shop' && c.shop === id)).toBe(true);
          const o = store.objects.find((n) => n.kind === 'npc' && n.id === s.target);
          expect(o, s.target).toBeDefined();
          if (!o) continue;
          const atCounter = [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].some(
            ([dx = 0, dy = 0]) =>
              store.tiles[store.ground[(o.y + dy) * store.width + o.x + dx] ?? -1]?.key === 'counter',
          );
          expect(atCounter, `${s.target} at a counter`).toBe(true);
        }
        const folk = FJORD_TOWNSFOLK.filter((t) => t.areaId === inside && t.role === 'townsfolk');
        expect(folk.length).toBe(2);
        for (const f of folk)
          expect(
            store.objects.some((n) => n.kind === 'npc' && n.id === f.target),
            f.target,
          ).toBe(true);
      });

      it('has at least six townsfolk and three signs', () => {
        expect(town.filter((t) => t.role === 'townsfolk').length).toBeGreaterThanOrEqual(6);
        expect(a.objects.filter((o) => o.kind === 'sign').length).toBeGreaterThanOrEqual(3);
      });

      it('puts every person on a walkable dry tile the player can reach, with something to say', () => {
        const spoken = new Set(here.map((t) => t.target as string));
        for (const n of npcs) {
          expect(tileHas(a, n.x, n.y, TILE_FLAGS.SOLID), `${n.id} on a wall`).toBe(false);
          expect(tileHas(a, n.x, n.y, TILE_FLAGS.WATER), `${n.id} on water`).toBe(false);
          expect(talkable(n.x, n.y), `${n.id} cannot be reached`).toBe(true);
          if (!trainerIds.has(n.id)) expect(spoken.has(n.id), `${n.id} has no lines`).toBe(true);
        }
        for (const s of a.objects.filter((o) => o.kind === 'sign'))
          expect(talkable(s.x, s.y), `${s.id} cannot be read`).toBe(true);
        const tiles = a.objects.map((o) => `${o.x},${o.y}`);
        expect(new Set(tiles).size, 'two objects share a tile').toBe(tiles.length);
      });

      it('speaks in short boxes that pass the tone lint and read only Fjord flags and crests', () => {
        for (const t of town) {
          expect(lintScriptTone(t.script, BOX), t.id).toEqual([]);
          const flags = JSON.stringify(t.script).match(/"when":"([^"]*)"/g) ?? [];
          for (const w of flags)
            for (const f of w
              .slice(8, -1)
              .split(/[^a-z0-9-]+/)
              .filter(Boolean))
              expect(f.startsWith('fjord-') || CREST_FLAGS.has(f), `${t.id} reads ${f}`).toBe(true);
        }
      });
    });
});

describe('Fjord mending houses and stores (track WD-fjord)', () => {
  for (const id of TOWNS)
    for (const inside of [mendingHouseId(id), storeId(id)])
      it(`${inside}: everyone inside stands on the floor, can be reached and speaks in short boxes`, () => {
        const room = area(inside);
        expect(room.meta.kind).toBe('interior');
        const reached =
          floodFill(
            { areaId: inside as AreaId, x: room.spawn.x, y: room.spawn.y },
            areas,
            ALL_CAPS,
            (x) => x.meta.id === inside,
          ).get(inside as AreaId) ?? new Set<number>();
        const people = FJORD_TOWNSFOLK.filter((t) => t.areaId === inside);
        const npcs = room.objects.filter((o) => o.kind === 'npc');
        expect(new Set(npcs.map((n) => n.id))).toEqual(new Set(people.map((t) => t.target)));
        for (const n of npcs) {
          expect(tileHas(room, n.x, n.y, TILE_FLAGS.SOLID), `${n.id} in a wall`).toBe(false);
          const near = [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].some(([dx = 0, dy = 0]) => reached.has((n.y + dy) * room.width + n.x + dx));
          expect(near, `${n.id} cannot be reached`).toBe(true);
        }
        for (const t of people) expect(lintScriptTone(t.script, BOX), t.id).toEqual([]);
        const tiles = room.objects.map((o) => `${o.x},${o.y}`);
        expect(new Set(tiles).size, 'two objects share a tile').toBe(tiles.length);
      });

  it('puts Gullwick’s mending house a short walk from the arch, with its sign by the door', () => {
    const g = area(GATE);
    const door = g.warps.find((w) => w.id === SERVICE_DOOR.care);
    if (!door) throw new Error('no mending house door in Gullwick');
    // At most 12 steps (straight-line, in tiles) from where the arch puts the player.
    expect(Math.abs(door.x - g.spawn.x) + Math.abs(door.y - g.spawn.y)).toBeLessThanOrEqual(12);
    const sign = g.objects.find((o) => o.kind === 'sign' && o.id === 'mending-house-sign');
    expect(sign).toBeDefined();
    if (sign) expect(Math.abs(sign.x - door.x) + Math.abs(sign.y - door.y)).toBeLessThanOrEqual(2);
    // The intro tells the player where it is.
    const said = FJORD_INTRO_SCRIPT.filter((c) => c.cmd === 'say')
      .map((c) => (c.lines as string[]).join(' '))
      .join(' ');
    expect(said).toMatch(/red-roofed house/);
  });
});

describe('the Fjord Isles intro', () => {
  const says = FJORD_INTRO_SCRIPT.filter((c) => c.cmd === 'say');
  const greeter = says.filter((c) => typeof c.speaker === 'string');

  it('opens on a title card with the region’s name, faded from black', () => {
    expect(FJORD_INTRO_SCRIPT[0]).toMatchObject({ cmd: 'fade', to: 'out' });
    const card = FJORD_INTRO_SCRIPT[1];
    expect(card?.cmd).toBe('say');
    expect(card?.speaker).toBeUndefined();
    expect((card?.lines as string[] | undefined)?.[0]).toBe('The Fjord Isles.');
    expect(FJORD_INTRO_SCRIPT[2]).toMatchObject({ cmd: 'fade', to: 'in' });
  });

  it('has the gatekeeper speak 4–6 boxes of at most two lines, then a goal', () => {
    expect(greeter.length).toBeGreaterThanOrEqual(4);
    expect(greeter.length).toBeLessThanOrEqual(6);
    expect(lintScriptTone(FJORD_INTRO_SCRIPT as EventCmd[], BOX)).toEqual([]);
    const text = greeter.map((c) => (c.lines as string[]).join(' ')).join(' ');
    expect(text).toMatch(/lighthouse/i); // the trouble now
    expect(text).toMatch(/mender/i); // the healer
    expect(text).toMatch(/first hall/i); // the first hall and its types
    const goal = says.at(-1);
    expect(goal?.speaker).toBeUndefined();
    expect(((goal?.lines as string[] | undefined) ?? []).join(' ')).toMatch(/^New goal: .*Harrowhaven/);
  });

  it('runs once, on entering Gullwick, through the game’s story triggers', async () => {
    const t = fjordStoryTriggers().find((x) => x.id === FJORD_INTRO_TRIGGER.id);
    expect(t).toMatchObject({ on: 'enterArea', areaId: GATE });
    const said: string[] = [];
    const runtime = new Proxy(
      { say: async (_s: string | undefined, lines: readonly string[]) => void said.push(lines.join(' ')) },
      { get: (o, k) => (k in o ? o[k as keyof typeof o] : async () => undefined) },
    ) as unknown as EventRuntime;
    const flags: FlagState = {};
    const engine = new ScriptEngine({ runtime, flags, quests: {}, triggers: [t as unknown as TriggerDef] });
    engine.enterArea(GATE as AreaId);
    await engine.idle();
    const first = said.length;
    expect(first).toBe(says.length);
    engine.enterArea(GATE as AreaId);
    await engine.idle();
    expect(said.length).toBe(first);
    expect(engine.state.flags[FJORD_INTRO_FLAG as FlagId]).toBe(true);
  });
});
