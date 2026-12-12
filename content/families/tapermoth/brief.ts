import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tapermoth'),
  version: 1,
  concept:
    'A lamp moth that tends the Iron Capital gas lamps at dusk: an ivory fluffy moth whose wing eyespots are candle flames and whose tail tuft glows like a taper.',
  inspiration: [
    'woolly silk moths and their broad scalloped wings with eyespots',
    'lamplighters and their long wax tapers on city streets',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['Iron Capital lamp-lit avenues', 'station canopies and rooftop gas mains'],
  plan: 'moth',
  motion: 'hover idle with slow wing beats; swoop attack trailing its glowing tail',
  typeLogic:
    'Normal: a soft, plain ivory moth. Light comes from the candle-flame eyespots and the glowing tail tuft in lamp gold.',
  palette: { base: '#D9CAA8', second: '#FFF8E6', accent: '#F2B33D', extra: '#6A6258' },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'soft rounded wings and a fluffy round body in warm ivory',
    light: 'candle-flame eyespots and a flame-shaped glowing tail tuft in lamp gold',
  },
  hook: 'candle-flame eyespots on broad scalloped wings, with a glowing taper tuft at the tail',
  anchors: ['ivory fluffy collar', 'plumed cream antennae', 'smoke-grey legs and eyespot rings'],
  eyes: 'wide, dark and gentle, set in a fluffy face under the plumes',
  stages: [
    {
      formId: formId('taperlit'),
      name: 'Taperlit',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['normal', 'light'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['wings', 'floating'],
    },
    {
      formId: formId('waxflutter'),
      name: 'Waxflutter',
      stage: 2,
      from: formId('taperlit'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'light'],
      change: 'A developing crest and the emerging markings of Tapermoth',
      anatomy: ['wings', 'floating'],
    },
    {
      formId: formId('tapermoth'),
      name: 'Tapermoth',
      stage: 3,
      from: formId('waxflutter'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'light'],
      change:
        'single form: two pairs of broad wings with flame eyespots, a fluffy body and a glowing tail tuft',
      anatomy: ['wings', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other moths and butterflies; keep the flame-in-a-ring eyespots and the taper tail as the only hooks.',
    'Archetypes avoided: a fuzzy white silk moth with a big collar; a fire moth with flaming wings; a dust-scaled poison moth.',
    'The wings are rounded, scalloped and veined, never flat tent shapes.',
  ],
  nameNotes: 'Taper (a thin candle used to light lamps) + moth.',
  alternates: ['Tallowing', 'Tapermite'],
  lore: 'Lamplighters say the streets stay lit as long as a Tapermoth roosts on the square.',
};
