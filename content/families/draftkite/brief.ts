import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('draftkite'),
  version: 1,
  concept:
    'A high-pass kite dragon: crimson wing membranes stretched taut on long finger-struts like kite sails, and a very long tail ending in a tasselled fin.',
  inspiration: [
    'festival fighting kites with bowed spars, taut panels and tasselled tails',
    'gliding reptiles that spread skin on long ribs or fingers to ride the wind',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['the high pass', 'windy ridge tops above the terraces'],
  plan: 'drake',
  motion: 'slow breathe with the sails trembling in the wind; swoop attack',
  typeLogic:
    'Dragon: an old, proud wind-dragon of the passes; the swept-back gold horns and the gold tail tassels carry the cue.',
  palette: { base: '#CF3F5A', second: '#F4E2C8', accent: '#F2B33D', extra: '#5A2238' },
  typeCueSlot: 'accent',
  shapeCues: {
    dragon: 'swept-back gold horns, long-snouted head and a tasselled tail vane',
  },
  hook: 'raised kite-sail wings: an arm to a clawed wrist, long cream finger-struts fanning up and back, taut crimson panels (one dyed wine) with a scalloped trailing edge',
  anchors: [
    'crimson hide with a cream belly and throat',
    'long cream finger-struts fanning from a clawed wrist',
    'very long tail rising behind into a gold tasselled fin',
    'swept-back gold horns on a long-snouted head',
  ],
  eyes: 'keen gold-irised eyes, two, set high on the skull behind the snout',
  stages: [
    {
      formId: formId('draftkite'),
      name: 'Draftkite',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['dragon'],
      change:
        'base: a young drake crouched low on short legs, big-headed, one kite sail per side swept back over the tail, and a single diamond tail vane',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('draftwyrm'),
      name: 'Draftwyrm',
      stage: 2,
      from: formId('draftkite'),
      cls: 'l',
      scale: 1,
      types: ['dragon'],
      change:
        'reared up on its hind legs with the forelegs clawing the air; big and deep-chested with a long neck held high and both sails spread wide; a small second sail spreads at the hips, and the tail vane forks in two',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Raydrake and Vaultmanta (teal ray dragons with fin wings); keep the struts, the crimson and the tasselled tail as the read.',
    'Archetypes avoided: an orange fire-breathing lizard with a flame on its tail; a blue-and-red sky serpent; a dragon with a flower or cloud-puff wings.',
    'The struts end in sharp tips, never in scallops, so the wing reads as a kite, not a bat.',
  ],
  nameNotes: 'Draft (an updraught) + kite; draft + wyrm. Shared morpheme "Draft-" carries the line.',
  alternates: ['Passkite', 'Sailwyrm'],
  lore: 'On festival days the children of the pass fly crimson kites, and the Draftkites come down to race them.',
};
