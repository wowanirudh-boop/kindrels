/** Bram Teague: Lieutenant of the Preservation Order’s delta cell, who sabotages the sluices to save the mangrove silt. See content/story/bible.md. */
import { factionId, speakerId } from '../../../src/contracts/ids';
import type { RegionalLeadCast } from '../types';

export const CAST_MEMBER: RegionalLeadCast = {
  id: speakerId('teague'),
  name: 'Bram Teague',
  factionId: factionId('preservation-order'),
  portrait: 'portrait/teague',
  role: 'regional-lead',
  home: 'tidewater',
  appears: ['tidewater'],
  summary:
    'Lieutenant of the Preservation Order’s delta cell, who sabotages the sluices to save the mangrove silt.',
  voiceNote:
    'Earnest and young; quotes Brae; thinks in silt, tides and nurseries. Ashamed when the catacombs flood and says so.',
  epilogue: [
    'The new gates let the silt through. I check them every spring tide.',
    "Brae says I'm learning. Slowly.",
  ],
  sampleLines: [
    ['No silt, no mangroves. No mangroves, no nurseries. You see where that ends?'],
    ["I didn't mean for the catacombs to flood. I meant for the gates to stop."],
    ["The tide's turning. So should you."],
  ],
};
