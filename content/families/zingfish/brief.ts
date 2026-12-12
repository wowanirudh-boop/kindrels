import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zingfish'),
  version: 1,
  concept:
    'A canopy-river kingfisher that stuns fish with a spark as its bill breaks the water. A zigzag of spark-cyan feathers runs down its back; the adult dives like a thrown spear.',
  inspiration: [
    'the common kingfisher: big head, long dagger bill, short tail, orange breast, cyan back, spotted wing coverts',
    'a lightning strike into water and the zigzag of an electric arc',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['shaded canopy rivers', 'overhanging roots above still pools'],
  plan: 'avian',
  motion: 'Zingfish bobs on its perch and swoops; Zingspear hangs in a dive and swoops',
  typeLogic:
    'Electric: a spark-cyan zigzag stripe down the back and, on Zingspear, a crest of zigzag feathers. Water: a diving fisher, the steep head-down dive, and the wet-blue gloss of its plumage.',
  palette: { base: '#2F8FD0', second: '#F08A2E', accent: '#8EF2FF', extra: '#22303F' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'zigzag spark stripe and zigzag crest feathers',
    water: 'a streamlined plunge-diving pose with a straight spear bill',
  },
  hook: 'a long dark dagger bill, longer than the head',
  anchors: [
    'kingfisher-blue back and head with cyan-spotted wing coverts',
    'orange breast and cheek stripe',
    'tiny orange feet and a short stubby tail',
  ],
  eyes: 'round and dark on Zingfish, keen on Zingspear',
  stages: [
    {
      formId: formId('zingfish'),
      name: 'Zingfish',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['electric', 'water'],
      change:
        'base: an upright perching kingfisher, mostly head, with a long dagger bill and a zigzag back stripe',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('zingfin'),
      name: 'Zingtail',
      stage: 2,
      from: formId('zingfish'),
      cls: 's',
      scale: 1,
      types: ['electric', 'water'],
      change: 'A developing crest and the emerging markings of Zingspear',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('zingspear'),
      name: 'Zingspear',
      stage: 3,
      from: formId('zingfin'),
      cls: 's',
      scale: 1,
      types: ['electric', 'water'],
      change:
        'a larger streamlined diver, pitched head-down with wings swept back and a crest of zigzag feathers',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Must not read as the roster puffin (Puffwick): no round dumpy body, no deep triangular banded beak, no white face; the bill is long, thin and dark, the head flat-crowned.',
    'Archetypes avoided: a yellow electric bird with jagged wings; a round blue water chick.',
  ],
  nameNotes: 'Zing + kingfisher; zing + spear.',
  alternates: ['Sparkbill', 'Arcdiver'],
  lore: 'Anglers on canopy rivers wait for the blue flash and the crack; where a Zingspear dives, the stunned fish float up for an hour.',
};
