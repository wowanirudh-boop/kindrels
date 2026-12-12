import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gaunstrike'),
  version: 1,
  concept:
    'A colossal mantis of dry lightning that stalks the salt flats by the meteor crater; its raised forelegs end in forked lightning-rod spikes that call the storm down.',
  inspiration: [
    'praying mantises: a raised prothorax, folded raptorial forelegs, a triangular head',
    'lightning rods and forked dry-lightning strikes over salt flats',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the salt lake', 'the rim of the meteor crater'],
  plan: 'mantid',
  motion: 'slow sway idle with the forelegs raised; strike attack',
  typeLogic:
    'Electric: its forelegs and pronotum are living lightning rods, and it hunts by striking the ground with the charge they gather.',
  palette: { base: '#F2CB2C', second: '#34466E', accent: '#8CEBFF', extra: '#F4FBFF' },
  typeCueSlot: 'base',
  shapeCues: {
    electric: 'zigzag forked lightning-rod spikes on the forelegs, sharp spark tips, yellow body',
  },
  hook: 'raptorial forelegs raised in prayer, each spined femur ending in a forked zigzag lightning-rod tibia',
  anchors: [
    'a long thin prothorax rising steeply to a triangular head with huge compound eyes',
    'long narrow glassy cyan wings fanned up behind in a threat display over a plump segmented abdomen',
    'thin jointed walking legs; slate-blue rods and femur spines',
  ],
  eyes: 'compound, two, large on the corners of a triangular head, cyan irises',
  stages: [
    {
      formId: formId('gauntick'),
      name: 'Gauntick',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['electric'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('knucklash'),
      name: 'Knucklash',
      stage: 2,
      from: formId('gauntick'),
      cls: 'm',
      scale: 1,
      types: ['electric'],
      change: 'A developing crest and the emerging markings of Gaunstrike',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('gaunstrike'),
      name: 'Gaunstrike',
      stage: 3,
      from: formId('knucklash'),
      cls: 'xl',
      scale: 1,
      types: ['electric'],
      change: 'single form: legendary; the meteor-crater pair of Gemcinder',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Zapsand and Glasstorm also carry forked bolts; Gaunstrike is an insect with metal rods, not stone with glass, and its bolts are part of its limbs.',
    'Archetypes avoided: a green scythe mantis; a yellow electric spider; a mantis with flower petals.',
  ],
  nameNotes:
    'Slot sw-leg-03. Galvanic (electric current) + mantis. Legendary; paired with Gemcinder by the hard "g" and the crater.',
  alternates: ['Galvamant', 'Gridmantis'],
  lore: 'Dry storms over the salt lake are said to be Gaunstrike calling lightning down to the crater it fell beside.',
};
