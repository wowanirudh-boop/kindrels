// Catalog slot: ic-x2-01 (forms ic-x2-01-a, ic-x2-01-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sloethorn'),
  version: 1,
  concept:
    'A hedgerow raptor of the blackthorn hedges: a small feathered theropod with a crest of black thorn spines and a cluster of sloe berries on its tail, growing into a hook-snouted hedge dragon.',
  inspiration: [
    'small feathered theropods and the shrike, the butcher-bird that spikes its prey on thorns',
    'blackthorn hedgerows: black thorny bark, white blossom and dusty purple sloe berries',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['farm plains (blackthorn hedgerows)', 'logging forest (bramble margins)'],
  plan: 'theropod',
  motion: 'breathe idle with a bird-like head tilt; lunge attack (snaps with the hooked snout)',
  typeLogic:
    'Dragon: a raptor descended from old hedge dragons, read through triangular thorn spines and plates down its spine. Grass: the thorns, leaves and sloe berries of the blackthorn hedge it lives in.',
  palette: { base: '#2E7A5A', second: '#E9E2CC', accent: '#6A4C9C', extra: '#2B2326' },
  typeCueSlot: 'extra',
  shapeCues: {
    dragon: 'triangular thorn spines down the head and spine, growing into triangular bramble plates',
    grass: 'leaf fronds on the tail and berries on a stalk',
  },
  hook: 'a crest of curved black thorn spines from the crown down the spine, growing into thorn-bramble plates',
  anchors: [
    'jade body with a blossom-cream throat and belly',
    'a cluster of purple sloe berries at the tail tip',
    'keen purple-irised eyes',
  ],
  eyes: 'keen (a level raptor lid), two, sloe-purple iris; a long mouth line',
  stages: [
    {
      formId: formId('sloethorn'),
      name: 'Sloethorn',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dragon', 'grass'],
      change: 'base: a small big-headed feathered raptor with a thorn crest and a sloe-berry tail tip',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('sloespine'),
      name: 'Sloespine',
      stage: 2,
      from: formId('sloethorn'),
      cls: 'm',
      scale: 1,
      types: ['dragon', 'grass'],
      change: 'A developing crest and the emerging markings of Shrikethorn',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('shrikethorn'),
      name: 'Shrikethorn',
      stage: 3,
      from: formId('sloespine'),
      cls: 'l',
      scale: 1,
      types: ['dragon', 'grass'],
      change:
        'a long, level hedge-dragon raptor with a shrike-hooked snout; the thorns become triangular bramble plates down the back; adds leafy fronds along the tail',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other theropods and small dragons; the thorns are black and curved like real blackthorn spines, never flames or crystals.',
    'Archetypes avoided: an orange fire lizard with a flame-tipped tail (this tail ends in berries, the body is jade); a green dinosaur with a leaf collar; a dinosaur with a flower ruff.',
  ],
  nameNotes: 'Sloe (the blackthorn berry) + thorn; shrike (the thorn-spiking bird) + thorn. Shared "-thorn".',
  alternates: ['Blackthorn', 'Hedgefang'],
  lore: 'Hedgers leave the blackthorn uncut where a Shrikethorn has spiked its larder.',
};
