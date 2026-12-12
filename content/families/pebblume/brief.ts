import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('pebblume'),
  version: 1,
  concept:
    'A stubby-legged stone hedgehog whose back is a split geode full of indigo starry crystal; like the islands it seems to float, stepping so lightly its feet barely touch the ground. It grows into a bigger beast whose geode opens into a crown of light points, with two small Astra stones orbiting it on a ring.',
  inspiration: [
    'hedgehogs: a pointed snout, small ears, short clawed legs and a back of spines',
    'geodes split open to show a crystal-lined hollow, and star sapphire asterism',
    'small moons orbiting a planet on a ring',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['the hollow core of the Astra stone', 'stony ledges under the floating islands'],
  plan: 'mineral',
  motion: 'pulse idle (the crystals twinkle); slam attack',
  typeLogic:
    'Astra: its geode is Astra stone, starry indigo crystal with pale dot clusters, and the final stage carries orbiting stones. Light: the crystals glow and open into radial star points.',
  palette: { base: '#3D3F8F', second: '#CFCBE6', accent: '#FFF1B0', extra: '#7C82E8' },
  typeCueSlot: 'extra',
  shapeCues: {
    astra: 'indigo crystal with pale dot clusters, two stones orbiting on a ring',
    light: 'radial star points of pale gold light rising from the geode',
  },
  hook: 'a split geode on its back with violet crystal spines and pale star dots',
  anchors: [
    'indigo stone hide with a pale lavender geode rind',
    'violet crystal points with pale star dots',
    'pointed hedgehog snout with a dark nose, small round ears',
    'stubby clawed legs',
  ],
  eyes: 'round, small and bright, pale gold irises',
  stages: [
    {
      formId: formId('pebblume'),
      name: 'Pebblume',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['astra', 'light'],
      change:
        'base: a round stone hedgehog on stubby clawed legs whose back is a split geode with crystal spines and star dots',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('pebpetal'),
      name: 'Pebpetal',
      stage: 2,
      from: formId('pebblume'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'light'],
      change: 'A developing crest and the emerging markings of Pebbastral',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('pebbastral'),
      name: 'Pebbastral',
      stage: 3,
      from: formId('pebpetal'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'light'],
      change:
        'grows heavier; the geode opens into a crown of radial light points, and two small Astra stones orbit it on a ring',
      anatomy: ['legs', 'claws', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: none close. Avoided a round boulder with arms: the body has a hedgehog snout, ears, four clawed legs, and the crystals grow from a geode rind.',
    'Archetypes avoided: a crystal golem; a rock with a face; a planet with rings (the ring circles a living animal); a spiny blue speedster hedgehog (this one is stubby, slow and indigo stone).',
  ],
  nameNotes: 'Pebble + plume (a plume of crystal); pebble + astral. Linked by the "Pebb-" stem.',
  alternates: ['Geodgehog', 'Pebblestar'],
  lore: 'Miners in the hollow core follow Pebblumes to fresh Astra seams; where one curls up to sleep, the rock is full of stars.',
};
