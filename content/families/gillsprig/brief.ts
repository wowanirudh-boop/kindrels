import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gillsprig'),
  version: 1,
  concept:
    'A gallery-forest river salamander whose feathery external gills are fern fronds; more fronds each stage, and the final grows a leafy tail fin.',
  inspiration: [
    'neotenic river salamanders and their feathery external gills, and big river newts',
    'unfurling fern fronds along a shaded riverbank',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the gallery forest on the mountain-fed river', 'shaded spring pools'],
  plan: 'saurian',
  motion: 'breathe idle with the fronds swaying; lunge attack (a wide-mouthed snap)',
  typeLogic:
    'Water: an aquatic salamander with fin membranes, breathing through its gills. Grass: those gills have grown into living fern fronds that photosynthesise in the river shade.',
  palette: { base: '#8C6A4C', second: '#5DAA4C', accent: '#5CCAD4', extra: '#EFE2BE' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'aqua fin membrane along a long curved tail',
    grass: 'pinnate fern fronds with rounded leaflets and a fiddlehead curl, and a leaf-shaped tail fin',
  },
  hook: 'pinnate fern-frond gills lying back from the rear of the head like external gills, one tip curled as a fiddlehead; more fronds each stage',
  anchors: [
    'river-mud brown glossy skin with moss-green spots, a cream belly and throat, and an aqua dorsal crest',
    'a wide flat head with small round eyes and a long mouth line',
    'splayed jointed legs with long fanned toes',
  ],
  eyes: 'round, two, small, aqua irises, a slight upper lid, set high on the sides of a wide head; no smile, a straight wide mouth',
  stages: [
    {
      formId: formId('gillsprig'),
      name: 'Gillsprig',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water', 'grass'],
      change: 'base: a small salamander with three frond gills and an aqua tail fin',
      anatomy: ['legs', 'tail', 'jaws', 'fins'],
    },
    {
      formId: formId('gillfern'),
      name: 'Gillfern',
      stage: 2,
      from: formId('gillsprig'),
      cls: 'm',
      scale: 1,
      types: ['water', 'grass'],
      change:
        'a high walk: body lifted well off the ground on straight legs, head raised and the finned tail curled up over the back; four larger fronds streaming back',
      anatomy: ['legs', 'tail', 'jaws', 'fins'],
    },
    {
      formId: formId('gillgrove'),
      name: 'Gillgrove',
      stage: 3,
      from: formId('gillfern'),
      cls: 'l',
      scale: 1,
      types: ['water', 'grass'],
      change:
        'a big river newt that rears upright on its hind legs and tail in a threat display, forelegs raised; five long fronds flare round the head like a crown, and the tail fin becomes a broad green leaf',
      anatomy: ['legs', 'tail', 'jaws', 'fins'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Zapsand (sprawling lizard); keep the soft wide head, frond gills and finned tail, never stone plates.',
    'Roster: the pink psychic axolotl line and the magenta fire axolotl line; this line is brown and spotted with a dorsal crest, never pink.',
    'Archetypes avoided: a pink smiling salamander mascot; a blue mudfish with orange cheek fins; a leaf-crowned grass lizard.',
    'Gillgrove rears up in a threat display, a salamander posture, never a biped walker. The fronds are gills on the head, not a crest or a plant growing on the back; the mouth is a straight line, not a grin.',
  ],
  nameNotes:
    'Slot sw-x3-04. Gill + sprig (a young shoot); gill + fern; gill + grove. Shared sound: the "gill" root.',
  alternates: ['Frondgill', 'Fernewt'],
  lore: 'Where Gillgrove rest, the river shade grows ferns that were not there the season before.',
};
