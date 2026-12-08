/**
 * Tidewater's side quest (track NPC-CORE demo, `content/_lib/sideQuest.ts`): the Cradlewater
 * fisher lost a lucky float on Glasswater Flats. The float appears on the flats once asked; the
 * fisher pays two Keen Orbs for it. `./scripts.ts` exports the quest and the fisher's trigger;
 * `./glasswater-flats.area.ts` places the float.
 */
import { sideQuest } from '../../../_lib/sideQuest';

export const FLOAT_QUEST = sideQuest('tidewater', {
  id: 'lucky-float',
  title: 'The lucky float',
  giver: { area: 'cradlewater', npc: 'float-fisher', speaker: 'Fisher' },
  ask: [
    ['My lucky float drifted off on the tide.', 'It washed up on Glasswater Flats, past Stiltmoor.'],
    ['It sits by the lagoon, I bet. Could you fetch it?'],
  ],
  reminder: [['Any sign of my float? Look by the lagoon on the flats.']],
  find: {
    kind: 'item',
    area: 'glasswater-flats',
    x: 28,
    y: 12,
    item: 'lucky-float',
    label: 'Find the fisher’s float by the lagoon on Glasswater Flats.',
  },
  returnLabel: 'Take the float back to the fisher in Cradlewater.',
  thanks: [['My float! Not a scratch on it.', 'Here, take these for your trouble.']],
  reward: { item: 'keen-orb', qty: 2 },
  after: [['The fish bite again. Must be the float.']],
});

/** The float on the flats (absent until the fisher asks). */
export const FLOAT_QUEST_PICKUP = FLOAT_QUEST.pickup as NonNullable<typeof FLOAT_QUEST.pickup>;
