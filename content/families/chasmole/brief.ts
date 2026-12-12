import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('chasmole'),
  version: 1,
  concept:
    'A star-nosed mole of the wetland mud whose ring of pink nose rays reads thoughts through the soil; plum-black velvet, tiny eyes and huge pink spade hands. The seer sits up and its star opens into a halo; under the iron customs house it becomes an iron-clawed digger.',
  inspiration: [
    'the star-nosed mole of wet meadows: twenty-two fleshy nose rays, outward-facing spade hands, a thick tail',
    'mandala rosettes and the concentric ripples of a stone dropped into still water',
  ],
  catalog: {
    kind: 'shared',
    home: 'tidewater',
    tier: 4,
    regions: ['tidewater', 'starwell', 'fjord', 'canopy'],
  },
  habitats: ['peat banks of the reed mazes', 'flooded catacomb walls', 'under the sunken customs house'],
  plan: 'quadruped',
  motion: 'breathe idle with the nose rays flickering; lunge attack (Chasmseer: a slow sway)',
  typeLogic:
    'Psychic: the radially symmetric star nose with a ringed centre, growing into a halo rosette. Dark: plum-black velvet and hooked digging claws. The branch trades the mind for the ground: Terra flat earth mounds and Metal iron spades and a riveted brow plate.',
  palette: { base: '#3A2C44', second: '#F0C4CF', accent: '#E65CA8', extra: '#B7A6F0' },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic: 'a radially symmetric star of rays around a ringed disc; concentric rings',
    dark: 'near-black plum velvet and hooked crescent claws',
    terra: 'flat-bottomed ochre earth mounds caked on the back',
    metal: 'straight-edged iron spade claws and a riveted brow plate',
  },
  hook: 'the radial pink star nose with a ringed centre',
  anchors: [
    'plum-black velvet fur',
    'huge outward-turned pink spade hands with long hooked claws',
    'tiny bead eyes and a thick ringed tail',
  ],
  eyes: 'bead (tiny, dark, half-hidden in the velvet), two, set just behind the snout',
  stages: [
    {
      formId: formId('chasmole'),
      name: 'Chasmole',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['psychic', 'dark'],
      change: 'base: a plump low mole on huge spade hands with a ten-ray pink star nose',
      anatomy: ['legs', 'tail', 'claws', 'hands'],
    },
    {
      formId: formId('chasmdig'),
      name: 'Chasmdig',
      stage: 2,
      from: formId('chasmole'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'dark'],
      change: 'A developing crest and the emerging markings of Chasmseer',
      anatomy: ['legs', 'tail', 'claws', 'hands'],
    },
    {
      formId: formId('chasmseer'),
      name: 'Chasmseer',
      stage: 3,
      from: formId('chasmdig'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'dark'],
      change:
        'sits up on its haunches with the spade hands folded before the chest; the star opens into a full symmetric halo rosette with an outer ring (new feature)',
      anatomy: ['legs', 'tail', 'claws', 'hands'],
    },
    {
      formId: formId('chasmspade'),
      name: 'Chasmspade',
      stage: 3,
      from: formId('chasmdig'),
      cls: 'm',
      scale: 1,
      types: ['terra', 'metal'],
      change:
        'a big digger braced on its hind legs with one iron spade hand raised; a riveted iron brow plate (new feature) and ochre earth mounds caked on the back',
      anatomy: ['legs', 'tail', 'claws', 'hands'],
      branchNote:
        'Regional branch: a Chasmole evolves into Chasmspade only by digging under the sunken iron customs house in Tidewater, where rust and river clay cake its claws.',
    },
  ],
  lookAlikeWatch: [
    'Roster: the curl-scaled pangolin (Curlguard) and other diggers; Chasmole has velvet fur, no scales, and the star nose as its only hook.',
    'Archetypes avoided: a brown mole with a red nose that peeks out of the ground; a steel-clawed mole that drills; a ground-hog with a halo. The body is always shown whole, never half-buried.',
    'The rays are fleshy and pink like a real star nose, never petals, so it never reads as a flower on a face.',
  ],
  nameNotes: 'Chasm + mole; chasm + seer; chasm + spade. Shared sound: "chasm", the deep places it digs.',
  alternates: ['Starmole', 'Rayburrow'],
  lore: 'Ferrymen keep a Chasmole in the bilge: its star flickers before the hull touches a hidden mudbank.',
};
