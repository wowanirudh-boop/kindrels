/**
 * Starwell's minor speakers: people who are not major characters (bible §10: they need no cast
 * file, only a voice note in the scene track's folder). Major characters (Quell, Moreno, the
 * rivals) come from content/story/cast.
 */
import { speakerId } from '../../../../src/contracts/ids';
import type { SpeakerDef } from '../../../../src/contracts/story';

export const STARWELL_SPEAKERS: readonly SpeakerDef[] = [
  {
    id: speakerId('oasis-keeper'),
    name: 'Oasis keeper',
    portrait: 'portrait/oasis-keeper',
    voiceNote:
      'Keeps the well and the shade pool at Oasis Rest, where the young Kindrels sleep. Hospitable first, curious second; measures trouble in hand-widths of water. Greets by reputation tier.',
  },
  {
    id: speakerId('caravan-lead'),
    name: 'Hesper Vale',
    portrait: 'portrait/caravan-lead',
    voiceNote:
      'Leads Duneward, the old stone town now on wagons by the salt lake. Tired, dry-humoured, never bitter at Moreno; offers tea before opinions. Greets by reputation tier.',
  },
  {
    id: speakerId('claim-foreman'),
    name: 'Claim foreman',
    portrait: 'portrait/claim-foreman',
    voiceNote:
      'Moreno’s crater foreman: counts crates, reads the labels aloud, battles to size people up. Gruff, fair, never says more about the buyer than the label does.',
  },
  {
    id: speakerId('digger'),
    name: 'Young digger',
    portrait: 'portrait/digger',
    voiceNote:
      'A Crater Claim digger, first season. Brave when it counts, scared the rest of the time, and honest about both. Counts heads out loud when frightened.',
  },
  {
    id: speakerId('arena-marshal'),
    name: 'Arena marshal',
    portrait: 'portrait/arena-marshal',
    voiceNote:
      'Opens the bracket at the observatory arena. A showman under the open roof: loves a clear sky and a loud crowd. Greets by reputation tier.',
  },
  {
    id: speakerId('canyon-guide'),
    name: 'Canyon guide',
    portrait: 'portrait/canyon-guide',
    voiceNote:
      'Guides climbers up the slot canyon from Canyonmouth. Laconic; jokes about boots and rockfall.',
  },
  {
    id: speakerId('grassreach-lamplighter'),
    name: 'Lamplighter',
    portrait: 'portrait/grassreach-lamplighter',
    voiceNote:
      'Lights Grassreach’s lamps by the sun-clock pillars. Precise and unbothered; reports both sides of a quarrel by the minute.',
  },
  {
    id: speakerId('harbourmaster'),
    name: 'Harbourmaster',
    portrait: 'portrait/harbourmaster',
    voiceNote:
      'Runs Fogwharf’s harbour. Notices what does not come through it. Wry about the air freight overhead; never guesses who the buyer is (bible §1 rule 4).',
  },
  {
    id: speakerId('dome-apprentice'),
    name: 'Observatory apprentice',
    portrait: 'portrait/dome-apprentice',
    voiceNote:
      'A junior astronomer who meets visitors at Starwell. Earnest, a little in awe of Quell, quietly bends the visiting rules for anyone who seems interested.',
  },
];
