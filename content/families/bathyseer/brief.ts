import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bathyseer'),
  version: 1,
  concept:
    'A legendary cuttlefish oracle that drifts in the fog at the delta mouth; rippling bands and a raised crown of eye-spots hypnotise anyone who meets its gaze.',
  inspiration: [
    'cuttlefish: mantle fin skirt, eight arms and two feeding tentacles, W-shaped pupils, passing-cloud colour waves',
    'river-mouth oracles read in fog and ripples; peacock-like eye-spot displays',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['the fogbound delta mouth', 'deep channels beside the tidal lighthouse'],
  plan: 'tentacled',
  motion: 'slow hovering sway with a rippling fin skirt; strikes with its feeding tentacles',
  typeLogic:
    'Psychic: its colour waves and eye-spot crown hypnotise; it is said to read the tides of the future in the fog.',
  palette: { base: '#9B4F9E', second: '#EED8EC', accent: '#F4C542', extra: '#4A2357' },
  typeCueSlot: 'base',
  shapeCues: {
    psychic:
      'a radial crown of round eye-spot lobes fanned symmetrically over the head; spiral-curled feeding tentacles',
  },
  hook: 'a raised crown of gold eye-spot lobes fanned over the head of a banded cuttlefish',
  anchors: [
    'violet mantle with plum zebra bands and a rippling pale fin skirt',
    'gold eyes with dark bar pupils',
    'a cone of curling arms and two long clubbed feeding tentacles',
  ],
  eyes: 'bar: gold eyeballs with a dark horizontal pupil that reads as the cuttlefish W at a distance',
  stages: [
    {
      formId: formId('inklet'),
      name: 'Inklet',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['psychic'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['tentacles', 'noLegs', 'fins', 'floating'],
    },
    {
      formId: formId('veilmind'),
      name: 'Veilmind',
      stage: 2,
      from: formId('inklet'),
      cls: 'm',
      scale: 1,
      types: ['psychic'],
      change: 'A developing crest and the emerging markings of Bathyseer',
      anatomy: ['tentacles', 'noLegs', 'fins', 'floating'],
    },
    {
      formId: formId('bathyseer'),
      name: 'Bathyseer',
      stage: 3,
      from: formId('veilmind'),
      cls: 'xl',
      scale: 1,
      types: ['psychic'],
      change:
        'legendary final form: banded mantle with fin skirt, eye-spot crown, arms and two clubbed feeding tentacles',
      anatomy: ['tentacles', 'noLegs', 'fins', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Batch: Bloomjelly (round bell, frilled arms) stays a jellyfish; Bathyseer has a long horizontal mantle, a head and eyes.',
    'Archetypes avoided: an upside-down squid with glowing spots that hypnotises; a pink octopus with a round head; a squid with a shell.',
    'The crown is a fan of fleshy papilla lobes, never a worn crown or a halo.',
  ],
  nameNotes: 'Bathy (deep water) + seer (oracle).',
  alternates: ['Fogseer', 'Mantlesage'],
  lore: 'Ferry pilots who look too long into the fog at the delta mouth see bands of colour roll past, and wake on the far bank.',
};
