/** Theo Brandt: The researcher: Ashdown’s assistant, who keeps a log of every battle and a map of every place he has slept. See content/story/bible.md. */
import { rivalId, speakerId } from '../../../src/contracts/ids';
import type { RivalCast } from '../types';

export const CAST_MEMBER: RivalCast = {
  id: speakerId('theo'),
  name: 'Theo Brandt',
  portrait: 'portrait/theo',
  role: 'rival',
  home: 'hub',
  appears: ['hub', 'tidewater', 'terrace', 'starwell', 'fjord', 'canopy', 'sky-shelf', 'first-wilds'],
  summary:
    'The researcher: Ashdown’s assistant, who keeps a log of every battle and a map of every place he has slept.',
  voiceNote:
    'Hedges with numbers ("about seventy percent"). Polite, quick, a little breathless. Asks follow-up questions. The explorer in him shows as maps and lists. When he is certain, he stops using numbers.',
  rivalId: rivalId('theo'),
  personality: 'researcher',
  philosophy: 'Understand first.',
  beats: {
    1: 'Measuring everything. He battles the player for the data, not the glory, and logs the result whatever it is.',
    2: 'He has been reading the withdrawn paper’s citations since the first symposium, and asks the player what they have seen of Kindrels changing.',
    3: 'Since the theft he has a theory about who wanted the paper, and is about sixty percent wrong. He battles to clear his head, and says so.',
  },
  advanced: {
    'sky-shelf':
      'Joins Strand’s lab, tempted by the science. Returns with the shipping ledger that names the Ministry of Supply and Project Rootstock.',
    'first-wilds': 'Reads the Loom inscription at the origin tree and works out what Rootstock is for.',
  },
  fate: 'Ranks where his career puts him, and takes over the Atlas Project’s field desk so Ashdown can go back to the mud.',
  epilogue: {
    warm: ['I ran the numbers on our year. About ninety percent luck.', 'The other ten was you. Thank you.'],
    cool: ['Good season. I logged every battle.', "You'll want to see the data. Everyone does, eventually."],
  },
  sampleLines: [
    ["I'm about seventy percent sure that's a fire move. Shall we test the other thirty?"],
    ["Three hundred battles logged. Two hundred won. That's not bad. Is it?"],
    ["Strand's work is beautiful. That's the problem.", 'Beautiful, and wrong. About eighty percent wrong.'],
  ],
};
