import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bobspin'),
  version: 2,
  concept:
    'A whirligig beetle of the delta ponds: a glossy oval swimmer that sees above and below the water at once with eyes split in two, and spins tight circles on short fringed paddle legs inside its own ripple rings; grown, its wing cases swell into a high glossy dome and its paddles into long fringed oars, a silver air bubble held under its wing cases.',
  inspiration: [
    'whirligig beetles: glossy oval domes, eyes divided into an upper and a lower pair, short flattened paddle legs and long grasping forelegs',
    'ripple rings spreading from a spinning swimmer; the air bubble a diving beetle carries under its wing cases',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['still delta ponds', 'mangrove pools', 'flooded catacomb cisterns'],
  plan: 'round',
  motion: 'bob idle (a little spin); pounce attack',
  typeLogic:
    'Water: a surface swimmer with paddle legs in its ripple rings and, on the final, long fringed oars and an air bubble. Bug: a beetle seen a little from above, with an elytra seam, pronotum, jointed grasping forelegs, mandibles and clubbed antennae.',
  palette: {
    base: '#2E6B4F',
    second: '#F0D77A',
    accent: '#74D4E6',
    extra: '#163828',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'flat fringed paddle legs (long oars on the final), ripple rings round the body and an air bubble',
    bug: 'paired jointed forelegs, a wing-case seam with striae, pronotum, mandibles and clubbed antennae',
  },
  hook: 'split eyes, one above and one below a ridge on the side of the head, on a glossy domed beetle',
  anchors: [
    'glossy dark-green oval wing cases with a seam down the middle and a gold rim',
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
      change:
        'base: an oval whirligig floating level in its ripple rings, seen a little from above, fringed paddles out to the sides and the grasping forelegs reaching down to the water',
      anatomy: ['legs', 'jaws', 'shell'],
    },
    {
      formId: formId('bobtwist'),
      name: 'Bobtwist',
      stage: 2,
      from: formId('bobspin'),
      cls: 's',
      scale: 1,
      types: ['water', 'bug'],
      change: 'A developing crest and the emerging markings of Bobwhirl',
      anatomy: ['legs', 'jaws', 'shell'],
    },
    {
      formId: formId('bobwhirl'),
      name: 'Bobwhirl',
      stage: 3,
      from: formId('bobtwist'),
      cls: 's',
      scale: 1,
      types: ['water', 'bug'],
      change:
        'still on the water, it lifts its front out of the ripple, head and forelegs raised to snatch prey; the wing cases swell into a high glossy dome over a gold rim and the paddles grow into long fringed oars braced on the water; a silver air bubble under the tips of its wing cases',
      anatomy: ['legs', 'jaws', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Grovescarab (insect plan, standing beetle with raised wings) and Ferrumble (rolling armadillo); Bobspin is low and domed on paddles with stacked eyes, never rolls and never raises its wings.',
    'Danger list: a dung beetle rolling a mud ball. Nothing is rolled: the round shape is the beetle itself; the air bubble is a small bead held under the wing-case tips, never pushed.',
    'Archetypes avoided: a round ball with a face; a ladybird with spots; a turtle shell on legs.',
  ],
  nameNotes: 'Bob (it bobs on the surface) + spin; bob + whirl (the eddy it spins up).',
  alternates: ['Swirlgig', 'Pondspin'],
  lore: 'Children in the stilt towns count Bobspin circles on the cistern water to tell how long until the tide turns.',
};
