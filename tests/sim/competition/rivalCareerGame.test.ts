/**
 * Track CHAMP: the rivals' careers wired into the game (design document §6 v0.8, v0.20, v0.56;
 * §5 v0.9). The five story rivals are seeded into the save, their careers step at the player's
 * milestones, story battles field the career roster and its expertise, battles with the player
 * teach the rival, and the World Arena takes the real careers.
 */
import { describe, expect, test } from 'vitest';
import { RIVAL_TEAMS, rivalTrainerId } from '../../../content/story/rivalTeams';
import type { BattleResult } from '../../../src/contracts/battle';
import type { RivalId } from '../../../src/contracts/ids';
import type { FlagState } from '../../../src/contracts/world';
import { RIVAL_TEAM_MAX } from '../../../src/engine/rivals';
import { startExpedition } from '../../../src/engine/world/travel';
import {
  championshipOf,
  type RegistrarEnv,
  talkToRegistrar,
} from '../../../src/game/campaign/championshipRun';
import { hallWonFlag } from '../../../src/game/campaign/halls';
import { regionPack } from '../../../src/game/campaign/regions';
import { RIVALS_SLICE } from '../../../src/game/competition';
import {
  careerLineup,
  ensureRivals,
  playerMilestones,
  recordRivalBattle,
  rivalRegionOrder,
  storyRivalDefs,
  syncRivalCareers,
} from '../../../src/game/competition/rivalCareer';
import { endgameRivals } from '../../../src/game/endgame/global';
import { createSliceSaveSystem, SliceGame, STARTER_FORMS } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';

const REGION = 'canopy' as const;

function game(seed = 5) {
  const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), seed);
  g.chooseStarter(STARTER_FORMS[0] as never);
  return g;
}

function winHalls(g: SliceGame, n = Number.POSITIVE_INFINITY): void {
  const f = g.flags.get() as Record<string, boolean | number>;
  for (const id of (regionPack(REGION)?.def.hallIds ?? []).slice(0, n)) f[hallWonFlag(id)] = true;
  g.flags.set(f as FlagState);
}

const rivals = (g: SliceGame) => g.system.handle(g.save, RIVALS_SLICE).get().rivals;

describe('rival definitions and seeding', () => {
  test('the five story rivals, with their signature teams and their own region orders', () => {
    const defs = storyRivalDefs();
    expect(defs.map((d) => d.id)).toEqual(RIVAL_TEAMS.map((t) => t.rivalId));
    defs.forEach((d, i) => {
      expect(d.name).toBe(RIVAL_TEAMS[i]?.name);
      expect(d.startFamilies).toEqual(RIVAL_TEAMS[i]?.team.map((m) => m.family));
      expect(new Set(d.regionOrder).size).toBe(8);
    });
    expect(new Set(defs.map((d) => d.regionOrder[0])).size).toBe(5);
    expect(rivalRegionOrder(0).slice(5)).toEqual(['sky-shelf', 'iron-capital', 'first-wilds']);
  });

  test('the rivals slice is filled on first use, once', () => {
    const g = game();
    expect(rivals(g)).toHaveLength(0);
    const first = ensureRivals(g);
    expect(first).toHaveLength(5);
    expect(rivals(g)).toEqual(first);
    expect(ensureRivals(g)).toEqual(first);
  });
});

