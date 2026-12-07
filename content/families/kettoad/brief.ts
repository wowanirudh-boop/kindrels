// Catalog slot: fj-x3-03
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kettoad'),
  version: 1,
  concept:
    'A hot-spring toad of Steamholt whose warty back carries glowing vent pores; they grow into a ridge of steaming basalt chimneys, and the oldest toads hold magma in their throats.',
  inspiration: [
    'toads: warty skin, parotoid glands, a throat sac, folded hind legs with long toes',
    'fumaroles and spatter cones at geothermal fields, steaming in the cold',
    'basalt flecked with glowing cracks',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['geothermal vents and hot springs (Steamholt)', 'black-sand lava desert'],
  plan: 'hopper',
  motion: 'breathe idle (the throat sac pulses); pounce attack (Kettlemaw slams)',
  typeLogic:
    'Fire: its body is heated by the springs it lives in; the vents on its back glow and puff steam, and the final stage holds magma in its throat.',
  palette: { base: '#D2552E', second: '#F2C98A', accent: '#FFD23C', extra: '#43312D' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'glowing gold vent pores and a glowing magma throat sac on hot red-orange skin, rising curls of steam',
  },
  hook: 'basalt vent pores on its back that glow and puff steam',
  anchors: [
    'hot red-orange skin with basalt wart flecks',
    'sand-coloured belly and throat',
    'gold barred eyes on raised bumps',
  ],
  eyes: 'bar (horizontal toad pupils) with gold irises on raised eye bumps; stern on Kettlemaw',
  stages: [
    {
      formId: formId('kettoad'),
      name: 'Kettoad',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire'],
      change: 'base: a small squat toad with two glowing vent pores puffing steam',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('kettlurk'),
      name: 'Kettlurk',
      stage: 2,
      from: formId('kettoad'),
      cls: 'm',
      scale: 1,
      types: ['fire'],
      change:
        'its two vent pores grow into a ridge of four basalt chimneys that puff steam whenever it is angry; it is bigger',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('kettlemaw'),
      name: 'Kettlemaw',
      stage: 3,
      from: formId('kettlurk'),
      cls: 'l',
      scale: 1,
      types: ['fire'],
      change: 'a vast-mouthed head over a glowing magma throat sac',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Not a kettle: no handle, no spout, no lid; the vents are rough basalt cones on a living toad.',
    'Archetypes avoided: a frog with a flower bulb on its back; a lava slug; a blue frog with bubbles on its neck.',
  ],
  nameNotes: 'Kettle (a hot-spring kettle hole) + toad / lurk / maw.',
  alternates: ['Ventoad', 'Steamtoad'],
  lore: 'Bathers at Steamholt know a spring is safe while a Kettoad sits in it; it leaves before the water boils.',
};
