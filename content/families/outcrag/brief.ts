import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('outcrag'),
  version: 1,
  concept:
    'A knuckle-walking stone ape of the ruins: a slate-grey gorilla build whose knuckles and shoulders are armoured with rock plates; the silverback grows a crumbling ruin-block ridge across its shoulders and huge stone knuckles.',
  inspiration: [
    'gorillas and their knuckle-walking gait, sagittal crest and silver saddle',
    'weathered rock outcrops and the fallen blocks of jungle-swallowed temples',
  ],
  catalog: { kind: 'shared', home: 'canopy', tier: 2, regions: ['starwell', 'canopy'] },
  habitats: [
    'Canopy Ruins overgrown ruins and the step-pyramid terraces',
    'Canopy Ruins caldera lava tubes',
    'Starwell rocky mesas and canyon ledges',
  ],
  plan: 'heavy',
  motion: 'breathe idle with a slow shoulder roll; slam attack (both fists hammer the ground)',
  typeLogic:
    'Fighting/Rock: a big-fisted brawler body (fighting cue: oversized knuckled fists, trapezoid shoulders) with angular sandstone plates grown on knuckles and shoulders (rock cue: angular polygons in sand tones).',
  palette: { base: '#5C6070', second: '#2C2D38', accent: '#B9976E', extra: '#C4C8D2' },
  typeCueSlot: 'accent',
  shapeCues: {
    fighting:
      'huge knuckled fists planted on the ground, a trapezoid of shoulders, forward-leaning brawler stance',
  },
  hook: 'angular sandstone plates armouring the knuckles',
  anchors: [
    'slate-grey fur with charcoal face, chest and palms',
    'sandstone plates on knuckles and shoulders',
    'heavy brow ridge with stern amber eyes, a sagittal crest',
  ],
  eyes: 'stern, two, amber iris, deep under a heavy brow ridge',
  stages: [
    {
      formId: formId('outcrag'),
      name: 'Outcrag',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['fighting', 'rock'],
      change: 'base: a young knuckle-walking ape with plated knuckles, forearms and one shoulder plate',
      anatomy: ['legs', 'jaws', 'hands'],
    },
    {
      formId: formId('outcrop'),
      name: 'Cragcrop',
      stage: 2,
      from: formId('outcrag'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'rock'],
      change: 'A developing crest and the emerging markings of Outbastion',
      anatomy: ['legs', 'jaws', 'hands'],
    },
    {
      formId: formId('outbastion'),
      name: 'Outbastion',
      stage: 3,
      from: formId('outcrop'),
      cls: 'l',
      scale: 1,
      types: ['fighting', 'rock'],
      change:
        'a towering silverback (silver saddle, taller crest) with a ridge of crumbling ruin blocks across the shoulders; the knuckle plates grow into huge stone knuckles',
      anatomy: ['legs', 'jaws', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Platefist (a reddish upright pangolin brawler) and Glasstorm (an upright rose-stone beast with glass spikes): Outcrag stays on all fours, slate grey, with flat sandstone plates and no spikes or scales.',
    'Archetypes avoided: a four-armed muscle-man; a rock golem made of boulders; a white yeti.',
    'Plates are part of the hide (no gauntlets, no bracers).',
  ],
  nameNotes:
    'Cragcrop + crag; outcrop + bastion. Catalog slot sh-2-41; form slots sh-2-41-a (Outcrag), sh-2-41-b (Outbastion).',
  alternates: ['Oldcrag', 'Orebrute'],
  lore: 'Climbers mistake a sleeping Outbastion for a fallen temple wall, until the wall sighs.',
};
