/**
 * Tidewater town life (track TOWNLIFE-tidewater), run through the real script engine against a
 * fake runtime:
 *
 * - every side quest goes ask → step → return → reward, and the reward comes once;
 * - the catch quest is not finished by beating the Kindrel, only by catching it;
 * - the battle quest counts a trainer beaten before it was asked;
 * - every route beat plays once, on walkable tiles of its own route, and only says lines;
 * - no town but the gate village is built along a full-width street (the old shared layout).
 */
import { describe, expect, it } from 'vitest';
import { TIDEWATER_AREAS } from '../../../../content/regions/tidewater/region';
import {
  TIDEWATER_ROUTE_BEATS,
  tidewaterRouteBeatTriggers,
} from '../../../../content/regions/tidewater/story/world';
import {
  BERTH_QUEST,
  FLOAT_QUEST,
  FOG_QUEST,
  PANS_QUEST,
  WHEEL_QUEST,
  WRACK_QUEST,
} from '../../../../content/regions/tidewater/world/quests';
import {
  GATE_REEDS_QUEST,
  TIDEWATER_LIVING_FOLK,
  TIDEWATER_QUEST_SPOTS,
} from '../../../../content/regions/tidewater/world/scripts';
import type { AreaId, QuestId } from '../../../../src/contracts/ids';
import type { EventCmd } from '../../../../src/contracts/story';
import type { FlagState } from '../../../../src/contracts/world';
import { type EventRuntime, type QuestProgress, ScriptEngine } from '../../../../src/engine/script';
import { TILE_FLAGS } from '../../../../src/engine/world/format';
import { allAreas } from '../../world/allAreas';

type Wild = 'won' | 'lost' | 'caught' | 'fled';

function engine() {
  const calls: { cmd: string; arg?: unknown }[] = [];
  const wild: Wild[] = [];
  const runtime: EventRuntime = {
    say: async (_s, lines) => void calls.push({ cmd: 'say', arg: lines }),
    choose: async () => 0,
    battle: async (req) => {
      calls.push({ cmd: 'battle', arg: req });
      return 'won';
    },
    wildBattle: async (req) => {
      calls.push({ cmd: 'wildBattle', arg: req });
      return wild.shift() ?? 'won';
    },
    give: (item, count) => void calls.push({ cmd: 'give', arg: [item, count] }),
    take: (item, count) => {
      calls.push({ cmd: 'take', arg: [item, count] });
      return true;
    },
    moveActor: async () => undefined,
    face: () => undefined,
    camera: async () => undefined,
    fade: async () => undefined,
    wait: async () => undefined,
    emote: async (actor, emote) => void calls.push({ cmd: 'emote', arg: [actor, emote] }),
    music: () => undefined,
    sfx: () => undefined,
    warp: async () => undefined,
    setRespawn: () => undefined,
    heal: async () => undefined,
    shop: async () => undefined,
    cutscene: async () => undefined,
    emit: () => undefined,
  };
  const flags: FlagState = {};
  const quests: QuestProgress = {};
  const e = new ScriptEngine({ runtime, flags, quests, save: () => undefined });
  const run = (script: readonly unknown[]) => e.run(script as EventCmd[], { region: 'tidewater' });
  const f = flags as Record<string, boolean | number | undefined>;
  const gives = () => calls.filter((c) => c.cmd === 'give').map((c) => (c.arg as [string, number])[0]);
  return { run, flags: f, quests, calls, wild, gives };
}

type Trig = { areaId: string; target: string; script: readonly unknown[] };
const ALL = [...TIDEWATER_LIVING_FOLK, ...TIDEWATER_QUEST_SPOTS] as readonly Trig[];
const trig = (areaId: string, target: string): Trig => {
  const t = ALL.find((x) => x.areaId === areaId && x.target === target);
  if (!t) throw new Error(`no trigger ${areaId}/${target}`);
  return t;
};

