/** Cassia Reyne: The prodigy: unbeaten when the story opens, and sure that a win is the only proof worth having. See content/story/bible.md. */
import { rivalId, speakerId } from '../../../src/contracts/ids';
import type { RivalCast } from '../types';

export const CAST_MEMBER: RivalCast = {
  id: speakerId('cassia'),
  name: 'Cassia Reyne',
  portrait: 'portrait/cassia',
  role: 'rival',
  home: 'hub',
  appears: ['hub', 'tidewater', 'terrace', 'starwell', 'fjord', 'canopy', 'sky-shelf', 'first-wilds'],
  summary: 'The prodigy: unbeaten when the story opens, and sure that a win is the only proof worth having.',
  voiceNote:
    'Short declaratives, rarely more than six words a sentence. No questions until beat 3. Never says sorry; says "noted" instead. Warmth shows only as a demand for a rematch.',
  rivalId: rivalId('cassia'),
  personality: 'prodigy',
  philosophy: 'Winning proves everything.',
  beats: {
    1: 'Dismissive. She battles the player to see whether they are worth remembering, and says so whatever the result.',
    2: 'The close call. The battle goes the distance. If she loses, it is her first loss and she asks for a rematch she does not need; if she wins, she admits it was close, the first time she has said so.',
    3: 'Overtraining. Her lead Kindrel is exhausted and she keeps drilling it. A local trainer, or the player, makes her stop; for the first time she rests a Kindrel, then battles anyway.',
  },
  advanced: {
    'sky-shelf':
      'In the Lattice labs she sees forced-evolved Kindrels: strong, brittle, blank. She turns down the Ascendancy’s invitation: “That is not winning. That is skipping.”',
    'first-wilds': 'Holds the line beside the player at the origin tree. Anchor for the global final.',
  },
  fate: 'Usually meets the player in the global final (anchor). Afterwards she coaches juniors at Meridian and still trains every morning: she learned to train rather than prove.',
  epilogue: {
    warm: ['Rematch. Next season. Bring your best.', 'And thank you. For the loss. I needed it.'],
    cool: ['Good season. I will be better.', 'So will you. That is the point.'],
  },
  sampleLines: [
    ['Winning proves everything.', 'So prove something.'],
    ['You were close. Nobody gets close.'],
    ["She's tired. I know. I'm tired too.", 'We rest today. Tomorrow we win.'],
  ],
};
