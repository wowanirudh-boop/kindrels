import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('plushid'),
  version: 1,
  concept:
    'A woolly aphid herded on the meadow islands: a small sap-sucker smothered in white wax wool that lets it drift on the wind lifts, growing into a stout herd bug whose shed fleece islanders spin.',
  inspiration: [
    'woolly aphids and their tufts of white wax filaments',
    'sheep herding and hand-spun fleece',
    'dandelion seed fluff riding updrafts',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['meadow islands', 'wind-lift landings', 'herders’ fold pens on the orchard islands'],
  plan: 'insect',
  motion: 'bob idle with a slow wool sway; pounce attack (Plushfleece slams)',
  typeLogic:
    'Normal: a soft, plain herd animal kept for its wool. Bug: an aphid with a segmented abdomen, six banded legs, banded antennae and the two cornicle tubes on its rump.',
  palette: { base: '#ECE8F2', second: '#7E6A9E', accent: '#9CCB5E', extra: '#4B3B63' },
  typeCueSlot: 'second',
  shapeCues: {
    normal: 'plain rounds and soft wedges: round wax-wool puffs in a warm near-white',
    bug: 'a segmented abdomen with banding, three pairs of jointed legs, banded antennae',
  },
  hook: 'a cloud of white wax wool on the back of a visibly segmented aphid, growing each stage',
  anchors: [
    'lavender-white wax wool in round puffs with curl seams',
    'dusky violet segmented body with dark plum joint rings',
    'long banded antennae and two sap-green cornicle tubes on the rump',
  ],
  eyes: 'round, dark plum irises, set on a small round head; a short beak-like sucking stylet under the face',
  stages: [
    {
      formId: formId('plushid'),
      name: 'Plushid',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal', 'bug'],
      change: 'base: a pear-shaped aphid on six thin banded legs with a small wax-wool puff on its back',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('plushdrift'),
      name: 'Plushdrift',
      stage: 2,
      from: formId('plushid'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'bug'],
      change:
        'rises on long legs; the wool grows into long wax streamers swept back and up like a drifting plume',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('plushfleece'),
      name: 'Plushfleece',
      stage: 3,
      from: formId('plushdrift'),
      cls: 'l',
      scale: 1,
      types: ['normal', 'bug'],
      change:
        'a stout, low herd bug: the wool packs into a heavy curled fleece with a scalloped hem, and a wool forelock grows on the head',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Nutgrub, Seedroller and Grovescarab (insect). Plushid is soft violet and white, carries wool, not a seed or leaves, and its head is small and round with a stylet instead of mandibles.',
    'Archetypes avoided: a sheep with a face on a cotton ball; a fluffy cloud with eyes. The segmented abdomen, three pairs of jointed legs and the antennae always show below and around the wool.',
    'Archetypes avoided: a fuzzy moth larva or a caterpillar with a cotton coat; the body is a short pear on long legs.',
  ],
  nameNotes: 'Plush + aphid; plush + drift (it drifts on wind lifts); plush + fleece.',
  alternates: ['Puffid', 'Plumewisp', 'Pillowool'],
  lore: 'Meadow herders on the Sky Shelf whistle their Plushfleece home before the wind lifts turn, or the whole flock drifts to the next island.',
};