describe('Tidewater side quests run from ask to reward', () => {
  it('the float: ask, pick up, return, reward once', async () => {
    const t = engine();
    const giver = trig('cradlewater', 'float-fisher');
    await t.run(giver.script);
    expect(t.flags[FLOAT_QUEST.flags.started]).toBe(true);
    expect(t.quests[FLOAT_QUEST.quest.id as QuestId]).toBe(0);
    await t.run(giver.script);
    expect(t.gives()).toEqual([]);
    t.flags[FLOAT_QUEST.flags.found] = true;
    await t.run(giver.script);
    expect(t.gives()).toEqual(['keen-orb']);
    expect(t.flags[FLOAT_QUEST.flags.done]).toBe(true);
    await t.run(giver.script);
    expect(t.gives()).toEqual(['keen-orb']);
  });

  for (const [q, area, giver, finder] of [
    [FOG_QUEST, 'lantern-market', 'lantern-seller', ['fogreed-maze', 'lost-apprentice']],
    [BERTH_QUEST, 'delta-crown', 'ship-spotter', ['delta-crown-survey-office', 'survey-clerk']],
    [GATE_REEDS_QUEST, 'stiltmoor', 'gatekeeper', ['glasswater-flats', 'reed-cutter']],
  ] as const)
    it(`${q.quest.title}: ask, find the person, return, reward`, async () => {
      const t = engine();
      const g = trig(area, giver);
      const f = trig(finder[0], finder[1]);
      // Before the errand the person only chats.
      await t.run(f.script);
      expect(t.flags[q.flags.found]).toBeUndefined();
      await t.run(g.script);
      expect(t.flags[q.flags.started]).toBe(true);
      await t.run(f.script);
      expect(t.flags[q.flags.found]).toBe(true);
      await t.run(g.script);
      expect(t.flags[q.flags.done]).toBe(true);
      expect(t.gives().length).toBe(1);
    });

  it('the Wrack: only a catch finishes it; beating it or losing it does not', async () => {
    const t = engine();
    const giver = trig('stiltmoor', 'gauge-keeper');
    const spot = trig('stiltmoor', 'gnawed-stilt');
    // Nothing happens at the spot before the errand.
    await t.run(spot.script);
    expect(t.calls.some((c) => c.cmd === 'wildBattle')).toBe(false);
    await t.run(giver.script);
    t.wild.push('won');
    await t.run(spot.script);
    expect(t.flags[WRACK_QUEST.flags.found]).toBeUndefined();
    t.wild.push('fled');
    await t.run(spot.script);
    expect(t.flags[WRACK_QUEST.flags.found]).toBeUndefined();
    t.wild.push('caught');
    await t.run(spot.script);
    expect(t.flags[WRACK_QUEST.flags.found]).toBe(true);
    expect(
      t.calls.filter((c) => c.cmd === 'wildBattle').map((c) => (c.arg as { formId: string }).formId),
    ).toEqual(['bobspin', 'bobspin', 'bobspin']);
    await t.run(giver.script);
    expect(t.gives()).toEqual(['bark-vest']);
    // Done: the spot is quiet again.
    await t.run(spot.script);
    expect(t.calls.filter((c) => c.cmd === 'wildBattle').length).toBe(3);
  });

  it('the stopped wheel: beating the Kindrel is enough', async () => {
    const t = engine();
    await t.run(trig('upriver-mill', 'wheelwright').script);
    t.wild.push('won');
    await t.run(trig('upriver-mill', 'race-jam').script);
    expect(t.flags[WHEEL_QUEST.flags.found]).toBe(true);
    await t.run(trig('upriver-mill', 'wheelwright').script);
    expect(t.gives()).toEqual(['stamina-draught']);
  });

  it('the seaward pans: the poacher beaten (even before asking) finishes the step', async () => {
    const t = engine();
    const giver = trig('saltreach', 'pan-reeve');
    t.flags[PANS_QUEST.flags.found] = true;
    // Beaten first: the reeve still asks, then thanks on the next talk.
    await t.run(giver.script);
    expect(t.flags[PANS_QUEST.flags.started]).toBe(true);
    expect(t.gives()).toEqual([]);
    await t.run(giver.script);
    expect(t.gives()).toEqual(['calm-pendant']);
    expect(PANS_QUEST.flags.found).toBe('trainer-tidewater-eveningtide-cole-defeated');
  });
});

describe('Tidewater route beats', () => {
  const areas = allAreas();

  it('gives every route one beat, on walkable tiles of that route', () => {
    expect(new Set(TIDEWATER_ROUTE_BEATS.map((b) => b.areaId))).toEqual(new Set(TIDEWATER_AREAS.routes));
    for (const b of TIDEWATER_ROUTE_BEATS) {
      const a = areas.get(b.areaId as AreaId);
      if (!a) throw new Error(`no area ${b.areaId}`);
      const [x, y, w, h] = b.rect;
      let open = 0;
      for (let yy = y; yy < y + h; yy++)
        for (let xx = x; xx < x + w; xx++) {
          expect(xx >= 0 && yy >= 0 && xx < a.width && yy < a.height, `${b.id} in bounds`).toBe(true);
          if (((a.flags[yy * a.width + xx] ?? 0) & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER)) === 0) open++;
        }
      expect(open, `${b.id} has walkable tiles`).toBeGreaterThan(0);
    }
  });

  it('plays each beat once, saying lines only (no choices, battles or warps)', async () => {
    for (const trigger of tidewaterRouteBeatTriggers()) {
      const t = engine();
      for (const f of ['tidewater-arrived', 'tidewater-guild-met']) t.flags[f] = true;
      await t.run(trigger.script);
      const said = t.calls.filter((c) => c.cmd === 'say').length;
      expect(said, trigger.id).toBeGreaterThan(0);
      expect(
        t.calls.every((c) => c.cmd === 'say' || c.cmd === 'emote'),
        trigger.id,
      ).toBe(true);
      await t.run(trigger.script);
      expect(t.calls.filter((c) => c.cmd === 'say').length, `${trigger.id} once`).toBe(said);
    }
  });

  it('stays quiet before the player has arrived in the delta', async () => {
    for (const trigger of tidewaterRouteBeatTriggers()) {
      const t = engine();
      await t.run(trigger.script);
      expect(t.calls, trigger.id).toEqual([]);
    }
  });
});

describe('Tidewater town shapes', () => {
  it('builds no town but the gate village along a full-width street', () => {
    const areas = allAreas();
    const towns = ['cradlewater', ...TIDEWATER_AREAS.towns];
    const prints = towns.map((id) => {
      const a = areas.get(id as AreaId);
      if (!a) throw new Error(`no area ${id}`);
      // A coarse print: which tiles are walkable land, as a string per row.
      const rows: string[] = [];
      for (let y = 0; y < a.height; y++) {
        let r = '';
        for (let x = 0; x < a.width; x++)
          r += ((a.flags[y * a.width + x] ?? 0) & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER)) === 0 ? '.' : '#';
        rows.push(r);
      }
      return { id, rows };
    });
    // The old shared layout: a walkable band across the whole map, three or more rows deep. The
    // gate village keeps its straight boardwalk (the walk to Stiltmoor, tidewater-entry.test.ts).
    for (const p of prints) {
      const fullRows = p.rows.map((r) => !r.slice(1, -1).includes('#'));
      let run = 0;
      let longest = 0;
      for (const f of fullRows) {
        run = f ? run + 1 : 0;
        longest = Math.max(longest, run);
      }
      if (p.id !== 'cradlewater') expect(longest, `${p.id}: a full-width street`).toBeLessThan(3);
    }
  });
});
