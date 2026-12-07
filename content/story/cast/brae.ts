/** Steward Ysolde Brae: Steward of the Preservation Order, whose real charge, kept secret for generations, is First Wilds. See content/story/bible.md. */
import { factionId, speakerId } from '../../../src/contracts/ids';
import type { LeaderCast } from '../types';

export const CAST_MEMBER: LeaderCast = {
  id: speakerId('brae'),
  name: 'Steward Ysolde Brae',
  factionId: factionId('preservation-order'),
  portrait: 'portrait/brae',
  role: 'faction-leader',
  home: 'first-wilds',
  appears: ['tidewater', 'first-wilds'],
  summary:
    'Steward of the Preservation Order, whose real charge, kept secret for generations, is First Wilds.',
  voiceNote:
    'Terse and old-fashioned. Speaks of places as if they were people. Distrusts everyone at first, says little, and keeps her word. Never explains twice.',
  case: 'Every road you build is a nest someone loses; somewhere has to stay untouched.',
  rightAbout:
    'The sluices as designed would have starved the mangroves, and without the Order the Wilds would be dug bare.',
  epilogue: {
    heard: [
      'The reserve is open. Walk softly. Leave nothing. Take only notes.',
      'The Wilds remember who listened.',
    ],
    opposed: ['We opened the gates. I did not say I liked it.', 'Walk softly.'],
  },
  sampleLines: [
    ["We'll speak again, somewhere older than this."],
    ['You walk like a visitor. Good. Stay one.'],
    ["The Wilds were here before your maps. They'll be here after."],
  ],
};
