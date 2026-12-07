/** Pell Corrigan: Chief of the Lift Wardens, who keep Sky Shelf’s wind lifts running whoever holds the engines. See content/story/bible.md. */
import { factionId, speakerId } from '../../../src/contracts/ids';
import type { RegionalLeadCast } from '../types';

export const CAST_MEMBER: RegionalLeadCast = {
  id: speakerId('corrigan'),
  name: 'Pell Corrigan',
  factionId: factionId('lift-wardens'),
  portrait: 'portrait/corrigan',
  role: 'regional-lead',
  home: 'sky-shelf',
  appears: ['sky-shelf'],
  summary: 'Chief of the Lift Wardens, who keep Sky Shelf’s wind lifts running whoever holds the engines.',
  voiceNote:
    'Practical engineer’s talk: cables, loads, a dry sense of humour. Never panics on screen; worries in private.',
  epilogue: [
    "The islands stopped sinking. Rose a finger's width, actually.",
    "Don't tell the academy. They'll want credit.",
  ],
  sampleLines: [
    ["The islands drop a hand's width a month. The lifts are how we'd leave."],
    ['Strand pays the academy. Kael holds the engines. We keep the cables oiled.'],
    ["Lifts running. Island holding. That's a good day up here."],
  ],
};
