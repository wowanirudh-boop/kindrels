import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('drippoda'),
  version: 1,
  concept:
    'An ice-cave centipede: glacier-teal back plates rimmed with frost, a venom-dripping pair of fangs, and an icicle spine on every segment that grows longer each stage.',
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
  palette: { base: '#2F8C86', second: '#1C2B36', accent: '#D4F1F8', extra: '#B9E04A' },
  typeCueSlot: 'base',
  shapeCues: {
    poison:
      'curved fangs with round acid-green venom drops hanging from them, and acid-green warning bands on the final',
    ice: 'frost-white plate rims and sharp faceted icicle spines',
  },
  hook: 'a row of icicle spines along the frost-rimmed glacier-teal back plates, longer each stage',
  anchors: [
    'glacier-teal tergite plates with frost-white rear rims',
    'ink-blue jointed legs in a few clear pairs (one pair on every second plate), and two tail cerci',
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
        'base: a short low centipede of five plates with stubby icicle spines and no feelers, its big head held low',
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
      change: 'six plates in a low wave, the head raised; the icicle spines grow long',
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
        'a long, low lash of a body hugging the ground, the tail plates lifted with long cerci and the head raised to strike, longest spines; adds a pair of icicle antennae and acid-green warning bands on alternate plates',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other segmented forms (grubs, serpents); the icicle spines and frost rims identify this line.',
    'Archetypes avoided: a purple or magenta poison centipede (a wheel that rolls, or a tall rearing final with horn antennae); a rock-plated serpent; a frost moth larva.',
    'Never purple; the final stays low and long, never reared upright; legs in a few clear pairs, never a fringe.',
    'The body always shows separate plates and leg pairs, never a smooth tube.',
  ],
  nameNotes:
    'Drip (venom drip) + -poda (feet); drip + rime (frost); drip/rime + lash. Shared sound: "drip/dri".',
  alternates: ['Rimepede', 'Frostfang'],
  lore: 'Ice-cave pilgrims listen for a dry tick on the ice: a Drimelash counts its legs before it strikes.',
};
