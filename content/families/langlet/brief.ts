// Catalog slot: sh-3-42 (branch fj-rb-01: Langrime)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('langlet'),
  version: 1,
  concept:
    'A langoustine of the kelp forest: a small coral scuttler with slender spined pincers grows into a guardian whose carapace rises into a sea-wall rampart, or, in the ice-fed fjord heads, into a rime-crusted one.',
  inspiration: [
    'langoustines and spiny lobsters of cold northern kelp beds (long slender ridged claws, stalked eyes)',
    'old harbour sea walls and their crenellated parapets',
    'rime ice and hoarfrost forming hexagonal plates and needles',
  ],
  catalog: { kind: 'shared', home: 'fjord', tier: 4, regions: ['tidewater', 'fjord', 'canopy', 'sky-shelf'] },
  habitats: ['kelp forests', 'rocky fjord floors', 'glacier-fed fjord heads (Langrime)'],
  plan: 'crustacean',
  motion: 'breathes with a slow claw sway; strikes with a pincer snap (Langrampart and Langrime slam)',
  typeLogic:
    'Water: a sea creature whose water cue is the teal-fringed tail fan and long curved antennae. Ice branch: rime grows into hexagonal pale-cyan plates and needle spines over the shell.',
  palette: {
    base: '#F07C6E',
    second: '#FBE3D2',
    accent: '#B83A3E',
    extra: 'branch: #2F8C96 (line), #BDEBF5 (Langrime)',
  },
  typeCueSlot: 'extra',
  shapeCues: {
    water: 'a teal-fringed fan tail of long curved plates, sweeping antennae',
    ice: 'hexagonal pale-cyan rime plates and needle spines along the claws and back',
  },
  hook: 'long slender ridged pincers with red-tipped fingers, longer and more spined each stage',
  anchors: [
    'coral-pink shell with a cream underside and joints',
    'eyes on short stalks behind a pointed rostrum',
    'long curving antennae swept back over the body',
  ],
  eyes: 'round eyes on short stalks; keen on the finals',
  stages: [
    {
      formId: formId('langlet'),
      name: 'Langlet',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['water'],
      change:
        'base: a small round-shelled scuttler, tail curled under, two slim pincers raised like a greeting',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('langclaw'),
      name: 'Langclaw',
      stage: 2,
      from: formId('langlet'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change:
        'a long body with the tail stretched back and its teal fan spread; the pincers grow long with spine rows',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('langrampart'),
      name: 'Langrampart',
      stage: 3,
      from: formId('langclaw'),
      cls: 'l',
      scale: 1,
      types: ['water'],
      change:
        'a heavy guardian standing high on its legs, pincers raised in guard; the carapace rises into a crenellated rampart ridge',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('langrime'),
      name: 'Langrime',
      stage: 3,
      from: formId('langclaw'),
      cls: 'l',
      scale: 1,
      types: ['ice'],
      change:
        'a heavy body crusted with hexagonal rime plates; ice needles bristle along the back and the reaching pincers',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
      branchNote:
        'Fjord only: a Langclaw that levels up while resting in a glacier-fed fjord head during a frost grows into Langrime.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Lashrill is a mantis-shrimp boxer with club arms; Langlet keeps slender open pincers and a round carapace.',
    'Archetypes avoided: a red crab with a huge bubble claw; a lobster with a hammer claw; a crab carrying a shell or a rock.',
    'The rampart is the carapace itself rising in square teeth, never a carried object or a tower.',
  ],
  nameNotes: 'Lang (langoustine) + -let; + claw; + rampart; + rime.',
  alternates: ['Kelpinch', 'Rimelobe'],
  lore: 'Harbour masters say a sea wall with a Langrampart under it will stand another hundred winters.',
};
