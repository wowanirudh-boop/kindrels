// Catalog slot: sh-3-43 (sh-3-43-a, sh-3-43-b, sh-3-43-c, sk-rb-03)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rheokit'),
  version: 1,
  concept:
    'A storm drake that grows copper lightning-rod horns and a tail ringed like a stack of capacitors; it calls lightning down onto the gondola masts and stores it in its tail. A forge-hearted branch keeps the heat instead of the charge.',
  inspiration: [
    'winged four-legged dragons and their long necks',
    'lightning rods with ball finials, and ringed ceramic insulators and capacitors',
    'a blacksmith forge and glowing ember metal (branch)',
  ],
  catalog: {
    kind: 'shared',
    home: 'sky-shelf',
    tier: 6,
    regions: ['tidewater', 'starwell', 'fjord', 'canopy', 'sky-shelf', 'first-wilds'],
  },
  habitats: ['storm ledges above the gondola masts', 'thundercloud islands', 'sea cliffs in storm season'],
  plan: 'drake',
  motion: 'breathe idle; swoop attack (Rheoblaze lunges)',
  typeLogic:
    'Dragon: a horned, winged, long-necked drake. Electric: copper rod horns that catch lightning, a tail ringed with copper capacitor bands, yellow sparks. The fire branch turns the copper red-hot: ember horns, a forge-red belly and wings, embers instead of sparks.',
  palette: { base: '#4B3C8C', second: '#DCD2F2', accent: '#FFD23F', extra: '#C8743E' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'copper lightning-rod horns with ball tips, copper capacitor rings on the tail, yellow sparks',
    dragon: 'a long neck flowing into a four-legged body, membrane wings, a horned head and a long tail',
    fire: 'glowing ember horns and tail tip, forge-red wings and belly, ember sparks (branch)',
  },
  hook: 'copper lightning-rod horns with ball tips, and copper capacitor rings on the tail',
  anchors: [
    'deep indigo-violet hide with a pale lavender belly and wings',
    'copper rod horns with ball tips',
    'copper rings stacked along the tail',
  ],
  eyes: 'round with yellow irises on the hatchling, keen (lidded) after; Rheoblaze has ember irises',
  stages: [
    {
      formId: formId('rheokit'),
      name: 'Rheokit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric', 'dragon'],
      change:
        'base: a big-headed hatchling sitting on its haunches, stub wings, two short copper horn nubs and one ring on a curled tail with a spark',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('rheodrake'),
      name: 'Rheodrake',
      stage: 2,
      from: formId('rheokit'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'dragon'],
      change:
        'stands on all fours with the neck reaching forward and the wings half raised; the horns grow into rods with ball tips and the tail carries two rings',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('rheostorm'),
      name: 'Rheostorm',
      stage: 3,
      from: formId('rheodrake'),
      cls: 'l',
      scale: 1,
      types: ['electric', 'dragon'],
      change:
        'rears up on its hind legs with wings spread high; tall rod horns spark at the tips and three rings charge the tail',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('rheoblaze'),
      name: 'Rheoblaze',
      stage: 3,
      from: formId('rheodrake'),
      cls: 'l',
      scale: 1,
      types: ['fire'],
      change:
        'branch: prowls low with its head forward and its wings folded high; the copper horns turn red-hot ember hooks and the tail rings glow like forge iron',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      branchNote:
        'Suggested condition: evolves after a battle won beside the gondola foundry furnaces on Sky Shelf.',
    },
  ],
  lookAlikeWatch: [
    'Danger list: an orange dragon with a flame on its tail, and a blue electric dragon with a mane. No tail flame, no mane: the electric line is indigo with copper rods and rings, and the fire branch glows in its horns and tail rings, not as a flame.',
    'The horns are straight copper rods with ball tips, not antlers and not swept-back spikes.',
    'Archetypes avoided: a purple sea dragon; a lightning wolf; a dragon carrying a battery.',
  ],
  nameNotes:
    'Rheo (flow, as in rheostat) + kit; rheo + drake; rheo + storm; rheo + blaze. Shared "rheo" root.',
  alternates: ['Rheoling', 'Rheowyrm'],
  lore: 'Gondola masts on the stormy side of Sky Shelf are capped with copper balls, so that the Rheostorms perch there instead of on the cabins.',
};
