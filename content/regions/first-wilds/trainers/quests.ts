/**
 * First Wilds trainers that only a town quest battles (track TOWNLIFE-first-wilds): no tile of
 * their own; a quest NPC runs the battle from its script (`world/quests.ts`).
 *
 * - **Surveyor Pell**, the fleet's hired survey hand who capped Emberroot's east vent: the
 *   forge-keeper's quest. A contractor, not Fleet staff, so no faction and no doctrine; levelled
 *   with Cinderfall Road's first trainers, since the quest opens on arrival.
 */
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { type PlacedTrainer, row } from './defs';

const FIRST_WILDS_QUEST_TRAINERS: readonly PlacedTrainer[] = [
  row({
    id: 'surveyor-pell',
    name: 'Surveyor Pell',
    title: 'Survey hand',
    role: 'route',
    rel: [100, 140],
    story: 60,
    cls: 'artificer',
    ai: 'opportunist',
    team: ['charlug', 'oasthatch'],
    intro: 'The cap stays until the readings are done. Unless you out-read me.',
    defeat: 'Fine. Readings done. I’ll lift the cap.',
    after: ['The vent’s open. The fleet can measure something else.'],
  }),
];

/** Their definitions (they stand on no tile). */
export const FIRST_WILDS_QUEST_TRAINER_DEFS: readonly TrainerDef[] = FIRST_WILDS_QUEST_TRAINERS.map(
  (p) => p.def,
);
