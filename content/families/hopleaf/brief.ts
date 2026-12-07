// Catalog slot: sh-1-20; forms: hopleaf=sh-1-20
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('hopleaf'),
  version: 1,
  concept:
    'A desert locust whose wing cases are two living leaves: it rests in oasis scrub looking like a sprig, then springs away fast on long folded hind legs.',
  inspiration: [
    'desert locusts and grasshoppers (saddle pronotum, folded jumping legs, segmented abdomen)',
    'leaf insects and katydids whose wings copy leaves, veins and all',
  ],
  catalog: { kind: 'shared', home: 'starwell', tier: 2, regions: ['starwell', 'first-wilds'] },
  habitats: ['Starwell oasis scrub', 'First Wilds meadows'],
  plan: 'hopper',
  motion: 'breathe idle; pounce attack (a long leap)',
  typeLogic:
    'Grass: the wing cases are real leaves with a midrib and veins, and it feeds on and hides in green scrub. Bug: a segmented insect with six jointed legs and big compound eyes.',
  palette: { base: '#6DA34D', second: '#E6DC8C', accent: '#B7DB5C', extra: '#A8432C' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'two leaf-shaped wing cases with a midrib and side veins, held along and above the back',
    bug: 'a segmented banded abdomen, six jointed legs and large compound eyes',
  },
  hook: 'two veined leaf wing cases along its back',
  anchors: [
    'leaf-green body with a pale yellow underside',
    'huge folded hind legs with chevron-striped thighs and red-brown spined shins',
    'big compound eyes high on a blunt head',
  ],
  eyes: 'compound, two, large and glossy dark green; high on the head and in its front third',
  stages: [
    {
      formId: formId('hopleaf'),
      name: 'Hopleaf',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['grass', 'bug'],
      change: 'single form: a crouched locust with leaf wing cases and folded jumping legs',
      anatomy: ['legs', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Grovescarab (pilot) also has leaf wing cases, but it is a round beetle on six even legs with a horn; Hopleaf is a long locust with two huge folded hind legs.',
    'No frog read: the head is a blunt insect head with antennae and mandibles, not a wide mouth.',
  ],
  nameNotes: 'Hop + leaf.',
  alternates: ['Leaflocust', 'Sprigjump'],
  lore: 'Oasis gardeners leave one row unharvested for the Hopleafs, and the swarm leaves the rest alone.',
};
