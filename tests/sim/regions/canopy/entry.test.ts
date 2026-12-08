/**
 * The Canopy Ruins' entry (track ENTRY-canopy): the hub's south arch opens into Mossgate, a
 * friendly gate village with no hall and no wild grass, its mending house a few steps from the arch;
 * every Canopy town has a mending house (the healer inside) and a store (the clerk at a counter
 * inside), two people with tips in each, and at least six townsfolk; every route has a traveller with tips; the region
 * intro (title card, greeter, first goal) plays once on the first entry; and every line in the
 * region's towns and scenes keeps to short boxes (at most two lines) that pass the tone lint and
 * the name scan.
 */
import { describe, expect, it } from 'vitest';
import { mendingHouseId, SERVICE_DOOR, storeId } from '../../../../content/_lib/services';
import { TOWN_HEAL_COMMAND, type TownTrigger } from '../../../../content/_lib/townsfolk';
import { CANOPY_AREAS, CANOPY_REGION } from '../../../../content/regions/canopy/region';
import {
  CANOPY_INTRO_FLAG,
  CANOPY_SCENES,
  CANOPY_TITLE_CARD,
  canopyStoryTriggers,
} from '../../../../content/regions/canopy/story';
import { CANOPY_PLACEMENTS } from '../../../../content/regions/canopy/trainers/placements';
import {
  CANOPY_GIFT_FOLK,
  CANOPY_LESSON_FOLK,
  CANOPY_QUEST_FOLK,
  CANOPY_STORY_FOLK,
  CANOPY_TOWNSFOLK,
  CANOPY_TRIGGERS,
} from '../../../../content/regions/canopy/world/scripts';
import { STORY_BANNED_WORDS } from '../../../../content/story/tone';
import type { AreaId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import type { Capability } from '../../../../src/contracts/world';
import { lintScriptTone, sayBoxes, walkScript } from '../../../../src/engine/story';
import { type CompiledArea, TILE_FLAGS } from '../../../../src/engine/world/format';
import { floodFill } from '../../../../src/engine/world/validate/reach';
import { regionPack } from '../../../../src/game/campaign/regions';
import { loadDenylist, scanText } from '../../../../tools/namescan/scan.mjs';
import { allAreas } from '../../world/allAreas';

const areas = allAreas();
const area = (id: string): CompiledArea => {
  const a = areas.get(id as AreaId);
  if (!a) throw new Error(`no area ${id}`);
  return a;
};
const ALL_CAPS = new Set<Capability>(['water', 'climb', 'light', 'sand', 'dig']);
const TOWNS = CANOPY_AREAS.filter((id) => ['town', 'venue'].includes(area(id).meta.kind));
const ROUTES = CANOPY_AREAS.filter((id) => area(id).meta.kind === 'route');
const pack = regionPack('canopy');
const story = canopyStoryTriggers();
const trainerTiles = new Set(
  CANOPY_PLACEMENTS.filter((p) => p.x !== undefined).map((p) => `${p.areaId}:${p.x},${p.y}`),
);
const STRICT = { banned: STORY_BANNED_WORDS, maxBoxLines: 2 };
const deny = loadDenylist();

/** The tiles reached in an area from the hub gate with every capability. */
function reachedIn(id: string): Set<number> {
  const campus = area('campus');
  const r = floodFill(
    { areaId: campus.meta.id, x: campus.spawn.x, y: campus.spawn.y },
    areas,
    ALL_CAPS,
    () => true,
  );
  return r.get(id as AreaId) ?? new Set<number>();
}
const talkable = (a: CompiledArea, reached: Set<number>, x: number, y: number) =>
  [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ].some(([dx = 0, dy = 0]) => reached.has((y + dy) * a.width + x + dx));

/** Every townsfolk trigger, with the living NPCs of track NPC-REGION. */
const ALL_FOLK = [...CANOPY_TOWNSFOLK, ...CANOPY_GIFT_FOLK, ...CANOPY_LESSON_FOLK, ...CANOPY_QUEST_FOLK];
const townsfolkIn = (id: string) => ALL_FOLK.filter((t) => t.areaId === id);

describe('the gate village', () => {
  const moss = area('mossgate');

  it('is where the hub’s south arch and the region’s hub area lead', () => {
    const arch = area('campus').warps.find((w) => w.id === 'canopy-arch');
    expect(arch?.to.areaId).toBe('mossgate');
    const gate = area('campus').gates.find((g) => g.leadsTo === 'canopy');
    expect(gate?.to.areaId).toBe('mossgate');
    expect(CANOPY_REGION.hubArea).toBe('mossgate');
    expect(CANOPY_AREAS[0]).toBe('mossgate');
    expect(moss.meta.kind).toBe('town');
  });

  it('holds no hall and no wild grass, and its trail runs on into Rootfall', () => {
    expect(moss.warps.every((w) => !w.to.areaId.endsWith('-hall'))).toBe(true);
    expect(moss.flags.some((f) => (f & TILE_FLAGS.ENCOUNTER) !== 0)).toBe(false);
    expect(moss.habitats).toEqual([]);
    expect(moss.seams.map((s) => s.areaId)).toEqual(['rootfall']);
    // Rootfall no longer opens on the hub: its west edge is the seam from Mossgate.
    expect(area('rootfall').warps.some((w) => w.to.areaId === 'campus')).toBe(false);
    expect(area('rootfall').seams.map((s) => s.areaId)).toContain('mossgate');
  });

  it('puts its mending house a few steps from the arch, with a sign by the door', () => {
    const door = moss.warps.find((w) => w.id === SERVICE_DOOR.care);
    const arrive = moss.warps.find((w) => w.id === 'hub-gate');
    if (!door || !arrive) throw new Error('no mending door or hub gate');
    // The front step is at most ten steps from where the player arrives.
    expect(Math.abs(door.x - moss.spawn.x) + Math.abs(door.y + 1 - moss.spawn.y)).toBeLessThanOrEqual(10);
    const sign = moss.objects.find((o) => o.kind === 'sign' && o.id === 'mending-house-sign');
    expect(sign).toBeDefined();
    expect(Math.abs((sign?.x ?? 99) - door.x) + Math.abs((sign?.y ?? 99) - door.y)).toBeLessThanOrEqual(3);
    // The only doors past the arch lead into its own mending house and store.
    expect(
      moss.warps
        .filter((w) => w.to.areaId !== 'campus')
        .map((w) => w.to.areaId)
        .sort(),
    ).toEqual([mendingHouseId('mossgate'), storeId('mossgate')]);
  });

  it('keeps the halls where they were (hall order is another track’s)', () => {
    expect(area('rootfall').warps.some((w) => w.to.areaId === 'rootfall-hall')).toBe(true);
    expect(CANOPY_REGION.hallIds[0]).toBe('canopy-rootfall');
  });
});

describe('Canopy towns', () => {
  for (const id of TOWNS)
    describe(id, () => {
      const a = area(id);
      const here = townsfolkIn(id);
      const reached = reachedIn(id);
      const npcs = a.objects.filter((o) => o.kind === 'npc');

      it('has a mending house with the healer inside, who heals and sets the respawn there', () => {
        const inside = mendingHouseId(id);
        expect(a.warps.find((w) => w.id === SERVICE_DOOR.care)?.to.areaId).toBe(inside);
        expect(here.filter((t) => t.role === 'healer')).toEqual([]);
        expect(
          npcs.some((n) => /-healer$/.test(n.id)),
          'no healer outdoors',
        ).toBe(false);
        const healers = CANOPY_TOWNSFOLK.filter((t) => t.areaId === inside && t.role === 'healer');
        expect(healers.length).toBe(1);
        for (const h of healers) {
          expect(h.script.some((c) => c.cmd === TOWN_HEAL_COMMAND)).toBe(true);
          expect(h.script.some((c) => c.cmd === 'setRespawn' && c.area === inside)).toBe(true);
        }
        expect(a.objects.some((o) => o.kind === 'sign' && o.id === 'mending-house-sign')).toBe(true);
      });

      it('has a store with the clerk at a counter inside', () => {
        const inside = storeId(id);
        expect(a.warps.find((w) => w.id === SERVICE_DOOR.store)?.to.areaId).toBe(inside);
        expect(here.filter((t) => t.role === 'shop')).toEqual([]);
        const shops = CANOPY_TOWNSFOLK.filter((t) => t.areaId === inside && t.role === 'shop');
        expect(shops.length).toBe(1);
        const store = area(inside);
        for (const s of shops) {
          expect(s.script.some((c) => c.cmd === 'shop' && c.shop === id)).toBe(true);
          const o = store.objects.find((n) => n.kind === 'npc' && n.id === s.target);
          if (!o) throw new Error(`no clerk ${s.target}`);
          const counter = [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].some(
            ([dx = 0, dy = 0]) =>
              store.tiles[store.ground[(o.y + dy) * store.width + o.x + dx] ?? -1]?.key === 'counter',
          );
          expect(counter, `${s.target} stands at a counter`).toBe(true);
        }
      });

      it('has two people with tips in its mending house and two in its store', () => {
        for (const inside of [mendingHouseId(id), storeId(id)]) {
          const room = area(inside);
          const folk = CANOPY_TOWNSFOLK.filter((t) => t.areaId === inside && t.role === 'townsfolk');
          expect(folk.length, inside).toBe(2);
          for (const t of folk)
            expect(
              room.objects.some((o) => o.kind === 'npc' && o.id === t.target),
              t.id,
            ).toBe(true);
        }
      });

      it('has at least six townsfolk with lines', () => {
        expect(here.filter((t) => t.role === 'townsfolk').length).toBeGreaterThanOrEqual(6);
      });

      it('stands every person and sign on a walkable dry tile, reachable, on a tile of its own', () => {
        const seen = new Set<string>();
        for (const o of a.objects) {
          const f = a.flags[o.y * a.width + o.x] ?? 0;
          if (o.kind === 'npc' || o.kind === 'sign') {
            expect(f & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER), `${o.id} on a solid or water tile`).toBe(0);
            expect(talkable(a, reached, o.x, o.y), `${o.id} cannot be reached`).toBe(true);
          }
          const key = `${o.x},${o.y}`;
          expect(seen.has(key), `${o.id} shares a tile`).toBe(false);
          seen.add(key);
          expect(trainerTiles.has(`${id}:${key}`), `${o.id} stands on a trainer`).toBe(false);
        }
      });
    });

  it('gives every person in a town or on a route something to say', () => {
    const spoken = new Set(
      [...(pack?.triggers ?? []), ...story].flatMap((t) =>
        t.on === 'interact' ? [`${t.areaId}:${(t as { target: string }).target}`] : [],
      ),
    );
    const things = new Set(['survey-tent', 'loom-inscription']);
    for (const id of [...TOWNS, ...ROUTES])
      for (const o of area(id).objects)
        if (o.kind === 'npc' && !things.has(o.id))
          expect(spoken.has(`${id}:${o.id}`), `${id}: ${o.id}`).toBe(true);
  });

  it('answers each town person once (a story person only when their scene cannot play)', () => {
    const ids = [...ALL_FOLK, ...CANOPY_TRIGGERS].map((t) => `${t.areaId}:${t.target}`);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of CANOPY_STORY_FOLK) {
      expect(ids).not.toContain(`${t.areaId}:${t.target}`);
      const scene = story.find((s) => s.on === 'interact' && s.areaId === t.areaId && s.target === t.target);
      expect(scene, t.id).toBeDefined();
    }
  });
});

