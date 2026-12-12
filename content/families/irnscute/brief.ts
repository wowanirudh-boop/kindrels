import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-1-16 (forms: sh-1-16 = irnscute), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('irnscute'),
  version: 1,
  concept:
    'An ancient iron sturgeon of the deep lakes: rows of forged diamond scutes along a long low body, a pointed rostrum with four barbels, an uneven shark-like tail and small cold eyes.',
  inspiration: [
    'sturgeon and their bony scute rows, rostrum and barbels',
    'forged iron plates and rivets',
    'cold, lightless deep lake water',
  ],
  catalog: {
    kind: 'shared',
    home: 'terrace',
    tier: 4,
    regions: ['terrace', 'starwell', 'canopy', 'sky-shelf'],
  },
  habitats: ['deep glacier lakes below the terraces', 'flooded sinkholes', 'still reservoir depths'],
  plan: 'swimmer',
  motion: 'slow swim idle; lunge attack with the rostrum',
  typeLogic:
    'Metal: its scutes are iron plates with keels and straight edges. Dark: it lives in lightless depths, blue-black, with small cold red eyes.',
  palette: { base: '#3A4256', second: '#8E96A8', accent: '#C9CED8', extra: '#B8425A' },
  typeCueSlot: 'second',
  shapeCues: {
    metal: 'rows of straight-edged diamond scutes with keel seams, a bevelled rostrum',
    dark: 'blue-black hide, a hooked upper tail lobe, small cold eyes',
  },
  hook: 'the rows of iron diamond scutes along the body',
  anchors: ['long pointed rostrum with four barbels', 'uneven tail with a long upper lobe', 'small red eyes'],
  eyes: 'keen (narrow, cold), small, with dark red irises',
  stages: [
    {
      formId: formId('irnchip'),
      name: 'Irnchip',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['metal', 'dark'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['fins', 'tail', 'noLegs'],
    },
    {
      formId: formId('mailplate'),
      name: 'Mailplate',
      stage: 2,
      from: formId('irnchip'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'dark'],
      change: 'A developing crest and the emerging markings of Irnscute',
      anatomy: ['fins', 'tail', 'noLegs'],
    },
    {
      formId: formId('irnscute'),
      name: 'Irnscute',
      stage: 3,
      from: formId('mailplate'),
      cls: 'l',
      scale: 1,
      types: ['metal', 'dark'],
      change: 'single: a long low armoured sturgeon with three visible rows of iron scutes',
      anatomy: ['fins', 'tail', 'noLegs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Narwee and Spirewhal are round blue whales; Irnscute is long, low and plated, with no tusk.',
    'Archetypes avoided: a steel shark; an armoured prehistoric fish with a plated skull; a pike with a blade nose.',
  ],
  nameNotes: 'Irn (old Scots for iron) + scute (the bony plate of a sturgeon).',
  alternates: ['Ferrosturge', 'Platefin'],
  lore: 'Irnscute are said to be older than the terraces; fishers who hook one cut the line.',
};
