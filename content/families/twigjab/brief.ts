import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('twigjab'),
  version: 3,
  concept:
    "A brawling twig mantis, a lichen olive-grey stick mottled with pale lichen, whose folded grasping forelegs swell at the knuckle into long knotted-wood clubs with rust strike faces, bound with rust wraps and held up in a boxer's guard under a scarred brow. Grown, it rears with its spined clubs raised overhead and flashes a rust hindwing. In the Iron Capital canals it can instead grow into a flat water-scorpion ambusher that breathes through a two-filament siphon.",
  inspiration: [
    'stick and twig mantises (a long body in bark and lichen colours, short or hidden wings) and their startle display, a bright hindwing flashed open',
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
    'Bug: a mantis with a segmented twig abdomen, compound eyes and long jointed legs. Fighting: it boxes, a fighting stance with knotted club fists raised in a guard, rust wraps on the forearms and a heavy scarred brow. The canal branch turns to water and normal: a plain, patient pond ambusher with paddle legs and a snorkel.',
  palette: { base: '#7E8462', second: '#D6DDB5', accent: '#CC4F2A', extra: '#33291F' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'a segmented twig abdomen, long jointed legs with high knees and tarsal hooks, big compound eyes',
    fighting:
      'two heavy knotted-wood club knuckles with rust strike faces held in a guard, rust wraps on the forearms, a scarred brow',
    water: 'flat leaf-shaped body, paddle-shaped legs and a long curved breathing snorkel',
  },
  hook: "folded twig forelegs whose knuckle swells into a long knotted-wood club with a rust strike face, held in a boxer's guard",
  anchors: [
    'a lichen olive-grey twig body with a pale lichen belly and mottling, thicker in the thorax',
    'a wedge-shaped head with big rust compound eyes, a lichen face plate and a scarred brow',
    'folded raptorial forelegs with rust wraps, the knuckles swollen into long knotted-wood clubs with rust strike faces',
  ],
  eyes: 'compound eyes with rust irises under a heavy scarred brow; a lichen face plate with small dark mandibles',
  stages: [
    {
      formId: formId('twigjab'),
      name: 'Twigjab',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug', 'fighting'],
      change:
        'base: a small wingless big-headed nymph on high-kneed legs, its abdomen curled up over its back, two small wrapped club fists held up in a guard',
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
        "longer: the abdomen lies level like a twig, the thicker fore-body rears steeply with bigger wrapped clubs high in a boxer's guard, and short wing pads lie flat on the back",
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
        'long and low with a thick thorny thorax; huge spined clubs are raised high over the head, strike faces down, and the lichen forewing lifts to flash a rust hindwing behind it',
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
        'a canal water-scorpion form: a flat muddy olive oval body, a paddle-shaped hind leg, a segmented two-filament breathing siphon; the forelegs stay raptorial with small clubs folded in front of the chest',
      anatomy: ['legs', 'claws', 'jaws', 'tail'],
      branchNote: 'Iron Capital only (regional branch): evolves while living in the canal water.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Mortwig (a red-brown dead-leaf mantis with purple eyes, upright, leaf wings spread behind) is the 48 px risk: Twigjab stays lichen olive-grey, long and low behind, with long olive club knuckles and rust eyes. Knotnymph and Bowreed are greener and carry leaves or reeds.',
    'Archetypes avoided: an upright green mantis with blade forearms and leaf-like wings; a crustacean with boxing claws. Here the body is held long and level behind a reared fore-body, the wings are pads or a rust flash, and the folded foreleg ends in a knotted-wood club, never blades or pincers.',
    'Catalog neighbours: Exojab and Rusefist (boxing mantises with clubs) are upright and rust-orange or crimson; Twigjab is olive-grey and long-bodied.',
  ],
  nameNotes:
    'Twig + jab; twig + brawl; twig + maul; twig + wader. All share the Twig- prefix, which now matches the stick-mantis body directly.',
  alternates: ['Twigpunch', 'Knucklemantis', 'Twigsnorkel'],
  lore: 'Canal workers hear a Twigjab before they see it: a sharp crack from a dead branch that was not there yesterday, and a snail shell split clean in two.',
};
