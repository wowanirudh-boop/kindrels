// Catalog slot: fw-x3-06
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('whirnymph'),
  version: 1,
  concept:
    'A giant ancient dragonfly of the grasslands: a water nymph with a hinged shooting jaw, a darting dragonfly on two pairs of glassy wings, and a huge griffinfly whose ringed tail ends in a live spark.',
  inspiration: [
    'giant fossil griffinflies with half-metre wings',
    'dragonfly nymphs and their folding, shooting lower jaw',
    'lightning in summer grass and charged battery rings',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds ancient grassland', 'First Wilds tidal estuary (nymph pools)'],
  plan: 'insect',
  motion: 'Whirnymph bobs on the pool bed and pounces; Whirdart and Whirbolt hover with fast wings and swoop',
  typeLogic:
    'Electric: the wings whir so fast they build a charge; the shape cues are zigzag wing veins and, at stage 3, a spark at the tail tip; the colour cue is gold-yellow chitin with electric-cyan rings.',
  palette: { base: '#F2C434', second: '#E8F4F6', accent: '#38C8E8', extra: '#3A3446' },
  typeCueSlot: 'base',
  shapeCues: {
    electric:
      'zigzag veins in the glassy wings, cyan rings on the abdomen and a four-point spark at the tail tip',
  },
  hook: 'a segmented gold abdomen ringed in electric cyan, growing longer at every stage',
  anchors: [
    'gold-yellow chitin with cyan rings on the abdomen',
    'huge cyan compound eyes wrapping the head',
    'dark ink jointed legs',
    'pale glassy wings with zigzag veins (wing buds at stage 1)',
  ],
  eyes: 'compound, large, cyan',
  stages: [
    {
      formId: formId('whirnymph'),
      name: 'Whirnymph',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric'],
      change:
        'base: a low, flat water nymph on six splayed jointed legs, a long tapering ringed abdomen lying back along the ground ending in three gill paddles, two wing buds on the thorax and a hinged mask-jaw folded under the head with two hooks',
      anatomy: ['legs', 'jaws', 'tail', 'wings'],
    },
    {
      formId: formId('whirdart'),
      name: 'Whirdart',
      stage: 2,
      from: formId('whirnymph'),
      cls: 'm',
      scale: 1,
      types: ['electric'],
      change:
        'the wing buds open into two pairs of glassy zigzag-veined wings and it leaves the water to hunt on the wing; the abdomen stretches long and thin; it hovers',
      anatomy: ['legs', 'jaws', 'tail', 'wings', 'floating'],
      branchNote: 'Suggested condition: level 20.',
    },
    {
      formId: formId('whirbolt'),
      name: 'Whirbolt',
      stage: 3,
      from: formId('whirdart'),
      cls: 'l',
      scale: 1,
      types: ['electric'],
      change:
        'grows huge, its long tail curling up to a live cyan spark at the tip; the wings spread wide with denser zigzag veins',
      anatomy: ['legs', 'jaws', 'tail', 'wings', 'floating'],
      branchNote: 'Suggested condition: level 40.',
    },
  ],
  lookAlikeWatch: [
    'Not a red dragonfly with big green eyes and four wings in an X: gold body, cyan eyes and rings, and the wings stay raised and swept back.',
    'Not a yellow electric bee with a stinger: no stinger, no fuzz, a long thin ringed abdomen and glassy wings.',
    'Archetypes avoided: a green lens-eyed dragonfly with red wing tips; a yellow-striped electric cricket.',
  ],
  nameNotes: 'Whir + nymph; whir + dart; whir + bolt. Shared "Whir" prefix: the sound of the wings.',
  alternates: ['Buzzlance', 'Zaplance'],
  lore: 'On summer evenings Whirbolts skim the ancient grass and the tips of the stems crackle after them.',
};
