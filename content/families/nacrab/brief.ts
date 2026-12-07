import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nacrab'),
  version: 1,
  concept:
    'A river crab whose carapace is a rounded, water-worn river stone with a mother-of-pearl rim and barnacle-like stone nubs; it grows a massive boulder claw, or, in the ruin-arena pools, two equal closed fighting chelae.',
  inspiration: [
    'freshwater river crabs sheltering under smooth stones',
    'polished river pebbles and the nacre inside river mussels',
    'boxer crabs that hold their claws up in a guard',
  ],
  catalog: {
    kind: 'shared',
    home: 'canopy',
    tier: 4,
    regions: ['tidewater', 'starwell', 'fjord', 'canopy'],
  },
  habitats: [
    'Canopy Ruins river caves and the vine-choked aqueduct',
    'Canopy Ruins mangrove river mouth',
    'Tidewater shingle beaches',
    'Starwell oasis springs',
    'Fjord Isles stony stream mouths',
  ],
  plan: 'crustacean',
  motion:
    'breathe idle with a sideways claw sway; strike attack (Nacrestone slams the boulder claw; Nacrebrawl jabs)',
  typeLogic:
    'Water/Rock: river-blue stone carapace (water cue in the base) with tan barnacle nubs and stone surfaces (rock cue: angular nubs, a boulder claw). Fighting branch: two equal closed chelae held in a guard like fists, each with a mottled red palm band (fighting cue: big fists, red).',
  palette: { base: '#4E79B0', second: '#EAE3F0', accent: '#C9A87E', extra: '#D4573F' },
  typeCueSlot: 'base',
  shapeCues: {
    water: 'a smooth rounded river-stone carapace with a pearly rim, long curved walking legs',
    fighting:
      'two equal oversized closed chelae held up in a guard like fists, red-banded palms, knobbly tubercles',
  },
  hook: 'the river-stone carapace with a mother-of-pearl rim',
  anchors: [
    'smooth blue river-stone carapace with a pearly lower rim',
    'tan barnacle-like stone nubs on the back',
    'bead eyes on short stalks; red-tipped claws',
  ],
  eyes: 'bead, two, on short stalks above the front of the carapace',
  stages: [
    {
      formId: formId('nacrab'),
      name: 'Nacrab',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water', 'rock'],
      change: 'base: a pebble crab with two small claws raised, three nubs on the back',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('nacrestone'),
      name: 'Nacrestone',
      stage: 2,
      from: formId('nacrab'),
      cls: 'm',
      scale: 1,
      types: ['water', 'rock'],
      change: 'a domed boulder carapace with more nubs; the near claw grows into a massive boulder claw',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('nacrebrawl'),
      name: 'Nacrebrawl',
      stage: 2,
      from: formId('nacrab'),
      cls: 'm',
      scale: 1,
      types: ['fighting'],
      change:
        'stands high on braced legs and holds two equal closed chelae up in a guard (fixed and movable fingers shut on a notched seam), with a mottled red band grown into each palm and tan tubercles on the knuckle ridge',
      anatomy: ['claws', 'legs', 'shell'],
      branchNote:
        'Regional branch (catalog slot ca-rb-06): reached only in Canopy Ruins when Nacrab levels up after winning bouts in the ruin-arena pools.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other crabs and shelled forms; the read is the smooth river-stone back with a pearly rim, not spikes or a shell house.',
    'Archetypes avoided: a red crab with one huge hammer claw and a crown of spikes; a hermit crab in a snail shell; a crab with bubble foam.',
    'Nacrebrawl’s bands are skin markings on the claw, never worn wraps or gloves.',
  ],
  nameNotes:
    'Nacre + crab; nacre + stone; nacre + brawl. Catalog slot sh-2-34; form slots sh-2-34-a (Nacrab), sh-2-34-b (Nacrestone), ca-rb-06 (Nacrebrawl, regional branch).',
  alternates: ['Pebcrab', 'Pearlpinch'],
  lore: 'Fishers stack river stones to cross the shallows, and now and then one of the stones walks away.',
};