describe('careers at the player milestones (§6 v0.8)', () => {
  test('entering a region adds a catch from each rival’s current region; a milestone applies once', () => {
    const g = game();
    const before = ensureRivals(g).map((r) => r.members.length);
    g.world.set(startExpedition(g.world.get(), REGION));
    expect(playerMilestones(g).map((m) => m.kind)).toEqual(['regionEntered']);
    const after = syncRivalCareers(g);
    after.forEach((r, i) => {
      expect(r.members.length).toBe(Math.min(RIVAL_TEAM_MAX, (before[i] ?? 0) + 1));
      expect(r.milestones).toEqual([`regionEntered:${REGION}`]);
    });
    expect(syncRivalCareers(g)).toEqual(after);
  });

  test('crests move careers and give journey expertise under the player’s rules and caps', () => {
    const g = game();
    g.world.set(startExpedition(g.world.get(), REGION));
    const entered = syncRivalCareers(g);
    winHalls(g, 2);
    const after = syncRivalCareers(g);
    for (const [i, r] of after.entries()) {
      expect(r.careerTenths).toBeGreaterThan(entered[i]?.careerTenths ?? 0);
      expect(r.members.some((m) => Object.values(m.expertise).some((p) => p > 0))).toBe(true);
      for (const m of r.members)
        for (const p of Object.values(m.expertise)) expect(p).toBeLessThanOrEqual(100);
    }
  });

  test('a won championship records every rival’s finish and adds a Kindrel', async () => {
    const g = game();
    g.world.set(startExpedition(g.world.get(), REGION));
    winHalls(g);
    const env: RegistrarEnv = {
      game: g,
      say: async () => undefined,
      choose: async () => 0,
      battle: async () => 'won',
      save: () => undefined,
      complete: () => undefined,
    };
    expect(await talkToRegistrar(env, REGION)).toBe('complete');
    expect(championshipOf(g, REGION)?.stage).toBe('complete');
    const before = rivals(g).map((r) => r.members.length);
    const after = syncRivalCareers(g);
    for (const [i, r] of after.entries()) {
      expect(r.record.finishes.map((f) => f.regionId)).toEqual([REGION]);
      expect(r.members.length).toBe(Math.min(RIVAL_TEAM_MAX, (before[i] ?? 0) + 1));
    }
  });
});

describe('rival battles use the career (§6 v0.8, v0.20)', () => {
  test('a story battle fields the career roster: its uids, its newest catch and its expertise', () => {
    const g = game();
    g.world.set(startExpedition(g.world.get(), REGION));
    winHalls(g, 3);
    const r = syncRivalCareers(g).find((x) => x.id === ('cassia' as RivalId));
    if (!r) throw new Error('no cassia');
    const id = rivalTrainerId(REGION, 'cassia', 'mid');
    const p = g.prepare({
      kind: 'rival',
      format: 'singles',
      trainerIds: [id],
      rulesPreset: 'rival' as never,
      environment: { weather: 'clear' },
    });
    const roster = p.setup.sides[1]?.roster ?? [];
    expect(roster.length).toBeGreaterThan(0);
    const uids = new Set(r.members.map((m) => m.uid));
    for (const k of roster) expect(uids.has(k.uid as string)).toBe(true);
    // The lineup always holds the newest catch once the roster outgrows the slot.
    const lineup = careerLineup(r.members, g.trainer(id).team.members.length);
    expect(lineup.at(-1)).toEqual(r.members.at(-1));
  });

  test('a battle with the player teaches the rival and enters its record', () => {
    const g = game();
    g.world.set(startExpedition(g.world.get(), REGION));
    const r = syncRivalCareers(g).find((x) => x.id === 'theo') as NonNullable<
      ReturnType<typeof rivals>[number]
    >;
    const lead = r.members[0];
    if (!lead) throw new Error('no lead');
    const result = {
      winner: 0,
      perKindrel: [
        {
          uid: lead.uid,
          side: 1,
          fainted: true,
          pairs: [
            {
              foeUid: 'kplayer',
              foeFormId: 'x',
              foeTypes: ['fire'],
              foeLevel: lead.level,
              dealt: 10,
              taken: 10,
              turnsFaced: 2,
            },
          ],
        },
      ],
    } as unknown as BattleResult;
    const after = recordRivalBattle(g, { role: 'rival', rivalId: 'theo' as RivalId }, result);
    expect(after?.record.vsPlayer).toEqual({ won: 0, lost: 1 });
    expect(after?.members[0]?.expertise.fire ?? 0).toBeGreaterThan(lead.expertise.fire ?? 0);
    expect(rivals(g).find((x) => x.id === 'theo')).toEqual(after);
    // Other trainers are left alone.
    expect(recordRivalBattle(g, { role: 'route' }, result)).toBeUndefined();
  });
});

describe('the World Arena takes the real careers', () => {
  test('endgame rivals are the story rivals, synced with the save', () => {
    const g = game();
    g.world.set(startExpedition(g.world.get(), REGION));
    const list = endgameRivals(g);
    expect(list.map((r) => r.name)).toEqual(RIVAL_TEAMS.map((t) => t.name));
    expect(list.every((r) => r.milestones.includes(`regionEntered:${REGION}`))).toBe(true);
  });
});
