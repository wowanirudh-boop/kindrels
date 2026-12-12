import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('ponderlet'),
  version: 1,
  concept:
    'A dragonet raised in the Ascendancy labs: a small magenta biped whose forehead grows a round thinking-disc crest; freed, it grows into a tall raptor-dragon with a fan crest of three concentric rings.',
  inspiration: [
    'small feathered raptors and crested lizards (basilisk, crested gecko)',
    'concentric ripple rings and a lab focusing lens',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['the Ascendancy lab islands', 'high meadow islands where freed dragonets roost'],
  plan: 'theropod',
  motion: 'Ponderlet breathes with its head tilted and lunges; Pondrakon breathes slowly and lunges',
  typeLogic:
    'Psychic: the round crest disc and its concentric rings. Dragon: stubby ivory horns, a deep violet ring colour and, at stage 2, triangular back plates.',
  palette: { base: '#D0508F', second: '#F8DCE8', accent: '#5E3FAF', extra: '#F2E3A6' },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic: 'a round forehead disc with a concentric inner ring; three concentric rings in a fan at stage 2',
    dragon: 'ivory horns, deep violet triangular back plates, clawed feet',
  },
  hook: 'a round violet crest disc with a pale inner ring rising behind the forehead (stage 1), grown into a fan of three concentric rings (stage 2)',
  anchors: [
    'magenta-pink scales with a blush-pink belly and muzzle',
    'two ivory horns behind the crest',
    'violet ring colour on the crest',
    'strong hind legs with ivory claws, small clawed arms, a thick tail with no tip ornament',
  ],
  eyes: 'large round eyes with violet irises at stage 1; keen eyes at stage 2',
  stages: [
    {
      formId: formId('ponderlet'),
      name: 'Ponderlet',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['psychic', 'dragon'],
      change: 'base: a big-headed little biped dragon with a round crest disc and two stubby horns',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('ponderpaw'),
      name: 'Ponderpaw',
      stage: 2,
      from: formId('ponderlet'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'dragon'],
      change: 'A developing crest and the emerging markings of Pondrakon',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('pondrakon'),
      name: 'Pondrakon',
      stage: 3,
      from: formId('ponderpaw'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'dragon'],
      change:
        'grows into a forward-leaning raptor with a long neck and tail and a raised sickle claw on each foot; adds a row of triangular violet back plates, the disc becomes a fan of three concentric rings',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Archetypes avoided: an orange bipedal fire lizard with a flame-tipped tail (this one is magenta, the tail is plain and ends in a point, no flame anywhere); a pink psychic cat; a lab-made humanoid psychic.',
    'Roster: other theropods; the round crest disc and ring fan are the only crest, the back plates arrive at stage 2 only.',
  ],
  nameNotes: 'Ponder + -let; ponder + drakon. Both keep the "Pond(er)" thinking idea.',
  alternates: ['Pensling', 'Pellucidrake'],
  lore: 'The labs bred Ponderlet to think for them; the first thing it thought was how to open the cage.',
};
