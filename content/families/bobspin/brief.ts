import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bobspin'),
  version: 1,
  concept:
    'A whirligig beetle of the delta ponds: a glossy domed swimmer that sees above and below the water at once with eyes split in two, and spins tight circles on short fringed paddle legs; grown, it whips up a curling whirl of water behind it.',
  inspiration: [
    'whirligig beetles: glossy oval domes, eyes divided into an upper and a lower pair, short flattened paddle legs and long grasping forelegs',
    'eddies and whirlpools spun up behind a turning paddle',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['still delta ponds', 'mangrove pools', 'flooded catacomb cisterns'],
  plan: 'round',
  motion: 'bob idle (a little spin); pounce attack',
  typeLogic:
    'Water: a surface swimmer with paddle legs and, on the final, a curling whirl of water. Bug: a beetle with an elytra seam, pronotum, jointed grasping forelegs, mandibles and clubbed antennae.',
  palette: { base: '#2E6B4F', second: '#F0D77A', accent: '#74D4E6', extra: '#163828' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'flat fringed paddle legs, a smooth drop-shaped dome and a curling whirl of water',
    bug: 'paired jointed forelegs, a wing-case seam with striae, pronotum, mandibles and clubbed antennae',
  },
  hook: 'split eyes, one above and one below a ridge on the side of the head, on a glossy domed beetle',
  anchors: [
    'glossy dark-green dome with a wing-case seam and gold rim',
    'gold fringed paddle legs and long grasping forelegs',
    'two stacked eyes split by a ridge (above and below the waterline)',
  ],
  eyes: 'bead (glossy), two per side stacked one above the other, split by a ridge line; small mandibles below',
  stages: [
    {
      formId: formId('bobspin'),
      name: 'Bobspin',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['water', 'bug'],
      change: 'base: a short domed whirligig on fringed paddles, reaching forward with its grasping forelegs',
      anatomy: ['legs', 'jaws', 'shell'],
    },
    {
      formId: formId('bobwhirl'),
      name: 'Bobwhirl',
      stage: 2,
      from: formId('bobspin'),
      cls: 's',
      scale: 1,
      types: ['water', 'bug'],
      change:
        'a longer, lower streamlined dome with wider paddles; a curling whirl of water rises behind it as it spins',
      anatomy: ['legs', 'jaws', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Grovescarab (insect plan, standing beetle with raised wings) and Bindlebug (rolling woodlouse); Bobspin is low and domed on paddles with stacked eyes, never rolls and never raises its wings.',
    'Danger list: a dung beetle rolling a mud ball. Nothing is rolled: the round shape is the beetle itself, and the final carries water, not a ball.',
    'Archetypes avoided: a round ball with a face; a ladybird with spots; a turtle shell on legs.',
  ],
  nameNotes: 'Bob (it bobs on the surface) + spin; bob + whirl (the eddy it spins up).',
  alternates: ['Swirlgig', 'Pondspin'],
  lore: 'Children in the stilt towns count Bobspin circles on the cistern water to tell how long until the tide turns.',
};
