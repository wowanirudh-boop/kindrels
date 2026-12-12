import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('draftkite'),
  version: 1,
  concept:
    'A high-pass kite dragon: a long, low, sky-blue drake whose wings are diamond kites stretched taut on two spars, and whose long tail carries gold bows like a kite string and ends in a sharp vane.',
  inspiration: [
    'festival fighting kites with bowed spars, taut panels and tasselled tails',
    'gliding reptiles that spread skin on long ribs or fingers to ride the wind',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['the high pass', 'windy ridge tops above the terraces'],
  plan: 'drake',
  motion: 'slow breathe with the sails trembling in the wind; swoop attack',
  typeLogic:
    'Dragon: an old, proud wind-dragon of the passes; the swept-back gold horns and the gold bows on the tail carry the cue.',
  palette: { base: '#4F8BCB', second: '#DDEEF7', accent: '#F2B33D', extra: '#22325E' },
  typeCueSlot: 'accent',
  shapeCues: {
    dragon: 'swept-back gold horns, long-snouted head and a sharp diamond tail vane',
  },
  hook: 'diamond kite wings: straight-edged sky-blue sails on a long spar and a cross spar, one panel dyed gold and one sky-white, a wrist claw at the leading corner',
  anchors: [
    'sky-blue hide with a pale sky-white belly; a long, low body on four splayed legs',
    'diamond kite wings with straight edges and two dark spars, one gold and one white panel',
    'a long tail rising behind with gold bows along it and a sharp night-blue diamond vane',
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
        'base: a slim young drake, long and low on short splayed legs, big-headed, one diamond kite per side leaning back over its back, and a single diamond tail vane',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('driftkite'),
      name: 'Updraftail',
      stage: 2,
      from: formId('draftkite'),
      cls: 'm',
      scale: 1,
      types: ['dragon'],
      change: 'A developing crest and the emerging markings of Draftwyrm',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('draftwyrm'),
      name: 'Draftwyrm',
      stage: 3,
      from: formId('driftkite'),
      cls: 'l',
      scale: 1,
      types: ['dragon'],
      change:
        'big and deep-chested, standing tall on all four legs with the long neck held high; both kites spread wide, a small third kite rises at the hips, a gold nose horn and a spined night-blue crest grow, and the tail ends in two vanes',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Raydrake and Vaultmanta (teal ray dragons with fin wings); keep the diamond kites, the gold-and-white panels and the bowed tail as the read.',
    'Archetypes avoided: a red or orange upright fire-lizard with bat wings, a cream belly and a flame on its tail; a blue dragon with red crescent wings; a blue-and-red sky serpent; a dragon with flower or cloud-puff wings.',
    'Always on four legs, never reared up; the wings are straight-edged diamonds, never bat wings with fingers and scallops; the tail ends in a sharp vane, never a tuft.',
  ],
  nameNotes: 'Draft (an updraught) + kite; draft + wyrm. Shared morpheme "Draft-" carries the line.',
  alternates: ['Passkite', 'Sailwyrm'],
  lore: 'On festival days the children of the pass fly sky-blue kites, and the Draftkites come down to race them.',
};
