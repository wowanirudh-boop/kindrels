/** Rafe Mallory: The underdog: a late scholarship student who loses often, laughs about it, and gets a bit better every day. See content/story/bible.md. */
import { rivalId, speakerId } from '../../../src/contracts/ids';
import type { RivalCast } from '../types';

export const CAST_MEMBER: RivalCast = {
  id: speakerId('rafe'),
  name: 'Rafe Mallory',
  portrait: 'portrait/rafe',
  role: 'rival',
  home: 'hub',
  appears: ['hub', 'tidewater', 'terrace', 'starwell', 'fjord', 'canopy', 'first-wilds'],
  summary:
    'The underdog: a late scholarship student who loses often, laughs about it, and gets a bit better every day.',
  voiceNote:
    'Jokes at his own expense, never at anyone else’s. Talks too much when nervous, then catches himself. Counts small wins out loud. Proud only once, and quietly.',
  rivalId: rivalId('rafe'),
  personality: 'underdog',
  philosophy: 'Every day a bit better.',
  beats: {
    1: 'Loses, or nearly, laughs, and writes down what went wrong. His Kindrels are as new to this as he is.',
    2: 'He has just won a hall on his fourth try and is quietly thrilled. He asks for a battle to see whether it was luck.',
    3: 'He has beaten another rival in a bracket and does not know what to do with the feeling. He battles the player as an equal, and says so.',
  },
  advanced: {
    'first-wilds':
      'Holds the alliance’s camp together: food, jokes and the night watch. Anchor for the global top 3.',
  },
  fate: 'Usually finishes in the world top 3 (anchor). Either way he opens a hall for late starters in his home town.',
  epilogue: {
    warm: ["Top three or not, I'm opening a hall. For late starters.", "You're the first guest. Obviously."],
    cool: ['Every day a bit better. Still.', "Turns out that's a whole career."],
  },
  sampleLines: [
    ["I've lost to every hall master here. Twice, to some.", "Third time's the charm. Or the fourth."],
    ['Every day a bit better. Today, a very small bit.'],
    ['I beat Cassia. Me! In a bracket!', 'Nobody tell her I cried.'],
  ],
};
