// Catalog slot: sh-3-12; forms: holsnout=sh-3-12-a, holburrow=sh-3-12-b, holdelver=sh-3-12-c
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('holsnout'),
  version: 1,
  concept:
    'A star-nosed mole that tunnels for fallen star-stones: a radial ring of pink nose tentacles that grows each stage, huge spade forepaws, velvet violet fur flecked with pale stars.',
  inspiration: [
    'star-nosed mole: the fleshy ring of nose rays, spade forepaws turned outward, velvet fur',
    'meteorite hunters and orbit diagrams: stones circling a body on a ring',
  ],
  catalog: {
    kind: 'shared',
    home: 'starwell',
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
  habitats: ['soft sand under meteor fields', 'burrows below the observatory', 'riverbank silt'],
  plan: 'quadruped',
  motion: 'breathes with the nose rays twitching; lunges forward nose first',
  typeLogic:
    'Astra for the star-shaped nose and the pale star flecks in its night-violet fur, and the orbiting star-stones of the final; Terra for a digger that lives in the ground.',
  palette: { base: '#5A4E86', second: '#E99AB2', accent: '#C99A55', extra: '#EEE8FF' },
  typeCueSlot: 'base',
  shapeCues: {
    astra: 'a radial star of nose rays; pale dot clusters in indigo-violet fur; stones on an orbit ring',
    terra: 'a low, flat-bellied digger on broad spade paws',
  },
  hook: 'a radial ring of pink nose rays at the tip of the snout, more and longer rays each stage',
  anchors: [
    'velvet dusky-violet fur with pale star flecks',
    'huge pink spade forepaws with ochre claws',
    'tiny bead eyes, no visible ears',
    'short thick tail',
  ],
  eyes: 'bead: tiny and dark, half hidden in the fur, set just behind the snout',
  stages: [
    {
      formId: formId('holsnout'),
      name: 'Holsnout',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['astra', 'terra'],
      change:
        'base: a round-headed pup sniffing upward, a small seven-ray star nose at the snout tip, spade paws tucked',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('holburrow'),
      name: 'Holburrow',
      stage: 2,
      from: formId('holsnout'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'terra'],
      change:
        'nose down into a small mound of dug earth with nine rays; a longer body with a high rump; one spade forepaw raised mid-dig',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('holdelver'),
      name: 'Holdelver',
      stage: 3,
      from: formId('holburrow'),
      cls: 'l',
      scale: 1,
      types: ['astra', 'terra'],
      change:
        'a heavy, hunched badger-sized burrower with a high back, eleven long rays and a ring of orbiting ochre star-stones',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Hailcub is also a digger with claws; Holsnout stays low, violet and earless, and its read is the pink star nose.',
    'Archetypes avoided: a mole with a drill nose; a ground mole with a pink nose ball; any desert snake with a funnel.',
    'The stones orbit on their own ring above the back, never resting on it like a load.',
  ],
  nameNotes: 'Hole + snout; hole + burrow; hole + delver. Shared sound: "hol-" for the burrow.',
  alternates: ['Starmole', 'Rayburrow'],
  lore: 'A Holdelver can smell a fallen star through ten feet of sand.',
};
