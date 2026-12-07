// Catalog slot: ic-x2-02 (forms ic-x2-02-a, ic-x2-02-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('shockprawn'),
  version: 2,
  concept:
    'A fighting fish of the Iron Capital foundry channels: a red betta that flares a dark gill beard and fins rimmed with yellow zigzags that crackle when it squares up; grown, it spreads a half-moon tail, a sail dorsal and a beard that frames its head like a mane.',
  inspiration: [
    'the betta (Siamese fighting fish): an upturned jutting jaw, a dark gill membrane it flares to threaten, and short fins on wild fighters but a huge half-moon tail on display males',
    'a boxer squaring up, and arc sparks off dockside welding',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: [
    'the warm, still outflow channels below the foundries',
    'rain barrels, cisterns and canal lock pools of the capital',
  ],
  plan: 'swimmer',
  motion: 'swims in place with its fins half raised; lunge attack (a darting ram with the beard flared)',
  typeLogic:
    'Fighting: it is a fighting fish that flares and squares up to any rival, with a jutting underbite and a beard raised like a guard. Electric: its fins are rimmed with yellow zigzags and spangled electric cyan, and they crackle when it flares.',
  palette: { base: '#B8323F', second: '#3FC4E0', accent: '#FFE14A', extra: '#3A1830' },
  typeCueSlot: 'base',
  shapeCues: {
    fighting: 'a jutting underbite jaw and a flared dark gill beard raised behind the head like a guard',
    electric: 'yellow zigzag rims on the tail fan and the gill beard, and electric-cyan spangles on the fins',
  },
  hook: 'a dark gill beard flared behind the jutting jaw, rimmed with a yellow zigzag',
  anchors: [
    'a fighting-red body with electric-cyan spangles',
    'a red tail fan rimmed with a yellow zigzag',
    'an upturned jutting jaw and a cyan pectoral fin',
  ],
  eyes: 'keen at stage 1, stern at stage 2; two, near the snout; no brows',
  stages: [
    {
      formId: formId('shockprawn'),
      name: 'Shockprawn',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting', 'electric'],
      change: 'base: a short-finned, level fighter with a round tail fan, the gill beard just flaring',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
    {
      formId: formId('smashprawn'),
      name: 'Smashprawn',
      stage: 2,
      from: formId('shockprawn'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'electric'],
      change:
        'full display: the tail opens into a half-moon fan, a tall sail dorsal and a long anal fin spread the outline into a D, the beard flares round the head like a mane and long ventral streamers hang below',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Cablefry and Ohmbarb (electric catfish) and Galafin (a star pupfish) are the nearest fish; this line has no barbels, a jutting underbite, a dark flared beard and red-and-cyan colouring.',
    'Archetypes avoided: a plain red carp that only splashes; a fish wearing boxing gloves (the fight is in the flared beard and fins, which are anatomy); a lightning-bolt sticker (the zigzags are fin and beard rims).',
  ],
  nameNotes:
    'Version 2 changes the concept from a mantis shrimp to a fighting fish, so "-prawn" no longer fits. Proposed renames (letter s, ids kept): Shockfin (shock + fin) and Shockveil (shock + veil, the veil tail); the shared "Shock-" ties the pair. Display names stay until the integrator approves.',
  alternates: ['Squarefin', 'Sizzlefin'],
  lore: 'Foundry hands keep a Shockprawn in a jar on the windowsill: when it flares and crackles, a stranger is coming up the stairs.',
};
