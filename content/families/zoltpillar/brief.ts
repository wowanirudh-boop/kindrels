import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zoltpillar'),
  version: 4,
  concept:
    'A stinging flannel-moth caterpillar: a silky teardrop of amber-gold hair with a dark crest swept back into a trailing tail tuft hides violet venom spines; the dry hair builds static as it crawls, so the crest tips glow electric yellow and crackle with sparks.',
  inspiration: [
    'flannel-moth (puss) caterpillars: a plush coat of long hair over hidden venomous spines, a swept crest and a tail tuft, stubby prolegs below',
    'static electricity in dry fur and wool: hair standing on end and sparks that snap at a touch',
  ],
  catalog: {
    kind: 'shared',
    home: 'first-wilds',
    tier: 2,
    regions: ['iron-capital', 'first-wilds'],
  },
  habitats: [
    'primordial caverns',
    'damp giant-tree forest floor',
    'park hedges and cellar walls of the iron capital',
  ],
  plan: 'myriapod',
  motion:
    'slither idle with the crest hair rippling; strike attack (it rears and snaps its charged crest down onto the foe)',
  typeLogic:
    'Poison: the soft coat hides violet venom spines, as real flannel-moth caterpillars do. Electric: its dry hair builds static as it crawls, so the crest stands on end and its tips crackle with sparks.',
  palette: {
    base: '#E3A23C',
    second: '#4B2A26',
    accent: '#FFEE55',
    extra: '#8C46C0',
  },
  typeCueSlot: 'extra',
  shapeCues: {
    poison: 'violet venom spines poking back out of the hair at the rear of the coat',
    electric:
      'electric-yellow crest tips with short zigzag sparks snapping off them; the crest hair standing on end',
  },
  hook: 'a teardrop of amber-gold hair swept into a dark crest whose locks crackle with electric-yellow tips',
  anchors: [
    'a silky amber-gold teardrop coat with no visible segments, sweeping back into a trailing tail tuft',
    'a dark umber crest streak along the ridge; stubby dark prolegs peeking under the fringe',
    'a big glossy umber head capsule held up at the reared front of the coat',
  ],
  eyes: 'bead, two, large, on the big umber head capsule at the reared front; yellow irises; a short mandible',
  stages: [
    {
      formId: formId('zoltink'),
      name: 'Zoltfleck',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['poison', 'electric'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('sparkpost'),
      name: 'Zoltspire',
      stage: 2,
      from: formId('zoltink'),
      cls: 's',
      scale: 1,
      types: ['poison', 'electric'],
      change: 'A developing crest and the emerging markings of Zoltpillar',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('zoltpillar'),
      name: 'Zoltpillar',
      stage: 3,
      from: formId('sparkpost'),
      cls: 's',
      scale: 1,
      types: ['poison', 'electric'],
      change:
        'single form: a long-haired caterpillar with its rear crawling low on prolegs and its front reared up under a big head, its swept crest standing up and crackling with sparks',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: myriapod forms (millipedes, centipedes, the green caterpillar lines) and the woolly aphid line; the amber hair teardrop, dark swept crest and yellow tips are its read, with no segments, plates or antennae, and it is the only gold one.',
    'Archetypes avoided: a sludge blob (it has a segmented body, prolegs and a head capsule); a fuzzy bug with a stinger on its head (the coat is swept back, no horn).',
    'The venom spines grow through the hair, never as painted spots.',
  ],
  nameNotes:
    'Jolt (z sound) + caterpillar. Renamed from the toadstool-era name when version 2 made it a caterpillar.',
  alternates: ['Zapcoat'],
  lore: 'Lanterns flicker when one crawls past, and anyone who strokes its soft coat learns twice over why they should not have.',
};
