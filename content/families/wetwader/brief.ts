// Catalog slot: fw-x2-08
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('wetwader'),
  version: 1,
  concept:
    'A stilt-legged wading bird of the tidal estuary mud that spears fish with a long straight bill and flares a fan of white plumes; it grows into a tall lancer with a shaggy white throat.',
  inspiration: [
    'stilts, avocets and herons of tidal mudflats (long coral legs, spear-fishing)',
    'egret breeding plumes fanned in display',
    'a jousting lance held level',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds tidal estuary', 'First Wilds estuary mud flats'],
  plan: 'wader',
  motion: 'Wetwader bobs and strikes quickly; Wetlancer bobs slowly and strikes like a thrown spear',
  typeLogic:
    'Water: it lives and hunts in the tidal shallows, slate blue-grey like wet mud under sky. Normal: a plain, everyday shorebird with no elemental parts.',
  palette: { base: '#6A8AA8', second: '#F2F4F0', accent: '#E8735A', extra: '#2E3644' },
  typeCueSlot: 'base',
  shapeCues: {
    water: 'long smooth curves: an S neck, a level spear bill and long drooping plumes',
    normal: 'a plain oval bird body with soft round wing feathers',
  },
  hook: 'a long, straight charcoal spear bill held level',
  anchors: [
    'slate blue-grey plumage with a white belly and throat',
    'coral stilt legs with knobbly ankles and long toes',
    'a fan of long white plumes rising from the back',
    'coral eyes and a swept-back crest tuft',
  ],
  eyes: 'keen at stage 1, stern at stage 2, both with coral irises',
  stages: [
    {
      formId: formId('wetwader'),
      name: 'Wetwader',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water', 'normal'],
      change:
        'base: a hunched young slate wading bird on short coral stilts, the S neck folded down into its shoulders, a long straight spear bill and a small fan of white plumes',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('wetstride'),
      name: 'Wetskip',
      stage: 2,
      from: formId('wetwader'),
      cls: 'm',
      scale: 1,
      types: ['water', 'normal'],
      change: 'A developing crest and the emerging markings of Wetlancer',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('wetlancer'),
      name: 'Wetlancer',
      stage: 3,
      from: formId('wetstride'),
      cls: 'm',
      scale: 1,
      types: ['water', 'normal'],
      change:
        'grows tall and strikes a lunge: the body tips forward, the neck shoots out level, one leg lifts and the wing half rises; the bill lengthens into a lance and the plume fan rises higher; shaggy throat plumes appear: layered pointed white feathers hanging from the neck (the one new feature)',
      anatomy: ['beak', 'wings', 'legs'],
      branchNote: 'Suggested condition: level up while standing in shallow water.',
    },
  ],
  lookAlikeWatch: [
    'Not a pink wader with a bent, down-turned bill: the plumage is slate blue-grey, the legs alone are coral, and the bill is straight and level.',
    'Not a grey giant-billed stork with a broad shoe-shaped bill: the bill is a slim spear, the head small and crested.',
    'Archetypes avoided: a blue sea-heron with fin plumes; a white crane with a red cap.',
  ],
  nameNotes: 'Wet + stilt; wet + lancer. Shared "Wet" prefix.',
  alternates: ['Mudstilt', 'Tidelance'],
  lore: 'When the tide turns, Wetlancers stand in a line across the estuary, bills level, like a row of spears waiting for the fish.',
};
