import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('spangbask'),
  version: 4,
  concept:
    "A starred agama of the old forest's warm banks: a flat ochre lizard whose back is spotted with pale star-shaped spots and fringed with moss and lichen along the spine. Grown, it rears up on straight forelegs, bobs its head and flushes its throat deep blue to hold its basking spot.",
  inspiration: [
    'the starred agama (rough-tailed agama), a lizard of walls and terraces named for its pale star-shaped spots; it basks flat on warm ground, has a spiny rough tail, and males do push-up head-bob displays with a flushed throat',
    'earthstar fungi and moss cushions on the forest floor that puff spore clouds when stepped on: the pale stars and the moss fringe',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['warm banks in the old forest', 'mossy banks and walls under the first trees'],
  plan: 'saurian',
  motion: 'breathe idle, basking; lunge attack after a head-bob',
  typeLogic:
    'Terra: a warm earth-coloured lizard that lives flat against warm ground. Grass: moss and lichen grow along its spine and tail base, and it hides in mossy banks.',
  palette: {
    base: '#A0703C',
    second: '#FBF1DC',
    accent: '#6E9B3A',
    extra: '#56688F',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    terra: 'a low, flat-bellied ochre body pressed to the ground like a mound of earth',
    grass: 'moss-green leafy tufts fringing the spine and the tail base',
  },
  hook: 'pale star spots across an ochre back, fringed with moss along the spine',
  anchors: [
    'warm ochre hide with a cream belly',
    'pale cream star-shaped spots on the back',
    'moss fringe along the spine',
    'rough spiny tail',
  ],
  eyes: 'keen, two, on a flat triangular agama head',
  stages: [
    {
      formId: formId('spangbask'),
      name: 'Spangbask',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['terra', 'grass'],
      change:
        'base: a small, big-headed agama basking flat with its belly on the ground and its spiny tail curled up, a short moss fringe on its back, a pale soil band along the flank and pale digging claws',
      anatomy: ['legs'],
    },
    {
      formId: formId('spangshield'),
      name: 'Spangshield',
      stage: 2,
      from: formId('spangbask'),
      cls: 's',
      scale: 1,
      types: ['terra', 'grass'],
      change: 'A developing crest and the emerging markings of Spangcrest',
      anatomy: ['legs'],
    },
    {
      formId: formId('spangcrest'),
      name: 'Spangcrest',
      stage: 3,
      from: formId('spangshield'),
      cls: 's',
      scale: 1,
      types: ['terra', 'grass'],
      change:
        'rears up on straight forelegs in a push-up display, head tipped up and a deep blue throat fan flared; a tall moss crest with pale spore pods stands along neck and spine, the tail streams straight back, and the forefeet kick up dust',
      anatomy: ['legs'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a quadruped with a plant bulb on its back. The grass here is a low moss fringe along the spine, never a bulb or flower.',
    'Roster: Lithgaze (mauve sea lizard with carved rune plates) - Spangbask is ochre with star spots and a moss fringe, no carved plates. Brimbub (gold newt with a flame crest), Mantlegrip and the other monitor lizards, Cymbolt (teal frilled lizard): different hue, pattern and crest.',
  ],
  nameNotes:
    'Spore + star: the starred agama\'s star spots, an echo of earthstars on its mossy forest floor; spore + grove for the moss crest. "Spore" now only echoes the moss.',
  alternates: ['Puffstar', 'Earthstride'],
  lore: 'Children in the First Wilds tap a Spangbask for luck; it bobs its head at them and stalks off offended.',
};
