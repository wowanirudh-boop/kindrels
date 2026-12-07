/** Halvard Ness: Founder of the Continuum; a gentle physician who is himself dying, slowly. See content/story/bible.md. */
import { factionId, speakerId } from '../../../src/contracts/ids';
import type { LeaderCast } from '../types';

export const CAST_MEMBER: LeaderCast = {
  id: speakerId('ness'),
  name: 'Halvard Ness',
  factionId: factionId('continuum'),
  portrait: 'portrait/ness',
  role: 'faction-leader',
  home: 'terrace',
  appears: ['terrace', 'first-wilds'],
  summary: 'Founder of the Continuum; a gentle physician who is himself dying, slowly.',
  voiceNote:
    'Gentle and unhurried, with a doctor’s calm. Apologises often and means it. Never lies about his illness and never asks for pity. Stops when he sees harm; does not give up hope.',
  case: 'Kindrels live for centuries while we watch our children grow old; if the spark can be shared, it should be.',
  rightAbout: 'Illness is cruel, and no one should be told to accept it gracefully.',
  epilogue: {
    heard: [
      "The spark can't be given. I know that now. I'm still a doctor.",
      'Come by the clinic. Bring your Kindrels. I like the company.',
    ],
    opposed: ["I've stopped the work. I haven't stopped grieving it.", 'Both can be true, I think.'],
  },
  sampleLines: [
    ['Four hundred years. And I am asking for ten more. Is that greed?'],
    ["I'm dying, yes. Slowly, and politely. Please don't make a face."],
    ['I saw what my rig did to the ice. I stopped.', "I haven't stopped hoping."],
  ],
};
