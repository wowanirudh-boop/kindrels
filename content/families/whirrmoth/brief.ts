import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('whirrmoth'),
  version: 1,
  concept:
    'A hummingbird hawk-moth of the high shelves: a plump furry body that hovers on swept crescent wings and sips with a long proboscis.',
  inspiration: [
    'hummingbird hawk-moths: plump furry bodies, narrow swept forewings, small orange hindwings, a fanned tail tuft',
    'swifts and gusts of wind: swept crescent wing shapes',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['flowering cliff ledges', 'wind-scoured meadows on the shelves'],
  plan: 'moth',
  motion: 'hover idle with fast wings; swoop attack',
  typeLogic:
    'Air: swept crescent forewings and a body built to hang in the wind. Bug: a moth body with a furry thorax, banded abdomen, clubbed antennae, a proboscis and jointed legs.',
  palette: { base: '#9DB7D6', second: '#4A5E80', accent: '#F0903A', extra: '#F2E8D6' },
  typeCueSlot: 'base',
  shapeCues: {
    air: 'swept crescent forewings raised up and back; a fanned tail tuft like a bird tail',
    bug: 'banded abdomen, clubbed hooked antennae, a proboscis and small jointed legs',
  },
  hook: 'swept crescent forewings over small orange hindwings, with a proboscis',
  anchors: [
    'sky-blue fur and forewings with a slate band',
    'orange rounded hindwings',
    'cream fanned tail tuft and belly',
  ],
  eyes: 'round, large and dark, two',
  stages: [
    {
      formId: formId('whirrmoth'),
      name: 'Whirrmoth',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['air', 'bug'],
      change: 'base: a round furry moth on short swept wings, its proboscis rolled into a coil',
      anatomy: ['wings', 'floating'],
    },
    {
      formId: formId('whirrsilk'),
      name: 'Whirrsilk',
      stage: 2,
      from: formId('whirrmoth'),
      cls: 's',
      scale: 1,
      types: ['air', 'bug'],
      change: 'A developing crest and the emerging markings of Tempestmoth',
      anatomy: ['wings', 'floating'],
    },
    {
      formId: formId('tempestmoth'),
      name: 'Tempestmoth',
      stage: 3,
      from: formId('whirrsilk'),
      cls: 's',
      scale: 1,
      types: ['air', 'bug'],
      change:
        'longer swept wings raised high, a larger tail fan, and the proboscis uncoiled into a long sipping arc',
      anatomy: ['wings', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Archetype avoided: a big-winged butterfly with eye spots; the wings here are narrow and swept, the body thick and furry.',
    'Archetype avoided: a hummingbird; there is no beak or feathers, only a moth proboscis, antennae and scaled wings.',
    'Avoid a fluffy white moth with a fur collar look: this one is sky blue with orange hindwings.',
  ],
  nameNotes: 'Hum + moth; gale + moth.',
  alternates: ['Hoverwing', 'Sipmoth'],
  lore: 'Its wings hum so fast that shelf herders use a Whirrmoth to find which way the wind will turn.',
};
