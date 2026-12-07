// Catalog slot: fw-x3-07
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('yewcurl'),
  version: 2,
  concept:
    'A moss-backed beaked grazer from before the dinosaurs: a tusked, turtle-beaked burrower that sleeps curled in its den and grows seed-fern tongue leaves from the moss on its back, then a sprawling herd grazer, then a pillar-legged giant carrying a fan of leaves on its shoulders.',
  inspiration: [
    'dicynodonts: beaked, two-tusked plant-eating relatives of mammals; small ones were found fossilised curled up in their burrows, one lineage crossed the great extinction, and the last grew as big as elephants on upright legs',
    'tongue-leaved seed ferns, the ancient forest plants those grazers lived among',
    'sloths and turtles whose backs grow algae and moss',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: [
    'First Wilds giant-tree forest floor (dens under roots)',
    'damp ravines and fern meadows around the origin tree',
  ],
  plan: 'heavy',
  motion: 'slow breathing idle; Yewcurl pounces, Yewfrond lunges with its tusks, Yewtower slams',
  typeLogic:
    'Grass: a grazer whose moss-green hide is a living garden; seed-fern tongue leaves root in the moss on its back and grow with it, from a sprout to a whole fan.',
  palette: { base: '#5E9E4A', second: '#6E4A2C', accent: '#B8D878', extra: '#EADFB8' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'leaf ovals: pale tongue leaves with midribs rising from a moss cushion on a moss-green back',
  },
  hook: 'pale seed-fern tongue leaves growing from a moss cushion on its back: a sprout, two clumps, then a tall fan',
  anchors: [
    'moss-green hide with a pale belly',
    'a hooked umber horn beak',
    'one ivory tusk hanging from the upper jaw behind the beak',
  ],
  eyes: 'round on Yewcurl, keen on Yewfrond, stern on Yewtower; two, set high on the deep skull',
  stages: [
    {
      formId: formId('yewcurl'),
      name: 'Yewcurl',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['grass'],
      change:
        'base: a round, barrel-bodied burrower on short clawed digging legs, a big beaked head with tusk nubs, and a two-leaf sprout in the moss on its back',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('yewfrond'),
      name: 'Yewfrond',
      stage: 2,
      from: formId('yewcurl'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change:
        'a long, low sprawling grazer: elbows and knees bent out, head carried forward, longer tusks, two clumps of tongue leaves along its back',
      anatomy: ['legs', 'jaws', 'claws'],
      branchNote: 'Suggested condition: level up.',
    },
    {
      formId: formId('yewtower'),
      name: 'Yewtower',
      stage: 3,
      from: formId('yewfrond'),
      cls: 'l',
      scale: 1,
      types: ['grass'],
      change:
        'a giant on straight pillar legs with a high shoulder hump, long tusks, and a tall fan of tongue leaves rising from its shoulders',
      anatomy: ['legs', 'jaws', 'claws'],
      branchNote: 'Suggested condition: level up in the giant-tree forest.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other heavy-plan grazers and the tusked glacier forms; this line has a horn beak and one tusk per side, no trunk, no fur and no ice.',
    'Archetypes avoided: a bulb-backed green quadruped (the leaves grow as loose clumps from moss, never a bulb or a single big flower); a plated back-spiked dinosaur (leaves lean back in clumps, not a row of plates); a tusked sea mammal.',
  ],
  nameNotes:
    'Yew (an ancient evergreen) + curl (the young sleep curled in their dens); yew + frond (the leaves on its back); yew + tower (the giant). All share the Yew- prefix.',
  alternates: ['Wealdtusk', 'Vernbeak'],
  lore: 'Yewtowers stand so still among the giant trees that travellers shelter under the leaves on their shoulders, and wake to find they have been walked a mile.',
};
