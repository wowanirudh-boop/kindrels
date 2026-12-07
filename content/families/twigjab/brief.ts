import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('twigjab'),
  version: 2,
  concept:
    'A brawling stick mantis, a thin bark-brown twig mottled with grey-green lichen that lies stretched along a branch, whose grasping forelegs end in heavy knotted-wood hammer clubs with rust strike faces. In the Iron Capital canals it can instead grow into a flat water-scorpion ambusher that breathes through a short two-filament siphon.',
  inspiration: [
    'stick and twig mantises (a very thin, long body, bark colours, short or hidden wings, lying flat along a twig)',
    'lichen-mottled bark and knotted wood',
    'smashing mantis shrimp (the club-like heel of the foreleg), set on an insect',
    'boxers’ high guard and jab',
    'water scorpions (flat body, breathing siphon, raptorial forelegs, paddling legs)',
  ],
  catalog: {
    kind: 'shared',
    home: 'iron-capital',
    tier: 4,
    regions: ['starwell', 'fjord', 'iron-capital', 'first-wilds'],
  },
  habitats: [
    'Iron Capital rooftop gardens and canal reeds',
    'First Wilds tall grass',
    'Fjord Isles heath',
    'Starwell oasis scrub',
  ],
  plan: 'mantid',
  motion: 'sway idle (rocking like a twig in the wind); strike attack (a hammer blow)',
  typeLogic:
    'Bug: a stick mantis with a segmented twig abdomen, compound eyes and long jointed legs. Fighting: it boxes, hammering with knotted club-tipped forelegs. The canal branch turns to water and normal: a plain, patient pond ambusher with paddle legs and a snorkel.',
  palette: { base: '#7A5A3C', second: '#A9B48C', accent: '#C4572E', extra: '#3E2C1E' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'a thin segmented twig abdomen, long jointed legs with high knees and tarsal hooks, big compound eyes',
    fighting: 'two heavy dark knotted-wood hammer clubs with rust strike faces',
    water: 'flat leaf-shaped body, paddle-shaped legs and a long curved breathing snorkel',
  },
  hook: 'thin twig forelegs whose last segment swells into a dark knotted-wood hammer club with a rust strike face and a hooked spine',
  anchors: [
    'a very thin bark-brown twig body mottled with lichen grey-green, held long and level',
    'a long wedge-shaped head with big compound eyes and a lichen face plate',
    'raptorial forelegs ending in dark knotted-wood hammer clubs with rust strike faces',
  ],
  eyes: 'compound eyes with rust irises; a lichen-green face plate with small mandibles',
  stages: [
    {
      formId: formId('twigjab'),
      name: 'Twigjab',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug', 'fighting'],
      change:
        'base: a small wingless twig nymph standing level on high-kneed legs, its thin abdomen tilted up like a snapped-off stick, two small clubs held low and forward',
      anatomy: ['legs', 'claws', 'jaws', 'hands'],
    },
    {
      formId: formId('twigbrawl'),
      name: 'Twigbrawl',
      stage: 2,
      from: formId('twigjab'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'fighting'],
      change:
        'longer and stretched out: the abdomen lies level like a twig, the fore-body rears steeply with bigger clubs up in a guard, and short bark wing pads lie flat on the back',
      anatomy: ['legs', 'claws', 'jaws', 'hands', 'wings'],
    },
    {
      formId: formId('twigmaul'),
      name: 'Twigmaul',
      stage: 3,
      from: formId('twigbrawl'),
      cls: 'l',
      scale: 1,
      types: ['bug', 'fighting'],
      change:
        'long and low along the branch with a knotted bark thorax; huge clubs are raised high over the head, strike faces down, ready to hammer',
      anatomy: ['legs', 'claws', 'jaws', 'hands', 'wings'],
    },
    {
      formId: formId('twigwader'),
      name: 'Twigwader',
      stage: 3,
      from: formId('twigbrawl'),
      cls: 'l',
      scale: 1,
      types: ['water', 'normal'],
      change:
        'a canal water-scorpion form: a flat muddy bark-brown oval body, paddle-shaped middle and hind legs, a short segmented two-filament breathing siphon; the forelegs stay raptorial with small hammer clubs',
      anatomy: ['legs', 'claws', 'jaws', 'tail'],
      branchNote: 'Iron Capital only (regional branch): evolves while living in the canal water.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: other mantid-plan families (check stage-1 overlap); Glasstorm (upright, long arms) is not an insect.',
    'Archetypes avoided: an upright green mantis with blade forearms and leaf-like wings; a crustacean with boxing claws. Here the body is a thin bark-brown twig held level, the wings are short bark pads or absent, and the last foreleg segment is a dark knotted-wood hammer with a rust strike face, never blades, pincers or glove-like balls.',
    'Catalog neighbours: Exojab and Rusefist (boxing mantises with clubs) are upright and padded or gold; Mortwig (dead-leaf mantis) and Bowreed (reed mantis) carry leaves or reed blades, not hammers.',
  ],
  nameNotes:
    'Twig + jab; twig + brawl; twig + maul; twig + wader. All share the Twig- prefix, which now matches the stick-mantis body directly.',
  alternates: ['Twigpunch', 'Knucklemantis', 'Twigsnorkel'],
  lore: 'Canal workers hear a Twigjab before they see it: a sharp crack from a dead branch that was not there yesterday, and a snail shell split clean in two.',
};
