import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zapsand'),
  version: 4,
  concept:
    'A sandstone lizard born where lightning struck the salt flats and froze into glass along its back; it grows into an upright stone beast carrying a whole branching storm of glass.',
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
    rock: 'plated sandstone hide with strata bands, heavy stone legs and claws',
    electric: 'zigzag glass bolts in cyan and a yellow spark',
  },
  hook: 'branching fulgurite glass tubes growing from a sandstone creature',
  anchors: [
    'rose-sandstone plates with pale strata bands',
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
      change: 'base: a low sandstone lizard (plated back, jaw, tail, clawed legs) with one forked glass bolt',
      anatomy: ['legs', 'jaws', 'tail', 'claws'],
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
        'stands up into a heavy-shouldered stone beast on two legs with long clawed arms; the glass branches three ways into a storm tree with a live yellow spark at one tip',
      anatomy: ['legs', 'jaws', 'hands', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: none close. Avoided a round boulder with arms and a magnet-shaped head: the body is a flat-faced sandstone block with strata, and the glass grows from it.',
    'Archetypes avoided: a crystal golem; a living geode; a sand castle creature; a brick on legs (v3 gives it lizard and ape anatomy).',
  ],
  nameNotes: 'Zap + sand; glass + storm. Linked by the storm/strike idea and the "s" sounds.',
  alternates: ['Fulgurock', 'Boltglass'],
  lore: 'After a storm on the salt lake, the flats are dotted with new Zapsand, each where a bolt came down.',
};
