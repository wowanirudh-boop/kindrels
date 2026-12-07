/**
 * Terrace's minor speakers: people who are not major characters (bible §10: they need no cast
 * file, only a voice note in the scene track's folder). Major characters (Ness, Varrow, the
 * rivals) come from content/story/cast.
 */
import { speakerId } from '../../../../src/contracts/ids';
import type { SpeakerDef } from '../../../../src/contracts/story';

export const TERRACE_SPEAKERS: readonly SpeakerDef[] = [
  {
    id: speakerId('edda-thorne'),
    name: 'Edda Thorne',
    portrait: 'portrait/edda-thorne',
    voiceNote:
      'A Stepvale barley farmer who keeps the hatchlings that nest between the terrace walls. Dry, weather-wise, kind in a hurry. Greets by reputation tier.',
  },
  {
    id: speakerId('visiting-scholar'),
    name: 'Visiting scholar',
    portrait: 'portrait/visiting-scholar',
    voiceNote:
      'One of the polite scholars who supplied the Continuum’s lenses. Takes notes, answers nothing, leaves early. Never names who sent them or what the notes are for (bible §1 rule 4).',
  },
  {
    id: speakerId('continuum-acolyte'),
    name: 'Continuum acolyte',
    portrait: 'portrait/continuum-acolyte',
    voiceNote:
      'A young acolyte who tends Ness’s rig. Earnest, protective of the doctor, a little scared of the ice.',
  },
  {
    id: speakerId('corin-lisle'),
    name: 'Acolyte Corin Lisle',
    portrait: 'portrait/corin-lisle',
    voiceNote:
      'Ness’s lead acolyte. Watched a parent fade and cannot forgive time for it. Sharper than the doctor, never cruel; apologises to Ness, not to the player.',
  },
  {
    id: speakerId('ropehang-warden'),
    name: 'Bridge warden',
    portrait: 'portrait/ropehang-warden',
    voiceNote:
      'Keeps Ropehang’s rope bridge. Short sentences, counts heads, talks about the wind as if it had opinions. Greets by reputation tier.',
  },
  {
    id: speakerId('novice-keeper'),
    name: 'Novice keeper',
    portrait: 'portrait/novice-keeper',
    voiceNote:
      'A young keeper at Mistcloister. Polite, a little formal, repeats what the senior keepers say.',
  },
  {
    id: speakerId('saltstair-ferry-hand'),
    name: 'Ferry hand',
    portrait: 'portrait/saltstair-ferry-hand',
    voiceNote:
      'Works the Saltstair ferries. Cheerful, practical, measures the world in quays and hand-widths.',
  },
  {
    id: speakerId('mirrormere-boatman'),
    name: 'Boatman',
    portrait: 'portrait/mirrormere-boatman',
    voiceNote: 'Rows the Mirrormere lake boats. Notices everything, asks nothing, likes being paid double.',
  },
  {
    id: speakerId('mirrormere-herald'),
    name: 'Court herald',
    portrait: 'portrait/mirrormere-herald',
    voiceNote:
      'The Mirrormere court’s championship herald: a clear, ringing voice that carries over the lake. Greets by reputation tier.',
  },
];
