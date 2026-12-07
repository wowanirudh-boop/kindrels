import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mulchip'),
  version: 1,
  concept:
    'A leafcutter ant that carries a cut leaf piece raised over its back like a sail; the line grows from a worker to a spined soldier to a matriarch who farms fungus on her own body.',
  inspiration: [
    'leafcutter ants: workers carrying leaf pieces upright in their mandibles, big-headed spined soldiers, a fungus garden',
    'the canopy migration trails: long files of leaf sails crossing the ruin walkways like a moving hedge',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['forest floor trails', 'ruin terraces under the canopy', 'fungus chambers in the step-pyramid'],
  plan: 'insect',
  motion: 'quick bob idle; pounce attack (Mulcharch slams)',
  typeLogic:
    'Bug: an ant with a big head, elbowed antennae, a narrow waist, a banded gaster and six jointed legs. The leaf is carried, not grown, so the line stays a pure bug.',
  palette: { base: '#C2502C', second: '#8CC152', accent: '#F1E6C8', extra: '#4A2218' },
  typeCueSlot: 'base',
  shapeCues: {
    bug: 'a three-part ant body with a pinched waist, a banded gaster, elbowed antennae and six jointed legs',
  },
  hook: 'the raised cut leaf: a toothed half-moon leaf piece held upright over the back in the mandibles',
  anchors: [
    'rust red chitin with dark banded gaster',
    'elbowed antennae',
    'a green leaf piece with a midrib held in the mandibles',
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
      change: 'base: a big-headed little worker with a small leaf piece raised like a sail',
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
      change: 'a soldier: the head grows huge with two backswept spines; the leaf is larger',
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
      change: 'the matriarch: a swollen gaster carrying a pale fungus garden in tufts; the largest leaf',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the Nutgrub line is a green beetle with a seed; this is a narrow-waisted rust red ant with a flat leaf sail.',
    'Archetypes avoided: a fire ant with flaming abdomen; an iron-plated tunnelling ant; a bug that wears a leaf as a cape or hat (the leaf is always gripped in the mandibles).',
  ],
  nameNotes: 'Mulch (the leaf mulch they farm) + chip (a small cut piece); + ant; + arch (matriarch).',
  alternates: ['Mulcher', 'Mulchqueen'],
  lore: 'A walkway town knows the migration has begun when its hedges start walking towards the pyramid.',
};
