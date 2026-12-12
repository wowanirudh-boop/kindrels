// Catalog slot: sh-1-08 (sh-1-08)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('roastork'),
  version: 1,
  concept:
    'An ember-red stork that wades the hot springs on one coal-black leg; its head plumes burn gold at the tips like embers in a draught.',
  inspiration: [
    'storks and herons standing on one leg in warm shallows',
    'a charcoal hearth: red embers, black coals and gold flame tips',
  ],
  catalog: {
    kind: 'shared',
    home: 'sky-shelf',
    tier: 4,
    regions: ['tidewater', 'terrace', 'sky-shelf', 'first-wilds'],
  },
  habitats: ['hot springs on the island shelves', 'steaming terrace pools'],
  plan: 'wader',
  motion: 'slow bob; strike attack (a stab of the coal bill)',
  typeLogic: 'Fire: it soaks heat from the springs and its plumes glow like stirred embers.',
  palette: { base: '#D9483B', second: '#2E2628', accent: '#FFB52E', extra: '#F4E2D2' },
  typeCueSlot: 'accent',
  shapeCues: { fire: 'teardrop head plumes with gold flame tips; ember-red body' },
  hook: 'a crest of long head plumes swept back, each ending in a gold flame tip',
  anchors: ['a long dagger bill, coal black', 'coal-black flight feathers and legs', 'an ash-pale breast'],
  eyes: 'oval with gold irises (patient, still); a bill seam from the gape',
  stages: [
    {
      formId: formId('roastpip'),
      name: 'Roastpip',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['fire'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('emberbill'),
      name: 'Roastbill',
      stage: 2,
      from: formId('roastpip'),
      cls: 'm',
      scale: 1,
      types: ['fire'],
      change: 'A developing crest and the emerging markings of Roastork',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('roastork'),
      name: 'Roastork',
      stage: 3,
      from: formId('emberbill'),
      cls: 'm',
      scale: 1,
      types: ['fire'],
      change: 'single form: stands on one leg with the other tucked, neck in an S, plumes swept back',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Beaconbill is the other big-billed bird; Roastork is red and black, long-legged, with no bands on the bill.',
    'Archetypes avoided: a flaming phoenix with a fire tail; a pink flamingo; a crane with a red crown spot.',
    'Fire shows only at the plume tips; the body is feathers, never flame.',
  ],
  nameNotes: 'Roast (fire, heat) + stork. One form, no family sound needed.',
  alternates: ['Emberstork', 'Rostwade'],
  lore: 'Bathers know a spring is just hot enough when a Roastork stands in it.',
};
