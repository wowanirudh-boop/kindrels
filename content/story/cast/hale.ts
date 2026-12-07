/** Tamsin Hale: Leader of the Liberation Front; a former Fjord Isles champion who quit at the height of her career. See content/story/bible.md. */
import { factionId, speakerId } from '../../../src/contracts/ids';
import type { LeaderCast } from '../types';

export const CAST_MEMBER: LeaderCast = {
  id: speakerId('hale'),
  name: 'Tamsin Hale',
  factionId: factionId('liberation-front'),
  portrait: 'portrait/hale',
  role: 'faction-leader',
  home: 'fjord',
  appears: ['fjord', 'iron-capital', 'first-wilds'],
  summary:
    'Leader of the Liberation Front; a former Fjord Isles champion who quit at the height of her career.',
  voiceNote:
    'Blunt and island-plain; short sentences, sea words. Never sneers at trainers, because she was one. Admits what she does not know. Angry, never cruel.',
  case: 'A Kindrel that learns and chooses is someone, not something, and you cannot own someone.',
  rightAbout:
    'Copperhold worked Kindrels to exhaustion in the old mine for years, out of sight, and no one stopped it.',
  epilogue: {
    heard: [
      "We freed the mine's Kindrels. Most of them stayed with their keepers.",
      "I'm still thinking about that.",
    ],
    opposed: ["We still disagree. I'll be at your next match with a placard.", 'Win anyway.'],
  },
  sampleLines: [
    ['I was champion here. I know what the cheering costs. They pay it, not us.'],
    ["Go and look in the copper mine. Then tell me I'm wrong."],
    ["You battle well. So did I. That's how I know."],
  ],
};
