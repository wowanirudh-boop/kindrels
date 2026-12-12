import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zestink'),
  version: 1,
  concept:
    'A venomous cuttlefish whose mantle rim carries a row of ringed acid-green toxin bulbs; in First Wilds tide pools some grow a riveted metal cuttlebone shell instead.',
  inspiration: [
    'cuttlefish: fin skirt along the mantle, W-shaped pupils, zebra display bands, walking on its arms',
    'blue-ringed octopus warning rings and glass chemistry bulbs',
    'riveted bevelled armour plates (regional branch)',
  ],
  catalog: {
    kind: 'shared',
    home: 'first-wilds',
    tier: 3,
    regions: ['sky-shelf', 'iron-capital', 'first-wilds'],
  },
  habitats: ['tidal estuary pools', 'harbour pilings', 'warm runoff channels below the foundries'],
  plan: 'tentacled',
  motion:
    'swim idle (hovers and ripples its fin skirt); strike attack with the arms; Zestplate breathes and slams on its planted arms',
  typeLogic:
    'Poison: the ringed toxin bulbs (bulbs and drips) carry acid green; Water: a swimming cuttlefish with a fin skirt and arms. The regional branch trades its venom for a metal cuttlebone shell (rings, bevels, rivets) and walks the sea floor: Water/Metal.',
  palette: { base: '#8A4FB8', second: '#E4D2F0', accent: '#A6E23A', extra: '#3E2257' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison: 'round toxin bulbs with rings along the mantle rim, a drip on the final',
    water: 'a scalloped fin skirt round the mantle and long curling arms',
    metal: 'a bevelled cuttlebone shell with straight seams and brass rivets',
  },
  hook: 'a row of ringed acid-green toxin bulbs along the mantle rim, kept on every form',
  anchors: [
    'a scalloped pale-lilac fin skirt round the mantle',
    'a cluster of curling arms under big W-pupil eyes',
  ],
  eyes: 'bar pupils (the cuttlefish W), acid-green iris; two visible, the far one peeking over the brow',
  stages: [
    {
      formId: formId('zestink'),
      name: 'Zestink',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['poison', 'water'],
      change: 'base: a chubby egg mantle with a fin skirt, four bulbs on the rim and short curling arms',
      anatomy: ['tentacles', 'noLegs', 'fins'],
    },
    {
      formId: formId('zestquill'),
      name: 'Zestquill',
      stage: 2,
      from: formId('zestink'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'water'],
      change: 'A developing crest and the emerging markings of Zestoxin',
      anatomy: ['tentacles', 'noLegs', 'fins'],
    },
    {
      formId: formId('zestoxin'),
      name: 'Zestoxin',
      stage: 3,
      from: formId('zestquill'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'water'],
      change:
        'the mantle lengthens and rears up diagonally; adds two long hunting tentacles with clubbed tips; six bulbs, one dripping',
      anatomy: ['tentacles', 'noLegs', 'fins'],
    },
    {
      formId: formId('zestplate'),
      name: 'Zestplate',
      stage: 3,
      from: formId('zestquill'),
      cls: 'm',
      scale: 1,
      types: ['water', 'metal'],
      change:
        'adds a riveted, bevelled metal cuttlebone shell over the mantle and stands on four planted arms; the bulbs sit along the shell rim',
      anatomy: ['tentacles', 'noLegs', 'fins', 'shell'],
      branchNote: 'Regional branch, First Wilds only: grows up in a tide pool rich in ore runoff.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Crinoplume (shelled, astra) also has a tentacled head; Zestink has no spiral shell and Zestplate keeps a flat cuttlebone plate, never a coil.',
    'Archetypes avoided: a pale squid that turns upside down; a jellyfish with red gems; a purple sludge blob (the mantle has a crisp fin skirt, arms and eyes).',
  ],
  nameNotes: 'Zest (acid) + ink; Zest + toxin; Zest + plate. All three share "Zest".',
  alternates: ['Acidink', 'Venomantle'],
  lore: 'Fishers count the green bulbs on a Zestoxin before they reach into a pool; more than six and they walk away.',
};
