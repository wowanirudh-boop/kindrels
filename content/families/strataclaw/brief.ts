// Catalog slot: ic-leg-05
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('strataclaw'),
  version: 1,
  concept:
    'The mother of the mines: a colossal badger-mole whose back is a mound of banded rock strata shot with ore veins, digging with polished iron claws.',
  inspiration: [
    'badger and star-nosed mole: a low, wide digger with a long sensitive snout and tiny eyes',
    'a quarry face of banded sedimentary strata with bright copper ore seams',
    'forged iron pick heads and bevelled mining blades',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['the deep mines', 'quarry desert faces'],
  plan: 'heavy',
  motion: 'slow breathe idle with the snout twitching; slam attack, raking down with the iron claws',
  typeLogic:
    'Terra for the digger whose whole back is a mound of layered earth; Metal for the ore it carries and the polished iron of its claws.',
  palette: { base: '#8E3B34', second: '#D6A24A', accent: '#AEB9C4', extra: '#D9773A' },
  typeCueSlot: 'second',
  shapeCues: {
    terra: 'a flat-bottomed mound of a body capped by banded ochre and slate strata',
    metal: 'straight-edged bevelled iron claw blades; ore veins in straight seams',
  },
  hook: 'its own back hide breaking into banded ochre and slate strata that follow the shoulder hump and rise into a cliff crowned by copper ore crystals',
  anchors: [
    'deep rust-red fur on a flat-bottomed mound',
    'long tapering snout with a dark star-tipped nose pad and tiny eyes',
    'long curved bevelled steel claws on an enormous planted forepaw; clawed hind feet',
  ],
  eyes: 'bead, small and set close to the snout root; calm, almost blind',
  stages: [
    {
      formId: formId('stratapip'),
      name: 'Stratapip',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['terra', 'metal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws', 'claws', 'tail'],
    },
    {
      formId: formId('ledgeclaw'),
      name: 'Stratalon',
      stage: 2,
      from: formId('stratapip'),
      cls: 'm',
      scale: 1,
      types: ['terra', 'metal'],
      change: 'A developing crest and the emerging markings of Strataclaw',
      anatomy: ['legs', 'jaws', 'claws', 'tail'],
    },
    {
      formId: formId('strataclaw'),
      name: 'Strataclaw',
      stage: 3,
      from: formId('ledgeclaw'),
      cls: 'colossal',
      scale: 1,
      types: ['terra', 'metal'],
      change:
        'single legendary form: a mound-backed badger-mole carrying a stepped strata outcrop with ore seams and copper ore crystals, forepaws on bevelled iron blades',
      anatomy: ['legs', 'jaws', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the plated pangolin brawler of the foundry docks shares a brick red and steel claws; keep this one a low mound with a long snout, stone strata (not scale plates) and no upright stance.',
    'Archetypes avoided: a mole with sunglasses-like eye mask; a ground beast with a rock shell carried like a turtle; a drill-nosed digger.',
    'The strata are layered rock grown into the fur, never a saddle or a pack.',
  ],
  nameNotes: 'Strata (rock layers) + claw. Legendary: a single, plain compound name.',
  alternates: ['Lodemother', 'Seamdelve'],
  lore: 'Miners say every seam in the deep was first traced by a Strataclaw, and that she still counts them.',
};
