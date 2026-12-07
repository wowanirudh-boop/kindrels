import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zapsand'),
  version: 3,
  concept:
    'A living lump of desert sand where lightning struck and froze into glass; it grows a whole branching storm of glass.',
  inspiration: [
    'fulgurites: branching glass tubes left where lightning hits sand',
    'salt-flat storms and their forked bolts',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the salt lake', 'storm flats'],
  plan: 'mineral',
  motion: 'pulse idle (the glass flickers); slam attack',
  typeLogic:
    'Rock: sandstone and glass. Electric: the glass is lightning frozen mid-strike and still crackles.',
  palette: { base: '#B8655E', second: '#F2D2C4', accent: '#4FD8F0', extra: '#FFD84A' },
  typeCueSlot: 'accent',
  shapeCues: {
    rock: 'an angular sandstone block body with a strata band and stubby stone legs',
    electric: 'zigzag glass bolts in cyan and a yellow spark',
  },
  hook: 'branching fulgurite glass tubes growing from a sandstone body',
  anchors: [
    'angular rose-sandstone body with pale strata bands',
    'cyan zigzag glass',
    'stern lidded eyes with cyan irises',
  ],
  eyes: 'stern (lidded) with cyan irises (light inside glass); no brows; a small smile',
  stages: [
    {
      formId: formId('zapsand'),
      name: 'Zapsand',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock', 'electric'],
      change: 'base: a low sandstone block on four stubby legs with one forked glass bolt',
      anatomy: ['legs'],
    },
    {
      formId: formId('glasstorm'),
      name: 'Glasstorm',
      stage: 2,
      from: formId('zapsand'),
      cls: 'l',
      scale: 1,
      types: ['rock', 'electric'],
      change:
        'stands up into a tall pillar on two legs with stubby stone arms; the glass branches three ways into a storm tree with a live yellow spark at one tip',
      anatomy: ['legs'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: none close. Avoided a round boulder with arms and a magnet-shaped head: the body is a flat-faced sandstone block with strata, and the glass grows from it.',
    'Archetypes avoided: a crystal golem; a living geode; a sand castle creature.',
  ],
  nameNotes: 'Zap + sand; glass + storm. Linked by the storm/strike idea and the "s" sounds.',
  alternates: ['Fulgurock', 'Boltglass'],
  lore: 'After a storm on the salt lake, the flats are dotted with new Zapsand, each where a bolt came down.',
};
