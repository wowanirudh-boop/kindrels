import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('drippoda'),
  version: 1,
  concept:
    'An ice-cave centipede: violet back plates rimmed with frost, a venom-dripping pair of fangs, and an icicle spine on every segment that grows longer each stage.',
  inspiration: [
    'giant cave centipedes (tergite plates, forcipules, many jointed legs, tail cerci)',
    'icicles and hoar frost on the walls of glacier caves',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['ice caves above the terraces', 'frozen waterfall grottoes'],
  plan: 'myriapod',
  motion: 'slither idle (a ripple runs down the legs); strike attack (fangs first)',
  typeLogic:
    'Poison: venom forcipules that drip acid-green drops. Ice: it lives in ice caves, and frost and icicles grow on its plates.',
  palette: { base: '#8E5CC2', second: '#3A2752', accent: '#A8E6F5', extra: '#B5E04A' },
  typeCueSlot: 'base',
  shapeCues: {
    poison: 'violet plates and curved fangs with round acid-green venom drops hanging from them',
    ice: 'pale cyan frost rims and faceted icicle spines',
  },
  hook: 'a row of icicle spines along the frost-rimmed violet back plates, longer each stage',
  anchors: [
    'violet tergite plates with ice-blue rear rims',
    'dark plum jointed legs, one pair per segment, and two tail cerci',
    'curved fangs dripping acid-green venom',
  ],
  eyes: 'bead (small, dark, glossy), two, on the sides of a flat head; no mouth line, the fangs speak',
  stages: [
    {
      formId: formId('drippoda'),
      name: 'Drippoda',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['poison', 'ice'],
      change:
        'base: a short low centipede of six plates with stubby icicle spines, its big head lowered to the ground',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('driprime'),
      name: 'Driprime',
      stage: 2,
      from: formId('drippoda'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'ice'],
      change: 'seven plates in a deep wave, the head raised; the icicle spines grow long',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('drimelash'),
      name: 'Drimelash',
      stage: 3,
      from: formId('driprime'),
      cls: 'l',
      scale: 1,
      types: ['poison', 'ice'],
      change:
        'a long lash of a body rearing up in an S, its raised legs reaching forward, longest spines; adds a pair of long icicle antennae and acid-green warning bands on alternate plates',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other segmented forms (grubs, serpents); the icicle spines and frost rims identify this line.',
    'Archetypes avoided: a purple poison centipede wheel that rolls; a rock-plated serpent; a frost moth larva.',
    'The body always shows separate plates and leg pairs, never a smooth tube.',
  ],
  nameNotes:
    'Drip (venom drip) + -poda (feet); drip + rime (frost); drip/rime + lash. Shared sound: "drip/dri".',
  alternates: ['Rimepede', 'Frostfang'],
  lore: 'Ice-cave pilgrims listen for a dry tick on the ice: a Drimelash counts its legs before it strikes.',
};
