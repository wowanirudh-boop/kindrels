import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('twigjab'),
  version: 1,
  concept:
    'A brawling leaf-green mantis whose grasping forelegs end in heavy hammer-heel clubs, held up in a boxer’s guard. In the Iron Capital canals it can instead grow into a flat water-scorpion ambusher that breathes through a short two-filament siphon.',
  inspiration: [
    'praying mantises (raised thorax, triangular head, folded raptorial forelegs, wing covers)',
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
  motion: 'sway idle (bobbing on its guard); strike attack',
  typeLogic:
    'Bug: a mantis with segmented abdomen, compound eyes and jointed legs. Fighting: it boxes, punching with club-tipped forelegs held up in a guard. The canal branch turns to water and normal: a plain, patient pond ambusher with paddle legs and a snorkel.',
  palette: { base: '#7DAA48', second: '#EDE6B0', accent: '#D04A35', extra: '#3E5A2A' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'segmented banded abdomen, jointed legs with tarsal hooks, big compound eyes, antennae',
    fighting: 'two heavy hammer clubs with rust strike faces held up in a boxer’s guard',
    water: 'flat leaf-shaped body, paddle-shaped legs and a long curved breathing snorkel',
  },
  hook: 'raptorial forelegs whose last segment swells into a green hammer club with a rust strike face and a hooked spine, held up in a guard',
  anchors: [
    'leaf-green body with cream bands and a cream face',
    'triangular mantis head with big compound eyes and antennae',
    'raptorial forelegs ending in swollen hammer clubs with rust strike faces',
  ],
  eyes: 'compound eyes with red irises; a cream face with small mandibles',
  stages: [
    {
      formId: formId('twigjab'),
      name: 'Twigjab',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug', 'fighting'],
      change:
        'base: a wingless upright nymph with a big head, a short upturned abdomen, wing buds and two small hammer clubs up in a guard',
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
        'taller and longer, bigger clubs; adds wings, held half-raised in a threat display (cream hind wing fanned behind leaf-green covers)',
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
      change: 'a heavy armoured thorax of shingled plates and huge clubs; the guard drops into a crouch',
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
        'a canal water-scorpion form: a flat leaf-shaped body, paddle-shaped middle and hind legs, a short segmented two-filament breathing siphon; the forelegs stay raptorial with small hammer clubs',
      anatomy: ['legs', 'claws', 'jaws', 'tail'],
      branchNote: 'Iron Capital only (regional branch): evolves while living in the canal water.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: other mantid-plan families (check stage-1 overlap); Glasstorm (upright, long arms) is not an insect.',
    'Archetypes avoided: a green mantis with scythe blades for arms; a crustacean with boxing claws; a stick insect. Here the last foreleg segment is a swollen green hammer heel with a rust strike face and a spine, never blades, pincers or glove-like balls.',
  ],
  nameNotes: 'Twig + jab; twig + brawl; twig + maul; twig + wader. All share the Twig- prefix.',
  alternates: ['Twigpunch', 'Knucklemantis', 'Twigsnorkel'],
  lore: 'Canal workers hear a Twigjab before they see it: a sharp crack in the reeds, and a snail shell split clean in two.',
};
