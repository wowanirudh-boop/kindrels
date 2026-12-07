/** Nadia Solis: The idealist: she believes Kindrels should choose, argues with the Liberation Front about it, and keeps competing. See content/story/bible.md. */
import { rivalId, speakerId } from '../../../src/contracts/ids';
import type { RivalCast } from '../types';

export const CAST_MEMBER: RivalCast = {
  id: speakerId('nadia'),
  name: 'Nadia Solis',
  portrait: 'portrait/nadia',
  role: 'rival',
  home: 'hub',
  appears: ['hub', 'tidewater', 'terrace', 'starwell', 'fjord', 'canopy', 'iron-capital', 'first-wilds'],
  summary:
    'The idealist: she believes Kindrels should choose, argues with the Liberation Front about it, and keeps competing.',
  voiceNote:
    'Says "we": herself and her Kindrels, or everyone in the room. Earnest, fast to laugh, slow to give up an argument. Asks her Kindrels before battles. Never sneers at the Front or at trainers.',
  rivalId: rivalId('nadia'),
  personality: 'idealist',
  philosophy: 'Kindrels should choose.',
  beats: {
    1: 'She asks her Kindrels before every battle and waits for an answer. They always agree to battle the player, which she finds suspicious.',
    2: 'She has been reading the Front’s pamphlets and asks the player whether a Kindrel that learns can be owned. She battles anyway: “We chose this.”',
    3: 'Since the pickets at the gate she has been arguing with the Front. Here she argues with one of them in public: you can choose a fight without quitting one. She keeps competing. If chapter 3 has played, one line remembers the ceremony.',
  },
  advanced: {
    'iron-capital':
      'Works as a go-between with Hale’s Front cell in the metro, breaks with Hale over the stampede plan, and enters the Iron Capital championship as usual.',
    'first-wilds': 'Speaks for the Front’s people in the alliance at the origin tree.',
  },
  fate: 'Drafts a Kindrel welfare charter that halls begin to sign, and still competes for world number one.',
  epilogue: {
    warm: ['We got the halls to sign it. Well, eleven of them.', 'Next year, all of them. Will you help?'],
    cool: ["We're still arguing, the Front and me.", "That's how we know we're both still here."],
  },
  sampleLines: [
    ["We're going to battle now. Are we sure?", "...We're sure."],
    ["We don't own them. We walk with them. There's a difference, and it matters."],
    ["I'll argue with you all day. I won't quit, though.", "Quitting doesn't free anyone."],
  ],
};
