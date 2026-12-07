import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('oastchick'),
  version: 2,
  concept:
    'A soot-dark running lizard of the kilns that sprints on its hind legs like a basilisk lizard; its head crest and back sail glow like banked kiln coals, a dark crust around an ember-red glow with a coal-yellow core.',
  inspiration: [
    'basilisk lizards: a hatchling on all fours, adults that sprint upright on their hind legs, a tall head crest and a back sail on spine rays',
    'oast houses and brick kilns: the hooked cowl on the roof, soot-blackened brick and coals glowing through the crust',
    'fired clay: the terracotta of the belly',
  ],
  catalog: {
    kind: 'shared',
    home: 'canopy',
    tier: 6,
    regions: ['tidewater', 'starwell', 'fjord', 'canopy', 'sky-shelf', 'first-wilds'],
  },
  habitats: [
    'rainforest floor under the canopy',
    'step-pyramid terraces',
    'caldera lava tubes',
    'mangrove river mouth',
    'coastal scrub (tidewater)',
    'high meadows (sky-shelf)',
    'old-growth forest (first-wilds)',
  ],
  plan: 'theropod',
  motion: 'bobbing hatchling, then a breathing stance; pounce, a sprint lunge, then slam (Oastvolt strikes)',
  typeLogic:
    'Fire: the crest and sail store heat like banked kiln coals and glow brighter as the lizard grows. The storm branch keeps the lizard but its sail turns jagged and crackles with charge, so it becomes Electric.',
  palette: { base: '#3F302C', second: '#C8693E', accent: '#FF5A1F', extra: '#FFC23D' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'a hooked cowl crest and a scalloped sail, each a dark crust rim around an ember-red glow with a coal-yellow core',
    electric:
      'a forked, jagged crest and a zigzag-edged sail glowing electric yellow with a white-hot core, on slate',
  },
  hook: 'the glowing crest: a coal nub, then a hooked cowl crest, then a great cowl crest over a high coal-glowing sail',
  anchors: [
    'soot-dark kiln-brick hide with a fired-clay terracotta belly and jaw band',
    'a long lizard head with a long mouth line; ember-red irises',
    'long hind legs with long-toed soles and terracotta claws; slim clawed arms; a long tail',
  ],
  eyes: 'round on the hatchling, then keen with ember irises (stern on Oastvolt)',
  stages: [
    {
      formId: formId('oastchick'),
      name: 'Oastchick',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire'],
      change:
        'base: a hatchling lizard on all fours with its head raised and tail curled, a small glowing crest nub on the back of its head',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('oastrunner'),
      name: 'Oastrunner',
      stage: 2,
      from: formId('oastchick'),
      cls: 'm',
      scale: 1,
      types: ['fire'],
      change:
        'rises onto its hind legs in a low, long sprint, tail held straight out; the nub grows into a hooked cowl crest, and a low glowing sail rises along the back',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('oastcrown'),
      name: 'Oastcrown',
      stage: 3,
      from: formId('oastrunner'),
      cls: 'l',
      scale: 1,
      types: ['fire'],
      change:
        'a tall upright adult standing on its hind legs with the tail as a prop; the crest becomes a great cowl and the sail rises high, glowing like a kiln mouth',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('oastvolt'),
      name: 'Oastvolt',
      stage: 3,
      from: formId('oastrunner'),
      cls: 'l',
      scale: 1,
      types: ['electric'],
      change:
        'the same adult on slate hide, crouched to spring with its tail coiled high; the crest forks and the sail turns jagged, crackling electric yellow with a spark-white core',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote:
        'Regional branch (catalog slot ca-rb-02): reached only in Canopy Ruins when Oastrunner levels up during a thunderstorm while standing at a ruin.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Brewdash line (crested lizard running upright with a back sail): Oastchick is soot-dark with a terracotta belly, its crest is a hooked cowl and its sail a smooth scalloped arch with a glowing core inside a dark rim; Brewdash is teal with a cream belly and orange flame-tipped spikes. Rakulit (terracotta kiln lizard) is low, cream-glazed and has chimney vents, no sail.',
    'Archetypes avoided: an orange fluffy fire chick that grows into a kicking fighter bird (no feathers, no beak, no plumage at all); an orange lizard with a flame on its tail tip (the tail never burns; the hide is dark).',
    'The glow stays inside the crest and sail; no flames on the body, tail or limbs.',
  ],
  nameNotes:
    'Catalog slot sh-3-24; form slots sh-3-24-a (Oastchick), sh-3-24-b (Oastrunner), sh-3-24-c (Oastcrown), branch ca-rb-02 (Oastvolt). Oast (a kiln for drying hops) + chick; runner; crown (the crest); volt. "Chick" no longer fits a lizard hatchling: proposed renames for the base form are Oasthatch or Oastkin (owner decision; ids unchanged).',
  alternates: ['Oasthatch', 'Oastkin'],
  lore: 'Kiln villagers bank their fires with clay a sleeping Oastcrown has warmed under its sail.',
};
