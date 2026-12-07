/** Dr Severin Strand: Head of the Halo Spire academy and the Ascendancy; Ashdown’s former research partner, who kept going. See content/story/bible.md. */
import { factionId, speakerId } from '../../../src/contracts/ids';
import type { LeaderCast } from '../types';

export const CAST_MEMBER: LeaderCast = {
  id: speakerId('strand'),
  name: 'Dr Severin Strand',
  factionId: factionId('ascendancy'),
  portrait: 'portrait/strand',
  role: 'faction-leader',
  home: 'sky-shelf',
  appears: ['starwell', 'sky-shelf', 'first-wilds'],
  summary:
    'Head of the Halo Spire academy and the Ascendancy; Ashdown’s former research partner, who kept going.',
  voiceNote:
    'Courteous and precise; a lecturer who never raises his voice. Calls Ashdown "Margo". Uses "we" for civilisation. Concedes small points to win big ones. In First Wilds the precision cracks into plain speech.',
  case: 'If change can be given, why should anyone wait in poverty for it to be earned?',
  rightAbout: 'The islanders are poor and the old ways kept them so; the academy’s scholarships are real.',
  epilogue: {
    heard: [
      'I teach again. Slowly. The students ask why everything takes so long.',
      'I tell them: because it is earned.',
    ],
    opposed: ['You never forgave me. Good. I have not either.', 'The islands float. That will have to do.'],
  },
  sampleLines: [
    ['Your professor and I asked the same question. She stopped asking.', 'I did not.'],
    ['Every change I sell feeds a family on these islands. Count them, then judge me.'],
    ['Brittle, yes. Blank, sometimes. I thought we could fix that later.', 'I was wrong about later.'],
  ],
};
