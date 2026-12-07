import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('newtflick'),
  version: 1,
  concept:
    'A pale ghost salamander of sinkhole pools whose feathery gill fronds stream like wisps of mist; later stages grow a fin-crest and a tail that dissolves into vapour.',
  inspiration: [
    'the neotenic lake salamander with feathery external gills and a frilled tail fin',
    'morning mist rising in wisps off a still jungle sinkhole pool',
  ],
  catalog: { kind: 'shared', home: 'canopy', tier: 3, regions: ['fjord', 'canopy', 'sky-shelf'] },
  habitats: [
    'sinkholes',
    'river caves',
    'vine-choked aqueduct',
    'cold fjord meltwater pools',
    'mist pools on the sky-shelf',
  ],
  plan: 'saurian',
  motion: 'slow breathe with drifting gills (the wraith sways); lunge attack (the wraith strikes)',
  typeLogic:
    'Water: an aquatic salamander that never leaves its pool. Ghost: its skin is translucent and pale, its gills and tail fray into drifting mist, and locals take it for the spirit of the sinkhole.',
  palette: { base: '#C9D4F6', second: '#6E76C2', accent: '#62D8D6', extra: '#F4F3FF' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'a frilled tail fin with ray seams and long curved gill fronds in mist-aqua',
    ghost: 'the fronds and the final tail taper into drifting wisps; translucent gel finish',
  },
  hook: 'feathery mist-aqua gill fronds streaming back from the head like wisps of mist',
  anchors: [
    'pale periwinkle gel skin with dusk-periwinkle speckles and a moon-white belly',
    'a wide smiling mouth on a broad flat head',
    'a frilled dusk-periwinkle tail fin with ray seams',
  ],
  eyes: 'round, two, small dusk-periwinkle irises, set high at the front of the broad head; a long gentle smile line',
  stages: [
    {
      formId: formId('newtflick'),
      name: 'Newtflick',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['water', 'ghost'],
      change: 'base: a chubby larva with a big head, three short gill fronds a side and a stubby finned tail',
      anatomy: ['legs', 'tail', 'jaws', 'fins'],
    },
    {
      formId: formId('newtshade'),
      name: 'Newtshade',
      stage: 2,
      from: formId('newtflick'),
      cls: 'm',
      scale: 1,
      types: ['water', 'ghost'],
      change:
        'longer body and head raised; the gill fronds lengthen; adds a scalloped fin-crest along the back',
      anatomy: ['legs', 'tail', 'jaws', 'fins'],
    },
    {
      formId: formId('newtwraith'),
      name: 'Newtwraith',
      stage: 3,
      from: formId('newtshade'),
      cls: 'l',
      scale: 1,
      types: ['water', 'ghost'],
      change:
        'a long, high-shouldered salamander with gill fronds streaming past its back; adds a raised tail that trails off into ghostly wisps',
      anatomy: ['legs', 'tail', 'jaws', 'fins'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other low saurian forms; keep the gill fronds as the only head feature (no horns, no frill).',
    'Archetypes avoided: a round blue amphibian with a tail fin that grows into a mud fish; a smiling pink pool salamander; a round purple gas ghost with a grin.',
    'The gills stay feathery fronds with side filaments, never flames or hair.',
  ],
  nameNotes:
    'Newt + wisp; newt + shade; newt + wraith. Shared sound: newt + a word for a ghost. Catalog slot sh-3-02; form slots sh-3-02-a (Newtflick), sh-3-02-b (Newtshade), sh-3-02-c (Newtwraith).',
  alternates: ['Nixwisp', 'Nebulotl'],
  lore: 'Divers say the mist over a still sinkhole is only a Newtwraith breathing.',
};
