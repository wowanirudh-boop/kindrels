// Catalog slot: sh-2-52 (sh-2-52-a, sh-2-52-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('revclick'),
  version: 1,
  concept:
    'A click beetle that flips itself into the air by snapping the hinge behind its head; every snap throws a spark. It grows a coiled-spring hinge and long arcing antennae.',
  inspiration: [
    'eyed click beetles: false eye-spots on the shield behind the head, the snap that flips them upright',
    'a wound clock spring and the spark of a snapping contact',
  ],
  catalog: {
    kind: 'shared',
    home: 'sky-shelf',
    tier: 3,
    regions: ['tidewater', 'sky-shelf', 'first-wilds'],
  },
  habitats: ['sunlit gondola masts', 'dune grass', 'driftwood on storm beaches'],
  plan: 'insect',
  motion: 'bob idle; pounce attack (a snapping leap)',
  typeLogic:
    'Bug: a long ridged beetle on six jointed legs with saw-toothed antennae. Electric: its hinge stores a snap like a sprung contact and sparks when released; the final form arcs current between its antennae.',
  palette: { base: '#E8D040', second: '#2F2C3E', accent: '#5CE1F2', extra: '#F6EFD0' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'a cyan spark at the hinge, a coiled spring, an arc between the antenna tips',
    bug: 'long ridged wing cases, a shield with false eye-spots, six jointed legs, saw-toothed antennae',
  },
  hook: 'the shield behind the head with two false eye-spots, cocked up on its sparking hinge',
  anchors: [
    'yellow ridged wing cases with a dark belly and legs',
    'two cream-ringed dark eye-spots on the shield',
    'saw-toothed antennae',
  ],
  eyes: 'small round real eyes with cyan irises on the head, well below and ahead of the false eye-spots',
  stages: [
    {
      formId: formId('revclick'),
      name: 'Revclick',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric', 'bug'],
      change:
        'base: a long low beetle crouched to snap, shield and head cocked up on the hinge, a spark in the gap, short saw-toothed antennae',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('revsnap'),
      name: 'Revsnap',
      stage: 2,
      from: formId('revclick'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'bug'],
      change: 'A developing crest and the emerging markings of Revspool',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('revspool'),
      name: 'Revspool',
      stage: 3,
      from: formId('revsnap'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'bug'],
      change:
        'rears up on its hind legs; the hinge shows a coiled spring, and long arcing antennae carry a spark between their tips',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a stag beetle with mandible cannons and a beetle with a battery box on its back. Revspool has small jaws, and the only device-like part is its own sprung hinge.',
    'The eye-spots stay on the shield and the real eyes stay small on the head, so the face reads clearly.',
    'Archetypes avoided: a yellow electric bug with a magnet body; a rhinoceros beetle.',
  ],
  nameNotes: 'Rev (wind up) + click; rev + coil. Shared "rev" sound.',
  alternates: ['Revsnap', 'Reversprung'],
  lore: 'On the gondola masts, a sudden rain of clicks and sparks means a flock of Revclicks has woken.',
};
