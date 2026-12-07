import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nectwade'),
  version: 1,
  concept:
    'A blue tree frog that keeps a bromeliad tank on its back: a rosette of leaves cupping rainwater, droplets and, later, tadpoles.',
  inspiration: [
    'canopy tree frogs that raise their tadpoles in the water held by bromeliad leaf rosettes',
    'tank bromeliads: stiff leaves overlapping into a vase that brims with rainwater',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['rainforest canopy', 'vine-choked aqueduct', 'overgrown ruins'],
  plan: 'hopper',
  motion: 'breathe idle with a slow throat pulse; pounce attack (a hop that sloshes the tank)',
  typeLogic:
    'Water: a frog that carries its own pond. The water cue is the brimming tank and the long smooth curves of the frog itself.',
  palette: { base: '#2F8FD8', second: '#D8F3F2', accent: '#5DB84A', extra: '#F2643F' },
  typeCueSlot: 'base',
  shapeCues: {
    water: 'a brimming oval of water held in a leaf cup, falling droplets and smooth rounded curves',
  },
  hook: 'a bromeliad leaf cup on the back, brimming with water',
  anchors: [
    'sky-blue skin with a pale aqua belly and throat',
    'coral toe pads and coral irises',
    'green bromeliad leaves with dark midribs growing from the back',
  ],
  eyes: 'round, set in high domed bulges on the head, coral irises; a long smiling mouth line',
  stages: [
    {
      formId: formId('nectwade'),
      name: 'Nectwade',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water'],
      change: 'base: a sitting tree frog with a small five-leaf rosette cup and one droplet on its back',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('nectopond'),
      name: 'Nectopond',
      stage: 2,
      from: formId('nectwade'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change:
        'a heavy, low crouching frog whose whole back is the rosette; the tank brims over in a spilling stream and holds tadpoles',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other frogs and toads; the leaf tank on the back is the only identifier, so no other frog carries plants.',
    'Archetypes avoided: a quadruped with a plant bulb on its back (here the plant is an open cup of water, never a closed bulb or flower bud, and the body is a frog with hopping legs); a blue frog with a swirl belly; a frog with a foam scarf.',
    'The rosette is open at the top with visible water, so the back never reads as a bud or a shell.',
  ],
  nameNotes:
    'Nectar (the sweet rain a bromeliad holds) + toad; necto- + pond. Catalog slot ca-x2-12; form slots ca-x2-12-a (Nectwade), ca-x2-12-b (Nectopond).',
  alternates: ['Nectank', 'Nectopool'],
  lore: 'Canopy travellers drink from a sleeping Nectopond’s back; it does not mind, so long as they leave the tadpoles.',
};
