import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('brazflit'),
  version: 1,
  concept:
    'A Lantern Market moth: a fuzzy orange moth with feathery antennae whose ribbed abdomen glows like a paper lantern full of embers, and whose wings carry eye-spots like brazier coals.',
  inspiration: [
    'fuzzy-bodied silk and tiger moths with feathery antennae and wing eye-spots',
    'paper lanterns and charcoal braziers on the floating market barges',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['Lantern Market barges at night', 'reed mazes along the lit canals'],
  plan: 'moth',
  motion: 'hover idle (wings beat); swoop attack',
  typeLogic:
    'Bug: a true moth with fuzzy thorax, two pairs of scaled wings, jointed legs and feathery antennae. Fire: its abdomen holds a living ember glow, and its eye-spots smoulder like coals.',
  palette: { base: '#E07A2E', second: '#FBE6BE', accent: '#FFD45C', extra: '#4A2A36' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'a segmented ribbed abdomen, two pairs of veined wings, jointed legs and comb-like antennae',
    fire: 'a glowing gold abdomen, coal eye-spots, and flame-tipped hindwing tails on the final stage',
  },
  hook: 'a ribbed abdomen that glows gold like a paper lantern',
  anchors: [
    'orange wings with dark coal eye-spots and gold centres',
    'cream fuzzy collar and feathery antennae',
    'a glowing gold ribbed abdomen',
  ],
  eyes: 'round, large and dark with gold irises; a soft fuzzy face, no mouth line',
  stages: [
    {
      formId: formId('brazflit'),
      name: 'Brazflit',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['bug', 'fire'],
      change:
        'base: a big-headed fuzzy moth with small raised forewings, one coal eye-spot each, and a short glowing abdomen',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('brazmoth'),
      name: 'Brazmoth',
      stage: 2,
      from: formId('brazflit'),
      cls: 's',
      scale: 1,
      types: ['bug', 'fire'],
      change:
        'it glides level with both wing pairs swept back: broad hindwings open below the forewings with their own coal eye-spots, and the longer lantern abdomen trails behind',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('brazlantern'),
      name: 'Brazlantern',
      stage: 3,
      from: formId('brazmoth'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'fire'],
      change:
        'it hovers upright with the forewings raised in a wide V; the hindwings grow long flame-tipped tails hanging down, and the lantern abdomen swells with ember cells and hangs below',
      anatomy: ['wings', 'floating', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Never a lantern with a face: the face is on a fuzzy moth head with feathery antennae, and the glow is in a segmented abdomen.',
    'Not a fire butterfly or a flaming bird: broad rounded moth wings, a fuzzy body, comb antennae; flames only at the hindwing tails.',
    'Nearest batch watch: Bladedart and Bonfox (wings); keep the soft fuzzy moth body and the eye-spots.',
  ],
  nameNotes: 'Brazier + flit; brazier + moth; brazier + lantern.',
  alternates: ['Embermoth', 'Glowflit'],
  lore: 'The Lantern Market never lights its first lamp until a Brazlantern has circled the barges.',
};
