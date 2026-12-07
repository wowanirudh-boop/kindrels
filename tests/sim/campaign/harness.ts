/**
 * The simulation harness (architecture draft §3.9 items 3–4): a deterministic runner and a
 * property runner with step budgets. Engines plug in through `SimEngine`; until the battle
 * engine lands, `stubEngine.ts` stands in.
 */
import type { Rng } from '../../../src/contracts/rng';
import { createRng, deriveSeed, fnv1a32, hex32 } from '../../../src/engine/rng';

/** The labelled streams every simulated battle gets (architecture draft §3.4). */
export interface SimStreams {
  rules: Rng;
  ai: readonly [Rng, Rng];
  capture: Rng;
}

export function battleStreams(seed: number): SimStreams {
  const root = createRng(seed);
  return {
    rules: root.fork('rules'),
    ai: [root.fork('ai:0'), root.fork('ai:1')],
    capture: root.fork('capture'),
  };
}

/** Thrown by `StepBudget.tick` when a single step loops too long. */
export class BudgetExceeded extends Error {
  constructor(readonly limit: number) {
    super(`inner budget of ${limit} ticks exceeded`);
    this.name = 'BudgetExceeded';
  }
}

/**
 * Work allowed inside one step. Engines call `tick()` in any loop whose end depends on
 * game state, so a planted or accidental infinite loop throws instead of hanging.
 */
export interface StepBudget {
  tick(n?: number): void;
  readonly used: number;
}

export function createStepBudget(limit: number): StepBudget {
  let used = 0;
  return {
    tick(n = 1) {
      used += n;
      if (used > limit) throw new BudgetExceeded(limit);
    },
    get used() {
      return used;
    },
  };
}

/** A steppable simulation: a battle, a region run, anything with turns. */
export interface SimEngine<S> {
  readonly name: string;
  start(streams: SimStreams): S;
  /** Advances one step (a turn). */
  step(state: S, budget: StepBudget): void;
  done(state: S): boolean;
  /** A stable text form of the state, hashed into the run's log hash. */
  digest(state: S): string;
}

/** A named check on a state; returns a message when violated, else null. */
export interface Invariant<S> {
  name: string;
  check(state: S): string | null;
}

export interface RunLimits {
  /** Steps before a run counts as non-terminating. */
  maxSteps: number;
  /** Ticks allowed inside one step. */
  maxTicksPerStep: number;
}

export const DEFAULT_LIMITS: RunLimits = Object.freeze({ maxSteps: 200, maxTicksPerStep: 10_000 });

export type RunOutcome = 'done' | 'step-budget' | 'tick-budget' | 'error' | 'invariant';

export interface RunRecord<S> {
  seed: number;
  outcome: RunOutcome;
  steps: number;
  /** FNV-1a over every step's digest: equal hashes mean identical runs. */
  hash: string;
  final: S | undefined;
  message?: string;
}

/** Runs one simulation from a seed. Never throws: failures are outcomes. */
export function runOnce<S>(
  engine: SimEngine<S>,
  seed: number,
  limits: RunLimits = DEFAULT_LIMITS,
  invariants: readonly Invariant<S>[] = [],
): RunRecord<S> {
  let h = fnv1a32(engine.name);
  let steps = 0;
  let state: S | undefined;
  const record = (outcome: RunOutcome, message?: string): RunRecord<S> => {
    const r: RunRecord<S> = { seed, outcome, steps, hash: hex32(h), final: state };
    if (message !== undefined) r.message = message;
    return r;
  };
  try {
    state = engine.start(battleStreams(seed));
    h = fnv1a32(engine.digest(state), h);
    while (!engine.done(state)) {
      if (steps >= limits.maxSteps) return record('step-budget', `no end within ${limits.maxSteps} steps`);
      engine.step(state, createStepBudget(limits.maxTicksPerStep));
      steps++;
      h = fnv1a32(`|${engine.digest(state)}`, h);
      for (const inv of invariants) {
        const bad = inv.check(state);
        if (bad !== null) return record('invariant', `${inv.name}: ${bad}`);
      }
    }
    return record('done');
  } catch (e) {
    if (e instanceof BudgetExceeded) return record('tick-budget', e.message);
    return record('error', e instanceof Error ? e.message : String(e));
  }
}

export interface PropertyOptions<S> {
  /** Number of runs; run i uses `deriveSeed(baseSeed, i)`. */
  runs: number;
  baseSeed: number;
  limits?: RunLimits;
  invariants?: readonly Invariant<S>[];
  /** Stop after this many failures (default: collect all). */
  maxFailures?: number;
}

export interface PropertyFailure {
  run: number;
  seed: number;
  outcome: Exclude<RunOutcome, 'done'>;
  step: number;
  message: string;
}

export interface PropertyReport {
  engine: string;
  runs: number;
  passed: number;
  failures: PropertyFailure[];
  /** Hash over every run's hash: the whole batch's fingerprint. */
  hash: string;
  steps: { min: number; max: number; total: number };
}

/** Many seeded runs, each held to the step budgets and the invariants. */
export function runProperty<S>(engine: SimEngine<S>, opts: PropertyOptions<S>): PropertyReport {
  const limits = opts.limits ?? DEFAULT_LIMITS;
  const failures: PropertyFailure[] = [];
  let h = fnv1a32(engine.name);
  let passed = 0;
  let min = Number.POSITIVE_INFINITY;
  let max = 0;
  let total = 0;
  let ran = 0;
  for (let i = 0; i < opts.runs; i++) {
    const seed = deriveSeed(opts.baseSeed, i);
    const r = runOnce(engine, seed, limits, opts.invariants);
    ran++;
    h = fnv1a32(r.hash, h);
    min = Math.min(min, r.steps);
    max = Math.max(max, r.steps);
    total += r.steps;
    if (r.outcome === 'done') passed++;
    else {
      failures.push({ run: i, seed, outcome: r.outcome, step: r.steps, message: r.message ?? '' });
      if (opts.maxFailures !== undefined && failures.length >= opts.maxFailures) break;
    }
  }
  return {
    engine: engine.name,
    runs: ran,
    passed,
    failures,
    hash: hex32(h),
    steps: { min: ran ? min : 0, max, total },
  };
}
