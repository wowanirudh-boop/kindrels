import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('noctkit'),
  version: 2,
  concept:
    'A night monkey of the ruined canopy whose shaggy charcoal coat builds static as it climbs; it raises one long finger and a spark jumps from the tip, and grown, it lunges along the branches flinging lightning from its fingers.',
  inspiration: [
    'night monkeys, the only nocturnal monkeys: huge round amber eyes under pale brow patches split by a dark stripe, a grizzled shaggy coat and a long furred tail',
    'static electricity: fur rubbed the wrong way that stands on end and snaps a spark from a fingertip',
    'heat lightning flickering over the canopy on still nights',
  ],
  catalog: { kind: 'shared', home: 'canopy', tier: 2, regions: ['canopy', 'first-wilds'] },
  habitats: [
    'Canopy Ruins rainforest canopy and overgrown ruins',
    'Canopy Ruins vine-choked aqueduct',
    'First Wilds night forest',
  ],
  plan: 'climber',
  motion: 'sway idle with the finger raised; pounce attack (a lunge with the arm flung out)',
  typeLogic:
    'Electric/Dark: a nocturnal monkey (dark cue: charcoal night shag, dark face stripe, huge night eyes) that charges its coat with static and snaps electric-cyan sparks and arcs from its fingertips (electric cue: cyan four-point sparks and jagged arcs).',
  palette: { base: '#4A3F3A', second: '#D8D0C2', accent: '#7FE8FF', extra: '#E9C27E' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric:
      'four-point cyan sparks at the fingertip and on the tips of the raised guard hairs, and jagged arcs from the fingers; never a zigzag tail',
    dark: 'charcoal-brown night shag, a dark stripe between pale brow patches, huge round night eyes',
  },
  hook: 'one long finger raised with an electric-cyan spark at its tip; grown, lightning arcs from its outflung hand',
  anchors: [
    'charcoal-brown shaggy coat with grizzled pale guard-hair tips at the shoulders',
    'an owl-like face: two pale brow patches over huge amber eyes, split by a dark stripe, and a pale muzzle',
    'long thin fingers and a long furred tail with no rings or bands',
  ],
  eyes: 'wide, two, pale amber iris; very large and round on both stages (night sight), a slight lid on the grown form',
  stages: [
    {
      formId: formId('noctkit'),
      name: 'Noctkit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric', 'dark'],
      change:
        'base: a small hunched night monkey sitting upright like an owl, one long finger raised with a spark at its tip and the tail curled down beside it',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('noctpaw'),
      name: 'Noctpaw',
      stage: 2,
      from: formId('noctkit'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'dark'],
      change: 'A developing crest and the emerging markings of Noctvolt',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('noctvolt'),
      name: 'Noctvolt',
      stage: 3,
      from: formId('noctpaw'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'dark'],
      change:
        'stretches long and low in a lunge along the branch, one arm flung far forward with lightning arcing from its fingers; adds a static-raised shag of cyan-tipped guard hairs along the back',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the other night primates (the tapping-finger omen primate with huge bare ears, the galago, the tarsiers and lorises); this line is told apart by small hidden ears, the owl-like pale brow patches, the charcoal-brown shag and the electric sparks.',
    'Archetypes avoided: a sleek black cat or fox with glowing yellow rings on its ears, legs and tail (no rings, rosettes or yellow markings here, and it is a shaggy monkey, not a cat); a small yellow electric rodent with red cheek circles and a zigzag tail; a blue-black electric lion with a star-tipped tail.',
    'No cheek circles and no forehead mark; the tail is plain and smooth (no zigzag, no bands).',
  ],
  nameNotes:
    'Nocturnal + kit (a small young animal); nocturnal + volt. Catalog slot sh-2-44; form slots sh-2-44-a (Noctkit), sh-2-44-b (Noctvolt).',
  alternates: ['Nightkit', 'Nightvolt'],
  lore: 'Ruin guides say that when the hair on your arms rises on a still night, a Noctvolt is watching from the branches overhead.',
};
