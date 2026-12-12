import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot te-x1-04 (forms: te-x1-04 = fanemoth), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('fanemoth'),
  version: 1,
  concept:
    'A monastery lantern moth whose big forewings are leaded like stained glass: deep violet veins divide warm glowing amber panes. A fat furry body with a cream ruff, feathery antennae and long-tailed hindwings.',
  inspiration: [
    'luna and atlas moths: broad forewings and tailed hindwings',
    'stained-glass windows with lead cames between the panes',
    'candle glow behind coloured glass at dusk',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['the hill monastery cloisters', 'lit terrace villages at dusk'],
  plan: 'moth',
  motion: 'gentle hover with slow wing beats; swoop attack',
  typeLogic:
    "Light: its wing panes hold the day's light and glow after dark, so the light comes from the wings themselves, never from a carried object.",
  palette: { base: '#E6C468', second: '#FFFBEF', accent: '#F2A65A', extra: '#6A4C93' },
  typeCueSlot: 'accent',
  shapeCues: {
    light:
      'glowing amber and white panes radiating from the wing root like a rose window; a radial star of veins',
  },
  hook: 'stained-glass panes on the forewings, divided by deep violet veins',
  anchors: [
    'pale gold fur and wing rims',
    'a warm white neck ruff',
    'violet feathery antennae',
    'long hindwing tails',
  ],
  eyes: 'large round dark eyes with violet irises and big catchlights; no mouth line',
  stages: [
    {
      formId: formId('fanepip'),
      name: 'Fanepip',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['light'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('shrinewing'),
      name: 'Shrinewing',
      stage: 2,
      from: formId('fanepip'),
      cls: 'm',
      scale: 1,
      types: ['light'],
      change: 'A developing crest and the emerging markings of Fanemoth',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('fanemoth'),
      name: 'Fanemoth',
      stage: 3,
      from: formId('shrinewing'),
      cls: 'm',
      scale: 1,
      types: ['light'],
      change: 'single form: a stained-glass-winged moth with tailed hindwings',
      anatomy: ['wings', 'floating', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: no other moth in the batch; nearest are fliers like Choirwing (bat). Fanemoth has insect legs and antennae.',
    'Archetypes avoided: a giant sun moth with fiery wings; a powdery white butterfly with black-edged wings.',
    'The glow is in the wing panes; there is no lantern, lamp or candle held or carried.',
  ],
  nameNotes: 'Fane (a temple, for the monastery) + moth. Single form.',
  alternates: ['Vitramoth', 'Panewing'],
  lore: 'Monks leave the cloister windows open on summer nights so the Fanemoths can sleep against the glass.',
};
