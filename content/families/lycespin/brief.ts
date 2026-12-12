// Catalog slot: sh-2-22
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lycespin'),
  version: 2,
  concept:
    'A heather-pink flower crab spider that waits in the heath bells with its two long front leg pairs held open like crab arms; grown, it rears up and strings a dew-beaded silk thread between its raised arms.',
  inspiration: [
    'flower crab spiders: pink or white ambush hunters on blossoms, with long first and second leg pairs held open sideways, short rear legs and a wide flat abdomen',
    'bobbin lace and dew-beaded silk on heather at dawn',
  ],
  catalog: { kind: 'shared', home: 'fjord', tier: 3, regions: ['terrace', 'fjord', 'iron-capital'] },
  habitats: [
    'heather moor above the fjord',
    'dry-stone walls of the terraces',
    'old garden walls in the city',
  ],
  plan: 'arachnid',
  motion:
    'breathe idle with the open arms held still (Lyceweaver sways its thread); pounce attack, the arms snapping shut',
  typeLogic:
    'Bug: an eight-legged spider with bent, plum-banded legs, a head-thorax with fangs and a wide abdomen. The open crab arms make it an ambush hunter; the lace and the beaded thread keep its old weaver motif.',
  palette: { base: '#DC86B6', second: '#5C2452', accent: '#F8ECDD', extra: '#8FD8EA' },
  typeCueSlot: 'second',
  shapeCues: {
    bug: 'eight bent legs with dark bands: two long front pairs held open like crab arms, two short rear pairs; a two-part spider body',
  },
  hook: 'two pairs of long pink crab arms held wide open in ambush over a wide lace-backed abdomen',
  anchors: [
    'light heather-pink body with a cream lace folium on the wide abdomen',
    'two long front leg pairs held open, banded and tipped in deep plum; short rear legs',
    'a dew-beaded silk thread (Lyceweaver)',
  ],
  eyes: 'round, two, with plum irises, on the front of the head; small pink fangs with plum tips below',
  stages: [
    {
      formId: formId('lycespin'),
      name: 'Lycespin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug'],
      change:
        'base: crouched low on short rear legs behind a wide lace-backed abdomen, the two long front pairs held open in ambush',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('lycewhirl'),
      name: 'Lycewhirl',
      stage: 2,
      from: formId('lycespin'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change: 'A developing crest and the emerging markings of Lyceweaver',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('lyceweaver'),
      name: 'Lyceweaver',
      stage: 3,
      from: formId('lycewhirl'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change:
        'reared up, head-thorax tipped back: both long front pairs raised and spread wide open, a dew-beaded silk thread strung between their tips',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other arachnids; this is the only light pink one and the only one with front leg pairs much longer than the rear pairs, held open like crab arms.',
    'Archetypes avoided: a green spider with a face pattern on its back; a long-legged red spider hanging from its thread; a hairy tarantula.',
    'The thread is held between the leg tips, never worn, so it never reads as an object.',
  ],
  nameNotes: 'Lyco- (wolf-spider root) blended with lace + spin; + weaver. Shared sound: "lyce".',
  alternates: ['Heatherspin', 'Dewlace'],
  lore: 'Moor folk say the dew on a Lyceweaver thread shows tomorrow’s weather, one bead for each fair hour.',
};
