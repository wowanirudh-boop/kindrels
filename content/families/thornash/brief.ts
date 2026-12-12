import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('thornash'),
  version: 1,
  concept:
    'A thorny desert lizard of the starwell dunes whose conical spines store the day heat; the tips glow like embers at dusk. It hides its real head and shows a spiny false-head knob on its neck.',
  inspiration: [
    'the thorny devil lizard: conical spines, false-head knob, pale dorsal stripe, low sprawl',
    'cooling embers and kiln-fired clay banded in dark cinder',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['red dune fields', 'sun-baked crater rims'],
  plan: 'saurian',
  motion: 'breathes low and lunges; Kilnthorn raises its frill before the lunge',
  typeLogic:
    'Fire: every spine tip glows ember yellow (accent), on red-orange hide. Terra arrives with Kilnthorn: kiln-dark cinder bands across a heavier, earth-banded body and tail.',
  palette: { base: '#D9572B', second: '#F2C98E', accent: '#FFD447', extra: '#6B2A1C' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'upward-pointing conical spines with glowing ember tips',
    terra: 'heavy low mass, a thick banded tail and earth-dark strata bands across the back',
  },
  hook: 'a field of conical spines with ember-glowing tips along the back',
  anchors: [
    'red-orange hide with a pale sand dorsal stripe and belly',
    'brow spines over slit eyes',
    'dark cinder saddle patches and tail bands',
  ],
  eyes: 'slit pupils with ember irises',
  stages: [
    {
      formId: formId('thornash'),
      name: 'Thornash',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire'],
      change: 'base: a low sprawling spiny lizard with a spiny false-head knob on the neck',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('thorncoal'),
      name: 'Thorncoal',
      stage: 2,
      from: formId('thornash'),
      cls: 'm',
      scale: 1,
      types: ['fire'],
      change: 'A developing crest and the emerging markings of Kilnthorn',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('kilnthorn'),
      name: 'Kilnthorn',
      stage: 3,
      from: formId('thorncoal'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'terra'],
      change:
        'raises its head and chest; the false-head knob grows a heat-shimmer frill of spines; heavier banded tail',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'No flame-tipped tail and no flame on the head: the heat lives only in the spine tips.',
    'Archetypes avoided: an upright fire lizard with a burning tail; a frilled lizard with an umbrella collar of skin; a spiky shell ball.',
  ],
  nameNotes: 'Thorn + ash; kiln + thorn.',
  alternates: ['Emberspine', 'Cinderburr'],
  lore: 'Thornash drinks dew through grooves between its spines, so the coldest dawns leave its tips glowing brightest.',
};
