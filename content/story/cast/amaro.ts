/** Speaker Ruel Amaro: Speaker of the Canopy Council, which runs the walkway towns by consensus and depends on the migration. See content/story/bible.md. */
import { factionId, speakerId } from '../../../src/contracts/ids';
import type { RegionalLeadCast } from '../types';

export const CAST_MEMBER: RegionalLeadCast = {
  id: speakerId('amaro'),
  name: 'Speaker Ruel Amaro',
  factionId: factionId('canopy-council'),
  portrait: 'portrait/amaro',
  role: 'regional-lead',
  home: 'canopy',
  appears: ['canopy'],
  summary:
    'Speaker of the Canopy Council, which runs the walkway towns by consensus and depends on the migration.',
  voiceNote:
    'Unhurried; speaks for many ("the council feels"). Warm, a little slow to decide, never slow to help once decided.',
  epilogue: ['The migration came back on time. The council took six days to say thanks.', 'A record.'],
  sampleLines: [
    ['When the migration stops, the canopy goes quiet. Then the towns do.'],
    ['The council has talked for nine days. We agree: please help.'],
    ['Watch. Here they come. The whole sky, moving at once.'],
  ],
};
