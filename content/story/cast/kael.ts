/** Marshal Idris Kael: Marshal of the Dominion, commander of the Iron Fleet; a boss who is willing to lose, because he plans for it. See content/story/bible.md. */
import { factionId, speakerId } from '../../../src/contracts/ids';
import type { LeaderCast } from '../types';

export const CAST_MEMBER: LeaderCast = {
  id: speakerId('kael'),
  name: 'Marshal Idris Kael',
  factionId: factionId('dominion'),
  portrait: 'portrait/kael',
  role: 'faction-leader',
  home: 'iron-capital',
  appears: ['iron-capital', 'first-wilds'],
  summary:
    'Marshal of the Dominion, commander of the Iron Fleet; a boss who is willing to lose, because he plans for it.',
  voiceNote:
    'Calm, formal, brief. Speaks in orders even when asking. Respects strong opponents and says so. Never threatens; states consequences. Never cackles, never sneers.',
  case: 'Eight regions guard themselves, and none of them well; one order would keep everyone safe.',
  rightAbout:
    'The regions have no shared defence, and the Assembly has debated it for twenty years without acting.',
  epilogue: {
    heard: [
      "They let me plant trees at the reserve's edge. Thorough work.",
      'Tell the Assembly I keep to the rules. All of them.',
    ],
    opposed: [
      'The Assembly reads my letters. I write them anyway.',
      'Someone should still be thinking about defence.',
    ],
  },
  sampleLines: [
    ['Every region guards itself, and none of them well. I am offering one wall.'],
    ['The lottery is fair. Every name goes in. That is what fair means.'],
    ['You fought well. I note it. I note everything.'],
  ],
};