describe('Canopy routes', () => {
  it('has a traveller with tips on every route', () => {
    for (const id of ROUTES) {
      const folk = townsfolkIn(id);
      expect(folk.length, id).toBeGreaterThanOrEqual(1);
      const reached = reachedIn(id);
      const a = area(id);
      for (const t of folk) {
        const o = a.objects.find((x) => x.id === t.target);
        expect(o, t.id).toBeDefined();
        if (!o) continue;
        expect(
          (a.flags[o.y * a.width + o.x] ?? 0) & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER | TILE_FLAGS.ENCOUNTER),
        ).toBe(0);
        expect(talkable(a, reached, o.x, o.y), t.id).toBe(true);
        expect(trainerTiles.has(`${id}:${o.x},${o.y}`)).toBe(false);
      }
    }
  });
});

describe('the region intro', () => {
  const arrival = story.find((t) => t.id === 'story-canopy-arrival');
  const scene = CANOPY_SCENES.find((s) => s.id === 'canopy-arrival');

  it('plays on entering Mossgate, once', () => {
    expect(arrival?.on).toBe('enterArea');
    expect(arrival && 'areaId' in arrival ? arrival.areaId : null).toBe('mossgate');
    expect(arrival?.when).toContain('!canopy-arrival-seen');
  });

  it('opens with a fade to a title card behind its own flag, then the greeter walks up', () => {
    const body = (arrival?.script[0]?.then as EventCmd[] | undefined) ?? [];
    const intro = body[0];
    expect(intro?.cmd).toBe('if');
    expect(intro?.when).toBe(`!${CANOPY_INTRO_FLAG}`);
    const opening = (intro?.then as EventCmd[] | undefined) ?? [];
    const cmds = opening.map((c) => c.cmd);
    expect(cmds.slice(0, 4)).toEqual(['wait', 'fade', 'say', 'fade']);
    expect(cmds).toContain('setFlag');
    const card = opening[2];
    expect(card?.speaker).toBe(CANOPY_TITLE_CARD.title);
    expect(card?.lines).toEqual([CANOPY_TITLE_CARD.line]);
    // The greeter stands in Mossgate and walks, over open ground, to the tile beside the arrival point.
    const moss = area('mossgate');
    const fenn = moss.objects.find((o) => o.id === 'ranger-fenn');
    expect(fenn).toBeDefined();
    const walk = opening.find((c) => c.cmd === 'moveActor');
    expect(walk?.actor).toBe('ranger-fenn');
    let { x, y } = fenn ?? { x: 0, y: 0 };
    const path = (walk?.path as string[] | undefined) ?? [];
    expect(path.length).toBeGreaterThan(0);
    for (const d of path) {
      x += d === 'left' ? -1 : d === 'right' ? 1 : 0;
      y += d === 'up' ? -1 : d === 'down' ? 1 : 0;
      expect(moss.flags[y * moss.width + x] ?? 1).toBe(0);
    }
    const arrive = moss.warps.find((w) => w.id === 'hub-gate');
    expect(arrive).toBeDefined();
    expect(Math.abs(x - ((arrive?.x ?? 0) + 1)) + Math.abs(y - (arrive?.y ?? 0))).toBe(1);
  });

  it('greets in four to six short boxes: the region, the trouble, the healer, the first hall, the goal', () => {
    const top = (scene?.script ?? []).filter((c) => c.cmd === 'say');
    // Plus the reputation-tier greeting before them.
    expect(top.length + 1).toBeGreaterThanOrEqual(4);
    expect(top.length + 1).toBeLessThanOrEqual(6);
    const text = top.map((c) => (c.lines as string[]).join(' ')).join('\n');
    expect(text).toMatch(/ruin/i);
    expect(text).toMatch(/migration/);
    expect(text).toMatch(/red roof/);
    expect(text).toMatch(/mending house/);
    expect(text).toMatch(/Rootfall/);
    expect(text).toMatch(/Bug and Grass/);
    expect(top.at(-1)?.lines?.toString()).toMatch(/^So: head east to Rootfall/);
  });
});

