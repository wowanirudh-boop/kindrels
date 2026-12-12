import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dalafleece'),
  version: 1,
  concept:
    'The herd-mother: a vast long-necked camelid whose cream fleece hangs in long locks and gathers into a heavy ruff on her chest and neck; she ploughed the first terraces.',
  inspiration: [
    'high-mountain camelids (the fine-fleeced wild one and the long-locked pack one): banana ears, a soft split lip, padded two-toed feet',
    'hand-spun undyed wool, hanging fleece locks and the long woven ruffs of highland shawls',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['the highest grazing terraces', 'the mist meadows below the pass'],
  plan: 'longneck',
  motion: 'slow sway idle with the locks swinging; strike attack (a stamping forefoot)',
  typeLogic:
    'Normal: a plain, gentle herd animal of soft rounded fleece; her power is size and patience, not an element.',
  palette: { base: '#F3EEE4', second: '#B5804F', accent: '#D99088', extra: '#4A3A33' },
  typeCueSlot: 'base',
  shapeCues: {
    normal:
      'plain rounded fleece masses, soft hanging locks, gentle curves and no spikes; a pale ring of curled locks on the flank',
  },
  hook: 'a long flowing train of layered cream locks hanging from her neck and chest almost to the ground, under a tall neck and banana ears',
  anchors: [
    'fleece hanging in long pointed locks along the belly',
    'fawn face, legs and banana ears curving inwards',
    'a soft split lip, dark eyes and a long forelock crest swept up between the ears',
    'padded two-toed feet with dark nails',
  ],
  eyes: 'gentle (large, dark, calm, long-lidded), two, set high on the small fawn head',
  stages: [
    {
      formId: formId('dalatuft'),
      name: 'Dalatuft',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['normal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('fleecurl'),
      name: 'Fleecurl',
      stage: 2,
      from: formId('dalatuft'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change: 'A developing crest and the emerging markings of Dalafleece',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('dalafleece'),
      name: 'Dalafleece',
      stage: 3,
      from: formId('fleecurl'),
      cls: 'xl',
      scale: 1,
      types: ['normal'],
      change:
        'single form: a towering long-necked camelid, head held high, with a fleece train to the ground',
      anatomy: ['legs', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Slateling line (another woolly herd animal): Dalafleece has no ledges, no horns, a tall upright neck and fawn legs.',
    'Archetypes avoided: a pink-cheeked sheep with an electric puff; a fluffy cloud bird; a cotton-wool alpaca with a hairdo.',
    'No saddle, blanket, tassels or bells: everything on her is her own fleece.',
  ],
  nameNotes: 'Dala (valley, a herd name) + fleece. One of the three terrace builders.',
  alternates: ['Loftfleece', 'Herdmantle'],
  lore: 'One of the trio of terrace builders: Dalafleece ploughed the first terraces with her forefeet while her herd trod the soil firm; herders still leave her the first shearing.',
};
