// Catalog slot: fj-leg-03
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kaurelle'),
  version: 1,
  concept:
    'An aurora moth, the sky Keeper of the Sound: two pairs of broad indigo wings hung with green and violet curtains of light and specks of stars.',
  inspiration: [
    'giant silk moths and their furred thorax, feathery antennae and broad eyespotted wings',
    'the northern lights hanging in curtains over a winter fjord',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['glacier ice field', 'heath and moor', 'pine islands'],
  plan: 'moth',
  motion: 'slow hover with the wings breathing; swoop attack',
  typeLogic:
    'Astra: its wings carry the night sky, star specks and all. Psychic: a third eye on its brow reads the thoughts of ships far out on the Sound.',
  palette: { base: '#3B3F8F', second: '#F1E6CC', accent: '#5EF0B0', extra: '#B57BFF' },
  typeCueSlot: 'second',
  shapeCues: {
    astra: 'indigo wings with clusters of pale star specks',
    psychic: 'a round third eye on the brow, wings in symmetric pairs',
  },
  hook: 'two pairs of broad indigo wings hung with aurora curtains and star specks',
  anchors: [
    'green and violet aurora curtains on the forewings',
    'cream furred ruff on the thorax',
    'long feathery cream antennae',
    'a violet third eye on the brow',
  ],
  eyes: 'compound, two, green irises; a small violet third eye (an ocellus) on the brow',
  stages: [
    {
      formId: formId('kaurlet'),
      name: 'Kaurflake',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['astra', 'psychic'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('aurachime'),
      name: 'Icechime',
      stage: 2,
      from: formId('kaurlet'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'psychic'],
      change: 'A developing crest and the emerging markings of Kaurelle',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('kaurelle'),
      name: 'Kaurelle',
      stage: 3,
      from: formId('aurachime'),
      cls: 'xl',
      scale: 1,
      types: ['astra', 'psychic'],
      change: 'single form (legendary): the sky Keeper of the Sound',
      anatomy: ['wings', 'floating', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other moths; the aurora curtains and the third eye keep it apart.',
    'Archetypes avoided: a giant sun moth with flame wings; a cosmic butterfly with galaxy wings; a fairy-winged psychic humanoid.',
    'The cream ruff belongs to the moth thorax, not a canid neck.',
  ],
  nameNotes: 'Kaur (from aurora) + -elle. Legendary: exempt from the family sound rule.',
  alternates: ['Norrwing', 'Lysmoth'],
  lore: 'One of the Three Keepers of the Sound. On the nights it flies the aurora comes down to the water, and the lighthouse keepers put out their lamps to watch.',
};
