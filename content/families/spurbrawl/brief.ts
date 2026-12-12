import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('spurbrawl'),
  version: 2,
  concept:
    'A platypus brawler of the lantern-barge docks: an upright, stocky, water-sleek cocoa body with a broad leathery bill, webbed forepaws whose webbing folds back over the knuckles like tape, a flat paddle tail it plants as a third foot, and violet venom spurs on its hind ankles that it lands with every kick.',
  inspiration: [
    'the platypus: a broad leathery bill, dense sleek fur, a flat paddle tail, webbing that folds back from the claws on land, and a venom spur on each hind ankle',
    'dockside wrestlers and stevedores who tape their knuckles and fight low and planted',
  ],
  catalog: { kind: 'shared', home: 'tidewater', tier: 2, regions: ['tidewater', 'iron-capital'] },
  habitats: [
    'the floating lantern-barge market',
    'dock pilings and mooring posts',
    'canal locks of the iron capital',
  ],
  plan: 'biped',
  motion:
    'sway idle, rocking on the planted foot and tail with the wrapped fists up; strike attack (a spur kick)',
  typeLogic:
    'Poison: violet venom spurs on both hind ankles, the one weapon it carries. Fighting: a planted wrestler’s stance on one foot and the tail, knuckles wrapped in folded webbing, one fist forward and one knee cocked for a kick.',
  palette: { base: '#5B3A26', second: '#E9D8B4', accent: '#A15CE8', extra: '#6E7B86' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison: 'curved violet spurs jutting back from the hind ankles',
    fighting:
      'wrapped fists held up in guard, a knee cocked for a kick, a wide planted base on one foot and the paddle tail',
  },
  hook: 'a broad leathery bill on a stocky cocoa wrestler, with violet venom spurs on its hind ankles',
  anchors: [
    'a broad, flat slate-grey bill with two nostril marks near the tip',
    'deep cocoa fur with a cream belly, and a flat cocoa paddle tail with a crosshatch of fine lines',
    'cream knuckle wraps of folded webbing on both fists, and violet spurs at the ankles',
  ],
  eyes: 'stern, small and set close above the root of the bill, with a pale cream iris',
  stages: [
    {
      formId: formId('spurkit'),
      name: 'Spurkit',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['poison', 'fighting'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['hands', 'legs', 'tail'],
    },
    {
      formId: formId('scuffclaw'),
      name: 'Scuffclaw',
      stage: 2,
      from: formId('spurkit'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'fighting'],
      change: 'A developing crest and the emerging markings of Spurbrawl',
      anatomy: ['hands', 'legs', 'tail'],
    },
    {
      formId: formId('spurbrawl'),
      name: 'Spurbrawl',
      stage: 3,
      from: formId('scuffclaw'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'fighting'],
      change:
        'single stage: a stocky upright platypus in a wrestler’s stance, one wrapped fist forward to punch, the near knee cocked to kick with its spur, balanced on one foot and the tail',
      anatomy: ['hands', 'legs', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the scaled boxer (Platefist) and the reef boxer shrimp (Clackfist); Spurbrawl is a furred, billed mammal with a paddle tail, no scales or shell. Against the beaver (Jamkit) and otter (Kelpcalf, Dipotter) families, the bill and ankle spurs, not the tail, identify it.',
    'Archetypes avoided: an upright poison frog or toad boxer with a throat sac and cheek glands (no amphibian features at all: no warts, no throat sac, no glands behind the eyes); a blue-black boxer with red gloves. The venom lives only in the ankle spurs.',
    'The knuckle wraps are its own folded webbing in cream bands, never gloves.',
  ],
  nameNotes:
    'Croak (the low grunt a platypus makes when cornered) + brawl. Single-stage form shared with the iron capital docks.',
  alternates: ['Spurbrawl', 'Billbrawn'],
  lore: 'Barge hands bet on Spurbrawl bouts but never stand on its kicking side; a spur graze leaves a leg aching for a week.',
};
