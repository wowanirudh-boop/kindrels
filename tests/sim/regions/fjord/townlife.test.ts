/**
 * Town life in the Fjord Isles (track TOWNLIFE-fjord): the towns' own layouts, the rooms behind
 * their doors, a quest in every town (each one playable to its reward in the script engine), and
 * a scene on every route between towns.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { CREST_MANUALS } from '../../../../content/items/manual-rewards';
import {
  FJORD_ROOM_AREAS,
  FJORD_SERVICE_AREAS,
  FJORD_SERVICE_TOWNS,
} from '../../../../content/regions/fjord/region';
import { FJORD_ROUTE_SCENES, FJORD_ROUTE_TRIGGERS } from '../../../../content/regions/fjord/story/routes';
import { fjordStoryTriggers } from '../../../../content/regions/fjord/story/world';
import {
  FJORD_QUESTS,
  FJORD_ROOM_FOLK,
  FJORD_ROUTE_FOLK,
  FJORD_TOWNLIFE_FINDS,
  FJORD_TOWNLIFE_QUEST_FOLK,
  FJORD_TOWNLIFE_QUESTS,
} from '../../../../content/regions/fjord/world/scripts';
import { STORY_BANNED_WORDS } from '../../../../content/story/tone';
import type { AreaSource } from '../../../../src/contracts/area';
import type { ItemId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import type { FlagState } from '../../../../src/contracts/world';
import { type EventRuntime, ScriptEngine, type TriggerDef } from '../../../../src/engine/script';
import { lintScriptTone } from '../../../../src/engine/story/tone';
import { type CompiledArea, compileArea, inRect, TILE_FLAGS } from '../../../../src/engine/world/format';

const modules = import.meta.glob<{ AREA: AreaSource }>('../../../../content/regions/fjord/world/*.area.ts', {
  eager: true,
});
const AREAS = new Map<string, CompiledArea>();
for (const mod of Object.values(modules)) {
  const { area } = compileArea(mod.AREA);
  if (area) AREAS.set(area.meta.id, area);
}
const area = (id: string): CompiledArea => {
  const a = AREAS.get(id);
  if (!a) throw new Error(`no area ${id}`);
  return a;
};
const BOX = { banned: STORY_BANNED_WORDS, maxBoxLines: 2 };
const TOWNS = FJORD_SERVICE_TOWNS;

describe('Fjord towns have layouts of their own', () => {
  /** A town's shape: which tiles are open ground, as one string per row. */
  const mask = (a: CompiledArea) =>
    Array.from({ length: a.height }, (_, y) =>
      Array.from({ length: a.width }, (_, x) =>
        ((a.flags[y * a.width + x] ?? 0) & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER)) === 0 ? '.' : '#',
      ).join(''),
    );

  it('shares no long open street row between any two towns', () => {
    // The old template: a full-width street through the middle of every town.
    for (const id of TOWNS) {
      const rows = mask(area(id));
      const fullRows = rows.filter((r) => !r.includes('#'));
      expect(fullRows.length, `${id} has a full-width open row`).toBeLessThanOrEqual(1);
    }
  });

  it('differs from every other town in size or open-ground shape', () => {
    for (const a of TOWNS)
      for (const b of TOWNS) {
        if (a >= b) continue;
        const ma = mask(area(a));
        const mb = mask(area(b));
        if (ma.length !== mb.length || ma[0]?.length !== mb[0]?.length) continue;
        let same = 0;
        let all = 0;
        ma.forEach((r, y) => {
          for (let x = 0; x < r.length; x++) {
            all++;
            if (r[x] === mb[y]?.[x]) same++;
          }
        });
        expect(same / all, `${a} vs ${b}`).toBeLessThan(0.8);
      }
  });

  it('gives every town at least one enterable home or landmark besides its services and hall', () => {
    for (const id of TOWNS) {
      const rooms = area(id).warps.filter((w) =>
        (FJORD_ROOM_AREAS as readonly string[]).includes(w.to.areaId),
      );
      expect(rooms.length, id).toBeGreaterThanOrEqual(1);
      for (const w of rooms) {
        const room = area(w.to.areaId);
        expect(room.meta.kind).toBe('interior');
        expect(room.warps.some((x) => x.to.areaId === id && x.to.warpId === w.id)).toBe(true);
      }
    }
  });

  it('draws every mending house and store differently (size or layout)', () => {
    const shapes = FJORD_SERVICE_AREAS.map((id) => {
      const a = area(id);
      return `${a.width}x${a.height}:${[...a.ground].join(',')}`;
    });
    expect(new Set(shapes).size).toBe(shapes.length);
  });
});

