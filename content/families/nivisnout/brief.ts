import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nivisnout'),
  version: 2,
  concept:
    'A frost weevil that drills its long curved snout into cold sap; the frost it drinks crusts its domed wing cases with hexagonal rime crystals and icicles.',
  inspiration: [
    'long-snouted weevils (curved rostrum, elbowed clubbed antennae, domed wing cases)',
    'hoarfrost and rime ice that grows as feathery hexagonal crystals on cold surfaces',
    'icicles hanging from the eaves of old stone roofs',
  ],
  catalog: {
    kind: 'shared',
    home: 'canopy',
    tier: 4,
    regions: ['tidewater', 'canopy', 'iron-capital', 'first-wilds'],
  },
  habitats: [
    'the misty upper rainforest canopy of the Canopy Ruins on cold nights',
    'cool river caves and sinkholes where cold air pools',
    'Tidewater Delta mangrove crowns',
    'Iron Capital cold stores and refrigeration yards',
    'First Wilds frost forests',
  ],
  plan: 'insect',
  motion: 'bob idle with a slow snout nod; strike attack (it jabs with the snout tip)',
  typeLogic:
    'Bug: a six-legged weevil with segmented legs, a hard wing case and a drilling snout. Ice: the rime crystals and icicles that crust its shell, and its pale ice-cyan colour.',
  palette: {
    base: '#BFE8F0',
    second: '#6E87AE',
    accent: '#F4FCFF',
    extra: '#7A6CC8',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'six jointed legs with knee caps, tarsal pads and claws; a segmented weevil body with elbowed antennae',
    ice: 'hexagonal rime facets on the wing case and icicles along its rear rim',
  },
  hook: 'the long curved snout together with the hexagonal rime crystals crusting the domed wing case',
  anchors: [
    'pale ice-cyan domed wing cases with striae seams and rime granules',
    'pale ice-cyan head and long down-curved snout; frost blue-grey jointed legs and antennae',
    'violet compound eyes, violet antenna clubs and violet mandible tips',
  ],
  eyes: 'compound, violet, set on the small head at the base of the snout; no brows',
  stages: [
    {
      formId: formId('nivipig'),
      name: 'Nivipig',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['bug', 'ice'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws', 'shell'],
    },
    {
      formId: formId('frostsnoot'),
      name: 'Nivifrost',
      stage: 2,
      from: formId('nivipig'),
      cls: 's',
      scale: 1,
      types: ['bug', 'ice'],
      change: 'A developing crest and the emerging markings of Nivisnout',
      anatomy: ['legs', 'jaws', 'shell'],
    },
    {
      formId: formId('nivisnout'),
      name: 'Nivisnout',
      stage: 3,
      from: formId('frostsnoot'),
      cls: 's',
      scale: 1,
      types: ['bug', 'ice'],
      change:
        'single (showcase form): a low domed weevil on six short splayed legs (club-shaped femurs, jointed tibiae, padded tarsi), a long thin snout curving down and forward to violet mandibles near the ground, an elbowed antenna with a violet club springing from mid-snout, three hexagonal rime crystals and two icicles',
      anatomy: ['legs', 'jaws', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Grovescarab (green leaf-winged beetle); Nivisnout is pale ice with a long down-curved snout and no wings shown.',
    'Archetypes avoided: a dung beetle rolling a ball; a horned stag beetle; an ice-crystal moth.',
    'The crystals are hexagons that grow out of the shell, never a carried object.',
  ],
  nameNotes:
    'Catalog slot sh-1-10; form slots sh-1-10 (Nivisnout, single). Nivis (snow) + snout, for the weevil rostrum.',
  alternates: ['Nivibill', 'Nivirost'],
  lore: 'Where a Nivisnout feeds, the sap freezes in the bark and the tree rings like a bell when struck.',
};
