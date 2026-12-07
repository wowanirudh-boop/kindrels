import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rimestilt'),
  version: 1,
  concept:
    'A snow heron of the terrace paddies. It fishes in water so cold that frost grows on its plumes; each crest and back plume ends in a hexagonal frost facet.',
  inspiration: [
    'great egret and grey heron: stilt legs, S-neck, dagger bill, black eye stripe, nuptial aigrette plumes',
    'hoarfrost crystals forming on reeds over flooded terraces',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['flooded rice terraces in winter', 'reed beds below the high pass'],
  plan: 'wader',
  motion: 'bobs on its stilts and strikes with the bill',
  typeLogic:
    'Ice: frost facets (hexagons, glacier cyan) at the tips of the crest plumes. Air arrives with Rimeheron: swept crescent aigrette plumes trailing from the back, each frost-tipped.',
  palette: { base: '#E6F2F7', second: '#6F8DAE', accent: '#7AD3EE', extra: '#33404F' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'hexagonal frost facets at plume tips',
    air: 'long swept crescent plumes curving back from the shoulders',
  },
  hook: 'crest plumes ending in hexagonal frost facets',
  anchors: [
    'snow-white body and S-curved neck',
    'slate-blue flight feathers and tail',
    'dark slate dagger bill, eye stripe and stilt legs',
  ],
  eyes: 'oval on the chick, keen on Rimeheron; cyan irises behind a dark eye stripe',
  stages: [
    {
      formId: formId('rimestilt'),
      name: 'Rimestilt',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['ice'],
      change:
        'base: a hunched, downy heron chick with its short neck tucked, a stubby crest and two frost-tipped plumes',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('rimeheron'),
      name: 'Rimeheron',
      stage: 2,
      from: formId('rimestilt'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'air'],
      change:
        'stalks on long stilts with its neck thrust forward and its bill aimed at the water; three swept crescent aigrettes rise from its back',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Not a swan or goose: thin S-neck, dagger bill and stilt legs, no paddle feet.',
    'Archetypes avoided: an ice phoenix with long streaming tail ribbons; a crane made of crystal; a blue bird with icicle wings.',
  ],
  nameNotes: 'Frost + stilt; frost + heron.',
  alternates: ['Rimewade', 'Hoarstilt'],
  lore: 'Terrace farmers flood a paddy before the first frost; when a Rimestilt stands in it, the ice is thick enough by morning.',
};
