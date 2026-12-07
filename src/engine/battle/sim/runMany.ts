/**
 * `runMany` (combat draft §3.11; track T13): plays a batch of battles for the difficulty
 * simulator and the tests. Everything is seeded by the setups, so the same inputs always give
 * the same summary. A battle that throws is recorded, not fatal, so a batch always completes.
 */
import type { BattleAgent, BattleData, BattleResult, BattleSetup, SideId } from '../../../contracts/battle';
import type { CreateRng } from '../../../contracts/rng';
import { simulateBattle } from '../core/battle';
import type { EffectRegistry } from '../effects/registry';
import type { BattleFeatureOptions } from '../features/options';

export interface RunManyOptions {
  count: number;
  /** The i-th battle's setup (give each its own seed). */
  setup(i: number): BattleSetup;
  /** Fresh agents for the i-th battle. */
  agents(i: number, setup: BattleSetup): readonly [BattleAgent, BattleAgent];
  data: BattleData;
  createRng: CreateRng;
  effects?: EffectRegistry;
  features?: BattleFeatureOptions | ((i: number) => BattleFeatureOptions);
  /** Keep every result (default false: only the summary). */
  keepResults?: boolean;
}

export interface RunManySummary {
  battles: number;
  wins: [number, number];
  draws: number;
  /** Battles ended by the turn limit (whoever won on HP). */
  turnLimit: number;
  /** Turn-limit battles that were exact draws. */
  turnLimitDraws: number;
  totalTurns: number;
  meanTurns: number;
  byReason: Partial<Record<BattleResult['endReason'], number>>;
  errors: { index: number; message: string }[];
  results?: BattleResult[];
}

export function runMany(o: RunManyOptions): RunManySummary {
  const s: RunManySummary = {
    battles: 0,
    wins: [0, 0],
    draws: 0,
    turnLimit: 0,
    turnLimitDraws: 0,
    totalTurns: 0,
    meanTurns: 0,
    byReason: {},
    errors: [],
  };
  if (o.keepResults) s.results = [];
  for (let i = 0; i < o.count; i++) {
    const setup = o.setup(i);
    try {
      const features = typeof o.features === 'function' ? o.features(i) : o.features;
      const { result } = simulateBattle(setup, o.agents(i, setup), o.data, {
        createRng: o.createRng,
        ...(o.effects ? { effects: o.effects } : {}),
        ...(features ? { features } : {}),
      });
      s.battles++;
      s.totalTurns += result.turns;
      s.byReason[result.endReason] = (s.byReason[result.endReason] ?? 0) + 1;
      if (result.winner === 'draw') s.draws++;
      else s.wins[result.winner as SideId]++;
      if (result.endReason === 'turnLimit') {
        s.turnLimit++;
        if (result.winner === 'draw') s.turnLimitDraws++;
      }
      s.results?.push(result);
    } catch (e) {
      s.errors.push({ index: i, message: e instanceof Error ? e.message : String(e) });
    }
  }
  s.meanTurns = s.battles > 0 ? s.totalTurns / s.battles : 0;
  return s;
}
