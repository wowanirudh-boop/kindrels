import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bindlebug'),
  version: 1,
  concept:
    'A stilt-town pill woodlouse that rolls into a ball when startled; its overlapping slate back plates grow until the largest carries ridged plates like a row of stacked roof tiles.',
  inspiration: [
    'pill woodlice and pill millipedes rolling into armoured balls',
    'slate and terracotta roof tiles on the stilt towns of the delta',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['damp timber under the stilt towns', 'flooded catacombs under the stilt towns'],
  plan: 'myriapod',
  motion: 'slither idle (the legs ripple); strike attack (Bindlehulk rolls and slams)',
  typeLogic:
    'Normal: a humble household crawler everyone in the stilt towns knows. Bug: many short legs, segmented back plates and elbowed antennae.',
  palette: { base: '#7C8DA6', second: '#E6E1D6', accent: '#C9653F', extra: '#3E475C' },
  typeCueSlot: 'second',
  shapeCues: {
    normal: 'a plain soft dome with rounded plate edges and a calm face',
    bug: 'overlapping segmented back plates, many paired short jointed legs, elbowed antennae',
  },
  hook: 'a domed back of overlapping slate plates, each with a rounded lobe at the rim',
  anchors: [
    'slate-blue segmented dome with a scalloped rim',
    'cream legs and underside',
    'elbowed antennae with dark tips',
  ],
  eyes: 'bead, glossy and dark, two on the side of the head shield',
  stages: [
    {
      formId: formId('bindlebug'),
      name: 'Bindlebug',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['normal', 'bug'],
      change: 'base: a short, high-domed pill bug on stubby legs with a big head shield and short antennae',
      anatomy: ['legs', 'jaws', 'shell'],
    },
    {
      formId: formId('bindleback'),
      name: 'Bindleback',
      stage: 2,
      from: formId('bindlebug'),
      cls: 's',
      scale: 1,
      types: ['normal', 'bug'],
      change: 'longer and lower, on longer legs; two forked tail prongs appear behind the last plate',
      anatomy: ['legs', 'jaws', 'shell', 'tail'],
    },
    {
      formId: formId('bindlehulk'),
      name: 'Bindlehulk',
      stage: 3,
      from: formId('bindleback'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'bug'],
      change: 'a heavy rearing crawler; every plate grows a terracotta ridge like a stacked roof tile',
      anatomy: ['legs', 'jaws', 'shell', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Not a pangolin or armadillo: no fur, no snout, no tail club; plates are transverse arthropod segments on many legs.',
    'Not a trilobite fossil or a giant isopod sea monster: cute dry-land proportions, cream legs, antennae up.',
    'Nearest batch watch: Bobspin (domed beetle) and Brawlkin (segmented crustacean); keep the long low dome on many legs.',
  ],
  nameNotes: 'Bindle (a bundle rolled up) + bug; bindle + back; bindle + hulk.',
  alternates: ['Slatebug', 'Tileroll'],
  lore: 'Stilt-town roofers swear the best tiles are copied from a Bindlehulk asleep in the rain.',
};
