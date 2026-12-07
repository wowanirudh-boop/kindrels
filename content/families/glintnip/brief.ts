import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('glintnip'),
  version: 1,
  concept:
    'A salt-lake crab whose carapace grows polished pewter salt plates like mirrors; the final is a fortress crab with mirror ramparts and great shear claws.',
  inspiration: [
    'fiddler and shore crabs, their stalked eyes and one oversized claw',
    'salt-pan crystal crusts and polished pewter, and the crenellated walls of a desert fort',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the salt lake', 'brine pools at the edge of the dune sea'],
  plan: 'crustacean',
  motion:
    'breathe idle with the claws flexing; strike attack (a shearing pinch); Glintkeep slams its gate claws',
  typeLogic:
    'Water: a crab of the brine lake, with aqua claw tips wet from the shallows. Metal: the salt it filters sets into polished pewter plates that flash like mirrors.',
  palette: { base: '#8EA7BF', second: '#27385E', accent: '#3FD2C8', extra: '#F3F5EF' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'smooth curved carapace and claws with aqua tips',
    metal: 'polished bevelled mirror-steel shield plates with a bright highlight streak',
  },
  hook: 'a crest of overlapping curved mirror-steel shield plates with salt-white highlight streaks, rising from the rear of the shell; more and taller each stage until it is a rampart',
  anchors: [
    'steel blue-silver domed carapace over a navy underside and mouthparts',
    'navy jointed legs with aqua knee joints',
    'short eye stalks at the front edge with aqua irises',
  ],
  eyes: 'round, two, on short stalks at the front edge of the carapace, aqua irises',
  stages: [
    {
      formId: formId('glintnip'),
      name: 'Glintnip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water', 'metal'],
      change:
        'base: a low, sidling crab with three crest plates and its small pincers tucked in front of its face',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('glintclaw'),
      name: 'Glintclaw',
      stage: 2,
      from: formId('glintnip'),
      cls: 'm',
      scale: 1,
      types: ['water', 'metal'],
      change: 'adds one giant shear claw raised high overhead; four taller crest plates',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('glintkeep'),
      name: 'Glintkeep',
      stage: 3,
      from: formId('glintclaw'),
      cls: 'l',
      scale: 1,
      types: ['water', 'metal'],
      change:
        'a broad, planted fortress crab: six tall plates make a mirror rampart; both claws are great shears held forward like gates',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Roster: no other crab yet; Curlguard has metal claws, so keep these as pincers, never digging claws.',
    'Archetypes avoided: a red river crab with a bubble mouth; a hermit crab in a rock shell; a crab with a crown of ice.',
    'The plates grow from the carapace itself, never a shell the crab carries or wears.',
  ],
  nameNotes:
    'Slot sw-x3-03. Glint (a mirror flash) + nip (a pinch); glint + claw; glint + keep (a fort’s strongest tower; renamed from Glintbastion, 12 letters). Shared sound: the "glint" root.',
  alternates: ['Salvernip', 'Mirrorclaw'],
  lore: 'Caravans cross the salt lake by the flashes of Glintkeep plates, which can be seen from the far shore.',
};
