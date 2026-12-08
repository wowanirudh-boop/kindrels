/**
 * The AI tiers as `BattleAgent`s (trainers-competition draft §3.2; track T15). An agent
 * reads only the `SideView` it is given and draws only from its own stream: with `seed` it
 * owns a stream seeded separately from the battle; without it, it uses the engine's
 * per-side `ai:<side>` stream. Each decision forks a child stream named by the turn, so a
 * decision is a function of the seed, the view and the agent's own memory — never of the
 * order commands are collected in, the foe's command or the battle's RNG state.
 */
import type {
  BattleAgent,
  BattleData,
  ReplacementRequest,
  SideView,
  TurnCommand,
  TurnRequest,
} from '../../contracts/battle';
import type { FormDef } from '../../contracts/form';
import type { FormId } from '../../contracts/ids';
import type { Rng } from '../../contracts/rng';
import type { AiTier, TrainerPlan } from '../../contracts/trainer';
import { DEFAULT_EFFECTS } from '../battle/effects/kinds';
import type { EffectRegistry } from '../battle/effects/registry';
import { makeForecast } from '../battle/view';
import { createRng } from '../rng';
import { type Beliefs, makeBeliefs } from './beliefs';
import { type AgentItems, AgentMemory } from './memory';
import { planProfile, type ResolvedPlan, resolvePlan } from './plan';
import { type ProfileWeights, profileFor } from './profiles';
import { type Ctx, foeOf } from './search';
import { adaptProfile, type PlayerTendencies } from './tendencies';
import { basicTurn } from './tiers/basic';
import { replaceByMatchup, replaceInOrder, replaceRandom } from './tiers/common';
import { expertTurn } from './tiers/expert';
import { type MasterStrategy, masterStrategy, masterTurn, replaceWithPlanning } from './tiers/master';
import { smartTurn } from './tiers/smart';
import { wildTurn } from './tiers/wild';

export const AI_TIER_NAMES: Readonly<Record<AiTier, string>> = Object.freeze({
  0: 'Wild',
  1: 'Basic',
  2: 'Smart',
  3: 'Expert',
  4: 'Master',
});

export interface AiAgentOptions {
  tier: AiTier;
  data: BattleData;
  /** An archetype id (`TrainerDef.aiProfile`) or explicit weights; neutral by default. */
  profile?: string | ProfileWeights;
  /** The form catalog, for learnset guesses and base stats (the game passes `CONTENT.forms`). */
  forms?: ReadonlyMap<FormId, FormDef>;
  /** The side's bag; without it the agent uses no items. */
  items?: AgentItems;
  /** The agent's own stream seed; without it, the engine's `ai:<side>` stream. */
  seed?: number;
  registry?: EffectRegistry;
  /** Master (and named trainers on Master): the player's observed tendencies. */
  tendencies?: PlayerTendencies;
  /** Shares one belief model between agents (it caches guesses). */
  beliefs?: Beliefs;
  /**
   * The trainer's game plan (`TrainerDef.plan`, track LEADERS-CORE). Tier 1 opens with it, tiers
   * 2–4 value it in every payoff and replacement; tier 0 ignores it. Absent: no change.
   */
  plan?: TrainerPlan;
}

/** The plan bound to the agent's data, or undefined (tier 0 and no plan). */
function boundPlan(
  o: Pick<AiAgentOptions, 'plan' | 'data' | 'forms'>,
  tier: AiTier,
): ResolvedPlan | undefined {
  return o.plan && tier >= 1 ? resolvePlan(o.plan, o.data.moves, o.forms) : undefined;
}

/** A tier as a `BattleAgent`. */
export function createAiAgent(id: string, o: AiAgentOptions): BattleAgent {
  const beliefs = o.beliefs ?? makeBeliefs(o.data, o.forms);
  const forecast = makeForecast(o.data, beliefs.priors);
  const memory = new AgentMemory(o.items);
  const registry = o.registry ?? DEFAULT_EFFECTS;
  const plan = boundPlan(o, o.tier);
  let profile = typeof o.profile === 'object' ? o.profile : profileFor(o.profile);
  if (plan && o.tier >= 2) profile = planProfile(profile, plan);
  if (o.tier >= 4 && o.tendencies) profile = adaptProfile(profile, o.tendencies);
  const own = o.seed === undefined ? null : createRng(o.seed).fork('ai');

  const ctxOf = (view: SideView): Ctx => {
    memory.side = view.side;
    return {
      view,
      data: o.data,
      beliefs,
      forecast,
      profile,
      memory,
      registry,
      me: view.side,
      foe: foeOf(view.side),
      ...(plan ? { plan } : {}),
    };
  };
  const decisionRng = (rng: Rng, label: string): Rng => (own ?? rng).fork(label);

  return {
    id,
    chooseTurn(view: SideView, req: TurnRequest, rng: Rng): TurnCommand {
      const ctx = ctxOf(view);
      const r = decisionRng(rng, `turn:${req.turn}`);
      switch (o.tier) {
        case 0:
          return wildTurn(ctx, req, r);
        case 1:
          return basicTurn(ctx, req);
        case 2:
          return smartTurn(ctx, req);
        case 3:
          return expertTurn(ctx, req);
        default:
          return masterTurn(ctx, req, r);
      }
    },
    chooseReplacements(view: SideView, req: ReplacementRequest, rng: Rng): number[] {
      const ctx = ctxOf(view);
      const r = decisionRng(rng, `replace:${view.field.turn}:${req.slots.join(',')}`);
      switch (o.tier) {
        case 0:
          return replaceRandom(view, req, r);
        case 1:
          return replaceInOrder(view, req);
        case 2:
        case 3:
          return replaceByMatchup(ctx, req);
        default:
          return replaceWithPlanning(ctx, req);
      }
    },
    observe: (events) => memory.observe(events),
  };
}

/**
 * Master's mixed strategy for one decision, without choosing (for tests and tuning tools):
 * a fresh agent's view of the turn.
 */
export function masterMixedStrategy(
  view: SideView,
  req: TurnRequest,
  o: Omit<AiAgentOptions, 'tier' | 'seed'>,
): MasterStrategy {
  const beliefs = o.beliefs ?? makeBeliefs(o.data, o.forms);
  const plan = boundPlan(o, 4);
  let profile = typeof o.profile === 'object' ? o.profile : profileFor(o.profile);
  if (plan) profile = planProfile(profile, plan);
  const ctx: Ctx = {
    view,
    data: o.data,
    beliefs,
    forecast: makeForecast(o.data, beliefs.priors),
    profile: o.tendencies ? adaptProfile(profile, o.tendencies) : profile,
    memory: new AgentMemory(o.items),
    registry: o.registry ?? DEFAULT_EFFECTS,
    me: view.side,
    foe: foeOf(view.side),
    ...(plan ? { plan } : {}),
  };
  ctx.memory.side = view.side;
  return masterStrategy(ctx, req);
}
