import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dormorel'),
  version: 1,
  concept:
    'A morel creature of the terrace soil: a honeycombed tan hood over a pale stout stem-body, with root arms ending in mycelium fingers and stubby rooty feet.',
  inspiration: [
    'morel mushrooms, with their tall honeycombed caps and hollow pale stems',
    'mycelium threads and the fine roots that knit terrace soil together',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['damp terrace soil under the tea bushes', 'leaf litter at the foot of terrace walls'],
  plan: 'fungus',
  motion: 'slow sway idle, the hood nodding; slam attack (Dorburrow digs in and heaves)',
  typeLogic:
    'Terra: it lives in and moves through the soil, and its pitted hood is the colour of turned earth. Grass: it is a fungus that feeds the terrace plants, and a green sprout grows from the hood tip.',
  palette: { base: '#C9A46A', second: '#F1E4CB', accent: '#8A6440', extra: '#86B84E' },
  typeCueSlot: 'accent',
  shapeCues: {
    terra: 'soil-brown honeycomb pits, rootlets clawing into the ground, a digging stance',
    grass: 'a two-leaf green sprout at the hood tip',
  },
  hook: 'a tall morel hood of irregular honeycomb pits, its soft lobed rim overhanging the face like a brow',
  anchors: [
    'tan honeycomb hood with brown pits and ridges',
    'pale stout stem-body with the face under the hood rim',
    'root arms with node seams ending in pale mycelium fingers',
    'stubby pale feet with brown rootlets; green sprout at the hood tip',
  ],
  eyes: 'round brown-irised eyes, two, on the stem under the hood rim; Dorburrow narrows to stern eyes',
  stages: [
    {
      formId: formId('dormorel'),
      name: 'Dormorel',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['terra', 'grass'],
      change: 'base: an upright little morel with a rounded honeycomb hood, one root arm raised in greeting',
      anatomy: ['legs', 'hands', 'roots'],
    },
    {
      formId: formId('dorburrow'),
      name: 'Dorburrow',
      stage: 2,
      from: formId('dormorel'),
      cls: 'm',
      scale: 1,
      types: ['terra', 'grass'],
      change:
        'larger; the hood grows tall and leans forward as it digs: one root arm drives its spread fingers into a heap of soil, the other swings back',
      anatomy: ['legs', 'hands', 'roots'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Dropod and Stiltsprout (green seedling creatures); keep the tan hood and pale stem as the read, never a leafy head.',
    "Archetypes avoided: a red-capped toadstool with white spots; a mushroom sitting on a bug's back; a round mushroom with stubby legs and a spore cloud.",
    'The hood covers the head like a hood, the face is clearly on the body, and the arms and feet are anatomy, so it never reads as a mushroom with eyes stuck on.',
  ],
  nameNotes:
    'Dor (a dor beetle, a burrower of the soil) + morel; dor + burrow. Shared morpheme "Dor-" carries the line.',
  alternates: ['Morelhood', 'Combcap'],
  lore: "Where a Dorburrow has dug, the next year's tea bushes grow twice as thick.",
};
