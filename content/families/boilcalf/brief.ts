import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('boilcalf'),
  version: 1,
  concept:
    'A water buffalo of the mud-volcano hot springs: it wallows in boiling mud, and its wide swept horns crack open with ember light as it grows.',
  inspiration: [
    'the water buffalo: a heavy barrel body, a broad low head and wide crescent horns',
    'mud-volcano hot springs: boiling clay that dries into cracked plates',
    'cooling lava crust with glowing cracks',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['mud-volcano hot springs', 'rice-grass floodplain wallows'],
  plan: 'ungulate',
  motion: 'breathe idle with a slow head toss; lunge attack (Boilhorn charges horns first)',
  typeLogic:
    'Fire: it soaks in boiling mud and its horns hold the heat, glowing through ember cracks; the tail tip smoulders.',
  palette: { base: '#4A4250', second: '#B88A7C', accent: '#FF8A2A', extra: '#9A8C9C' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'ember bands glowing in the horns, a smouldering tail tip shaped like a flame',
  },
  hook: 'wide crescent horns swept out and back, banded with glowing ember cracks',
  anchors: [
    'sleek slate-violet hide with a heavy barrel body',
    'clay-mud caked on the legs and belly',
    'a broad, square muzzle with a clay-pink nose pad',
  ],
  eyes: 'sleepy, two, small and set high under the horn base; ember irises',
  stages: [
    {
      formId: formId('boilcalf'),
      name: 'Boilcalf',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire'],
      change:
        'base: a stocky calf with a big head, knobbly knees, mud socks and two short curved horns with one ember band each',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('boilbuck'),
      name: 'Boilbuck',
      stage: 2,
      from: formId('boilcalf'),
      cls: 'm',
      scale: 1,
      types: ['fire'],
      change: 'A developing crest and the emerging markings of Boilhorn',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('boilhorn'),
      name: 'Boilhorn',
      stage: 3,
      from: formId('boilbuck'),
      cls: 'l',
      scale: 1,
      types: ['fire'],
      change:
        'a massive low-headed bull; the horns sweep into a huge crescent; adds dried mud plates on the shoulders cracked with ember seams',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the woolly terrace yak line (no wool, no stepped back ridge, no rearing pose here; sleek hide and a low head instead).',
    'Archetypes avoided: a bull with a flaming mane and three tails; a horse with a fire mane; a charging bison with an afro.',
    'Fire stays in the horns, the tail tip and the mud cracks; never a mane of flames.',
  ],
  nameNotes: 'Boil (hot springs) + calf; boil + horn. Shared morpheme "boil".',
  alternates: ['Mudbuff', 'Steamcalf'],
  lore: 'Delta farmers warm their hands at a Boilhorn wallow on frosty mornings, from a respectful distance.',
};
