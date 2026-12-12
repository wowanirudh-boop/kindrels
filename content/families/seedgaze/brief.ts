// Catalog slot: ic-x2-10 (forms ic-x2-10-a, ic-x2-10-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('seedgaze'),
  version: 2,
  concept:
    'A sunflower owl of the farm plains: a gold-breasted owl in leaf-green plumage whose facial disc is a plum sunflower seed disc ringed by gold petal feathers; it swivels its head to hold your gaze.',
  inspiration: [
    'owls, whose round facial disc gathers sound and whose heads turn three-quarters of the way round',
    'sunflowers, which track the sun across the sky, and the golden-angle spiral of their seeds',
    'burrowing and eagle owls of open farmland that hunt mice in the stubble at dusk',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['farm plains (sunflower fields)', 'capital wards (allotments and railway verges)'],
  plan: 'avian',
  motion: 'bob idle with the head held still while the body turns; strike attack (a talon grab and a stare)',
  typeLogic:
    'Grass: its wing, tail and head feathers are leaf-shaped and leaf-green, and it nests in sunflower heads. Psychic: the seed disc of its face holds the eye like a spiral, and its stare follows you wherever you move.',
  palette: { base: '#5E9A3A', second: '#E9B42C', accent: '#6E3466', extra: '#7A4E2C' },
  typeCueSlot: 'base',
  shapeCues: {
    grass: 'leaf ovals: leaf-shaped wing, tail and ear-tuft feathers in leaf green',
    psychic: 'circles and symmetry: a symmetric heart-shaped facial disc ringed by short petal feathers',
  },
  hook: 'an owl face: a plum heart-shaped facial disc edged by a narrow ruff of short gold petal-feathers, a few seeds speckled low in the disc',
  anchors: [
    'gold breast streaked with umber',
    'leaf-green wings, tail and crown',
    'wide gold-irised eyes in the plum disc, a small umber hooked beak',
  ],
  eyes: 'wide on the owlet, stern on the grown owl; two, forward-facing in the disc, gold iris',
  stages: [
    {
      formId: formId('seedgaze'),
      name: 'Seedgaze',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass', 'psychic'],
      change:
        'base: a round, downy owlet standing on short feathered legs, wings folded, with a broad green owl head and a heart-shaped plum facial disc',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
    {
      formId: formId('seedwatch'),
      name: 'Seedward',
      stage: 2,
      from: formId('seedgaze'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'psychic'],
      change: 'A developing crest and the emerging markings of Swivelgaze',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
    {
      formId: formId('swivelgaze'),
      name: 'Swivelgaze',
      stage: 3,
      from: formId('seedwatch'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'psychic'],
      change:
        'a big eagle-owl in a forward-leaning hunting crouch, wings half-open and raised over its back, two tall leaf ear tufts, its head swivelled to look back over its shoulder',
      anatomy: ['beak', 'wings', 'legs', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other avian forms; this is the only owl, and the only bird with a flower-disc face.',
    'Archetypes avoided: a round grass owl with a leaf tie at its throat (no leaf at the throat, no hood); a clock-faced or one-legged owl; a sunflower with a smiling face.',
  ],
  nameNotes: 'Seed + gaze; swivel (an owl turns its head to follow you) + gaze. Shared "-gaze".',
  alternates: ['Sunstare', 'Spiralowl'],
  lore: 'In a Seedgaze field every bloom faces the traveller, and one of them blinks.',
};
