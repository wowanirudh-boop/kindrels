/** Guildmistress Odile Marsh: Head of the Lantern Market guild, building the tidal sluices; prices everything, gives generously. See content/story/bible.md. */
import { factionId, speakerId } from '../../../src/contracts/ids';
import type { RegionalLeadCast } from '../types';

export const CAST_MEMBER: RegionalLeadCast = {
  id: speakerId('marsh'),
  name: 'Guildmistress Odile Marsh',
  factionId: factionId('lantern-guild'),
  portrait: 'portrait/marsh',
  role: 'regional-lead',
  home: 'tidewater',
  appears: ['tidewater'],
  summary:
    'Head of the Lantern Market guild, building the tidal sluices; prices everything, gives generously.',
  voiceNote:
    'Brisk trader’s speech; numbers, costs and deals. Generous under the bargaining. Notices odd details and says "odd, that".',
  epilogue: [
    'The new sluices pass silt and stop floods. Cost twice as much.',
    "Worth it. Don't tell anyone I said so.",
  ],
  sampleLines: [
    ["Every spring tide costs us three houses. I'm done paying."],
    ["The Ministry's money is good. Their berth plan is very large. Odd, that."],
    ['Fine. Silt through the gates. Your design, my barges. Deal?'],
  ],
};
