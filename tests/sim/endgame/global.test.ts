/**
 * The global championship (TC10; owner answer M5b: 64 players): the invitation list built
 * from the save, and a full deterministic run of the 64-player championship for a save seed.
 */
import { describe, expect, it } from 'vitest';
import type { TrainerBattleOutcome } from '../../../src/contracts/competition';
import {
  applyGlobalResults,
  beginBattle,
  CHAMPION_BAND_POS,
  type ChampionshipBattle,
  type ChampionshipState,
  COUNCIL_BAND_POS,
  createGlobalChampionship,
  currentBattle,
  ENTRANT_TIERS,
  GLOBAL_FIELD_SIZE,
  GLOBAL_NPC_COUNT,
  GLOBAL_REGION,
  GlobalChampionshipError,
  globalRoleOf,
  globalStandings,
  isChampionshipState,
  matchSeed,
  PLAYER_ENTRANT,
  recoveryRules,
  register,
  reportBattle,
  rivalWorldRanks,
  simulateMatch,
  staffRating,
  tierCountsFor,
  WORLD_COUNCIL_SIZE,
} from '../../../src/engine/competition';
import { createSliceRegistry, decode, encode, newGame, sliceHandle } from '../../../src/engine/save';
import { CHAMPIONSHIP_SLICE } from '../../../src/game/competition';
import { championOf, completedSave } from './fixtures';

const ROSTER = ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8'];

/** The opponent's rating-model strength for a battle. */
function foeRating(s: ChampionshipState, b: ChampionshipBattle): number {
  const e = s.entrants.find((x) => x.id === b.trainerId);
  if (e) return e.rating;
  if (b.trainerId === s.championId) return staffRating('champion', CHAMPION_BAND_POS, s.band, s.k);
  const i = s.councilIds.indexOf(b.trainerId);
  return staffRating('councillor', COUNCIL_BAND_POS[i] as number, s.band, s.k);
}

interface Run {
  state: ChampionshipState;
  outcomes: TrainerBattleOutcome[];
  effects: string[];
  battles: number;
}

/**
 * Plays the championship with a rating-model player: each battle is one draw from the
 * battle's own seed; the player trains a little after every loss, so a run always ends.
 */
function playGlobal(start: ChampionshipState, playerRating: number, maxBattles = 3000): Run {
  const run: Run = { state: register(start), outcomes: [], effects: [], battles: 0 };
  let losses = 0;
  while (run.battles < maxBattles) {
    const b = currentBattle(run.state);
    if (!b) break;
    expect(recoveryRules(run.state).itemHealing).toBe(true);
    const seed = matchSeed(run.state.saveSeed, 'player', run.battles, b.matchId);
    const won =
      simulateMatch({ rating: playerRating + 15 * losses }, { rating: foeRating(run.state, b) }, seed) ===
      'a';
    if (!won) losses++;
    const r = reportBattle(beginBattle(run.state, ROSTER), won, {
      onBattleSettled: (o) => run.outcomes.push(o),
    });
    run.state = r.state;
    run.effects.push(r.effect);
    run.battles++;
  }
  return run;
}

describe('global championship invitations (TC10)', () => {
  const save = completedSave(11);
  const { state, field } = createGlobalChampionship(save);

  it('invites 63 distinct NPCs for a 64-player field at band k = 8', () => {
    expect(field.invitees).toHaveLength(GLOBAL_NPC_COUNT);
    expect(GLOBAL_FIELD_SIZE).toBe(64);
    const ids = field.invitees.map((i) => i.spec.id as string);
    expect(new Set(ids).size).toBe(63);
    expect(ids).not.toContain(PLAYER_ENTRANT);
    expect(state.regionId).toBe(GLOBAL_REGION);
    expect(state.k).toBe(8);
    expect(state.band).toEqual({ lo: 380, hi: 460 });
    expect(isChampionshipState(state)).toBe(true);
  });

  it('the strongest champion holds the final stage, the next four form the World Council', () => {
    // The fixture completes regions in REGION_IDS order, so the last region's k is highest.
    expect(field.championId).toBe(championOf('first-wilds'));
    expect(field.councilIds).toEqual(
      (['tidewater', 'terrace', 'starwell', 'fjord', 'canopy', 'sky-shelf', 'iron-capital'] as const)
        .slice(3, 7)
        .map(championOf),
    );
    expect(field.councilIds).toHaveLength(WORLD_COUNCIL_SIZE);
    const staffIds = [field.championId, ...field.councilIds];
    for (const id of staffIds) expect(field.invitees.some((i) => i.spec.id === id)).toBe(false);
    expect(field.staff.map((s) => s.id)).toEqual([field.championId, ...field.councilIds]);
    expect(field.staff.every((s) => s.regionId === 'global')).toBe(true);
  });

  it('invites the other champions, all five rivals, every councillor and the top regional NPCs', () => {
    const by = (o: string) => field.invitees.filter((i) => i.origin === o);
    expect(by('champion')).toHaveLength(3);
    expect(by('rival')).toHaveLength(5);
    expect(by('councillor')).toHaveLength(32);
    expect(by('entrant')).toHaveLength(63 - 3 - 5 - 32);
    // Every region sends regional NPCs.
    expect(new Set(by('entrant').map((i) => i.regionId)).size).toBe(8);
    expect(by('rival').every((i) => i.spec.source === 'rival' && i.spec.rivalId)).toBe(true);
  });

  it('gives the regional tier counts, so the regional draw rules apply', () => {
    const want = tierCountsFor(63);
    for (const t of ENTRANT_TIERS)
      expect(field.invitees.filter((i) => i.spec.tier === t)).toHaveLength(want[t]);
    // In standing order: tiers never rise down the list.
    const idx = field.invitees.map((i) => ENTRANT_TIERS.indexOf(i.spec.tier));
    expect([...idx].sort((a, b) => b - a)).toEqual(idx);
  });

  it('refuses a save without enough completed regions', () => {
    expect(() => createGlobalChampionship({ ...save, regions: save.regions.slice(0, 4) })).toThrow(
      GlobalChampionshipError,
    );
  });

  it('builds the same field for the same save, a different one for another seed', () => {
    const again = createGlobalChampionship(completedSave(11));
    expect(again.state).toEqual(state);
    const other = createGlobalChampionship(completedSave(12));
    expect(other.state.entrants).not.toEqual(state.entrants);
  });
});

