/**
 * The global championship through the game layer (track I7 acceptance): a generated late save
 * (all eight regions complete, no regional championships or rivals saved, so every fallback is
 * used) plays the 64-player championship to the end. Battle outcomes come from the rating
 * model, as in T27's sim, but every step goes through `GlobalChampionshipRun`. One battle is
 * also played for real, headless, to prove the prepared battle runs and moves no money.
 */
import { describe, expect, it } from 'vitest';
import { greedyAgent } from '../../../src/engine/battle/view';
import {
  CHAMPION_BAND_POS,
  type ChampionshipState,
  COUNCIL_BAND_POS,
  GLOBAL_NPC_COUNT,
  GLOBAL_REGION,
  matchSeed,
  PLAYER_ENTRANT,
  simulateMatch,
  staffRating,
  WORLD_COUNCIL_SIZE,
} from '../../../src/engine/competition';
import { createRng } from '../../../src/engine/rng';
import { BattleDriver } from '../../../src/game/battle/driver';
import { CHAMPIONSHIP_SLICE } from '../../../src/game/competition';
import {
  createLateSave,
  GLOBAL_COMPLETE_FLAG,
  GlobalChampionshipRun,
  globalChampionshipLock,
  globalSetupInput,
  isGlobalChampionshipComplete,
} from '../../../src/game/endgame';
import { createSliceSaveSystem, SliceGame } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';
import { simulate } from '../slice/helpers';

const SEED = 4242;

function foeRating(s: ChampionshipState, id: string): number {
  const e = s.entrants.find((x) => x.id === id);
  if (e) return e.rating;
  if (id === s.championId) return staffRating('champion', CHAMPION_BAND_POS, s.band, s.k);
  const i = s.councilIds.indexOf(id as never);
  return staffRating('councillor', COUNCIL_BAND_POS[i] as number, s.band, s.k);
}

describe('the global championship in the game (I7)', () => {
  const system = createSliceSaveSystem(createMemoryStorage());
  const g = createLateSave(system, SEED);

  it('opens on a late save and builds its input from fallbacks', () => {
    expect(globalChampionshipLock(g)).toBeNull();
    const input = globalSetupInput(g);
    expect(input.regions).toHaveLength(8);
    expect(input.rivals).toHaveLength(5);
    expect(input.regions.every((r) => r.championship !== null)).toBe(true);
    const fresh = createLateSave(createSliceSaveSystem(createMemoryStorage()), SEED);
    fresh.world.set({ ...fresh.world.get(), regions: {} });
    expect(globalChampionshipLock(fresh)).not.toBeNull();
  });

  it('plays a real first battle headless; the party fights, no marks move', () => {
    const run = new GlobalChampionshipRun(g);
    const marks0 = g.marks();
    const prepared = run.prepare();
    expect(prepared.request.kind === 'championship' || prepared.request.kind === 'rival').toBe(true);
    expect(prepared.setup.sides[1].roster.length).toBeGreaterThan(0);
    // One engine pass (no driver replay): the same battle, a tenth of the time.
    const result = simulate(prepared);
    const r = run.reportResult(prepared, result);
    expect(g.marks()).toBe(marks0);
    expect(r.after.end === 'won' || r.after.end === 'lost').toBe(true);
    expect(run.state()?.inBattle).toBe(false);
  });

  it('drives a High Council battle (championship-endurance) through the battle driver, 3 decisions', () => {
    // The battle view's path for an endurance battle, kept short: the driver replays the battle
    // at every decision, so a full high-level battle there costs seconds (see `simulate`).
    const late = createLateSave(createSliceSaveSystem(createMemoryStorage()), SEED);
    const run = new GlobalChampionshipRun(late);
    run.ensure();
    for (let i = 0; i < 3000 && run.current()?.battle.stage === 'bracket'; i++) run.report(true);
    expect(run.current()?.battle.role).toBe('councillor');
    const p = run.prepare();
    expect(p.request.rulesPreset).toBe('championship-endurance');
    const driver = new BattleDriver(p.setup, p.data, {
      createRng,
      features: p.features,
      foe: p.foe,
      playerId: 'player',
    });
    const greedy = greedyAgent('player', p.data);
    const rng = createRng(1);
    let step = driver.start();
    let decisions = 0;
    let events = step.events.length;
    for (; decisions < 3 && step.prompt.kind !== 'end'; decisions++) {
      const pr = step.prompt;
      step =
        pr.kind === 'replace'
          ? driver.answerReplace(greedy.chooseReplacements(pr.view, pr.req, rng))
          : pr.kind === 'offer'
            ? driver.answerOffer(null)
            : driver.answerTurn(greedy.chooseTurn(pr.view, pr.req, rng));
      events += step.events.length;
    }
    expect(decisions).toBe(3);
    expect(driver.log()).toHaveLength(3);
    expect(events).toBeGreaterThan(0);
    expect(['turn', 'replace', 'offer', 'end']).toContain(step.prompt.kind);
  });

  it('plays to completion through the game API, then ranks the world', () => {
    const run = new GlobalChampionshipRun(g);
    const marks0 = g.marks();
    let losses = 0;
    let battles = 0;
    const roles = new Set<string>();
    for (; battles < 3000; battles++) {
      const info = run.current();
      if (!info) break;
      if (!roles.has(info.battle.role) && info.battle.stage !== 'bracket') {
        // The staff and final-stage rivals build real teams for the endurance rules.
        const p = run.prepare();
        expect(p.request.rulesPreset).toBe('championship-endurance');
        expect(p.setup.sides[1].roster.length).toBeGreaterThan(0);
        expect(p.trainerName).toContain(info.trainer.name);
      }
      roles.add(info.battle.role);
      expect(info.label.length).toBeGreaterThan(0);
      expect(info.trainer.id).toBe(info.battle.trainerId);
      const s = run.state() as ChampionshipState;
      const seed = matchSeed(s.saveSeed, 'player', battles, info.battle.matchId);
      const won =
        simulateMatch(
          { rating: 1500 + 15 * losses },
          { rating: foeRating(s, info.battle.trainerId) },
          seed,
        ) === 'a';
      if (!won) losses++;
      const r = run.report(won);
      if (r.complete) expect(r.standings).not.toBeNull();
    }
    expect(run.current()).toBeNull();
    expect(run.state()?.stage).toBe('complete');
    expect(roles.has('councillor')).toBe(true);
    expect(roles.has('champion')).toBe(true);
    expect(g.marks()).toBe(marks0);

    // Kept in the championship slice under `world`, and the flag is set.
    expect(system.handle(g.save, CHAMPIONSHIP_SLICE).get().byRegion[GLOBAL_REGION]?.stage).toBe('complete');
    expect((g.flags.get() as Record<string, unknown>)[GLOBAL_COMPLETE_FLAG]).toBe(true);
    expect(isGlobalChampionshipComplete(g)).toBe(true);

    const standings = run.standings();
    if (!standings) throw new Error('no standings');
    expect(standings[0]).toEqual({ rank: 1, id: PLAYER_ENTRANT, kind: 'player' });
    expect(standings).toHaveLength(1 + 1 + WORLD_COUNCIL_SIZE + GLOBAL_NPC_COUNT);
    expect(standings.filter((x) => x.rivalId !== undefined)).toHaveLength(5);
    expect(run.nameOf(standings[1]?.id ?? '')).not.toBe('');
  });

  it('survives a save and load: the flag marks the championship complete', async () => {
    await g.saveTo();
    const back = await SliceGame.load(system);
    if (!back) throw new Error('no save');
    expect(isGlobalChampionshipComplete(back)).toBe(true);
  });
});
