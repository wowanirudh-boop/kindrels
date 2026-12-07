import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zapsand'),
  version: 1,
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
  palette: { base: '#CFA866', second: '#F4E7C6', accent: '#4FD8F0', extra: '#FFD84A' },
  typeCueSlot: 'accent',
  shapeCues: {
    rock: 'an angular, flat-bottomed sandstone polygon with strata bands',
    electric: 'zigzag glass bolts in cyan and a yellow spark',
  },
  hook: 'branching fulgurite glass tubes, with no limbs',
  anchors: ['angular sand body with pale strata', 'cyan zigzag glass', 'a cyan visor eye band'],
  eyes: 'visor: one glowing cyan band with a highlight, like light inside glass; a small smile',
  stages: [
    {
      formId: formId('zapsand'),
      name: 'Zapsand',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock', 'electric'],
      change: 'base: a low sand lump with one forked glass bolt',
      anatomy: ['noLegs'],
    },
    {
      formId: formId('glasstorm'),
      name: 'Glasstorm',
      stage: 2,
      from: formId('zapsand'),
      cls: 'l',
      scale: 1,
      types: ['rock', 'electric'],
      change: 'the glass branches three ways into a tall storm tree; a live yellow spark at one tip',
      anatomy: ['noLegs'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: none close. Avoided a rock with arms (it has no limbs) and a magnet-shaped head.',
    'Archetypes avoided: a crystal golem; a living geode; a sand castle creature.',
  ],
  nameNotes: 'Zap + sand; glass + storm. Linked by the storm/strike idea and the "s" sounds.',
  alternates: ['Fulgurock', 'Boltglass'],
  lore: 'After a storm on the salt lake, the flats are dotted with new Zapsand, each where a bolt came down.',
};
