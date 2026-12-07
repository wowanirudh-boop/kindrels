/**
 * Sky Shelf's minor speakers: people who are not major characters (bible §10: they need no cast
 * file, only a voice note in the scene track's folder). Major characters (Corrigan, Strand, Theo,
 * Cassia) come from content/story/cast.
 */
import { speakerId } from '../../../../src/contracts/ids';
import type { SpeakerDef } from '../../../../src/contracts/story';

export const SKY_SHELF_SPEAKERS: readonly SpeakerDef[] = [
  {
    id: speakerId('academy-recruiter'),
    name: 'Academy recruiter',
    portrait: 'portrait/academy-recruiter',
    voiceNote:
      'Halo Spire academy recruiter on the Driftmere gondola platform. Bright, sincere, all exclamation marks; believes every word of the brochure. Does not know how the method works, only that it works.',
  },
  {
    id: speakerId('ida-fenn'),
    name: 'Ida Fenn',
    portrait: 'portrait/ida-fenn',
    voiceNote:
      'A Lattice cable rigger whose Kindrel went in for an academy “scholarship change”. Plain-spoken, tired, never self-pitying; speaks of her Kindrel Pip as family.',
  },
  {
    id: speakerId('lab-supervisor'),
    name: 'Lab supervisor',
    portrait: 'portrait/lab-supervisor',
    voiceNote:
      'Supervisor of the Lattice Works. Clipped and superior; calls lived experience “quaint”. Loyal to the academy, not cruel; follows procedure to the letter.',
  },
  {
    id: speakerId('supply-officer'),
    name: 'Supply officer',
    portrait: 'portrait/supply-officer',
    voiceNote:
      'A Ministry of Supply officer in a grey coat, guarding the requisitioned lift engines at Undershore. Polite, bored, hides behind orders; never names who gives them.',
  },
  {
    id: speakerId('rig-boss'),
    name: 'Rig boss Harrow',
    portrait: 'portrait/rig-boss',
    voiceNote:
      'Runs the academy’s ore carts out of the hollow core’s root door. Loud, paid by the core, honest about it. Gives way once beaten, with bad grace and no malice.',
  },
  {
    id: speakerId('spire-herald'),
    name: 'Spire herald',
    portrait: 'portrait/spire-herald',
    voiceNote:
      'Halo Spire’s championship herald: grand, a little windswept, proud of the plaza under the spire. Loves a crowd and the long vowels of “Halo”.',
  },
];
