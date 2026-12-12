import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rimestilt'),
  version: 2,
  concept:
    'A snow heron of the terrace paddies. It fishes in water so cold that frost grows on its plumes; each crest and back plume ends in a hexagonal frost facet.',
  inspiration: [
    'great egret and grey heron: stilt legs, S-neck, dagger bill, black cap and eye stripe, nuptial aigrette plumes',
    'hoarfrost crystals forming on reeds over flooded terraces',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['flooded rice terraces in winter', 'reed beds below the high pass'],
  plan: 'wader',
  motion: 'bobs on its stilts and strikes with the bill',
  typeLogic:
    'Ice: frost facets (hexagons, glacier cyan) at the tips of the crest plumes. Air arrives with Rimeheron: two swept crescent aigrette plumes trailing from the back, each frost-tipped.',
  palette: { base: '#F2F8FB', second: '#36506E', accent: '#5FD0F2', extra: '#1C232C' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'hexagonal frost facets at plume tips',
    air: 'long swept crescent plumes curving back from the shoulders',
  },
  hook: 'crest plumes ending in hexagonal frost facets',
  anchors: [
    'snow-white body and S-curved neck',
    'black cap running back into the nape, and a black dagger bill',
    'dark slate-navy wings, tail and stilt legs',
  ],
  eyes: 'oval on the chick, keen on Rimeheron; cyan irises inside a black eye mask under the cap',
  stages: [
    {
      formId: formId('rimestilt'),
      name: 'Rimestilt',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['ice'],
      change:
        'base: a gangly, downy heron chick standing tall on its stilts, head raised under a black cap, with two frost-tipped crest plumes',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('rimecrane'),
      name: 'Brumecrane',
      stage: 2,
      from: formId('rimestilt'),
      cls: 'm',
      scale: 1,
      types: ['ice'],
      change: 'A developing crest and the emerging markings of Rimeheron',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('rimeheron'),
      name: 'Rimeheron',
      stage: 3,
      from: formId('rimecrane'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'air'],
      change:
        'the body levels out and it stalks on longer stilts with its neck thrust forward and its bill aimed at the water; two swept crescent aigrettes rise from its back',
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
