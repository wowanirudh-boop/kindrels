/**
 * Fjord's minor speakers: people who are not major characters (bible §10: they need no cast
 * file, only a voice note in the scene track's folder). Major characters (Hale, Tallow and the
 * rivals) come from content/story/cast. Ids carry a Fjord prefix or a Fjord name, so they never
 * collide with another region's minor speakers.
 */
import { speakerId } from '../../../../src/contracts/ids';
import type { SpeakerDef } from '../../../../src/contracts/story';

export const FJORD_SPEAKERS: readonly SpeakerDef[] = [
  {
    id: speakerId('harbourmaster-kett'),
    name: 'Harbourmaster Kett',
    portrait: 'portrait/harbourmaster-kett',
    voiceNote:
      'Harrowhaven’s harbourmaster. Gruff, weather-beaten, counts boats the way other people count sheep. Greets by reputation tier; worried for the ferry crews, never for himself.',
  },
  {
    id: speakerId('keeper-morrow'),
    name: 'Keeper Morrow',
    portrait: 'portrait/keeper-morrow',
    voiceNote:
      'Beaconholm’s lighthouse keeper for thirty winters. Calm, dry, fond of the beacon Kindrels and honest that she never asked them whether they wanted the work. Knows the sea caves by lantern.',
  },
  {
    id: speakerId('front-lookout'),
    name: 'Front lookout',
    portrait: 'portrait/front-lookout',
    voiceNote:
      'A young Liberation Front member posted at the lighthouse. Earnest, a little scared, quotes Hale. Polite to trainers because Hale is.',
  },
  {
    id: speakerId('shift-keeper-lusk'),
    name: 'Shift keeper Lusk',
    portrait: 'portrait/shift-keeper-lusk',
    voiceNote:
      'Looks after Copperhold’s working Kindrels in the old mine. Tired, ashamed, kind to the Kindrels; has asked Tallow for rest days for two years and been told “next season”.',
  },
  {
    id: speakerId('copperhold-guard'),
    name: 'Copperhold guard',
    portrait: 'portrait/copperhold-guard',
    voiceNote: 'Guards the mine gallery for a wage. Repeats orders, not opinions. Not unkind; not curious.',
  },
  {
    id: speakerId('supply-clerk'),
    name: 'Supply clerk',
    portrait: 'portrait/supply-clerk',
    voiceNote:
      'A Ministry of Supply clerk: neat, polite, pencil always moving. Buys copper and copies public records. Never says what either is for or whom the Ministry answers to (bible §1 rule 4).',
  },
  {
    id: speakerId('lieutenant-sorley'),
    name: 'Lieutenant Sorley',
    portrait: 'portrait/lieutenant-sorley',
    voiceNote:
      'Hale’s lieutenant, waiting at the drowned church. Quiet and certain; speaks of the Front as a crew. Battles hard and loses gracefully.',
  },
  {
    id: speakerId('northsound-herald'),
    name: 'Northsound herald',
    portrait: 'portrait/northsound-herald',
    voiceNote:
      'Northsound’s championship herald: a ferry pilot’s lungs, salt in every vowel, loves a close match. Greets by reputation tier.',
  },
  {
    id: speakerId('hut-warden'),
    name: 'Hut warden',
    portrait: 'portrait/hut-warden',
    voiceNote: 'Runs Pinecrest’s climbers’ hut. Cheerful about ropes, gloomy about weather.',
  },
  {
    id: speakerId('bath-attendant'),
    name: 'Bath attendant',
    portrait: 'portrait/bath-attendant',
    voiceNote: 'Works Steamholt’s bath pools. Gossips warmly about everyone who has ever soaked there.',
  },
];
