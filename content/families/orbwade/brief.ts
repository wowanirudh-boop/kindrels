import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('orbwade'),
  version: 1,
  concept:
    'An astral ibis that wades the night pools of the ruins: pale plumage, a deep-indigo head and wingtips dusted with star dots, and a long gold bill curved like a crescent moon.',
  inspiration: [
    'ibises and their long down-curved probing bills',
    'the waxing crescent moon reflected in still water',
    'star charts inked on temple ceilings',
  ],
  catalog: {
    kind: 'shared',
    home: 'canopy',
    tier: 4,
    regions: ['terrace', 'canopy', 'iron-capital', 'first-wilds'],
  },
  habitats: [
    'Canopy Ruins sinkholes and the step-pyramid reflecting pools',
    'Canopy Ruins mangrove river mouth',
    'Terrace Valleys flooded paddies',
    'Iron Capital canal basins',
    'First Wilds marsh pools',
  ],
  plan: 'wader',
  motion: 'bob idle with a slow neck sway; strike attack (the crescent bill stabs down)',
  typeLogic:
    'Astra: the indigo head and wingtips carry star-dot clusters, and the gold crescent bill (and the final crest) give the orbit/crescent shape cue.',
  palette: { base: '#F3EEE2', second: '#2C2D6E', accent: '#E9B23C', extra: '#B9C6FF' },
  typeCueSlot: 'second',
  shapeCues: {
    astra: 'a crescent-moon bill, star-dot clusters on indigo, an orbit-curved crest plume',
  },
  hook: 'a long gold bill curved like a crescent moon',
  anchors: [
    'pale cream plumage with a deep-indigo hooded head',
    'indigo primaries dusted with periwinkle star dots',
    'gold crescent bill and indigo stilt legs',
  ],
  eyes: 'oval, two, gold iris on the indigo hood, set just behind the bill root',
  stages: [
    {
      formId: formId('orbwade'),
      name: 'Orbwade',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['astra'],
      change:
        'base: an ibis on stilt legs with an S-neck, indigo hood and star-dotted wingtips, crescent bill',
      anatomy: ['beak', 'wings', 'legs', 'tail'],
    },
    {
      formId: formId('orbstride'),
      name: 'Orbtread',
      stage: 2,
      from: formId('orbwade'),
      cls: 'm',
      scale: 1,
      types: ['astra'],
      change: 'A developing crest and the emerging markings of Orbcrescent',
      anatomy: ['beak', 'wings', 'legs', 'tail'],
    },
    {
      formId: formId('orbcrescent'),
      name: 'Orbcrescent',
      stage: 3,
      from: formId('orbstride'),
      cls: 'l',
      scale: 1,
      types: ['astra'],
      change:
        'taller and wading mid-stride with one foot lifted; adds a pale crescent crest plume and lengthens the tail into a trailing star-spotted train',
      anatomy: ['beak', 'wings', 'legs', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other long-legged waders and storks; keep the gold crescent bill and indigo hood as the read.',
    'Archetypes avoided: a pink flamingo-like flock bird; a crane with a crown of flame; a glowing moon-headed owl.',
    'The bill stays a smooth crescent (no hooked raptor tip, no pouch).',
  ],
  nameNotes:
    'Orb (moon, night sky) + wade; orb + crescent. Catalog slot sh-2-21; form slots sh-2-21-a (Orbwade), sh-2-21-b (Orbcrescent).',
  alternates: ['Orbibis', 'Orrery'],
  lore: 'Pool keepers say an Orbcrescent only feeds when the moon in the water matches the one on its face.',
};
