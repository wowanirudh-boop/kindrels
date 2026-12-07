/** Dez Moreno: Boss of the Crater Claim Company; a loud, charming prospector who saved a dying town and is cracking its tombs. See content/story/bible.md. */
import { factionId, speakerId } from '../../../src/contracts/ids';
import type { RegionalLeadCast } from '../types';

export const CAST_MEMBER: RegionalLeadCast = {
  id: speakerId('moreno'),
  name: 'Dez Moreno',
  factionId: factionId('claim-company'),
  portrait: 'portrait/moreno',
  role: 'regional-lead',
  home: 'starwell',
  appears: ['starwell'],
  summary:
    'Boss of the Crater Claim Company; a loud, charming prospector who saved a dying town and is cracking its tombs.',
  voiceNote:
    'Loud, warm, a salesman; calls everyone "friend". Honest about money, blind about the rest until shown. Not a villain.',
  epilogue: [
    'We dig where the charter says, and nowhere else. Profits are down.',
    "Duneward's still standing, though. That's worth something.",
  ],
  sampleLines: [
    ["This town was dying, friend. Now it's rich. Which do you prefer?"],
    ["The buyer pays in full and on time. I don't ask his name. He signs 'S.'"],
    ['Fine. A charter. But my diggers get paid first.'],
  ],
};
