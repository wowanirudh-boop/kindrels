import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('puddlop'),
  version: 1,
  concept:
    'A water-holding frog of the rain-shadow island that stores rain in its skin and seals itself under a cap of mud to wait out the drought; it grows into a wide-mouthed bullfrog whose back is dried mud cracked like a riverbed.',
  inspiration: [
    'water-holding frogs that burrow into mud and shed a skin cocoon to sleep through dry years',
    'a dry riverbed: mud plates curling and cracking into polygons',
    'bullfrogs and their huge mouths and drum-skin ears',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['the rain-shadow island', 'dry pans and seasonal puddles'],
  plan: 'hopper',
  motion: 'breathe idle (the throat pumps); pounce attack',
  typeLogic:
    'Water: it swells with stored rain and beads water from its skin. Terra: it wears the mud it buries itself in as a cap, then as a plated riverbed back.',
  palette: { base: '#4F7FA0', second: '#E3E6CF', accent: '#C8963E', extra: '#A6DDF0' },
  typeCueSlot: 'base',
  shapeCues: {
    water: 'a plump drop-shaped body beaded with water drops, long curved webbed feet',
    terra: 'a flat-bottomed mound of ochre mud on the back, cracked into plates',
  },
  hook: 'an ochre cap of dried mud sealed over its head, eyes bulging through',
  anchors: [
    'slate-blue skin with a pale cream belly and throat',
    'an ochre mud cap with crack lines on the head',
    'high bulging eyes with ochre irises',
    'webbed feet with round toe pads',
  ],
  eyes: 'round, high on the head, ochre irises; a long mouth line from the snout to the ear drum',
  stages: [
    {
      formId: formId('puddlop'),
      name: 'Puddlop',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water', 'terra'],
      change:
        'base: a plump crouched frog with a domed ochre mud cap over its head, eyes bulging through, and water drops on its skin',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('puddleap'),
      name: 'Puddleskip',
      stage: 2,
      from: formId('puddlop'),
      cls: 'm',
      scale: 1,
      types: ['water', 'terra'],
      change: 'A developing crest and the emerging markings of Puddlemaw',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('puddlemaw'),
      name: 'Puddlemaw',
      stage: 3,
      from: formId('puddleap'),
      cls: 'm',
      scale: 1,
      types: ['water', 'terra'],
      change:
        'grows into a heavy bullfrog with a very wide mouth; the mud spreads from the cap into dried plates cracked like a riverbed over the whole back',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a quadruped with a plant bulb on its back. The back carries cracked mud plates, never a plant, bulb or shell, and the creature is plainly a crouching frog.',
    'Archetypes avoided: a toad wearing a mushroom; a frog with cannons or spouts; a mud blob with eyes.',
  ],
  nameNotes: 'Puddle + plop; puddle + maw (the huge mouth). Linked by the "Pudd-" stem.',
  alternates: ['Pansnap', 'Plopmud'],
  lore: 'On the rain-shadow island a cracked patch of mud that blinks is a Puddlemaw waiting for the rain.',
};
