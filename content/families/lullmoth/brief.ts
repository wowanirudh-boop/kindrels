// Catalog slot: fj-x2-12
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('lullmoth'),
  version: 1,
  concept:
    'A lavender night moth of the fjord that lulls watchers to sleep by slowly opening the shimmering eye-spots on its wings.',
  inspiration: [
    'emperor and silk moths with large wing eye-spots and feathered antennae',
    'the northern lights hanging in curtains over a winter fjord',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['birch slopes above the fjord on clear nights', 'lantern-lit boat sheds'],
  plan: 'moth',
  motion: 'hover idle with a slow wing breath; swoop attack',
  typeLogic:
    'Air: a light flier with swept, crescent wing edges. Psychic: the round eye-spots open like eyes and lull the onlooker; the circles carry the Psychic cue.',
  palette: { base: '#A68ADB', second: '#3F2E66', accent: '#5EDDB9', extra: '#F7D3EA' },
  typeCueSlot: 'accent',
  shapeCues: {
    air: 'swept crescent wing edges with a scalloped fringe',
    psychic: 'concentric round eye-spots on the wings',
  },
  hook: 'a large ringed eye-spot on each forewing, aurora green around a deep plum pupil',
  anchors: [
    'lavender wings with fine plum veins',
    'a pale rose fur ruff behind the head',
    'deep plum feathered antennae and jointed legs',
  ],
  eyes: 'gentle (soft, heavy-lidded, a little drowsy), two, with plum irises',
  stages: [
    {
      formId: formId('lullmoth'),
      name: 'Lullmoth',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['air', 'psychic'],
      change: 'base: a plump fuzzy moth with wings raised over its back and one eye-spot on each forewing',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('lullveil'),
      name: 'Loomlull',
      stage: 2,
      from: formId('lullmoth'),
      cls: 'm',
      scale: 1,
      types: ['air', 'psychic'],
      change: 'A developing crest and the emerging markings of Lulliris',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('lulliris'),
      name: 'Lulliris',
      stage: 3,
      from: formId('lullveil'),
      cls: 'm',
      scale: 1,
      types: ['air', 'psychic'],
      change:
        'opens its wings wide and level; the hindwings draw out into long aurora-curtain tails that ripple below it, each tail ending in a small iris spot',
      anatomy: ['wings', 'floating', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other winged bugs; Lullmoth keeps its wings up and round, never a beetle shell or bee stripes.',
    'Archetypes avoided: a blue-wing butterfly with a cocoon stage; a poison-dust moth with compound red eyes; a fairy with petal wings.',
    'The eye-spots are rings on the wings, never a second face.',
  ],
  nameNotes: 'Lull + moth; lull + iris (the eye-spots). Shared sound: "lull".',
  alternates: ['Hushmoth', 'Aurorawing'],
  lore: 'Fjord boatmen leave a lamp burning in the shed so a Lullmoth will sit on the rafters and keep the night calm.',
};
