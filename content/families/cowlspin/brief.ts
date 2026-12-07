import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cowlspin'),
  version: 2,
  concept:
    'A whip scorpion of the mangrove pools: a low, flat, segmented body under a hood-like carapace with a pale crescent, big spiny palps raised before the face, long feeler legs and a thin whip tail.',
  inspiration: [
    'whip scorpions (vinegaroons): thick spiny pedipalps, a first leg pair used as feelers, a long thin whip and a sharp vinegar spray when threatened',
    'a monk’s hooded cowl drawn forward over the face',
    'the thin crescent of a new moon over dark water',
  ],
  catalog: {
    kind: 'shared',
    home: 'tidewater',
    tier: 6,
    regions: ['tidewater', 'terrace', 'starwell', 'fjord', 'canopy', 'first-wilds'],
  },
  habitats: ['mangrove pools', 'still water under stilt towns'],
  plan: 'arachnid',
  motion:
    'breathe idle with the feeler legs tapping the water film; pounce attack (Cowlfang rears and lunges, palps first)',
  typeLogic:
    'Dark: a night hunter of the pool edges, near-black wine under a pale hood crescent; it sprays its sour mist in the dark and seizes with hooked spiny palps.',
  palette: { base: '#3B2443', second: '#EFE4CC', accent: '#D24C9C', extra: '#7D5E8C' },
  typeCueSlot: 'base',
  shapeCues: {
    dark: 'a near-black body under a hood with a pale crescent, hooked magenta-tipped palp spines',
  },
  hook: 'big spiny palps raised before the face, tipped with magenta hooks, and a long thin whip tail',
  anchors: [
    'a pale ivory crescent on the hood-like carapace',
    'thick spiny palps raised before the face with magenta hooks and spines',
    'a long thin whip tail and long feeler legs reaching forward',
    'six walking legs with ivory bands, a segmented flat abdomen',
  ],
  eyes: 'keen, two, set on the front of the hood under the crescent; no brows',
  stages: [
    {
      formId: formId('cowlspin'),
      name: 'Cowlspin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark'],
      change:
        'base: low and flat on six splayed legs, feeler legs probing forward, spiny palps raised and folded before the face, the whip tail trailing up behind',
      anatomy: ['legs', 'claws', 'tail'],
    },
    {
      formId: formId('cowlfang'),
      name: 'Cowlfang',
      stage: 2,
      from: formId('cowlspin'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change:
        'rears up on its hind legs in the spray-threat pose: palps flung up and open wide, a front leg lifted, the whip arched high behind (posture change)',
      anatomy: ['legs', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the scorpion line has a thick segmented tail with a sting and pincers; this one has a thread-thin whip, no sting and hooked spiny palps.',
    'Archetypes avoided: a purple scorpion with a hooked tail; a striped yellow-and-black orb weaver; a hairy brown tarantula.',
    'Keep the colours near-black wine with an ivory crescent: no red hourglass, no web held as a prop.',
  ],
  nameNotes:
    'Cowl (hood) + spin; cowl + fang. The hood names both stages. "-spin" no longer fits a whip scorpion that spins no silk; kept per the no-rename rule.',
  alternates: ['Hoodrift', 'Monkspin'],
  lore: 'Barge children say a Cowlspin under the pier counts every footstep with its feelers; by the hundredth it knows you, and the air smells of vinegar.',
};
