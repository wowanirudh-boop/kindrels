/**
 * Tidewater's minor speakers: people who are not major characters (bible §10: they need no cast
 * file, only a voice note in the scene track's folder). Major characters (Marsh, Teague, Brae,
 * the rivals) come from content/story/cast.
 */
import { speakerId } from '../../../../src/contracts/ids';
import type { SpeakerDef } from '../../../../src/contracts/story';

export const TIDEWATER_SPEAKERS: readonly SpeakerDef[] = [
  {
    id: speakerId('wren-alder'),
    name: 'Wren Alder',
    portrait: 'portrait/wren-alder',
    voiceNote:
      'Keeper of the Cradlewater nursery shallows, at the region gate. Soft-spoken and practical; talks to hatchlings and people in the same voice. Greets by reputation tier.',
  },
  {
    id: speakerId('surveyor-hollin'),
    name: 'Surveyor Hollin',
    portrait: 'portrait/surveyor-hollin',
    voiceNote:
      'A Ministry of Works surveyor: courteous, unhurried, never answers a question directly. Never names who the Ministry answers to or what the berth is for (bible §1 rule 4).',
  },
  {
    id: speakerId('foreman-dace'),
    name: 'Foreman Dace',
    portrait: 'portrait/foreman-dace',
    voiceNote:
      'The Lantern Market guild’s catacomb foreman. Loud, counts heads out loud, twenty years in the galleries. Blunt with Teague, gentle with hatchlings.',
  },
  {
    id: speakerId('order-sentry'),
    name: 'Order sentry',
    portrait: 'portrait/order-sentry',
    voiceNote: 'A young member of the Order cell. Few words, loyal to Teague, not unkind.',
  },
  {
    id: speakerId('arena-herald'),
    name: 'Arena herald',
    portrait: 'portrait/arena-herald',
    voiceNote:
      'Delta Crown’s championship herald: big voice, bigger vowels, loves the crowd. Greets by reputation tier.',
  },
  {
    id: speakerId('mill-keeper'),
    name: 'Mill keeper',
    portrait: 'portrait/mill-keeper',
    voiceNote: 'Runs Upriver Mill. Dry, weather-minded, measures everything in seasons.',
  },
  {
    id: speakerId('salt-panner'),
    name: 'Salt panner',
    portrait: 'portrait/salt-panner',
    voiceNote: 'Works the Saltreach pans. Sees both sides of every argument and says so, at length.',
  },
];
