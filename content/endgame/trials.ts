/**
 * Grandmaster tactical trials (design document §23 v0.45; track ENDGAME): hand-authored
 * scenarios with set teams on both sides, fixed seeds and conditions. The grandmaster lends the
 * team; the player's own Kindrels stay home, so a trial tests the player's tactics, not their
 * training. Each is cleared when its battle is won by its objective and its conditions hold;
 * the reward is granted once. Every trial here is solved by the smart AI on its fixed seed in
 * tests/sim/endgame/trials.test.ts, so none is impossible.
 *
 * Formats used: singles, doubles, boss (two actions a turn), survive, guard an ally and a
 * restricted battle. Moves left out equip the last four each Kindrel knows at its level.
 */
import type { TrialDef } from '../../src/contracts/endgame';
import { type FormId, itemId } from '../../src/contracts/ids';

const k = (formId: string, level: number) => Object.freeze({ formId: formId as FormId, level });

/** The grandmaster who sets the trials (the hub NPC). */
export const GRANDMASTER = Object.freeze({ name: 'Orla Vance', title: 'Grandmaster' });

export const TRIALS: readonly TrialDef[] = Object.freeze([
  {
    id: 'trial-even-ground',
    name: 'Even Ground',
    brief: 'Two against two, same level. Win without losing a Kindrel.',
    hint: 'Lead with the Kindrel that resists their opener, and switch before a bad matchup, not after.',
    format: 'singles',
    player: [k('dukevolt', 300), k('rheoblaze', 300)],
    foe: [k('pagorime', 300), k('oakglaive', 300)],
    foeName: 'Student Pell',
    foeTitle: 'Trial opponent',
    foeAiTier: 2,
    objective: { kind: 'defeatAll' },
    conditions: { noFaints: true },
    seed: 1101,
    requires: null,
    reward: { itemId: itemId('damp-moss'), count: 1 },
  },
  {
    id: 'trial-against-the-clock',
    name: 'Against the Clock',
    brief: 'Three against three. Finish it within twelve turns.',
    hint: 'Do not trade blows: hit what is weak to you, and keep stamina for the last Kindrel.',
    format: 'singles',
    player: [k('rheostorm', 320), k('glaciwyrm', 320), k('brawlhammer', 320)],
    foe: [k('onyxspire', 300), k('tarthicket', 300), k('cablemaw', 300)],
    foeName: 'Tutor Imre',
    foeTitle: 'Trial opponent',
    foeAiTier: 2,
    objective: { kind: 'defeatAll' },
    conditions: { maxTurns: 12 },
    seed: 1202,
    requires: null,
    reward: { itemId: itemId('kite-feather'), count: 1 },
  },
  {
    id: 'trial-the-titan',
    name: 'The Titans',
    brief: 'Two titans, far above your level, each acting twice a turn. Bring them down.',
    hint: 'They strike twice, so trade only with what resists them, and make every hit super-effective.',
    format: 'singles',
    player: [k('rheoblaze', 300), k('brawlhammer', 300), k('oastvolt', 300)],
    foe: [k('kolossaur', 480), k('onyxspire', 460)],
    foeName: 'The Titans',
    foeTitle: 'Trial boss',
    foeAiTier: 3,
    foeActionsPerTurn: 2,
    objective: { kind: 'defeatAll' },
    conditions: {},
    seed: 1303,
    requires: 'trial-even-ground',
    reward: { itemId: itemId('manual-hold-fast'), count: 1 },
  },
  {
    id: 'trial-hold-the-line',
    name: 'Hold the Line',
    brief: 'Their team is far stronger. Keep one Kindrel standing for ten turns.',
    hint: 'Resting and switching buy turns. A sturdy Kindrel that resists them is worth more than damage.',
    format: 'singles',
    player: [k('wardmace', 300), k('glintkeep', 300), k('langrampart', 300)],
    foe: [k('forgewyrm', 460), k('noxcinder', 460), k('dynastorm', 460)],
    foeName: 'Warden Sefa',
    foeTitle: 'Trial opponent',
    foeAiTier: 3,
    objective: { kind: 'survive', turns: 10 },
    conditions: {},
    seed: 1404,
    requires: 'trial-against-the-clock',
    reward: { itemId: itemId('manual-steady-breath'), count: 1 },
  },
  {
    id: 'trial-the-ward',
    name: 'The Ward',
    brief: 'Doubles. Your right-hand Kindrel is the ward: win without letting it fall.',
    hint: 'Take the foes down fast from the left, and let the ward guard or rest rather than attack.',
    format: 'doubles',
    player: [k('sunsabre', 320), k('wardmace', 300), k('torchstack', 320), k('sterngill', 320)],
    foe: [k('mortcloak', 290), k('slinkshade', 290), k('hazemantle', 290)],
    foeName: 'Twins Aro and Esk',
    foeTitle: 'Trial opponents',
    foeAiTier: 2,
    objective: { kind: 'guard' },
    conditions: {},
    seed: 1505,
    requires: 'trial-the-titan',
    reward: { itemId: itemId('manual-whistling-wind'), count: 1 },
  },
  {
    id: 'trial-old-ways',
    name: 'Old Ways',
    brief: 'No combos, no Calls, no moves above power 60. Win with plain orders.',
    hint: 'Without big moves, type matchups and stat changes decide it. Set up before you strike.',
    format: 'singles',
    player: [k('mesmeray', 320), k('exopummel', 320), k('croptusk', 320)],
    foe: [k('sigilink', 310), k('bellowmaw', 310), k('noxdread', 310)],
    foeName: 'Archivist Lune',
    foeTitle: 'Trial opponent',
    foeAiTier: 3,
    objective: { kind: 'defeatAll' },
    conditions: {},
    restriction: {
      id: 'trial-old-ways',
      label: 'Power 60 or less, no combos, no Calls',
      maxMovePower: 60,
      noCombos: true,
      noCalls: true,
    },
    seed: 1606,
    requires: 'trial-hold-the-line',
    reward: { itemId: itemId('manual-shard-scatter'), count: 1 },
  },
  {
    id: 'trial-grandmaster',
    name: 'The Grandmaster',
    brief: 'The grandmaster’s own team: a boss that acts twice. Win within twenty turns.',
    hint: 'Her lead acts twice but tires fast. Make it spend stamina, then strike while it rests.',
    format: 'singles',
    player: [k('dynastorm', 340), k('eonterran', 340), k('threndrake', 340)],
    foe: [k('forgewyrm', 360), k('hauntumbra', 350)],
    foeName: GRANDMASTER.name,
    foeTitle: GRANDMASTER.title,
    foeAiTier: 4,
    foeActionsPerTurn: 2,
    objective: { kind: 'defeatAll' },
    conditions: { maxTurns: 20 },
    seed: 1707,
    requires: 'trial-old-ways',
    reward: { itemId: itemId('manual-canopy-beam'), count: 1 },
  },
] satisfies TrialDef[]);

/** A trial by id. */
export function trialById(id: string): TrialDef | undefined {
  return TRIALS.find((t) => t.id === id);
}
