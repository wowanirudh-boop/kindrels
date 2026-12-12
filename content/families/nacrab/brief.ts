import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nacrab'),
  version: 2,
  concept:
    'A river crab whose carapace is a smooth, rounded, water-worn olive river stone with an iridescent mother-of-pearl rim, on compact legs with flattened paddle-like last legs; it grows a broad flat stone shell and one massive boulder claw held high, or, in the ruin-arena pools, rears up behind two equal closed fighting chelae.',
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
    'Water/Rock: a smooth water-worn river-pebble carapace with a pearl rim and a nacre-teal sheen, and flattened paddle last legs (water cues: long curves, a pearly sheen, paddles); olive-grey stone surfaces with pale flecks and a boulder claw (rock cue). Fighting branch: two equal closed chelae held in a guard like fists, each with a mottled red palm band (fighting cue: big fists, red).',
  palette: { base: '#7C8566', second: '#ECE6F0', accent: '#8CC8BC', extra: '#C9573F' },
  typeCueSlot: 'accent',
  shapeCues: {
    water:
      'a smooth rounded river-stone carapace with a pearly rim and a nacre-teal sheen, flattened paddle-like last legs',
    fighting:
      'two equal oversized closed chelae held up in a guard like fists, red-banded palms, knobbly tubercles',
  },
  hook: 'the river-stone carapace with a mother-of-pearl rim',
  anchors: [
    'smooth olive river-stone carapace with pale flecks and an iridescent pearl lower rim',
    'compact walking legs, the last pair flattened paddles',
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
      change: 'base: a round pebble crab on compact legs with two small claws raised',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('naclamp'),
      name: 'Naclamp',
      stage: 2,
      from: formId('nacrab'),
      cls: 'm',
      scale: 1,
      types: ['water', 'rock'],
      change: 'A developing crest and the emerging markings of Nacrestone',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('nacrestone'),
      name: 'Nacrestone',
      stage: 3,
      from: formId('naclamp'),
      cls: 'm',
      scale: 1,
      types: ['water', 'rock'],
      change:
        'the shell grows broad and flat like a big river stone; the near claw grows into a massive boulder claw held high',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('nacrebrawl'),
      name: 'Nacrebrawl',
      stage: 3,
      from: formId('naclamp'),
      cls: 'm',
      scale: 1,
      types: ['fighting'],
      change:
        'rears up on braced legs, shell tilted back, and holds two equal closed chelae high in a guard (fixed and movable fingers shut on a notched seam), with a mottled red band grown into each palm',
      anatomy: ['claws', 'legs', 'shell'],
      branchNote:
        'Regional branch (catalog slot ca-rb-06): reached only in Canopy Ruins when Nacrab levels up after winning bouts in the ruin-arena pools.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other crabs and shelled forms; the read is the smooth olive river-stone back with a pearly rim, not spikes or a shell house. Pebclaw is low and grey, Fossipinch an ochre box crab, Marblenip a blue domed land crab, Dockpinch a rust-red fiddler.',
    'Archetypes avoided: a red crab with one huge hammer claw and a crown of spikes; a hermit crab in a snail shell; a crab with bubble foam.',
    'Nacrebrawl’s bands are skin markings on the claw, never worn wraps or gloves.',
  ],
  nameNotes:
    'Nacre + crab; nacre + stone; nacre + brawl. Catalog slot sh-2-34; form slots sh-2-34-a (Nacrab), sh-2-34-b (Nacrestone), ca-rb-06 (Nacrebrawl, regional branch).',
  alternates: ['Pebcrab', 'Pearlpinch'],
  lore: 'Fishers stack river stones to cross the shallows, and now and then one of the stones walks away.',
};
