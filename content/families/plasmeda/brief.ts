import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('plasmeda'),
  version: 1,
  concept:
    'A sail jelly that drifts between the islands on charged air: a ringed gas float with a crested sail on top, a soft mantle with two eyes, beaded arms and zigzag charged tentacles; it grows a tall lightning-ribbed sail.',
  inspiration: [
    'the by-the-wind sailor: a small blue float with a stiff diagonal sail that drifts with the wind',
    'siphonophores and comb jellies with beaded tentacles',
    'St Elmo’s fire and charged air before a storm',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['charged air currents between islands', 'the wind lifts'],
  plan: 'tentacled',
  motion: 'hover idle (bobbing on the wind); strike attack with the tentacles',
  typeLogic:
    'Electric: it rides charged air, and its tentacles and sail ribs carry crackling zigzag charge with yellow sparks.',
  palette: { base: '#8FE3F0', second: '#2F4C9A', accent: '#FFE45C' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'zigzag charged tentacles with sharp yellow spark nodes, a sail ribbed with lightning',
  },
  hook: 'a stiff deep-blue sail ribbed with lightning, set along a ringed oval float',
  anchors: [
    'pale cyan mantle and float with deep-blue rings',
    'deep-blue sail with yellow ribs',
    'two large eyes on the front of the mantle',
    'beaded arms and zigzag tentacles with yellow nodes',
  ],
  eyes: 'wide and gentle, deep-blue irises, set low on the front of the mantle',
  stages: [
    {
      formId: formId('plasmeda'),
      name: 'Plasmeda',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric'],
      change:
        'base: a ringed oval float with a low ribbed sail along its top, a scalloped mantle with eyes beneath, a beaded arm and hanging tentacles with zigzag tips',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('plasmarc'),
      name: 'Plasmarc',
      stage: 2,
      from: formId('plasmeda'),
      cls: 'm',
      scale: 1,
      types: ['electric'],
      change: 'A developing crest and the emerging markings of Plasmasail',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('plasmasail'),
      name: 'Plasmasail',
      stage: 3,
      from: formId('plasmarc'),
      cls: 'm',
      scale: 1,
      types: ['electric'],
      change:
        'grows larger and rises high, drifting forward: the sail stands tall and wide with five lightning ribs, long tentacles stream back and down, and the front arm reaches ahead',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a round purple gas ghost with a grin. This is pale cyan, has no grin, and is plainly a jelly with a sail, float, arms and tentacles.',
    'Archetypes avoided: a jellyfish with a gem on its head; a balloon with a face (the float is ringed and the mantle carries arms and eyes below it); a squid with a cannon.',
  ],
  nameNotes: 'Plasma + medusa; plasma + sail. Linked by the "Plasm-" stem.',
  alternates: ['Sparkfloat', 'Plasmerin'],
  lore: 'Gondola crews read a drift of Plasmeda like a barometer: when their sails crackle, a storm is an hour away.',
};