describe('Canopy lines', () => {
  it('keeps every town, route and scene box to two lines and passes the tone lint', () => {
    for (const t of [...ALL_FOLK, ...CANOPY_TRIGGERS, ...CANOPY_STORY_FOLK])
      expect(lintScriptTone(t.script, STRICT), t.id).toEqual([]);
    for (const s of CANOPY_SCENES) expect(lintScriptTone(s.script, STRICT), s.id).toEqual([]);
  });

  // A crest (`hall-canopy-<hall>-won`) counts as the region's own flag (NPC-CORE house rules).
  it('passes the name scan, and story branches read only the region’s own flags and crests', () => {
    const all: { id: string; script: readonly EventCmd[] }[] = [
      ...ALL_FOLK,
      ...CANOPY_TRIGGERS,
      ...CANOPY_STORY_FOLK,
    ];
    for (const t of all) {
      expect(scanText(JSON.stringify(t.script), deny), t.id).toEqual([]);
      walkScript(t.script, (c) => {
        if (c.cmd !== 'if') return;
        for (const f of String(c.when)
          .split(/[^a-z0-9-]+/)
          .filter(Boolean))
          expect(f, t.id).toMatch(/^(canopy-|hall-canopy-[a-z]+-won$)/);
      });
    }
    for (const t of CANOPY_STORY_FOLK)
      for (const f of t.when.split(/[^a-z0-9-]+/).filter(Boolean)) expect(f).toMatch(/^canopy-/);
    expect(sayBoxes(CANOPY_TOWNSFOLK.flatMap((t: TownTrigger) => [...t.script])).length).toBeGreaterThan(80);
  });
});
