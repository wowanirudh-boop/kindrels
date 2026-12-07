import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cymbolt'),
  version: 1,
  concept:
    'A storm drake that roosts on the tidal lighthouse: royal-blue scales, swept horns and triangular back plates, and bat-boned wing membranes veined with forked yellow lightning; the adult rears up under wide-spread wings with long swept horns and a lightning-webbed cheek frill.',
  inspiration: [
    'flying lizards (gliding dragons) and the finger-boned wings of bats',
    'anvil-shaped thunderheads and forked lightning over a flat delta',
  ],
  catalog: {
    kind: 'shared',
    home: 'tidewater',
    tier: 3,
    regions: ['tidewater', 'starwell', 'first-wilds'],
  },
  habitats: ['the tidal lighthouse gallery', 'storm-lashed headlands', 'high open plains before a storm'],
  plan: 'drake',
  motion: 'breathe idle with the wings half-lifted and a slow tail sway; swoop attack',
  typeLogic:
    'Dragon: horns and triangular back plates on a deep royal-blue body. Electric: forked zigzag veins of yellow light run through the wing membranes and, on the adult, through the webbed cheek frill.',
  palette: { base: '#2F45A8', second: '#D9DFF6', accent: '#FFD23A', extra: '#8F98D6' },
  typeCueSlot: 'base',
  shapeCues: {
    dragon: 'swept-back horns and triangular back plates down the spine',
    electric: 'forked zigzag lightning veins between the wing bones, sharp spark-tipped plates',
  },
  hook: 'bat-boned storm-grey wing membranes veined with forked yellow lightning',
  anchors: [
    'pale swept-back horns',
    'yellow triangular back plates down the spine',
    'pale periwinkle throat and belly',
  ],
  eyes: 'keen with a yellow iris, two, set forward on a short snout',
  stages: [
    {
      formId: formId('cymbolt'),
      name: 'Cymbolt',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dragon', 'electric'],
      change:
        'base: a chubby hatchling on four clawed legs with stubby horns and two small lightning-veined wings held up',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('cymbastorm'),
      name: 'Cymbastorm',
      stage: 2,
      from: formId('cymbolt'),
      cls: 'l',
      scale: 1,
      types: ['dragon', 'electric'],
      change:
        'a long-necked drake rearing on its hind legs with wide wings; neck raised and wings spread high and wide over a longer tail; adds a short webbed storm frill behind the cheeks, below longer swept horns (new feature)',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the Raydrake (teal ray with one broad wing) and Claydrake (horned mudskipper); Cymbolt is a four-legged winged lizard with finger-boned wings and yellow veins.',
    'Archetypes avoided: an orange winged fire lizard with a flame at the tail tip; a blue sky serpent with cloud-puff wings; a yellow electric mouse. No flame or spark on the tail tip, no cloud puffs for wings.',
    'The lightning sits inside the membranes as veins, never as a sticker or a bolt held like an object.',
  ],
  nameNotes: 'Cymb- (cymbal crash, thunder) + bolt; cymbal + storm. Shared sound: "cymb".',
  alternates: ['Thundrake', 'Clashwing'],
  lore: 'Lighthouse keepers say the lamp is never lit on nights a Cymbastorm spreads its wings over the gallery, because the sky lights the sea for it.',
};
