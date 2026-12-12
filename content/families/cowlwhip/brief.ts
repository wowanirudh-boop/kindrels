import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cowlwhip'),
  version: 3,
  concept:
    'A mahogany whip scorpion of the mangrove pools: a big hooded head-thorax with large eyes and a pale crescent, big spiny palps, six walking legs, two thin feelers reaching forward and one clean whip tail.',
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
    'Dark: a night hunter of the pool edges, mahogany red-brown under a pale hood crescent; it sprays its sour mist in the dark and seizes with hooked spiny palps.',
  palette: { base: '#9A4E34', second: '#F0E4C8', accent: '#2FA89C', extra: '#4E2418' },
  typeCueSlot: 'base',
  shapeCues: {
    dark: 'a mahogany body under a hood with a pale crescent, hooked teal-tipped palp spines, a sour mist at stage 2',
  },
  hook: 'a big hooded head with large eyes, big spiny palps tipped with teal hooks, and one long thin whip tail',
  anchors: [
    'a pale ivory crescent on the hood-like carapace',
    'thick spiny palps before the face with teal hooks and spines; chelicerae under the face',
    'one long thin whip tail and two thin feeler legs reaching forward',
    'six walking legs with ivory bands, a segmented flat abdomen',
  ],
  eyes: 'round and large, two with teal irises, set on the front of the hood under the crescent; no brows',
  stages: [
    {
      formId: formId('cowlwhip'),
      name: 'Cowlwhip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark'],
      change:
        'base: low and level on six splayed legs, thin feelers probing forward, spiny palps folded before the face, the whip trailing back and rising behind',
      anatomy: ['legs', 'claws', 'tail', 'jaws'],
    },
    {
      formId: formId('cowlash'),
      name: 'Cowlash',
      stage: 2,
      from: formId('cowlwhip'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change: 'A developing crest and the emerging markings of Cowlfang',
      anatomy: ['legs', 'claws', 'tail', 'jaws'],
    },
    {
      formId: formId('cowlfang'),
      name: 'Cowlfang',
      stage: 3,
      from: formId('cowlash'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change:
        'rears up on its hind legs in the spray-threat pose: palps flung up and open wide with bigger spines, the whip arched high over the back, an ivory sour mist bursting from the whip base (posture change, new feature)',
      anatomy: ['legs', 'claws', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the scorpion line has a thick segmented tail with a sting and pincers; this one has a thread-thin whip, no sting and hooked spiny palps.',
    'Archetypes avoided: a purple scorpion with a hooked tail; a striped yellow-and-black orb weaver; a hairy brown tarantula.',
    'Keep the colours mid mahogany with an ivory crescent and teal spines (not plum or purple: separates it from the plum look-alike group): no red hourglass, no web held as a prop.',
  ],
  nameNotes:
    'Cowl (hood) + spin; cowl + fang. The hood names both stages. "-spin" no longer fits a whip scorpion that spins no silk; kept per the no-rename rule.',
  alternates: ['Hoodrift', 'Monkspin'],
  lore: 'Barge children say a Cowlwhip under the pier counts every footstep with its feelers; by the hundredth it knows you, and the air smells of vinegar.',
};
