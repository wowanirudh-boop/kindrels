/** Keeper Ilse Varrow: Senior keeper of Mistcloister, whose order has kept the Elder for four centuries and never asked it to change. See content/story/bible.md. */
import { factionId, speakerId } from '../../../src/contracts/ids';
import type { RegionalLeadCast } from '../types';

export const CAST_MEMBER: RegionalLeadCast = {
  id: speakerId('varrow'),
  name: 'Keeper Ilse Varrow',
  factionId: factionId('mistcloister-keepers'),
  portrait: 'portrait/varrow',
  role: 'regional-lead',
  home: 'terrace',
  appears: ['terrace'],
  summary:
    'Senior keeper of Mistcloister, whose order has kept the Elder for four centuries and never asked it to change.',
  voiceNote:
    'Hospitable and slow; speaks in seasons and weather. Her faith, the Patient Way, is invented and shown with respect; she never preaches. Firm when a guest oversteps.',
  epilogue: [
    'The Elder sleeps. The lake is calm. The doctor writes to us.',
    'Every season has its patience.',
  ],
  sampleLines: [
    ["The Elder has never been asked to change. We don't ask. We keep."],
    ['Sit. Drink. The mountain is in no hurry, and neither is the Elder.'],
    ['Doctor Ness is welcome at our table. His machine is not.'],
  ],
};
