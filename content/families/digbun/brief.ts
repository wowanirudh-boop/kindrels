import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('digbun'),
  version: 1,
  concept:
    'A burrowing pika of the terrace walls with big digging forepaws and pebbles packed into its fur; it grows into a stout boulder of a pika with a stone-plated back that hoards hay.',
  inspiration: [
    'the pika (round body, round ears, no visible tail, hay piles stored for winter)',
    'dry-stone terrace walls with pebbles packed into the gaps',
    'burrowing rodents with long digging claws',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['terrace walls and their rubble', 'scree slopes below the high pass'],
  plan: 'round',
  motion: 'Digbun bobs and pounces; Digboulder bobs slowly and slams',
  typeLogic:
    'Rock: the pebbles it packs into its fur set into stone plates over its back. Terra: a digger that lives in the soil behind the walls, with ochre digging claws and a hay store.',
  palette: { base: '#B8B2A6', second: '#F1E9D8', accent: '#C2903F', extra: '#7D8590' },
  typeCueSlot: 'extra',
  shapeCues: {
    rock: 'angular slate pebbles packed in the fur, setting into faceted plates on the back',
    terra: 'a flat-bottomed mound of a body on big ochre digging claws',
  },
  hook: 'big forward digging forepaws with long ochre claws under a round body',
  anchors: [
    'round grey body with round, cream-lined ears and no visible tail',
    'big digging forepaws with three long ochre claws',
    'slate pebbles packed in the fur of the back',
  ],
  eyes: 'round (Digbun) then sleepy (Digboulder), two, dark; a small dark nose on a cream muzzle',
  stages: [
    {
      formId: formId('digbun'),
      name: 'Digbun',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock', 'terra'],
      change: 'base: a round pika crouched over its big digging forepaws, pebbles packed in its back fur',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('digboulder'),
      name: 'Digboulder',
      stage: 2,
      from: formId('digbun'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'terra'],
      change:
        'a stout boulder-sized pika; the pebbles have set into a stone-plated back, and it carries a hay tuft in its mouth',
      anatomy: ['legs', 'claws', 'jaws', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other round, grey or stone creatures; the digging claws, round ears and hay keep it an animal.',
    'Archetypes avoided: a living boulder with arms; a round rock with a face; a long-eared rabbit with a stone back. The ears stay short and round, as on a real pika.',
    'The plates are set pebbles on the back only, never a shell it can hide in.',
  ],
  nameNotes: 'Dig + bun (a round little body); dig + boulder. Shared morpheme: "dig".',
  alternates: ['Screebun', 'Haypebble'],
  lore: 'Terrace farmers leave a gap in every wall, because a Digbun will make one anyway.',
};
