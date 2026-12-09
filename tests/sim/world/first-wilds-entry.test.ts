/**
 * The First Wilds entry (track ENTRY-first-wilds): the hub's arch opens into Wayhearth, a
 * friendly gate village with a mending house by the gate, a store and people with lines, no hall
 * and no wild grass; every town in the region has a mending house with a healer inside, a store
 * with a clerk inside (track WD-first-wilds) and at least six townsfolk; every route
 * has a traveller with tips; nobody stands on water or a wall; and the region intro (a title
 * card, then the gate warden's short boxes and the first goal) plays once on first entry.
 */
import { describe, expect, it } from 'vitest';
import { mendingHouseId, SERVICE_DOOR, storeId } from '../../../content/_lib/services';
import type { TownTrigger } from '../../../content/_lib/townsfolk';
import { FIRST_WILDS_REGION } from '../../../content/regions/first-wilds/region';
import { firstWildsStoryTriggers } from '../../../content/regions/first-wilds/story';
import {
  FIRST_WILDS_FIRST_GOAL,
  FIRST_WILDS_GREETER,
  FIRST_WILDS_INTRO,
  FIRST_WILDS_INTRO_BOXES,
  FIRST_WILDS_INTRO_FLAG,
  FIRST_WILDS_TOWNSFOLK,
} from '../../../content/regions/first-wilds/world/scripts';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import type { AreaId } from '../../../src/contracts/ids';
import type { FlagState } from '../../../src/contracts/world';
import { type EventRuntime, ScriptEngine, type TriggerDef } from '../../../src/engine/script';
import { lintScriptTone } from '../../../src/engine/story';
import { type CompiledArea, TILE_FLAGS } from '../../../src/engine/world/format';
import { regionPacks } from '../../../src/game/campaign/regions';
import { allAreas } from './allAreas';

const areas = allAreas();
const area = (id: string): CompiledArea => {
  const a = areas.get(id as AreaId);
  if (!a) throw new Error(`no area ${id}`);
  return a;
};
const own = () => [...areas.values()].filter((a) => a.meta.regionId === 'first-wilds');
const flagsAt = (a: CompiledArea, x: number, y: number) => a.flags[y * a.width + x] ?? 0;

const GATE = 'wayhearth';
const TOWNS = ['wayhearth', 'emberroot', 'stonecircle', 'mirror-lake', 'reedmouth', 'rootgather'];
const ROUTES = [
  'cinderfall-road',
  'dawnstep-plain',
  'rimewind-pass',
  'glacier-steps',
  'redrock-mesa',
  'brackwater-estuary',
  'greatroot-fringe',
  'heartwood',
];

/**
 * The people of an area: every interact trigger of the region pack (track TOWNLIFE-CORE, at
 * TOWNLIFE-first-wilds' request: quest givers exported apart from `FIRST_WILDS_TOWNSFOLK` count
 * too), with `FIRST_WILDS_TOWNSFOLK` kept for a pack that has not loaded.
 */
const regionFolk = (): readonly TownTrigger[] => {
  const pack = regionPacks().get('first-wilds' as never);
  const all = (pack?.triggers ?? []) as unknown as TownTrigger[];
  const ids = new Set(all.map((t) => t.id));
  return [...all, ...FIRST_WILDS_TOWNSFOLK.filter((t) => !ids.has(t.id))];
};
const folkIn = (id: string, role?: TownTrigger['role']) =>
  regionFolk().filter((t) => t.areaId === id && (role === undefined || t.role === role));

