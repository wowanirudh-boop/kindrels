import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('pinnabud'),
  version: 1,
  concept:
    'A flying squirrel of the orchard islands whose gliding membranes are leaf blades and whose tail is a winged seed; it rides the wind lifts between islands.',
  inspiration: [
    'flying squirrels: huge night eyes, a gliding membrane from wrist to ankle, a flat steering tail',
    'maple samaras that spin down on one wing, and pinnate compound leaves',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['orchard islands', 'the wind lifts between islands'],
  plan: 'quadruped',
  motion: 'breathe idle (Pinnaglide and Pinnasail hover on the wind); pounce attack, gliders swoop',
  typeLogic:
    'Grass: its membranes are living leaf blades with midribs and veins and its tail is a seed wing; it plants the orchards it glides over.',
  palette: { base: '#6FB24A', second: '#F4ECCB', accent: '#C6E46C', extra: '#A8642E' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'leaf ovals, sprouts: veined leaf-blade membranes and a winged-seed tail; leaf green',
  },
  hook: 'leaf-blade gliding membranes along the flanks and a russet samara-wing tail',
  anchors: [
    'leaf-green fur with a cream belly and muzzle',
    'huge round dark eyes and small rounded russet-lined ears',
    'a russet winged-seed tail with a seed at the root',
  ],
  eyes: 'round house eyes, very large (a night glider), two, set high on a round head; a small muzzle with a russet nose',
  stages: [
    {
      formId: formId('pinnabud'),
      name: 'Pinnabud',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass'],
      change:
        'base: a round squirrel sitting up on long hind feet, one leaf blade folded along its flank, a samara tail standing up behind',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('pinnaglide'),
      name: 'Pinnaglide',
      stage: 2,
      from: formId('pinnabud'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change: 'longer limbs spread in a glide; the leaf blade opens wide from wrist to ankle',
      anatomy: ['legs', 'tail', 'jaws', 'wings'],
    },
    {
      formId: formId('pinnasail'),
      name: 'Pinnasail',
      stage: 3,
      from: formId('pinnaglide'),
      cls: 'l',
      scale: 1,
      types: ['grass'],
      change: 'the membrane becomes a broad compound leaf: a row of leaflets along a central stalk',
      anatomy: ['legs', 'tail', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a fox. No long pointed muzzle, no tall pointed ears, no neck ruff or bushy brush tail: the head is round, the ears small, the tail a flat seed wing.',
    'Archetypes avoided: an electric gliding squirrel with yellow cheeks; a leaf-eared grass fox; a bat. The membranes are leaves stretched between the limbs, never a cape and never finger-boned wings.',
    'Roster: other glider and chiropter forms; keep the leaf veins and the samara tail.',
  ],
  nameNotes: 'Pinna (a leaflet; also a fin or wing) + bud; pinna + glide; pinna + sail.',
  alternates: ['Pinnaflit', 'Samaraskip'],
  lore: 'Orchard keepers on the Sky Shelf leave the last fruit on each tree for the Pinnasail, which plants the next island’s grove with seeds caught in its fur.',
};
