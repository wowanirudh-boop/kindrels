import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot te-x1-01 (forms: te-x1-01 = fumarax), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('fumarax'),
  version: 1,
  concept:
    'A geothermal-gorge drake whose spine carries three short fumarole vent cones, crusted with sulfur and puffing embers; a heavy-jawed four-legged dragon with leathery finger-strut wings.',
  inspiration: [
    'fumaroles and the yellow sulfur crust around their vents',
    'monitor lizards: heavy jaw, low gait, long tail',
    'classic winged dragons',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['the geothermal gorge', 'steaming scree above the hot springs'],
  plan: 'drake',
  motion: 'slow breathing idle (the vents puff); swoop attack',
  typeLogic:
    'Dragon: horns, wings and a heavy reptile frame. Fire: the vents along its back glow and puff embers from the gorge below.',
  palette: { base: '#B8362C', second: '#F2D24B', accent: '#5C3A4C', extra: '#FF8A2A' },
  typeCueSlot: 'base',
  shapeCues: {
    dragon: 'back-swept obsidian horns, finger-strut wings and triangular tail plates',
    fire: 'ember teardrop flames puffing from the vent tips',
  },
  hook: 'a row of three steaming sulfur-crusted vent cones along the spine',
  anchors: [
    'crimson scaled hide with a sulfur-yellow scute belly',
    'obsidian horns, claws and wing membranes',
    'heavy jaw with a scowling brow',
  ],
  eyes: 'keen with ember irises under a heavy brow; no brows beyond the bony ridge',
  stages: [
    {
      formId: formId('fumeling'),
      name: 'Fumeling',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['dragon', 'fire'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('venthorn'),
      name: 'Venthorn',
      stage: 2,
      from: formId('fumeling'),
      cls: 'm',
      scale: 1,
      types: ['dragon', 'fire'],
      change: 'A developing crest and the emerging markings of Fumarax',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('fumarax'),
      name: 'Fumarax',
      stage: 3,
      from: formId('venthorn'),
      cls: 'l',
      scale: 1,
      types: ['dragon', 'fire'],
      change: 'single form: a quadruped drake with three vent cones on its spine',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Raydrake and Vaultmanta (teal dragon rays); Fumarax is a red four-legged drake with vents, never a ray.',
    'Archetypes avoided: an orange upright lizard with a flame on its tail tip; a black-and-red volcano camel with back humps.',
    'The vents are short crusted cones (geology), not humps or a flaming tail; the tail ends in obsidian plates, never fire.',
  ],
  nameNotes: 'Fumarole + -ax (a sharp, heavy ending). Single form.',
  alternates: ['Sulfurax', 'Ventwyrm'],
  lore: 'Gorge herders read the weather from a sleeping Fumarax: three straight plumes mean a still, clear day.',
};
