import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('pyrepray'),
  version: 1,
  concept:
    'A flower mantis of the hot equatorial islands that hides among red ember blossoms: its legs carry petal lobes and the edges of its raptor arms glow like coals; it grows scythe arms tipped with flame petals and a tall flame-shaped hood.',
  inspiration: [
    'flower and orchid mantises whose legs carry petal-shaped lobes to mimic blossoms',
    'cone-headed mantises with a tall hood on the head',
    'embers and coals glowing orange-yellow at their edges',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['ember-blossom thickets on the low equatorial islands', 'warm vents at island edges'],
  plan: 'mantid',
  motion: 'slow sway idle like a blossom in wind; strike attack with the raptor arms',
  typeLogic:
    'Bug: a mantis with a banded abdomen and paired jointed legs. Fire: it mimics ember blossoms and its arm edges glow like live coals; the final hood is a flame.',
  palette: { base: '#E86A2C', second: '#FBD9A6', accent: '#FFD23F', extra: '#B42A2A' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'a banded segmented abdomen and paired jointed legs',
    fire: 'teardrop petal lobes and flame tips glowing yellow at the edges, a flame-shaped hood',
  },
  hook: 'folded raptor arms with a crimson blossom shield and coal-glowing yellow edges',
  anchors: [
    'flame-orange body with a pale banded abdomen',
    'crimson petal lobes on the legs and arms',
    'yellow glowing spines on the raptor arms',
    'triangular head with large compound eyes and antennae',
  ],
  eyes: 'compound, large at the corners of a triangular head, ember-yellow',
  stages: [
    {
      formId: formId('pyrepray'),
      name: 'Pyrepray',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug', 'fire'],
      change: 'base: a small flower mantis with petal-lobed legs and folded raptor arms with glowing spines',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('pyrefan'),
      name: 'Pyrefan',
      stage: 2,
      from: formId('pyrepray'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'fire'],
      change: 'A developing crest and the emerging markings of Pyrescythe',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('pyrescythe'),
      name: 'Pyrescythe',
      stage: 3,
      from: formId('pyrefan'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'fire'],
      change:
        'grows tall; the raptor arms half-open into scythes tipped with flame petals, and a tall flame-shaped hood rises from the head',
      anatomy: ['legs', 'claws', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: an orange bipedal fire lizard with a flame-tipped tail. This is an insect with six jointed legs and a triangular head; no tail flame, no lizard snout.',
    'Archetypes avoided: a green scythe-armed mantis warrior (this one is flame orange and crimson, with petals, not blades, on the arms); a flower creature with a face in a bloom.',
  ],
  nameNotes: 'Pyre + pray (praying mantis, and its prey); pyre + scythe. Linked by the "Pyre-" stem.',
  alternates: ['Embrayer', 'Pyrepetal'],
  lore: 'Gatherers on the equatorial islands learn to count the blossoms on an ember bush: one too many, and it is watching.',
};
