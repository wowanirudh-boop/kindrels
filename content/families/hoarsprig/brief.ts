// Catalog slot: sh-2-28; forms: hoarsprig=sh-2-28-a, hoarscythe=sh-2-28-b
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('hoarsprig'),
  version: 1,
  concept:
    'A frost mantis of the snow-capped observatory range: raptorial forelegs edged with hexagonal ice crystals and frost-feather wing cases; the final swings crystal scythes.',
  inspiration: [
    'praying mantises (raised thorax, folded raptorial forelegs, triangular head, a nymph that curls its abdomen up)',
    'hoarfrost feathers and hexagonal ice crystals that grow on cold nights',
  ],
  catalog: { kind: 'shared', home: 'starwell', tier: 3, regions: ['starwell', 'terrace', 'fjord'] },
  habitats: [
    'Starwell snow line on the observatory range',
    'Terrace frosted ledges',
    'Fjord Isles cold scrub',
  ],
  plan: 'mantid',
  motion: 'sway idle; strike attack with the raptorial forelegs',
  typeLogic:
    'Ice: hoarfrost grows on it as hexagonal crystals along the forelegs and as feathery frost on the wing cases; the final forelegs end in clear crystal scythes.',
  palette: { base: '#BDE6EE', second: '#4F86A8', accent: '#7FD8F5', extra: '#2D4E6E' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'hexagonal ice crystals along the forelegs, feathery frost edges on the wing cases, faceted crystal scythes on the final',
  },
  hook: 'raptorial forelegs edged with a row of hexagonal ice crystals',
  anchors: [
    'pale ice-cyan body with frost-blue bands and legs',
    'hex crystal row on the forelegs',
    'big compound eyes on a triangular head',
  ],
  eyes: 'compound, two, at the corners of the triangular head',
  stages: [
    {
      formId: formId('hoarsprig'),
      name: 'Hoarsprig',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['ice'],
      change:
        'base: a mantis nymph with its banded abdomen curled up, small frost wing pads and crystal-edged folded forelegs',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('hoarfrost'),
      name: 'Hoarfrost',
      stage: 2,
      from: formId('hoarsprig'),
      cls: 'm',
      scale: 1,
      types: ['ice'],
      change: 'A developing crest and the emerging markings of Hoarscythe',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('hoarscythe'),
      name: 'Hoarscythe',
      stage: 3,
      from: formId('hoarfrost'),
      cls: 'l',
      scale: 1,
      types: ['ice'],
      change:
        'a tall adult whose forelegs end in long faceted crystal scythes; long frost-feather wing cases cover the abdomen',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Archetypes avoided: a green scythe-armed mantis with leaf wings, and a red-armoured pincer bug; this line is pale ice-cyan with hex crystals and frost feathers, and the scythes are clear crystal.',
    'Not a snowflake with legs: the crystals stay small and in rows along the forelegs; the body is a mantis.',
  ],
  nameNotes: 'Hoarfrost + sprig (a small twig, its nymph stance); hoar + scythe.',
  alternates: ['Frostpray', 'Rimescythe'],
  lore: 'Astronomers on the cold range say a Hoarscythe standing still on a dome rail means a clear, frozen night ahead.',
};
