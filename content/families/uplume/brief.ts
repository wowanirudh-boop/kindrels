// Catalog slot: sk-x1-02 (sk-x1-02)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('uplume'),
  version: 1,
  concept:
    'A pale kite moth that rides the warm lifts rising off the floating islands, steering with two long crescent streamers on its hindwings.',
  inspiration: [
    'long-tailed moon moths and swallowtail moths with streamer hindwings',
    'paper kites with ribbon tails flown from island edges',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['updrafts along island rims', 'lantern-lit gondola stations at night'],
  plan: 'moth',
  motion: 'hovers with a slow kite-like drift; swoops to attack',
  typeLogic:
    'Bug: a furred moth with feathery antennae, a ringed abdomen and jointed legs. Air: it rarely beats its wings, gliding on lifts and steering with its kite-tail streamers.',
  palette: { base: '#DCE8F2', second: '#6F87B5', accent: '#F0A85A', extra: '#34436E' },
  typeCueSlot: 'second',
  shapeCues: {
    bug: 'feathery comb antennae, a ringed abdomen and jointed dangling legs',
    air: 'long swept crescent streamers trailing from the hindwings like kite tails',
  },
  hook: 'two long crescent kite-tail streamers sweeping down and back from the hindwings',
  anchors: ['pale sky-white wings edged in dusty blue', 'amber eyespots', 'a fluffy white ruff'],
  eyes: 'bead eyes, large and dark, on a small furred head under amber comb antennae',
  stages: [
    {
      formId: formId('updown'),
      name: 'Updown',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['bug', 'air'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('airplume'),
      name: 'Airplume',
      stage: 2,
      from: formId('updown'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'air'],
      change: 'A developing crest and the emerging markings of Uplume',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('uplume'),
      name: 'Uplume',
      stage: 3,
      from: formId('airplume'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'air'],
      change: 'single form: forewings raised in a V, hindwings trailing two crescent streamers',
      anatomy: ['wings', 'floating', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: no other moth in the batch; Choirwing (floating, wings) is a furred bat with ears, not antennae.',
    'Archetypes avoided: a fluffy white silk moth with a big ruff and blue eyes; a powder-blue butterfly with black-tipped wings.',
    'Kept the streamers as the identity and the eyespots small and amber, not a mask.',
  ],
  nameNotes: 'Up (updraft) + plume (feathery antennae, a feather on the wind).',
  alternates: ['Updrift', 'Uplumen'],
  lore: 'Children on Sky Shelf fly paper kites with two long tails so that Uplumes will come and fly beside them.',
};