describe('the people in the rooms and on the routes', () => {
  const folk = [
    ...FJORD_ROOM_FOLK,
    ...FJORD_ROUTE_FOLK,
    ...FJORD_TOWNLIFE_QUEST_FOLK,
    ...FJORD_TOWNLIFE_FINDS,
  ];

  it('stand in their areas, one trigger each, and speak in short boxes', () => {
    const ids = folk.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of folk) {
      expect(
        area(t.areaId).objects.some((o) => o.id === t.target),
        t.id,
      ).toBe(true);
      expect(lintScriptTone(t.script as EventCmd[], BOX), t.id).toEqual([]);
    }
  });

  it('give every person in a new room something to say', () => {
    const spoken = new Set(folk.map((t) => `${t.areaId}/${t.target}`));
    for (const id of FJORD_ROOM_AREAS)
      for (const o of area(id).objects.filter((x) => x.kind === 'npc'))
        expect(spoken.has(`${id}/${o.id}`), `${id}/${o.id}`).toBe(true);
  });
});

/** A world runtime that wins or catches every wild battle and records what is given. */
function fakeRuntime(given: string[], wild: 'won' | 'caught'): EventRuntime {
  const target = {
    say: async () => undefined,
    choose: async () => 0,
    battle: async () => 'won' as const,
    wildBattle: async () => wild,
    take: async () => true,
    give: async (item: string, n: number) => void given.push(`${item}×${n}`),
  };
  return new Proxy(target, {
    get: (t, k) => (k in t ? t[k as keyof typeof t] : async () => undefined),
  }) as unknown as EventRuntime;
}

describe('Fjord quests', () => {
  const towns = new Set<string>();

  it('start at least one quest in every town, from a person in the town or its rooms', () => {
    const quests = FJORD_TOWNLIFE_QUEST_FOLK.filter((t) =>
      JSON.stringify(t.script).includes('"cmd":"quest"'),
    );
    for (const t of quests) {
      const town = TOWNS.find((id) => t.areaId === id || t.areaId.startsWith(`${id}-`));
      if (town) towns.add(town);
    }
    // Harrowhaven's quest is NPC-REGION's "A word for Eirik".
    towns.add('harrowhaven');
    expect([...towns].sort()).toEqual([...TOWNS].sort());
  });

  it('reward only shop goods: no crest manual, nothing sellable', () => {
    const rewards = FJORD_TOWNLIFE_QUEST_FOLK.flatMap((t) =>
      (JSON.stringify(t.script).match(/"cmd":"give","item":"([a-z-]+)"/g) ?? []).map((m) => m.split('"')[7]),
    );
    expect(rewards.length).toBeGreaterThanOrEqual(FJORD_TOWNLIFE_QUESTS.length);
    for (const r of rewards) {
      expect(CREST_MANUALS).not.toContain(r);
      const def = CONTENT.items.get(r as ItemId);
      expect(def, r).toBeDefined();
      expect(['orb', 'healing', 'held'], r).toContain(def?.kind);
    }
  });

  /** Plays one quest: ask the giver, do the find (or set the story flags), go back. */
  async function play(questId: string, wild: 'won' | 'caught', storyFlags: string[] = []) {
    const given: string[] = [];
    const flags: FlagState = {};
    const engine = new ScriptEngine({
      runtime: fakeRuntime(given, wild),
      flags,
      quests: {},
      questDefs: FJORD_QUESTS as never,
      triggers: [...FJORD_TOWNLIFE_QUEST_FOLK, ...FJORD_TOWNLIFE_FINDS] as unknown as TriggerDef[],
    });
    const id = questId.replace(/^fjord-/, '');
    const giver = FJORD_TOWNLIFE_QUEST_FOLK.find((t) =>
      JSON.stringify(t.script).includes(`"quest":"${questId}"`),
    );
    if (!giver) throw new Error(`no giver for ${questId}`);
    engine.interact(giver.areaId, giver.target);
    await engine.idle();
    expect(flags[`fjord-quest-${id}-started` as never], 'started').toBe(true);
    expect(engine.state.quests[questId as never]).toBe(0);
    const find = FJORD_TOWNLIFE_FINDS.find((t) =>
      t.id.endsWith(id === 'skerry-comes-home' ? 'gull-perch' : 'miners-pool'),
    );
    if (find && (id === 'skerry-comes-home' || id === 'miners-pool')) {
      engine.interact(find.areaId, find.target);
      await engine.idle();
    }
    for (const f of storyFlags) engine.setFlag(f as never, true);
    engine.interact(giver.areaId, giver.target);
    await engine.idle();
    return { flags, given, engine, id };
  }

  it('plays the catch quest to its reward, and a battle won without a catch does not end it', async () => {
    const won = await play('fjord-skerry-comes-home', 'won');
    expect(won.flags['fjord-quest-skerry-comes-home-done' as never]).toBeUndefined();
    expect(won.given).toEqual([]);
    const caught = await play('fjord-skerry-comes-home', 'caught');
    expect(caught.flags['fjord-quest-skerry-comes-home-done' as never]).toBe(true);
    expect(caught.given).toEqual(['squall-orb×3']);
    expect(caught.engine.state.quests['fjord-skerry-comes-home' as never]).toBe(2);
  });

  it('plays the battle quest to its reward', async () => {
    const r = await play('fjord-miners-pool', 'won');
    expect(r.flags['fjord-quest-miners-pool-done' as never]).toBe(true);
    expect(r.given).toEqual(['stamina-draught×2']);
  });

  it('plays the story-step quests only once their story or crest flags hold', async () => {
    const early = await play('fjord-four-empty-perches', 'won', ['fjord-lighthouse-visited']);
    expect(early.given).toEqual([]);
    expect(early.engine.state.quests['fjord-four-empty-perches' as never]).toBe(1);
    const r = await play('fjord-four-empty-perches', 'won', ['fjord-lighthouse-visited', 'fjord-clue']);
    expect(r.given).toEqual(['calm-pendant×1']);
    expect(r.engine.state.quests['fjord-four-empty-perches' as never]).toBe(3);
    const crests = ['harrow', 'pinecrest', 'windroost', 'beaconholm', 'steamholt', 'northsound'].map(
      (h) => `hall-${h}-hall-won`,
    );
    const three = await play('fjord-name-in-big-letters', 'won', crests.slice(0, 3));
    expect(three.given).toEqual([]);
    const six = await play('fjord-name-in-big-letters', 'won', crests);
    expect(six.given).toEqual(['whole-tonic×2']);
  });

  it('places the fetch quest’s amber on the far Pine Isle, there only once asked', () => {
    const isles = area('pine-isles');
    const amber = isles.objects.find((o) => o.id === 'quest-amber-for-the-hut');
    expect(amber).toMatchObject({
      kind: 'item',
      itemId: 'glow-amber',
      when: 'fjord-quest-amber-for-the-hut-started',
    });
  });
});

