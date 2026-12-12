// Catalog slot: ic-x2-02 (forms ic-x2-02-a, ic-x2-02-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('shockbarb'),
  version: 4,
  concept:
    'A fighting fish of the Iron Capital foundry channels: a deep cobalt betta with iridescent violet fins that flares an inky gill beard rimmed with electric cyan-white zigzags that crackle when it squares up; grown, it spreads a half-moon tail, a sail dorsal and a beard that frames its head like a mane.',
  inspiration: [
    'the betta (Siamese fighting fish): an upturned jutting jaw, a dark gill membrane it flares to threaten, short fins on wild fighters but a huge half-moon tail on display males, and the royal-blue colour morph with violet fins',
    'the blue-white glare and violet afterglow of an electric arc',
    'a boxer squaring up, and arc sparks off dockside welding',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: [
    'the warm, still outflow channels below the foundries',
    'rain barrels, cisterns and canal lock pools of the capital',
    'the brackish tideway where the canals meet the harbour',
  ],
  plan: 'swimmer',
  motion: 'swims in place with its fins half raised; lunge attack (a darting ram with the beard flared)',
  typeLogic:
    'Fighting: it is a fighting fish that flares and squares up to any rival, with a pale jutting underbite, a heavy scarred brow, a beard raised like a guard and a paired fin cocked like a fist, braced by thick knuckle spines. Electric: its fins and beard are rimmed with electric cyan-white zigzags, and grown, an arc-white lightning stripe crackles along its lateral line.',
  palette: { base: '#1F4AA8', second: '#8A5CD8', accent: '#C8F7FF', extra: '#141634' },
  typeCueSlot: 'extra',
  shapeCues: {
    fighting:
      'a pale jutting underbite jaw, a heavy scarred brow, a flared dark gill beard raised behind the head like a guard, and a fin cocked like a fist with knuckle spines',
    electric:
      'cyan-white zigzag rims on the tail fan and the gill beard, and an arc-white lightning stripe along the flank at the second stage',
  },
  hook: 'a dark gill beard flared behind the jutting jaw, rimmed with a cyan-white zigzag',
  anchors: [
    'a deep cobalt body with a pale cyan-white face and throat',
    'iridescent violet fins, the tail fan rimmed with a cyan-white zigzag',
    'an upturned jutting jaw and a smooth chin (no barbels or whiskers)',
  ],
  eyes: 'keen at stage 1, stern at stage 2, with violet irises; two, near the snout, under a heavy scarred brow ridge',
  stages: [
    {
      formId: formId('shockbarb'),
      name: 'Shockbarb',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting', 'electric'],
      change:
        'base: a short-finned, level fighter with a round violet tail fan, a ventral fin cocked forward like a fist, the gill beard just flaring',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
    {
      formId: formId('shockspike'),
      name: 'Shockspike',
      stage: 2,
      from: formId('shockbarb'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'electric'],
      change: 'A developing crest and the emerging markings of Shockveil',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
    {
      formId: formId('shockveil'),
      name: 'Shockveil',
      stage: 3,
      from: formId('shockspike'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'electric'],
      change:
        'full display: the tail opens into a half-moon fan that blooms from cobalt to violet, a tall sail dorsal and a long anal fin spread the outline into a D, the beard flares round the head like a mane, the fist fin is thrown forward like an uppercut and an arc-white lightning stripe crackles along the flank (the new electric feature)',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Cablefry and Ohmbarb (electric catfish) and Galafin (a star pupfish) are the nearest fish; this line has no barbels, a jutting underbite, a dark flared beard and cobalt-and-violet colouring.',
    'Archetypes avoided: a plain red or orange carp with whisker barbels and a yellow fin (this line is cobalt and violet, with a smooth barbel-free chin and cyan-white rims); a fish wearing boxing gloves (the fight is in the flared beard and fins, which are anatomy); a lightning-bolt sticker (the zigzags are fin and beard rims).',
  ],
  nameNotes:
    'Shock + barb (a barbed spike, as in its zigzag rims, and the small barb fishes; there are no whisker barbels), and shock + veil (the veil tail) for the second stage; the shared "Shock-" ties the pair. Renamed from the mantis-shrimp names when version 2 made it a fighting fish; version 3 recoloured it to the cobalt-and-violet morph.',
  alternates: ['Squarefin', 'Sizzlefin'],
  lore: 'Foundry hands keep a Shockbarb in a jar on the windowsill: when it flares and crackles blue-white, a stranger is coming up the stairs.',
};
