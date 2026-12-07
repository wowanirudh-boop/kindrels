/** Director Amara Quell: Director of the Starwell Observatory, keeper of the old star charts and of the tombs’ records. See content/story/bible.md. */
import { factionId, speakerId } from '../../../src/contracts/ids';
import type { RegionalLeadCast } from '../types';

export const CAST_MEMBER: RegionalLeadCast = {
  id: speakerId('quell'),
  name: 'Director Amara Quell',
  factionId: factionId('observatory'),
  portrait: 'portrait/quell',
  role: 'regional-lead',
  home: 'starwell',
  appears: ['starwell'],
  summary: 'Director of the Starwell Observatory, keeper of the old star charts and of the tombs’ records.',
  voiceNote:
    'Exact and dry; star and clock words. Impatient with fools, patient with students. Corrects numbers, including her own.',
  epilogue: [
    'The charter holds. The tombs are sealed. The wells are full.',
    'We argue with Moreno weekly. Healthy.',
  ],
  sampleLines: [
    ['Those charts are three hundred years old. Some of those stars have moved.'],
    ["You can dig a tomb once. After that it's a hole."],
    ['The Starfall came from there. And some of it never came down.'],
  ],
};
