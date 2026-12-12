import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot te-x1-03 (forms: te-x1-03 = fissurefang), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('fissurefang'),
  version: 1,
  concept:
    'A bipedal escarpment raptor-dragon whose back and tail carry jagged slate plates split along a fault line, the rear plates dropped and offset, a teal crack glowing through the break; a broad fanged jaw and a split-rock tail club.',
  inspiration: [
    'fault scarps: rock strata broken and offset along a crack',
    'theropod dinosaurs: level body, heavy tail, small arms',
    'monitor lizards: broad, heavy jaw',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['the escarpment', 'rockfall slopes below the high pass'],
  plan: 'theropod',
  motion: 'breathing idle with a slow tail sway; lunge attack (a bite or a club swing)',
  typeLogic:
    'Rock: its hide is slate and its back is a broken stratum. Dragon: the deep teal glow in the fault crack and frill marks the old dragon blood that splits the rock.',
  palette: { base: '#5E6B7E', second: '#C9C3B6', accent: '#2F9C8F', extra: '#E0A33A' },
  typeCueSlot: 'accent',
  shapeCues: {
    rock: 'angular slate plates with strata seams, offset along a fault, and a split-rock club',
    dragon: 'a teal crack and a triangular teal frill; broad fanged jaw',
  },
  hook: 'offset fault-split slate plates down the back with a teal crack through the break',
  anchors: ['slate blue-grey hide with a pale schist belly', 'teal crack and frill', 'amber eyes and claws'],
  eyes: 'keen with amber irises under a slate brow plate',
  stages: [
    {
      formId: formId('riftcub'),
      name: 'Riftcub',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['rock', 'dragon'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('cragmaw'),
      name: 'Fissurmaw',
      stage: 2,
      from: formId('riftcub'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'dragon'],
      change: 'A developing crest and the emerging markings of Fissurefang',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('fissurefang'),
      name: 'Fissurefang',
      stage: 3,
      from: formId('cragmaw'),
      cls: 'l',
      scale: 1,
      types: ['rock', 'dragon'],
      change: 'single form: a slate theropod with fault-split back plates and a split-rock tail club',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Glasstorm (red sandstone, cyan glass tubes) and Tierback/Ledgehorn (stair-stepped slate ridge); Fissurefang plates are jagged, tilted and offset by a crack, never steps or glass.',
    'Archetypes avoided: a green armoured upright kaiju with a spiked back; a fossil-headed rock dinosaur with a club head.',
    'The club is on the tail tip and split like rock; the head stays a broad reptile jaw.',
  ],
  nameNotes: 'Fault (geological break) + fang. Single form.',
  alternates: ['Scarpjaw', 'Riftfang'],
  lore: 'After a tremor, climbers check the escarpment: if the crack on a Fissurefang glows, more rock will fall.',
};
