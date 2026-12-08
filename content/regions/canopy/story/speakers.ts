/**
 * Canopy's minor speakers: people who are not major characters (bible §10: they need no cast
 * file, only a voice note in the scene track's folder). Major characters (Amaro, Achterberg,
 * the rivals) come from content/story/cast.
 */
import { speakerId } from '../../../../src/contracts/ids';
import type { SpeakerDef } from '../../../../src/contracts/story';

export const CANOPY_SPEAKERS: readonly SpeakerDef[] = [
  {
    id: speakerId('ranger-fenn'),
    name: 'Ranger Oriel Fenn',
    portrait: 'portrait/ranger-fenn',
    voiceNote:
      'The gate ranger at Mossgate, the village where travellers from the hub arrive. Meets every newcomer, says where things are. Brisk, outdoorsy, fond of warnings about roots and heads. Greets by reputation tier.',
  },
  {
    id: speakerId('runner-pia'),
    name: 'Runner Pia',
    portrait: 'portrait/runner-pia',
    voiceNote:
      'A teenage message-runner for the Canopy Council at Highbough. Quick, cheerful, gently fed up with how long the council talks. Greets by reputation tier.',
  },
  {
    id: speakerId('warden-tolley'),
    name: 'Warden Ash Tolley',
    portrait: 'portrait/warden-tolley',
    voiceNote:
      'A canopy warden who keeps the walkways and their Kindrels. Calm and careful; tests the player kindly, the way you test a rope before you trust it.',
  },
  {
    id: speakerId('boatwright-sallow'),
    name: 'Boatwright Juno Sallow',
    portrait: 'portrait/boatwright-sallow',
    voiceNote:
      'Builds and rents skiffs at Reefmouth; works with skiff-pulling Kindrels and talks about them as crew. Plain-spoken and worried, never panicky.',
  },
  {
    id: speakerId('surveyor-vell'),
    name: 'Surveyor Vell',
    portrait: 'portrait/surveyor-vell',
    voiceNote:
      'A Ministry of Works surveyor: courteous, thorough, never answers a question directly. Never names who the Ministry answers to or why it wants the inscription (bible §1 rule 4).',
  },
  {
    id: speakerId('gatekeeper-ines'),
    name: 'Gatekeeper Ines',
    portrait: 'portrait/gatekeeper-ines',
    voiceNote:
      'Keeps the gate of Sunspire’s arena court and announces the championship. Big voice, loves heat and crowds. Greets by reputation tier.',
  },
];
