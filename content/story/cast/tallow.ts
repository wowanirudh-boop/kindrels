/** Orrin Tallow: Head of Copperhold, the fishing company that works Kindrels to exhaustion in the old copper mine. See content/story/bible.md. */
import { factionId, speakerId } from '../../../src/contracts/ids';
import type { RegionalLeadCast } from '../types';

export const CAST_MEMBER: RegionalLeadCast = {
  id: speakerId('tallow'),
  name: 'Orrin Tallow',
  factionId: factionId('copperhold'),
  portrait: 'portrait/tallow',
  role: 'regional-lead',
  home: 'fjord',
  appears: ['fjord'],
  summary:
    'Head of Copperhold, the fishing company that works Kindrels to exhaustion in the old copper mine.',
  voiceNote:
    'Tired and defensive; a man who believes he had no choice. Never cruel in words; the harm is in what he allows. Gives way when the mine is shown to the village.',
  epilogue: [
    "The mine's shut. The keepers' Kindrels pick their own shifts now.",
    'Profits are lower. Sleep is better.',
  ],
  sampleLines: [
    ['Fish prices fell by half. Should I let the village go hungry instead?'],
    ["The Ministry buys the copper. They don't ask how. Neither should you."],
    ["They're tough, those Kindrels. They'd stop if it was too much. Wouldn't they?"],
  ],
};
