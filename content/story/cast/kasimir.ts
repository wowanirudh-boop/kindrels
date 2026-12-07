/** Kasimir Volk: The pragmatist: an Iron Capital native, son of a depot officer, who believes rules keep people safe until one stops explaining itself. See content/story/bible.md. */
import { rivalId, speakerId } from '../../../src/contracts/ids';
import type { RivalCast } from '../types';

export const CAST_MEMBER: RivalCast = {
  id: speakerId('kasimir'),
  name: 'Kasimir Volk',
  portrait: 'portrait/kasimir',
  role: 'rival',
  home: 'iron-capital',
  appears: ['hub', 'tidewater', 'terrace', 'starwell', 'fjord', 'canopy', 'iron-capital', 'first-wilds'],
  summary:
    'The pragmatist: an Iron Capital native, son of a depot officer, who believes rules keep people safe until one stops explaining itself.',
  voiceNote:
    'Cites the rule, then the reason, in that order. Formal, a little stiff, secretly funny. Says "fair" often and means it. Under stress, the reasons go missing and he notices.',
  rivalId: rivalId('kasimir'),
  personality: 'pragmatist',
  philosophy: 'Rules keep people safe.',
  beats: {
    1: 'By the book. He explains hall eligibility before the player asks, and why it is fair, then battles cleanly.',
    2: 'Talks about home: his father runs a depot, the roads are good, the trains are on time. He says the Dominion keeps people safe and means it.',
    3: 'A letter from home: the lottery has widened, and no one will say why. He battles badly and knows it. If chapter 4 has played, the notice is for his own family.',
  },
  advanced: {
    'iron-capital':
      'Chooses the truth over loyalty: helps the player get the ledger and the records to the clock-tower broadcast, and hands over the Iron Fleet’s charts.',
    'first-wilds': 'Guides the alliance by the fleet’s charts.',
  },
  fate: 'Joins the Assembly’s reform office between championships, still competing; writes rules that print their reasons.',
  epilogue: {
    warm: [
      'New rule: every rule has its reason printed underneath.',
      'Reason: you asked why. Someone always should.',
    ],
    cool: ["The Assembly meets on Fourthday. I'll be there.", "Rules don't write themselves. Apparently."],
  },
  sampleLines: [
    [
      'Rule seven: only Kindrels caught here may battle in a hall here.',
      'Reason: each hall tests what this place taught you.',
    ],
    ["My father runs a depot. He's a good man. The trains are on time."],
    ['A rule without a reason is just a fence.', 'I used to think fences were enough.'],
  ],
};
