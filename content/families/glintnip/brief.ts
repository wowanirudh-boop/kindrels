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
  motion: 'breathe idle with the claws flexing; strike attack (a shearing pinch)',
  typeLogic:
    'Water: a crab of the brine lake, with aqua claw tips wet from the shallows. Metal: the salt it filters sets into polished pewter plates that flash like mirrors.',
  palette: { base: '#8EA7BF', second: '#27385E', accent: '#3FD2C8', extra: '#F3F5EF' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'smooth curved carapace and claws with aqua tips',
    metal: 'straight-edged bevelled mirror plates with a glint band',
  },
  hook: 'mirror-bright salt plates standing up on the carapace; more and taller each stage until they form ramparts',
  anchors: [
    'steel blue-silver carapace with a serrated front rim',
    'navy far legs and underside',
    'stalked bead eyes with aqua irises',
  ],
  eyes: 'bead, two, on stalks at the front of the carapace, aqua irises',
  stages: [
    {
      formId: formId('glintnip'),
      name: 'Glintnip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water', 'metal'],
      change: 'base: a small crab with two little mirror plates and even pincers',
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
      change: 'adds one oversized shear claw held high; three taller mirror plates',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('glintbastion'),
      name: 'Glintbastion',
      stage: 3,
      from: formId('glintclaw'),
      cls: 'l',
      scale: 1,
      types: ['water', 'metal'],
      change:
        'a fortress crab: the plates join into a crenellated mirror rampart; both claws are great shears',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Roster: no other crab yet; Curlguard has metal claws, so keep these as pincers, never digging claws.',
    'Archetypes avoided: a red river crab with a bubble mouth; a hermit crab in a rock shell; a crab with a crown of ice.',
    'The plates grow from the carapace itself, never a shell the crab carries or wears.',
  ],
  nameNotes:
    'Slot sw-x3-03. Glint (a mirror flash) + nip (a pinch); glint + claw; glint + bastion (a fort’s projecting wall). Shared sound: the "glint" root.',
  alternates: ['Salvernip', 'Mirrorclaw'],
  lore: 'Caravans cross the salt lake by the flashes of Glintbastion plates, which can be seen from the far shore.',
};
