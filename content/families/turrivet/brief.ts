import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('turrivet'),
  version: 1,
  concept:
    'A riveted steel tortoise of the Iron Capital foundry yards: its living shell grows as overlapping steel plates, each pinned to the next by a row of brass rivet knobs.',
  inspiration: [
    'giant tortoises: a high domed shell, a beaked head on a wrinkled neck, elephantine scaled legs',
    'riveted boiler plate and bridge girders with rows of brass rivet heads',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['Iron Capital foundry yards', 'rail sidings and scrap heaps'],
  plan: 'shelled',
  motion: 'breathe idle with a slow neck stretch; slam attack (it drops onto its plastron)',
  typeLogic:
    'Metal: the shell is steel plate grown in layers; straight plate edges, bevelled rims and rings of brass rivets carry the Metal cue.',
  palette: { base: '#5F7B8F', second: '#D6DEE3', accent: '#C99A3E', extra: '#323C46' },
  typeCueSlot: 'accent',
  shapeCues: {
    metal: 'a domed shell of straight-edged hexagonal plates with brass boss rivets and a riveted rim',
  },
  hook: 'a high dome of hexagonal steel scutes, each pinned by a brass boss, over a riveted pale rim',
  anchors: [
    'steel-blue layered dome with a pale bevelled rim',
    'pale steel skin, a dark hooked beak and a wrinkled neck',
    'thick scaled pillar legs with dark claws',
  ],
  eyes: 'stern, small and steady under a heavy brow, steel-blue irises',
  stages: [
    {
      formId: formId('turrip'),
      name: 'Turlash',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['metal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['shell', 'legs', 'beak', 'claws'],
    },
    {
      formId: formId('boltkeep'),
      name: 'Boltkeep',
      stage: 2,
      from: formId('turrip'),
      cls: 'm',
      scale: 1,
      types: ['metal'],
      change: 'A developing crest and the emerging markings of Turrivet',
      anatomy: ['shell', 'legs', 'beak', 'claws'],
    },
    {
      formId: formId('turrivet'),
      name: 'Turrivet',
      stage: 3,
      from: formId('boltkeep'),
      cls: 'l',
      scale: 1,
      types: ['metal'],
      change: 'single form: a high riveted plate dome on four pillar legs, the beaked head raised',
      anatomy: ['shell', 'legs', 'beak', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other shelled forms; keep the plates layered like a living shell (no hatches, gun ports, windows, chimneys or wheels).',
    'Archetypes avoided: a cannon-shelled water tortoise; a tree-backed land tortoise; a volcano-shelled tortoise.',
  ],
  nameNotes: 'Turtle + rivet.',
  alternates: ['Tortrivet', 'Turtplate'],
  lore: 'Foundry hands count the rivet rows on a Turrivet; a new row means another hard winter survived.',
};