describe('a full 64-player global championship (TC10 acceptance)', () => {
  const SEED = 2027;
  const save = completedSave(SEED);
  const { state } = createGlobalChampionship(save);
  const run = playGlobal(state, 1500);

  it('plays to completion: bracket of 64, World Council, final stage', () => {
    expect(run.state.stage).toBe('complete');
    const labels = new Set(run.outcomes.map((o) => o.prizeKey.split(':').slice(2, 4).join(':')));
    for (const l of ['bracket:r64', 'bracket:r32', 'bracket:r16', 'bracket:qf', 'bracket:sf', 'final:'])
      expect([...labels].some((x) => x.startsWith(l))).toBe(true);
    expect(run.outcomes.some((o) => o.role === 'councillor')).toBe(true);
    expect(run.outcomes.some((o) => o.role === 'champion' && o.won)).toBe(true);
    expect(
      run.outcomes.every((o) => o.regionId === 'world' && o.prizeKey.startsWith('championship:world:')),
    ).toBe(true);
  });

  it('a loss restarts the current stage only', () => {
    // This seed's run loses in the bracket and in the final stage.
    expect(run.effects).toContain('bracketReset');
    expect(run.effects).toContain('stageRestarted');
    run.effects.forEach((e, i) => {
      if (e !== 'bracketReset' && e !== 'stageRestarted') return;
      expect(run.outcomes[i]?.won).toBe(false);
    });
    // Every stage restart left the bracket as it was cleared.
    expect(run.state.placing).not.toBeNull();
  });

  it('is deterministic for the save seed', () => {
    const again = playGlobal(createGlobalChampionship(completedSave(SEED)).state, 1500);
    expect(again.outcomes).toEqual(run.outcomes);
    expect(again.state).toEqual(run.state);
    expect(globalStandings(again.state)).toEqual(globalStandings(run.state));
  });

  it('ranks the world for the epilogue: player first, every rival ranked, no one twice', () => {
    const standings = globalStandings(run.state);
    if (!standings) throw new Error('no standings');
    expect(standings[0]).toEqual({ rank: 1, id: PLAYER_ENTRANT, kind: 'player' });
    expect(standings).toHaveLength(1 + 1 + WORLD_COUNCIL_SIZE + GLOBAL_NPC_COUNT);
    expect(new Set(standings.map((s) => s.id)).size).toBe(standings.length);
    expect(standings.map((s) => s.rank)).toEqual(standings.map((_, i) => i + 1));
    const ranks = rivalWorldRanks(standings);
    expect(Object.keys(ranks).sort()).toEqual(save.rivals.map((r) => r.id).sort());
    expect(standings.find((s) => s.kind === 'worldChampion')?.id).toBe(run.state.championId);
    // A final-stage rival ranks above the World Council.
    const firstCouncil = standings.findIndex((s) => s.kind === 'council');
    const finalRivals = run.state.finalOrder
      .filter((f) => f.role === 'rival')
      .map((f) => f.trainerId as string);
    for (const id of finalRivals) expect(standings.findIndex((s) => s.id === id)).toBeLessThan(firstCouncil);
  });

  it('writes world finishes into the rivals once', () => {
    const standings = globalStandings(run.state) ?? [];
    const once = applyGlobalResults(save.rivals, standings);
    const twice = applyGlobalResults(once, standings);
    expect(twice).toEqual(once);
    for (const r of once) {
      const world = r.record.finishes.filter((f) => f.regionId === 'world');
      expect(world).toHaveLength(1);
      expect(r.record.titles).not.toContain('world');
    }
  });

  it('has no standings before completion and names roles for every opponent', () => {
    const fresh = register(state);
    expect(globalStandings(fresh)).toBeNull();
    expect(globalRoleOf(fresh, fresh.championId)).toBe('champion');
    expect(globalRoleOf(fresh, fresh.councilIds[0] as string)).toBe('councillor');
    const b = currentBattle(fresh) as ChampionshipBattle;
    expect(['entrantD', 'entrantC']).toContain(globalRoleOf(fresh, b.trainerId));
  });

  it('saves and restores mid-run in the championship slice under world', () => {
    let mid = register(state);
    for (let i = 0; i < 3; i++) mid = reportBattle(beginBattle(mid, ROSTER), true).state;
    const registry = createSliceRegistry([CHAMPIONSHIP_SLICE]);
    const game = newGame(registry, SEED);
    sliceHandle(game, CHAMPIONSHIP_SLICE).set({ byRegion: { world: mid } });
    const back = decode(registry, encode(registry, game, { gameVersion: '0', savedAt: 'x' }));
    expect(back.ok).toBe(true);
    if (back.ok) expect(sliceHandle(back.game, CHAMPIONSHIP_SLICE).get().byRegion.world).toEqual(mid);
  });
});
