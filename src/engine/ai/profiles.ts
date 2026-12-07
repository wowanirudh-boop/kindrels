/**
 * AI profiles (trainers-competition draft §3.2; design document §20, adopted proposal). A
 * profile is a weight vector: personality chooses what a trainer prefers, the tier sets how
 * well it executes. Every weight is a multiplier around 1 (neutral); the scoring code reads
 * them, so a profile never changes stats, only preferences.
 */

export const PROFILE_WEIGHT_KEYS = [
  'aggression',
  'setup',
  'switching',
  'status',
  'combo',
  'stall',
  'callUse',
  'risk',
] as const;
export type ProfileWeightKey = (typeof PROFILE_WEIGHT_KEYS)[number];

/**
 * - aggression: damage dealt and knockouts;
 * - setup: own stat stages, weather, terrain and side conditions;
 * - switching: willingness to switch (below 1 adds a penalty to every switch);
 * - status: inflicting statuses and lowering foe stages;
 * - combo: starting combos;
 * - stall: healing, Rest, guarding and stamina conservation;
 * - callUse: willingness to spend CP;
 * - risk: trust in the prediction over the worst case (Expert and Master), and how little
 *   own damage taken is feared.
 */
export type ProfileWeights = Readonly<Record<ProfileWeightKey, number>>;

/** The nine archetypes (§20). */
export const ARCHETYPES = [
  'aggressor',
  'counterSpecialist',
  'strategist',
  'attrition',
  'comboSpecialist',
  'adaptive',
  'opportunist',
  'defensive',
  'disruptor',
] as const;
export type Archetype = (typeof ARCHETYPES)[number];

const w = (o: Partial<Record<ProfileWeightKey, number>>): ProfileWeights =>
  Object.freeze({
    aggression: 1,
    setup: 1,
    switching: 1,
    status: 1,
    combo: 1,
    stall: 1,
    callUse: 1,
    risk: 1,
    ...o,
  });

/** The neutral profile: every weight 1. */
export const NEUTRAL_PROFILE: ProfileWeights = w({});

/** Tuning numbers (low confidence; balance work changes this table only). */
export const PROFILES: Readonly<Record<Archetype, ProfileWeights>> = Object.freeze({
  aggressor: w({ aggression: 1.4, setup: 0.7, switching: 0.6, status: 0.6, stall: 0.5, risk: 1.4 }),
  counterSpecialist: w({ switching: 1.5, status: 0.9, setup: 0.8, risk: 0.8 }),
  strategist: w({ callUse: 1.15 }),
  attrition: w({ aggression: 0.85, status: 1.4, stall: 1.5, setup: 0.9, risk: 0.7 }),
  comboSpecialist: w({ combo: 1.6, setup: 1.15, switching: 0.8 }),
  adaptive: w({}),
  opportunist: w({ aggression: 1.2, risk: 1.25, status: 0.8, stall: 0.8 }),
  defensive: w({ aggression: 0.9, stall: 1.35, switching: 1.25, risk: 0.6, setup: 0.9 }),
  disruptor: w({ status: 1.5, callUse: 1.4, setup: 0.7, aggression: 0.9 }),
});

/** How strongly adaptation may move a weight (Master): within [1/ADAPT_LIMIT, ADAPT_LIMIT]×. */
export const ADAPT_LIMIT = 1.5;

export function isArchetype(id: string): id is Archetype {
  return (ARCHETYPES as readonly string[]).includes(id);
}

/**
 * The weights for a trainer's `aiProfile` id. Unknown ids fall back to the neutral profile,
 * so a trainer authored before its archetype exists still battles.
 */
export function profileFor(id: string | undefined): ProfileWeights {
  return id !== undefined && isArchetype(id) ? PROFILES[id] : NEUTRAL_PROFILE;
}

/** Multiplies weights (adaptation), clamping each to [0.25, 2.5]. */
export function scaleProfile(
  p: ProfileWeights,
  mul: Partial<Record<ProfileWeightKey, number>>,
): ProfileWeights {
  const out: Record<ProfileWeightKey, number> = { ...p };
  for (const k of PROFILE_WEIGHT_KEYS) {
    const m = mul[k];
    if (m !== undefined) out[k] = Math.max(0.25, Math.min(2.5, p[k] * m));
  }
  return Object.freeze(out);
}
