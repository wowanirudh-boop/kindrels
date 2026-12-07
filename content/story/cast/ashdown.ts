/** Professor Margo Ashdown: Field ecologist, head of the Atlas Project at Meridian University; mentor to the player and all five rivals. See content/story/bible.md. */
import { speakerId } from '../../../src/contracts/ids';
import type { MentorCast } from '../types';

export const CAST_MEMBER: MentorCast = {
  id: speakerId('ashdown'),
  name: 'Professor Margo Ashdown',
  portrait: 'portrait/ashdown',
  role: 'mentor',
  home: 'hub',
  appears: ['hub', 'first-wilds'],
  summary:
    'Field ecologist, head of the Atlas Project at Meridian University; mentor to the player and all five rivals.',
  voiceNote:
    'Asks questions instead of giving orders. Warm and dry, more often muddy than tidy. Short sentences; at most one joke a scene, usually at her own expense. Never says "you must". When she is serious she stops asking questions. Never battles in the main story.',
  sampleLines: [
    ['What did you notice first? Not the biggest thing. The first thing.'],
    ['You could ask me where to go. Or you could ask yourself what you want to find.'],
    [
      'Twenty-five years ago, Severin and I wrote a paper I wish I could unwrite.',
      "I withdrew it. He didn't stop. Would you have?",
    ],
  ],
};
