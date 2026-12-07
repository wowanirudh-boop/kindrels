/** Dr Imani Achterberg: Ashdown’s former student, leading the university dig at Sinkward when the Loom wakes. See content/story/bible.md. */
import { speakerId } from '../../../src/contracts/ids';
import type { RegionalLeadCast } from '../types';

export const CAST_MEMBER: RegionalLeadCast = {
  id: speakerId('achterberg'),
  name: 'Dr Imani Achterberg',
  portrait: 'portrait/achterberg',
  role: 'regional-lead',
  home: 'canopy',
  appears: ['canopy'],
  summary: 'Ashdown’s former student, leading the university dig at Sinkward when the Loom wakes.',
  voiceNote:
    'Enthusiastic and fast, with spoken footnotes. Honest about fear. Calls Ashdown "Margo" and then corrects herself.',
  epilogue: [
    "The Loom's in pieces in the museum, labelled. No one will build it again.",
    "I wrote the labels. They're very long.",
  ],
  sampleLines: [
    ["This is the find of the century and it's eating the forest. Brilliant. Terrible."],
    ['The Ministry surveyors are very polite. Who sends surveyors to ruins?'],
    ['Margo taught me to ask what a thing was for. This was for forcing change.'],
  ],
};
