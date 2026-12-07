import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('glacinip'),
  version: 1,
  concept:
    'A frost drake of the fjord cliffs. Hoarfrost grows on its back as hexagonal ice facets; the pup has only wing buds, the adult spreads membrane wings whose trailing edge is frozen.',
  inspiration: [
    'monitor lizards and crocodilian skulls (snout, jaw line, sprawl-to-upright stance)',
    'hoarfrost and rime crystals growing in hexagonal plates on cliff rock',
    'bat and pterosaur wing membranes with finger spars',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['frozen fjord cliffs', 'sea-ice ledges under waterfalls'],
  plan: 'drake',
  motion: 'Glacinip breathes and pounces; Glaciclaw and Glaciwyrm breathe slowly and swoop',
  typeLogic:
    'Dragon: horned reptile skull, clawed jointed legs, membrane wings from stage 2. Ice: hexagonal cyan facets along the spine and tail, a frost-white trailing edge on the wings and frost-white horns.',
  palette: { base: '#3D4FA0', second: '#C4E2F2', accent: '#74D3EC', extra: '#EEF6FB' },
  typeCueSlot: 'accent',
  shapeCues: {
    dragon: 'swept horns, a long horned reptile skull, clawed legs and finger-spar membrane wings',
    ice: 'hexagonal facets with cut-face seams, frost bands with icicle points on the wing edge',
  },
  hook: 'a ridge of hexagonal ice facets along the spine, one or two more each stage',
  anchors: [
    'deep indigo hide with a pale frost belly',
    'frost-white swept horns and claws',
    'long snout with a pale jaw stripe',
  ],
  eyes: 'keen with cyan irises; stern on the final stage',
  stages: [
    {
      formId: formId('glacinip'),
      name: 'Glacinip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dragon', 'ice'],
      change:
        'base: a chunky wingless pup sitting up on its haunches, tail curled round its feet, with a big horned head, wing buds and three ice facets',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('glaciclaw'),
      name: 'Glaciclaw',
      stage: 2,
      from: formId('glacinip'),
      cls: 'm',
      scale: 1,
      types: ['dragon', 'ice'],
      change:
        'drops into a low monitor-lizard stalk with the neck stretched level and a longer snout; the wing buds open into half-raised membrane wings with a frost edge',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('glaciwyrm'),
      name: 'Glaciwyrm',
      stage: 3,
      from: formId('glaciclaw'),
      cls: 'l',
      scale: 1,
      types: ['dragon', 'ice'],
      change:
        'a big drake reared upright on its hind legs with the tail braced behind, forelegs raised, the neck held high, wings spread wide and five facets up to the neck',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Not a fire newt line: no flame on the tail, no orange, no upright lizard-child stance.',
    'Archetypes avoided: a round blue baby dragon with a bulb belly; a crystal dragon covered in loose shards; an ice wyvern with no forelegs.',
  ],
  nameNotes: 'Hoar (hoarfrost) + nip; + claw; + wyrm. All keep the Hoar- prefix.',
  alternates: ['Rimepup', 'Fjordrake', 'Glazewing'],
  lore: 'Fishers read the fjord by Glaciwyrm: when its facets ring like struck glass, the ice will hold.',
};
