/**
 * The campaign runner (architecture draft §3.9 item 4): personas play each region's hall
 * at each visit position and difficulty. Combat and creatures-progression own the targets;
 * this file owns the runner. The model is pluggable; `stubCampaignModel` stands in.
 */

import { REGION_IDS, type RegionId } from '../../../src/contracts/ids';
import { DIFFICULTIES, type Difficulty } from '../../../src/contracts/trainer';
import { deriveSeed, fnv1a32 } from '../../../src/engine/rng';
import { DEFAULT_LIMITS, type RunLimits, runOnce, type SimEngine } from './harness';
import { stubBattleEngine } from './stubEngine';

export const PERSONA_IDS = ['casual', 'strategist', 'speedrunner', 'grinder'] as const;
export type PersonaId = (typeof PERSONA_IDS)[number];

export interface RegionScenario {
  regionId: RegionId;
  /** 0 for the first region played, up to 7. */
  visitIndex: number;
  persona: PersonaId;
  difficulty: Difficulty;
}

/** A hall battle the model sets up for one attempt. */
export interface HallBattle<S> {
  engine: SimEngine<S>;
  /** The side that won, or null; side 0 is the player. */
  winner(state: S): 0 | 1 | null;
}

/** What a campaign model provides: the player's level at the hall and the battle per attempt. */
export interface CampaignModel {
  name: string;
  levelAtHall(s: RegionScenario): number;
  /** Levels gained between failed attempts. */
  levelsPerRetry(s: RegionScenario): number;
  hallBattle(s: RegionScenario, playerLevel: number): HallBattle<unknown>;
}

/** Attempts before a run counts as a loss. */
export const MAX_HALL_ATTEMPTS = 5;

export interface CampaignOptions {
  model: CampaignModel;
  baseSeed: number;
  runsPerScenario: number;
  regions?: readonly RegionId[];
  visits?: readonly number[];
  personas?: readonly PersonaId[];
  difficulties?: readonly Difficulty[];
  limits?: RunLimits;
}

export interface CampaignRow extends RegionScenario {
  runs: number;
  /** Runs that beat the hall within `MAX_HALL_ATTEMPTS`. */
  wins: number;
  attempts: number;
  /** Sum of the player's level when the hall was first attempted. */
  levelAtHall: number;
  turns: number;
  /** Attempts that broke a budget or threw. */
  faults: number;
}

export interface CampaignResult {
  model: string;
  baseSeed: number;
  runsPerScenario: number;
  rows: CampaignRow[];
  faults: { scenario: RegionScenario; seed: number; outcome: string; message: string }[];
}

/** Runs every scenario; deterministic in `baseSeed`. */
export function runCampaign(opts: CampaignOptions): CampaignResult {
  const regions = opts.regions ?? REGION_IDS;
  const visits = opts.visits ?? [0];
  const personas = opts.personas ?? PERSONA_IDS;
  const difficulties = opts.difficulties ?? DIFFICULTIES;
  const limits = opts.limits ?? DEFAULT_LIMITS;
  const rows: CampaignRow[] = [];
  const faults: CampaignResult['faults'] = [];

  for (const regionId of regions)
    for (const visitIndex of visits)
      for (const persona of personas)
        for (const difficulty of difficulties) {
          const scenario: RegionScenario = { regionId, visitIndex, persona, difficulty };
          // Each scenario's seed comes from its name, so adding scenarios never shifts others.
          const scenarioSeed = deriveSeed(
            opts.baseSeed,
            fnv1a32(`${regionId}/${visitIndex}/${persona}/${difficulty}`),
          );
          const row: CampaignRow = {
            ...scenario,
            runs: 0,
            wins: 0,
            attempts: 0,
            levelAtHall: 0,
            turns: 0,
            faults: 0,
          };
          for (let run = 0; run < opts.runsPerScenario; run++) {
            let level = opts.model.levelAtHall(scenario);
            row.levelAtHall += level;
            row.runs++;
            for (let attempt = 0; attempt < MAX_HALL_ATTEMPTS; attempt++) {
              const seed = deriveSeed(scenarioSeed, run * MAX_HALL_ATTEMPTS + attempt);
              const battle = opts.model.hallBattle(scenario, level);
              const r = runOnce(battle.engine, seed, limits);
              row.attempts++;
              row.turns += r.steps;
              if (r.outcome !== 'done') {
                row.faults++;
                faults.push({ scenario, seed, outcome: r.outcome, message: r.message ?? '' });
                break;
              }
              if (r.final !== undefined && battle.winner(r.final) === 0) {
                row.wins++;
                break;
              }
              level += opts.model.levelsPerRetry(scenario);
            }
          }
          rows.push(row);
        }
  return {
    model: opts.model.name,
    baseSeed: opts.baseSeed,
    runsPerScenario: opts.runsPerScenario,
    rows,
    faults,
  };
}

const PERSONA_STUB: Record<PersonaId, { levelOffset: number; skill: number; retryLevels: number }> = {
  casual: { levelOffset: 0, skill: 55, retryLevels: 2 },
  strategist: { levelOffset: 0, skill: 90, retryLevels: 1 },
  speedrunner: { levelOffset: -4, skill: 75, retryLevels: 1 },
  grinder: { levelOffset: 6, skill: 60, retryLevels: 3 },
};
const DIFFICULTY_STUB: Record<Difficulty, { foeLevels: number; foeSkill: number }> = {
  casual: { foeLevels: -3, foeSkill: 40 },
  normal: { foeLevels: 0, foeSkill: 60 },
  hard: { foeLevels: 3, foeSkill: 80 },
  master: { foeLevels: 6, foeSkill: 95 },
};

/** Placeholder numbers that exercise the runner; not balance targets. */
export function stubCampaignModel(bug?: 'no-damage' | 'spin'): CampaignModel {
  const hallLevel = (s: RegionScenario) => 12 + 12 * s.visitIndex;
  return {
    name: `stub${bug ? `:${bug}` : ''}`,
    levelAtHall: (s) => hallLevel(s) + PERSONA_STUB[s.persona].levelOffset,
    levelsPerRetry: (s) => PERSONA_STUB[s.persona].retryLevels,
    hallBattle(s, playerLevel) {
      const foe = hallLevel(s) + DIFFICULTY_STUB[s.difficulty].foeLevels;
      const engine = stubBattleEngine({
        levels: [playerLevel, foe],
        skills: [PERSONA_STUB[s.persona].skill, DIFFICULTY_STUB[s.difficulty].foeSkill],
        ...(bug ? { bug } : {}),
      });
      return { engine: engine as SimEngine<unknown>, winner: (st) => engine.winner(st as never) };
    },
  };
}
