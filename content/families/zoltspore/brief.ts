import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zoltspore'),
  version: 2,
  concept:
    'A stinging flannel-moth caterpillar: a long coat of acid-green hair swept into a crest and a trailing tail tuft hides violet venom spines; the dry hair builds static as it crawls, so the crest tips crackle with yellow sparks.',
  inspiration: [
    'flannel-moth (puss) caterpillars: a plush coat of long hair over hidden venomous spines, a swept crest and a tail tuft, stubby prolegs below',
    'static electricity in dry fur and wool: hair standing on end and sparks that snap at a touch',
  ],
  catalog: { kind: 'shared', home: 'first-wilds', tier: 2, regions: ['iron-capital', 'first-wilds'] },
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
  palette: { base: '#B5C93A', second: '#7A3FA0', accent: '#FFE53B', extra: '#3E2450' },
  typeCueSlot: 'second',
  shapeCues: {
    poison:
      'violet venom spines (bulb-tipped points) poking through the coat; acid green and violet warning colours',
    electric: 'zigzag sparks with sharp corners crackling from the crest tips; hair standing on end',
  },
  hook: 'a swept crest of acid-green hair whose tips crackle into yellow zigzag sparks',
  anchors: [
    'a plush acid-green hair coat with a trailing tail tuft',
    'a violet segmented underbody on stubby dark-soled prolegs',
    'a small glossy plum head capsule with three pairs of true legs',
  ],
  eyes: 'bead, two, on the plum head capsule peeking out under the front of the coat; violet irises; a short mandible seam',
  stages: [
    {
      formId: formId('zoltspore'),
      name: 'Zoltpillar',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['poison', 'electric'],
      change:
        'single form: a long-haired caterpillar crawling on prolegs, its swept crest standing up and crackling with sparks',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: myriapod forms (millipedes, centipedes) and the woolly aphid line; the swept hair crest and spark tips are its read, with no armour plates or antennae.',
    'Archetypes avoided: a sludge blob (it has a segmented body, prolegs and a head capsule); a fuzzy bug with a stinger on its head (the coat is swept back, no horn).',
    'The venom spines grow through the hair, never as painted spots.',
  ],
  nameNotes:
    'Jolt (z sound) + spore (legacy id from the toadstool concept). Proposed rename for the caterpillar concept: Zoltpillar (jolt + caterpillar).',
  alternates: ['Zoltpillar', 'Zapfleece'],
  lore: 'Lanterns flicker when one crawls past, and anyone who strokes its soft coat learns twice over why they should not have.',
};
