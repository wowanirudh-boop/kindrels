/**
 * Expected play per region, for the income simulation (`incomeCurve` in src/engine/economy;
 * tests/sim/economy). These are planning estimates, not content: the regions' trainer data
 * will replace the counts as it is written, and the simulation should be rerun then.
 *
 * Region index = k, the completed regions when it is entered: k = 0–4 are the standard
 * regions (6 halls each), k = 5–7 the advanced ones (5, 7 and 5 halls), and k = 8 is the
 * global championship alone.
 */
import type { TrainerRole } from '../../src/contracts/trainer';

/** Halls per region by k (owner answer M4a). */
export const HALLS_BY_K: readonly number[] = Object.freeze([6, 6, 6, 6, 6, 5, 7, 5, 0]);

/** Junior trainers per hall; they pay route prizes. */
export const JUNIORS_PER_HALL = 3;

/** Trainers met outside halls and the championship in one region (k = 0–7). */
export const FIELD_TRAINERS: Readonly<Partial<Record<TrainerRole, number>>> = Object.freeze({
  route: 30,
  story: 4,
  factionGrunt: 10,
  factionAdmin: 2,
  factionLeader: 1,
});

/** The championship a player wins, in battle order: six bracket rounds, the High Council, the final stage. */
export const CHAMPIONSHIP_BATTLES: readonly TrainerRole[] = Object.freeze([
  'entrantD',
  'entrantC',
  'entrantB',
  'entrantA',
  'entrantS',
  'entrantS',
  'councillor',
  'councillor',
  'councillor',
  'councillor',
  'champion',
  'rival',
]);

/** Expected losses per region on Normal; each costs that battle's prize. */
export const EXPECTED_LOSSES: Readonly<Partial<Record<TrainerRole, number>>> = Object.freeze({
  hallMaster: 2,
  councillor: 1,
  rival: 1,
});

/** Dig spots dug per region in ordinary play (not farming). */
export const EXPECTED_DIGS_PER_REGION = 40;

/** One region's kit: item id to count. */
export type Kit = Readonly<Record<string, number>>;

/**
 * The target kit: what a player buys in region k, before its championship. The simulation
 * checks that income covers it and that it is a real share of income (money matters).
 */
export const KIT_BY_K: readonly Kit[] = Object.freeze<Kit[]>([
  // k = 0: first orbs and salves (tiers 1–2)
  { 'field-orb': 25, 'mending-salve': 15, 'clearwater-drops': 5, 'rekindle-spark': 3, 'deep-salve': 3 },
  // k = 1
  {
    'field-orb': 15,
    'keen-orb': 10,
    'shore-orb': 3,
    'mending-salve': 10,
    'deep-salve': 10,
    'clearwater-drops': 5,
    'rekindle-spark': 6,
    'stamina-draught': 2,
  },
  // k = 2: the first held items (tier 3)
  {
    'keen-orb': 20,
    'squall-orb': 3,
    'dusk-orb': 3,
    'deep-salve': 15,
    'remedy-tonic': 6,
    'rekindle-spark': 8,
    'stamina-draught': 3,
    'weighted-band': 1,
    'fire-charm': 1,
  },
  // k = 3
  {
    'keen-orb': 25,
    'lull-orb': 5,
    'deep-salve': 15,
    'remedy-tonic': 10,
    'rekindle-spark': 10,
    'stamina-draught': 5,
    'focus-prism': 1,
    'bark-vest': 1,
    'water-charm': 1,
  },
  // k = 4 (tier 4 opens late in the region)
  {
    'summit-orb': 10,
    'keen-orb': 15,
    'remedy-tonic': 12,
    'whole-tonic': 6,
    'rekindle-spark': 12,
    'stamina-draught': 5,
    'calm-pendant': 1,
    'sight-lens': 1,
    'grass-charm': 1,
  },
  // k = 5
  {
    'summit-orb': 20,
    'whole-tonic': 10,
    'remedy-tonic': 12,
    'rekindle-spark': 15,
    'stamina-draught': 8,
    'whetstone-chip': 1,
    'breath-bead': 1,
    'electric-charm': 1,
    'ice-charm': 1,
    'wool-scarf': 1,
  },
  // k = 6 (tier 5 opens)
  {
    'summit-orb': 25,
    'whole-tonic': 15,
    'remedy-tonic': 15,
    'bright-rekindle': 5,
    'rekindle-spark': 10,
    'stamina-draught': 10,
    'thrift-knot': 1,
    'kite-feather': 1,
    'dragon-charm': 1,
    'psychic-charm': 1,
    'bell-earring': 1,
  },
  // k = 7
  {
    'summit-orb': 30,
    'star-orb': 5,
    'whole-tonic': 20,
    'remedy-tonic': 15,
    'bright-rekindle': 8,
    'stamina-draught': 12,
    'astra-charm': 1,
    'metal-charm': 1,
    'ghost-charm': 1,
    'light-charm': 1,
    'thrift-knot': 1,
  },
  // k = 8: the global championship; restock only
  { 'whole-tonic': 25, 'bright-rekindle': 10, 'remedy-tonic': 15, 'stamina-draught': 15 },
]);