describe('the First Wilds gate village', () => {
  it('is where the hub arch and the region gate lead, and the region’s arrival town', () => {
    const campus = area('campus');
    expect(campus.warps.find((w) => w.id === 'first-wilds-arch')?.to.areaId).toBe(GATE);
    expect(campus.gates.find((g) => g.leadsTo === 'first-wilds')?.to.areaId).toBe(GATE);
    expect(FIRST_WILDS_REGION.hubArea).toBe(GATE);
    // Emberroot keeps its hall but no longer opens on the hub.
    expect(area('emberroot').warps.some((w) => w.to.areaId === 'campus')).toBe(false);
    expect(area('emberroot').gates).toEqual([]);
  });

  it('is a town with no hall and no wild grass, joined to Emberroot by the road', () => {
    const a = area(GATE);
    expect(a.meta.kind).toBe('town');
    expect(a.warps.some((w) => w.to.areaId.endsWith('-hall'))).toBe(false);
    expect(a.habitats).toEqual([]);
    for (let i = 0; i < a.flags.length; i++) expect((a.flags[i] ?? 0) & TILE_FLAGS.ENCOUNTER).toBe(0);
    expect(a.seams.map((s) => s.areaId)).toEqual(['emberroot']);
  });

  it('has a mending house, a store and at least six townsfolk', () => {
    expect(folkIn(GATE, 'healer')).toEqual([]);
    expect(folkIn(GATE, 'shop')).toEqual([]);
    expect(folkIn(mendingHouseId(GATE), 'healer')).toHaveLength(1);
    expect(folkIn(storeId(GATE), 'shop')).toHaveLength(1);
    expect(folkIn(GATE, 'townsfolk').length).toBeGreaterThanOrEqual(6);
  });

  it('puts the mending house door a short walk from the arch, with its sign in front', () => {
    const a = area(GATE);
    const door = a.warps.find((w) => w.id === SERVICE_DOOR.care);
    expect(door?.to.areaId).toBe(mendingHouseId(GATE));
    if (!door) return;
    // Within a dozen steps of where the arch drops the player, in the same screen.
    expect(Math.abs(door.x - a.spawn.x) + Math.abs(door.y + 1 - a.spawn.y)).toBeLessThanOrEqual(12);
    const sign = a.objects.find((o) => o.kind === 'sign' && o.id === 'mending-house-sign');
    expect(sign && Math.abs(sign.x - door.x) + Math.abs(sign.y - door.y)).toBeLessThanOrEqual(2);
  });

  it('has townsfolk who say where the mending house, the wild Kindrels and the first hall are', () => {
    const text = JSON.stringify(folkIn(GATE, 'townsfolk').map((t) => t.script)).toLowerCase();
    expect(text).toContain('mending house');
    expect(text).toContain('red roof');
    expect(text).toContain('cinderfall road');
    expect(text).toContain('emberroot');
    expect(text).toContain('fire');
    expect(text).toContain('fleet');
  });
});

describe('every First Wilds town and route', () => {
  for (const id of TOWNS)
    it(`${id} has a mending house, a store and six or more townsfolk`, () => {
      expect(folkIn(mendingHouseId(id), 'healer').length, id).toBe(1);
      expect(folkIn(storeId(id), 'shop').length, id).toBe(1);
      expect(folkIn(mendingHouseId(id), 'townsfolk').length, id).toBe(2);
      expect(folkIn(id, 'townsfolk').length, id).toBeGreaterThanOrEqual(6);
    });

  for (const id of ROUTES)
    it(`${id} has a traveller with tips, and that person stands there`, () => {
      const folk = folkIn(id, 'townsfolk');
      expect(folk.length, id).toBeGreaterThanOrEqual(1);
      for (const t of folk) {
        expect(
          area(id).objects.some((o) => o.kind === 'npc' && o.id === t.target),
          t.target,
        ).toBe(true);
        expect(lintScriptTone(t.script, { banned: STORY_BANNED_WORDS }), t.id).toEqual([]);
      }
    });

  it('stands every person and trainer on a walkable tile, never on water', () => {
    const blocked = TILE_FLAGS.SOLID | TILE_FLAGS.WATER;
    for (const a of own())
      for (const o of a.objects)
        if (o.kind === 'npc') expect(flagsAt(a, o.x, o.y) & blocked, `${a.meta.id} ${o.id}`).toBe(0);
    for (const p of regionPacks().get('first-wilds')?.placements ?? []) {
      if (p.x === undefined || p.y === undefined) continue;
      expect(flagsAt(area(p.areaId), p.x, p.y) & blocked, p.trainerId).toBe(0);
    }
  });
});

