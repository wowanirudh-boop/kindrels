import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sporestar'),
  version: 1,
  concept:
    'An earthstar fungus that walks: a papery spore sac raised on its own split star rays, puffing spores from a beaked pore.',
  inspiration: [
    'earthstar fungi: the outer skin splits into pointed rays that bend down and lift the puffball sac off the ground',
    'puffballs releasing spore clouds when tapped, and moss cushions on forest soil',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['old forest floor', 'mossy banks under the first trees'],
  plan: 'fungus',
  motion: 'bob idle, rocking on its rays; slam attack that puffs spores',
  typeLogic:
    'Terra: an ochre earth-coloured body that sits like a mound on its rays and gathers flat-bottomed soil lumps. Grass: a living fungus with moss and sprouts, spreading spores.',
  palette: { base: '#B98A4E', second: '#EFDDBC', accent: '#6E9B3A', extra: '#5E3D26' },
  typeCueSlot: 'extra',
  shapeCues: {
    terra: 'the sac squats like a round mound on its ray collar; flat-bottomed soil lumps at its feet',
    grass: 'moss tufts sprouting along the ray collar and on the soil lumps; a puff of spores',
  },
  hook: 'a puffball sac standing on split, pointed star rays used as legs, with a beaked pore puffing spores',
  anchors: [
    'ochre rays with a pale cracked inner layer',
    'papery dappled sac with a beaked, fringed pore',
    'dark round eyes low on the sac',
  ],
  eyes: 'round, two, dark umber irises, on the front of the sac',
  stages: [
    {
      formId: formId('sporestar'),
      name: 'Sporestar',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['terra', 'grass'],
      change: 'base: a squat sac on six short split rays, puffing a small spore cloud',
      anatomy: ['legs'],
    },
    {
      formId: formId('sporegrove'),
      name: 'Sporegrove',
      stage: 2,
      from: formId('sporestar'),
      cls: 's',
      scale: 1,
      types: ['terra', 'grass'],
      change:
        'more and longer rays, one lifted mid-stride; a mossy rim on the collar and soil mounds gathered at its feet; a bigger spore puff',
      anatomy: ['legs'],
    },
  ],
  lookAlikeWatch: [
    'Archetype avoided: a mushroom with a cap and a face on the stem; this has no cap and no stem, only a sac on rays.',
    'Archetype avoided: a starfish or a spider; the rays are split fungus skin with a pale inner layer, and the sac has a beaked pore.',
    'Not a round seed or ball with a face: the walking rays, the fringed pore and the spore puff carry the read.',
  ],
  nameNotes: 'Spore + star (earthstar); loam + star.',
  alternates: ['Puffstar', 'Earthstride'],
  lore: 'Children in the First Wilds tap a Sporestar for luck; it answers with a puff of spores and walks off offended.',
};
