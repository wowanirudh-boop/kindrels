/**
 * First Wilds trainers that only the region's story scenes battle (track GAP-STORYIDS): no tile,
 * no faction battle row. The scenes name them in `FIRST_WILDS_TRAINERS` (story/spine.ts).
 *
 * - **Steward Brae** at the arrival (`first-wilds-arrival`): the Order's steward tests the
 *   player before letting them in, the region's first battle, so with the first route trainers.
 * - **The Iron Fleet's three story commanders**, each a doubles battle with a rival beside the
 *   player (`FIRST_WILDS_DOUBLES`): Vell at the first nest (with the nest survey, 160), Hask at
 *   the fossil cliffs (mid region, with the greatroot picket, 520) and Orlo at Rootstock (with the
 *   origin tree's commanders, 800). Dominion doctrine: doubles, uniform Fleet teams.
 */
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { type PlacedTrainer, row } from './defs';

const FIRST_WILDS_STORY_TRAINERS: readonly PlacedTrainer[] = [
  row({
    id: 'brae',
    name: 'Steward Brae',
    title: 'Steward of the Order',
    role: 'story',
    rel: [80, 120],
    story: 40,
    cls: 'warden',
    ai: 'defensive',
    format: 'singles',
    team: ['tuffcub', 'oasthatch', 'logcub'],
    intro: 'Show me what kind of visitor you are.',
    defeat: 'You walk like a visitor. Good. Stay one.',
  }),
  row({
    id: 'commander-vell',
    name: 'Commander Vell',
    title: 'Iron Fleet commander',
    role: 'factionAdmin',
    rel: [180, 220],
    story: 160,
    cls: 'tactician',
    ai: 'strategist',
    format: 'doubles',
    faction: 'dominion',
    team: ['rubbun', 'tuskpup', 'onyxcoil', 'charlug'],
    intro: 'Fleet survey. Two by two, then, as the drill says.',
    defeat: 'Noted. The cores already sent east will have to do.',
  }),
  row({
    id: 'commander-hask',
    name: 'Commander Hask',
    title: 'Iron Fleet commander',
    role: 'factionAdmin',
    rel: [480, 520],
    story: 520,
    cls: 'tactician',
    ai: 'strategist',
    format: 'doubles',
    faction: 'dominion',
    team: ['wardnub', 'voltmite', 'zincoil', 'leadwart'],
    intro: 'The cliffs are surveyed. The cores go east. Step aside.',
    defeat: 'Rootstock runs with these cores or without them.',
  }),
  row({
    id: 'commander-orlo',
    name: 'Commander Orlo',
    title: 'Iron Fleet commander',
    role: 'factionAdmin',
    rel: [660, 700],
    story: 800,
    cls: 'tactician',
    ai: 'strategist',
    format: 'doubles',
    faction: 'dominion',
    team: ['wardnub', 'cymbolt', 'vanacurl', 'zincoil', 'leadwart'],
    intro: 'The line holds here. Rootstock is under my guard.',
    defeat: 'The line is yours. The Loom is still winding.',
  }),
];

/** Their definitions (they stand on no tile). */
export const FIRST_WILDS_STORY_TRAINER_DEFS: readonly TrainerDef[] = FIRST_WILDS_STORY_TRAINERS.map(
  (p) => p.def,
);
