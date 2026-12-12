import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('threnwhelp'),
  version: 1,
  concept:
    'A mourning ghost dragon of old battlefields: a pale-ribbed lavender drake with tattered veil wings and a tail that thins into smoke, keeping watch with lantern eyes where the fallen lie.',
  inspiration: [
    'bat and pterosaur wing membranes (finger bones, torn trailing edges)',
    'mourning veils and funeral lanterns',
    'battlefield mist at dusk and old memorial stones',
  ],
  catalog: {
    kind: 'shared',
    home: 'iron-capital',
    tier: 8,
    regions: [
      'tidewater',
      'terrace',
      'starwell',
      'fjord',
      'canopy',
      'sky-shelf',
      'iron-capital',
      'first-wilds',
    ],
  },
  habitats: [
    'old battlefields and memorial fields',
    'ruined forts',
    'misty moors at dusk',
    'Iron Capital war memorials',
  ],
  plan: 'drake',
  motion: 'breathes slowly with the wings rising and the wisp drifting; swoops',
  typeLogic:
    'Dragon: a true four-legged winged drake with claws, horns and jaws. Ghost: the wings are torn veils, the ribs show as pale seams, the tail thins into smoke and the eyes glow like grave lanterns.',
  palette: { base: '#6E64B0', second: '#E6E2F5', accent: '#6FE0C8', extra: '#2C2850' },
  typeCueSlot: 'accent',
  shapeCues: {
    dragon: 'four clawed legs, a drake neck and muzzle, membrane wings with finger bones; horns on the adult',
    ghost:
      'pale torn veil wings with scalloped, notched edges, a tail thinning into smoke curls, glowing lantern eyes',
  },
  hook: 'tattered pale veil wings with teal-glowing finger bones and torn, notched hems',
  anchors: [
    'lavender hide with a pale ribbed chest plate',
    'a smoky wisp tail ending in pale curls',
    'teal lantern eyes and a frill of soft spines behind the head',
  ],
  eyes: 'glow eyes with a teal lantern core, two, set on the side of the head',
  stages: [
    {
      formId: formId('threnwhelp'),
      name: 'Threnwhelp',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dragon', 'ghost'],
      change:
        'base: a whelp sitting up on its haunches, with a big head, short neck, one half-raised pair of small torn wings and a wisp tail curled on the ground',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('threnhowl'),
      name: 'Threnhowl',
      stage: 2,
      from: formId('threnwhelp'),
      cls: 'm',
      scale: 1,
      types: ['dragon', 'ghost'],
      change: 'A developing crest and the emerging markings of Threndrake',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('threndrake'),
      name: 'Threndrake',
      stage: 3,
      from: formId('threnhowl'),
      cls: 'xl',
      scale: 1,
      types: ['dragon', 'ghost'],
      change:
        'rears up on its hind legs with the forelegs clawing the air, a long S-curved neck and great veil wings spread wide; swept-back dark horns appear',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
      branchNote: 'Suggested condition: level up at night at a memorial site.',
    },
  ],
  lookAlikeWatch: [
    'Never flat tent wings: every wing has finger bones, scalloped trailing edges and torn notches.',
    'Nearest roster forms: Raydrake and Vaultmanta (winged dragons) - Threndrake is lavender with pale veil wings and a smoke tail, not a teal ray body.',
    'Archetypes avoided: a skeletal undead dragon (no exposed skull or bones as decoration); a grey ghost wyvern with a chain.',
  ],
  nameNotes: 'Threnody (a song of mourning) + whelp; thren- + drake.',
  alternates: ['Threnwing', 'Threnmourn'],
  lore: 'On the old battlefields people leave a lamp lit on the night of remembrance; by morning a Threnwhelp has curled up beside it.',
};