describe('story on the way', () => {
  const ROUTES = [
    'harrow-strand',
    'heather-moor',
    'pine-isles',
    'kelp-sound',
    'cliff-walk',
    'glacier-field',
    'vent-fields',
    'basalt-flats',
  ];

  it('plays a scene on every route, on tiles the player walks or sails over', () => {
    expect(new Set(FJORD_ROUTE_SCENES.map((s) => s.areaId))).toEqual(new Set(ROUTES));
    for (const s of FJORD_ROUTE_TRIGGERS) {
      const a = area(s.areaId);
      let open = 0;
      for (let y = 0; y < a.height; y++)
        for (let x = 0; x < a.width; x++)
          if (inRect(s.rect, x, y) && ((a.flags[y * a.width + x] ?? 0) & TILE_FLAGS.SOLID) === 0) open++;
      expect(open, s.id).toBeGreaterThan(0);
      expect(lintScriptTone(s.script as EventCmd[], BOX), s.id).toEqual([]);
      // The actors a scene stages stand in its area.
      for (const c of s.script)
        if (c.cmd === 'emote' || c.cmd === 'face')
          expect(
            a.objects.some((o) => o.id === c.actor),
            `${s.id}: ${String(c.actor)}`,
          ).toBe(true);
    }
  });

  it('rides on the story triggers, and each scene plays once', async () => {
    const triggers = fjordStoryTriggers().filter((t) => t.on === 'enterTile');
    expect(triggers.map((t) => t.id).sort()).toEqual(FJORD_ROUTE_TRIGGERS.map((t) => t.id).sort());
    const said: string[] = [];
    const runtime = new Proxy(
      { say: async (_s: string | undefined, l: readonly string[]) => void said.push(l.join(' ')) },
      { get: (o, k) => (k in o ? o[k as keyof typeof o] : async () => undefined) },
    ) as unknown as EventRuntime;
    const engine = new ScriptEngine({
      runtime,
      flags: {},
      quests: {},
      triggers: triggers as unknown as TriggerDef[],
    });
    engine.enterTile('heather-moor', 18, 13);
    await engine.idle();
    const once = said.length;
    expect(once).toBeGreaterThan(0);
    engine.enterTile('heather-moor', 18, 13);
    await engine.idle();
    expect(said.length).toBe(once);
  });

  it('turns the player back from the church porch until the clue, and not after', async () => {
    const warps: unknown[] = [];
    const runtime = new Proxy(
      { warp: async (w: unknown) => void warps.push(w) },
      { get: (o, k) => (k in o ? o[k as keyof typeof o] : async () => undefined) },
    ) as unknown as EventRuntime;
    const flags: FlagState = {};
    const triggers = fjordStoryTriggers().filter((t) => t.id === 'fjord-route-church-porch');
    const engine = new ScriptEngine({
      runtime,
      flags,
      quests: {},
      triggers: triggers as unknown as TriggerDef[],
    });
    engine.enterTile('kelp-sound', 47, 6);
    await engine.idle();
    expect(warps).toHaveLength(1);
    const back = warps[0] as { areaId: string; x: number; y: number };
    const kelp = area('kelp-sound');
    expect(((kelp.flags[back.y * kelp.width + back.x] ?? 0) & TILE_FLAGS.SOLID) === 0).toBe(true);
    engine.setFlag('fjord-clue' as never, true);
    engine.enterTile('kelp-sound', 47, 6);
    await engine.idle();
    expect(warps).toHaveLength(1);
  });
});
