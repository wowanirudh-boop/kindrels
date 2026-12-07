import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('oastchick'),
  version: 1,
  concept:
    'A flightless cassowary-like bird whose casque is a smouldering kiln coal, growing from a nub on a striped chick to a tall glowing crown.',
  inspiration: [
    'cassowary: casque, hair-like plumage, bare wing quills and a dagger inner-toe claw',
    'brick kilns and drying oasts with a glowing fire mouth',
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
  motion: 'bobbing chick, then a breathing stance; pounce, lunge, then slam (Oastvolt strikes)',
  typeLogic:
    'Fire: the casque stores heat like a kiln coal and glows brighter as the bird grows. The storm branch keeps the bird but turns the casque into a lightning rod, so it becomes Electric.',
  palette: { base: '#F08A2C', second: '#2E2628', accent: '#FFC83D', extra: '#D8322A' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'a teardrop casque swept back to a flame point, in kiln gold over ember-orange plumage',
    electric: 'a forked zigzag lightning-rod crest in electric cyan, with blue wattles',
  },
  hook: 'the casque: a nub, then a flame-swept ember crest, then a tall glowing kiln-coal crown',
  anchors: [
    'ember-orange hair-like plume locks in layers, with charcoal tips hanging below as a shaggy fringe',
    'a long bare-skin neck in the accent colour with a plume collar (from stage 2)',
    'charcoal dagger beak; feathered drumsticks with a knee fringe over jointed scaly charcoal shanks',
    'gold claws on three-toed feet',
  ],
  eyes: 'round (chick) then keen with gold irises; a long gape seam along the beak',
  stages: [
    {
      formId: formId('oastchick'),
      name: 'Oastchick',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire'],
      change: 'base: a round downy chick with charcoal stripes and a stubby casque nub',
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
        'loses the stripes, stretches into a running stride with a long neck; the casque sweeps back; adds red dangling wattles',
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
        'a heavy upright adult with a tall glowing casque and a dagger inner-toe claw; adds black quill plumes over the rump and flank',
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
        'the same heavy adult, but the casque splits into a forked lightning-rod crest and the wattles turn crackling blue',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote:
        'Regional branch (catalog slot ca-rb-02): reached only in Canopy Ruins when Oastrunner levels up during a thunderstorm while standing at a ruin.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other flightless birds; the casque is the only head ornament in the line (no crests of feathers, no horns).',
    'Archetypes avoided: a fire chick that grows into a kicking fighter bird with a feathered mane; a running ostrich with two heads; a flaming-maned horse.',
    'Stays a heavy, plumed ground bird on thick legs: no arms, no flame tail, no fire mane.',
  ],
  nameNotes:
    'Catalog slot sh-3-24; form slots sh-3-24-a (Oastchick), sh-3-24-b (Oastrunner), sh-3-24-c (Oastcrown), branch ca-rb-02 (Oastvolt). Oast (a kiln for drying hops) + chick; runner; crown (the casque); volt.',
  alternates: ['Oastling', 'Ovencrest'],
  lore: 'Ruin villagers bank their cooking fires with a coal an Oastcrown has shed from its casque.',
};
