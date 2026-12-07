import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('oastchick'),
  version: 3,
  concept:
    'A beaked, egg-brooding dinosaur of the kilns, built like an oviraptor: scaly soot-dark hide with no feathers, a toothless parrot beak, long grasping three-fingered hands, a long stiff tail and long running legs for a sprint. On its crown stands a tall hollow casque shaped like an oast-house cowl that vents embers, and it broods its clutch on a nest of kiln-hot coals.',
  inspiration: [
    'oviraptorid dinosaurs: toothless parrot-like beaks, tall hollow head crests, long three-fingered hands, and adults found brooding their clutches with arms spread over the nest',
    'oast houses: the tall roof cowl that turns its open vent away from the wind and lets out the heat of the kiln',
    'brick kilns: soot-blackened brick, fired terracotta, coals glowing in the firebox',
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
    'Fire: the hollow casque is a chimney cowl that vents the heat of its body as embers, and it keeps its eggs warm on a nest of kiln-hot coals. The storm branch keeps the dinosaur, but its casque forks and crackles with charge instead of embers, so it becomes Electric.',
  palette: { base: '#3F302C', second: '#C8693E', accent: '#FF5A1F', extra: '#FFC23D' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'a terracotta cowl casque hooded back to a glowing vent, with teardrop embers rising from it; glowing coal-eggs on the final',
    electric:
      'a forked, jagged casque with zigzag yellow and white sparks crackling around it, on slate hide',
  },
  hook: 'the cowl casque: a small terracotta bump, then a hooded cowl venting embers, then a tall venting cowl over a nest of glowing coal-eggs',
  anchors: [
    'soot-dark scaly hide with a fired-clay terracotta belly; no feathers or fluff anywhere',
    'a short deep head with a toothless hooked terracotta parrot beak; ember-red irises',
    'long three-fingered grasping hands with terracotta claws, long running legs with long-toed soles, a long stiff tail',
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
        'base: a scaly, long-tailed hatchling crouched beside the half eggshell it came out of, with a small terracotta casque bump on its crown',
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
        'stretches into a long, level sprinter with its neck forward and stiff tail straight out; the bump grows into a hooded cowl casque venting embers',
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
        'a tall adult standing over a low ring of glowing coal-eggs with its long arms spread to shield them; the cowl casque grows tall and vents embers',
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
        'the adult on slate hide, crouched to spring with its tail raised; the casque forks into jagged prongs crackling with yellow-white sparks',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote:
        'Regional branch (catalog slot ca-rb-02): reached only in Canopy Ruins when Oastrunner levels up during a thunderstorm while standing at a ruin.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Forgling line (cassowary with a brass casque): Oastchick is a scaly dinosaur with no feathers or plumage, three-fingered hands and a hooked parrot beak; its casque is a terracotta hooded cowl venting embers, never a straight bevelled brass blade, and its colours are soot and terracotta, not slate, blue and brass. Ruckspur line (small orange kicking dinosaur with glowing shin spurs): Oastchick is soot-dark, beaked, with no spurs; its fire is in the casque only.',
    'Roster: Brewdash line (crested lizard with a back sail): Oastchick has no sail and no lizard snout.',
    'Archetypes avoided: an orange fluffy fire chick that grows into a kicking fighter bird (no feathers, no fluff, the hatchling is scaly and long-tailed); an orange lizard with a flame on its tail tip (the tail never burns); a crested duck-billed dinosaur (the beak is short, deep and hooked; the casque is a hooded cowl with a vent).',
  ],
  nameNotes:
    'Catalog slot sh-3-24; form slots sh-3-24-a (Oastchick), sh-3-24-b (Oastrunner), sh-3-24-c (Oastcrown), branch ca-rb-02 (Oastvolt). Oast (a kiln for drying hops, whose roof cowl the casque copies) + chick; runner; crown (the tall cowl casque); volt. "Chick" reads as a fluffy bird; proposed renames for the base form are Oasthatch or Oastkin (owner decision; ids unchanged).',
  alternates: ['Oasthatch', 'Oastkin'],
  lore: 'Kiln villagers leave their cooling firebox coals for the Oastcrowns, which roll them into a ring and brood their eggs on them through the winter.',
};