describe('the First Wilds region intro', () => {
  function run(flags: FlagState) {
    const said: { speaker: string | undefined; lines: readonly string[] }[] = [];
    const cmds: string[] = [];
    const target = {
      say: async (speaker: string | undefined, lines: readonly string[]) => {
        said.push({ speaker, lines });
      },
      choose: async () => 0,
      battle: async () => 'won' as const,
    };
    const runtime = new Proxy(target, {
      get: (t, k) =>
        k in t
          ? t[k as keyof typeof t]
          : async () => {
              cmds.push(String(k));
            },
    }) as unknown as EventRuntime;
    const engine = new ScriptEngine({
      runtime,
      flags,
      quests: {},
      triggers: firstWildsStoryTriggers() as TriggerDef[],
    });
    for (const s of ['story.clue', 'story.regard', 'story.rivalSlot']) engine.registerCommand(s, () => {});
    return {
      said,
      cmds,
      enter: async () => {
        engine.enterArea(GATE);
        await engine.idle();
      },
    };
  }

  it('plays on first entry with no story flags: title card, greeter, first goal', async () => {
    const flags: FlagState = {};
    const r = run(flags);
    await r.enter();
    expect(r.cmds).toContain('fade');
    const [title, flavour, ...rest] = r.said;
    expect(title?.speaker).toBeUndefined();
    expect(title?.lines).toEqual(['THE FIRST WILDS']);
    expect(flavour?.speaker).toBeUndefined();
    expect(rest.length).toBeGreaterThanOrEqual(4);
    expect(rest.length).toBeLessThanOrEqual(7);
    expect(new Set(rest.map((b) => b.speaker)).size).toBe(1);
    expect(rest.at(-1)?.lines).toEqual(FIRST_WILDS_FIRST_GOAL);
    expect(flags[FIRST_WILDS_INTRO_FLAG as never]).toBe(true);
  });

  it('runs once', async () => {
    const flags: FlagState = {};
    const r = run(flags);
    await r.enter();
    const n = r.said.length;
    await r.enter();
    expect(r.said.length).toBe(n);
  });

  it('keeps the greeter to four to six short boxes, in plain lines', () => {
    expect(FIRST_WILDS_INTRO_BOXES.length).toBeGreaterThanOrEqual(4);
    expect(FIRST_WILDS_INTRO_BOXES.length).toBeLessThanOrEqual(6);
    for (const b of [...FIRST_WILDS_INTRO_BOXES, FIRST_WILDS_FIRST_GOAL]) {
      expect(b.length).toBeLessThanOrEqual(2);
      for (const l of b) expect([...l].length).toBeLessThanOrEqual(72);
    }
    expect(lintScriptTone(FIRST_WILDS_INTRO.script, { banned: STORY_BANNED_WORDS })).toEqual([]);
  });

  it('covers the region, its trouble, the mending house and the first hall, then names a goal', () => {
    const text = FIRST_WILDS_INTRO_BOXES.map((b) => b.join(' ')).join('\n');
    expect(text).toMatch(/Kindrels began here/);
    expect(text).toMatch(/Iron Fleet/);
    expect(text).toMatch(/mending house/);
    expect(text).toMatch(/red roof by the gate/);
    expect(text).toMatch(/hall is in Emberroot/);
    expect(text).toMatch(/Fire/);
    expect(FIRST_WILDS_FIRST_GOAL.join(' ')).toMatch(/^Head east to Emberroot/);
  });

  it('walks a greeter who stands in the gate village', () => {
    const o = area(GATE).objects.find((x) => x.id === FIRST_WILDS_GREETER);
    expect(o?.kind).toBe('npc');
    expect(FIRST_WILDS_TOWNSFOLK.some((t) => t.target === FIRST_WILDS_GREETER)).toBe(true);
  });
});
