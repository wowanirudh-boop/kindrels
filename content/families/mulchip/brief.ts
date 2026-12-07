import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mulchip'),
  version: 2,
  concept:
    'A leafcutter ant colony in one line: a little worker carrying a cut leaf piece raised over its back like a sail, a rearing soldier with a giant heart-shaped head and open shearing jaws, and a winged matriarch who farms a fungus garden on a bed of cut leaf on her own gaster.',
  inspiration: [
    'leafcutter ants: workers carrying leaf pieces upright in their mandibles, giant-headed soldiers that rear up with open mandibles, winged queens, a fungus garden grown on leaf mulch',
    'the canopy migration trails: long files of leaf sails crossing the ruin walkways like a moving hedge',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['forest floor trails', 'ruin terraces under the canopy', 'fungus chambers in the step-pyramid'],
  plan: 'insect',
  motion:
    'quick bob idle; pounce attack (the reared soldier lunges with its jaws; Mulcharch breathes and slams)',
  typeLogic:
    'Bug: an ant with elbowed antennae, a pinched waist, a banded gaster and six jointed legs; the soldier has giant mandibles, the matriarch has wings. The leaf and fungus are carried and farmed, not grown, so the line stays a pure bug.',
  palette: { base: '#C2502C', second: '#8CC152', accent: '#F1E6C8', extra: '#4A2218' },
  typeCueSlot: 'base',
  shapeCues: {
    bug: 'a three-part ant body with a pinched waist, a banded gaster, elbowed antennae and six jointed legs; open mandibles; membranous wings on the matriarch',
  },
  hook: 'leaf-cutting caste by caste: a toothed cut leaf held upright over the back, then giant shearing jaws, then a fungus garden on a leaf bed',
  anchors: [
    'rust red chitin with dark banded gaster',
    'elbowed antennae',
    'green cut leaf with a midrib (carried by the worker, a garden bed on the matriarch)',
    'dark brown mandibles',
  ],
  eyes: 'bead, glossy and dark, two set on the sides of the big head',
  stages: [
    {
      formId: formId('mulchip'),
      name: 'Mulchip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['bug'],
      change:
        'base: a big-headed little worker walking level, its toothed leaf piece raised over the back like a sail',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('mulchant'),
      name: 'Mulchant',
      stage: 2,
      from: formId('mulchip'),
      cls: 's',
      scale: 1,
      types: ['bug'],
      change:
        'a soldier: drops the leaf and rears up on its hind legs, forelegs raised, a giant heart-shaped head with backswept spines and wide-open shearing mandibles',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('mulcharch'),
      name: 'Mulcharch',
      stage: 3,
      from: formId('mulchant'),
      cls: 'm',
      scale: 1,
      types: ['bug'],
      change:
        'the matriarch: a long low body with two raised pale wings, a smaller head, and a huge banded gaster carrying a pale fungus mound on a cut-leaf bed',
      anatomy: ['legs', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the Nutgrub line is a green beetle with a seed; this is a narrow-waisted rust red ant with a flat leaf sail.',
    "Archetypes avoided: a fire ant with flaming abdomen; an iron-plated tunnelling ant; a bug that wears a leaf as a cape or hat (the worker grips its leaf in the mandibles; the matriarch's leaf is a garden bed under the fungus); a stinging wasp or bee (the matriarch has an ant's elbowed antennae, pinched waist and no stinger).",
  ],
  nameNotes: 'Mulch (the leaf mulch they farm) + chip (a small cut piece); + ant; + arch (matriarch).',
  alternates: ['Mulcher', 'Mulchqueen'],
  lore: 'A walkway town knows the migration has begun when its hedges start walking towards the pyramid.',
};
