/**
 * The First Wilds championship (track T24; trainers-competition §3.7–3.8): the High Council
 * of four, the champion, and what the 64-entrant draw needs from the region: the returning
 * named trainers with their tiers and the region's culture name list. Rivals come from their
 * careers at run time, and the generated entrants from `generateEntrants`.
 *
 * Band positions are the engine's (High Council 0.96–0.99, champion 1.0); story position is
 * the championship's (900). Each councillor keeps to one specialisation: astra, the old
 * dragon lineages, dark and ghost, light and psychic. The champion's eight cover the region.
 */
import type { TrainerId } from '../../../../src/contracts/ids';
import { type PlacedTrainer, row, trainerIdOf } from './defs';

export const FIRST_WILDS_COUNCIL: readonly PlacedTrainer[] = [
  row({
    id: 'ottilie',
    name: 'Ottilie Fane',
    title: 'High Council',
    role: 'councillor',
    rel: [960, 960],
    story: 900,
    cls: 'naturalist',
    ai: 'strategist',
    team: ['jotquoll', ['urslow', 'ursorbit'], 'orbwade', ['tektibun', 'tektiflare'], 'vigilpod', 'hailcub'],
    intro: 'The stars fell here first. I read them for a living.',
    defeat: 'The stars did not warn me. Go on.',
  }),
  row({
    id: 'rurik',
    name: 'Rurik Vale',
    title: 'High Council',
    role: 'councillor',
    rel: [970, 970],
    story: 900,
    cls: 'combat-specialist',
    ai: 'aggressor',
    team: [
      ['rheokit', 'rheostorm'],
      'threnwhelp',
      'cymbolt',
      ['jaspling', 'jaspermaw'],
      'oldbrowse',
      ['xylonip', 'xylodrake'],
    ],
    intro: 'The oldest lineages answer to me. Do yours?',
    defeat: 'Yours answered louder.',
  }),
  row({
    id: 'wenna',
    name: 'Wenna Rook',
    title: 'High Council',
    role: 'councillor',
    rel: [980, 980],
    story: 900,
    cls: 'tactician',
    ai: 'disruptor',
    team: ['velkit', 'wispaw', 'eeriefoal', 'voidhatch', 'noctkit', 'tombcarp'],
    intro: 'You will not see my plan until it is finished.',
    defeat: 'Finished, and not by me.',
  }),
  row({
    id: 'ambrose',
    name: 'Ambrose Lark',
    title: 'High Council',
    role: 'councillor',
    rel: [990, 990],
    story: 900,
    cls: 'artificer',
    ai: 'counterSpecialist',
    team: ['lampip', 'arcfledge', 'wynmote', 'vowpetal', ['rivglim', 'rivlantern'], 'aurapuff'],
    intro: 'Light shows everything. Even the end of your run.',
    defeat: 'The light was on you.',
  }),
];

export const FIRST_WILDS_CHAMPION: PlacedTrainer = row({
  id: 'seren',
  name: 'Seren Ashgrove',
  title: 'Champion of the First Wilds',
  role: 'champion',
  rel: [930, 930],
  story: 900,
  cls: 'warden',
  ai: 'counterSpecialist',
  // Pivot and Calls (track LEADERS-first-wilds): resist-switches on Withdraw, Brace and Recover,
  // then a fast finisher. Six authored (ruling P6); the region pack adds two from the catalog.
  plan: 'pivot-calls',
  team: [
    {
      f: 'oozeskip',
      form: 'oozebarrow',
      moves: ['hold-fast', 'purge-draught', 'maelstrom-crush', 'tremor-stomp'],
    },
    {
      f: 'rheokit',
      form: 'rheostorm',
      moves: ['regal-poise', 'overload-crash', 'skyrend-dive', 'jolt-dash'],
    },
    { f: 'oakshoot', moves: ['bulwark-plating', 'steady-breath', 'ironbark-ram', 'anvil-drop'] },
    {
      f: 'firnfinch',
      form: 'firnlammer',
      moves: ['favouring-wind', 'cold-snap', 'jetstream-burst', 'glacier-glide'],
    },
    { f: 'wickwing', moves: ['searing-brand', 'blaze-rush', 'skyfall-strike', 'magma-surge'] },
    { f: 'wardnub', moves: ['shard-scatter', 'anvil-drop', 'monolith-drop', 'second-wind'] },
  ],
  intro: 'Everything began here. So does the last climb. Show me all of it.',
  defeat: 'Then it is yours to carry on. Well fought.',
});

/** Entrant tiers, as the competition engine names them. */
export type ReturningTier = 'D' | 'C' | 'B' | 'A' | 'S';

const RETURNING: readonly (readonly [slug: string, tier: ReturningTier])[] = [
  ['imre', 'B'],
  ['halma', 'B'],
  ['ylva', 'A'],
  ['oswin', 'A'],
  ['maelis', 'A'],
  ['edda', 'C'],
  ['ruben', 'C'],
  ['caspar', 'C'],
  ['aurelie', 'C'],
  ['kofi', 'D'],
  ['galen', 'D'],
  ['haldor', 'D'],
];

/** About twelve named trainers who return for the draw (§3.8), with their tiers. */
export const FIRST_WILDS_RETURNING: readonly { trainerId: TrainerId; tier: ReturningTier }[] = RETURNING.map(
  ([slug, tier]) => ({ trainerId: trainerIdOf(slug), tier }),
);

/** The region's culture name list for generated entrants (more than the 46 the draw needs). */
export const FIRST_WILDS_ENTRANT_NAMES: readonly string[] = [
  'Aldric',
  'Bettany',
  'Cato',
  'Delphine',
  'Emrys',
  'Farah',
  'Gideon',
  'Hester',
  'Idony',
  'Jaro',
  'Kestrel',
  'Lior',
  'Maeve',
  'Nikolai',
  'Olwen',
  'Perrin',
  'Quill',
  'Rosalind',
  'Sigrun',
  'Ulla',
  'Vesna',
  'Wilf',
  'Xanthe',
  'Yannick',
  'Zelda',
  'Ashby',
  'Briony',
  'Dace',
  'Elowen',
  'Fintan',
  'Greer',
  'Isolde',
  'Jory',
  'Kerensa',
  'Lowen',
  'Merrick',
  'Nessa',
  'Ottavio',
  'Pomona',
  'Radko',
  'Senna',
  'Ulric',
  'Verity',
  'Wendell',
  'Ysolt',
  'Zephyr',
  'Ailbe',
  'Bodhi',
  'Cerys',
  'Dunstan',
  'Eira',
  'Florin',
  'Gwen',
  'Hamish',
  'Ilse',
  'Jessamy',
  'Morwen',
  'Niall',
];
