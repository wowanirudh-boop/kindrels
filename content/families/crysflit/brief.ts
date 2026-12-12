import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('crysflit'),
  version: 1,
  concept:
    'A winter moth of the snowy headwaters whose wings frost over in fern patterns, the frost veins crackling with static.',
  inspiration: [
    'fluffy winter moths that fly on frosty nights',
    'frost ferns growing across a window pane',
    'static sparks crackling off wool on a dry cold day',
  ],
  catalog: {
    kind: 'shared',
    home: 'tidewater',
    tier: 4,
    regions: ['tidewater', 'starwell', 'fjord', 'sky-shelf'],
  },
  habitats: ['snowy headwater mountains', 'frosted reed beds at dawn'],
  plan: 'moth',
  motion: 'hover idle with a quick wing shiver; swoop attack trailing sparks',
  typeLogic:
    'Electric for the static: yellow zigzag veins and sparking antenna tips. Ice for the frost: pale frost-fern wings and hexagonal frost facets.',
  palette: { base: '#CDEBF5', second: '#3F6A9E', accent: '#FFD23C', extra: '#FFFFFF' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'zigzag yellow veins down each forewing; spark forks at the antenna tips',
    ice: 'lobed frost-fern wing edges and hexagonal frost facets on the wings',
  },
  hook: 'frost-fern wings with lobed edges and a yellow zigzag vein through each forewing',
  anchors: [
    'fluffy white neck ruff on a pale furred body',
    'feathery comb antennae tipped with sparks',
    'deep frost-blue wing tips set with white hexagon facets',
  ],
  eyes: 'compound, two, large and dark with yellow irises, at the front of a round furry head',
  stages: [
    {
      formId: formId('crysflit'),
      name: 'Crysflit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric', 'ice'],
      change: 'base: a stout fluffy moth with small round frost-fern wings and short comb antennae',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('crysglide'),
      name: 'Crysglide',
      stage: 2,
      from: formId('crysflit'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'ice'],
      change: 'A developing crest and the emerging markings of Crystatic',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('crystatic'),
      name: 'Crystatic',
      stage: 3,
      from: formId('crysglide'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'ice'],
      change:
        'wings spread wide and high with both pairs showing, the antennae grow long and feathery; the hindwings draw out into long zigzag tails like frozen lightning',
      anatomy: ['wings', 'floating', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other moths and the storm drake line; keep the frost-fern lobes and pale wings as the identity, never membranes.',
    'Archetypes avoided: a pale silk-moth larva line with icy wings; a yellow-and-black electric bee; a fairy with crystal wings.',
    'No face markings, no wing eyespots: the frost pattern is the only wing design.',
  ],
  nameNotes: 'Crystal + flit; crystal + static. Both carry the "crys" frost sound.',
  alternates: ['Frostflit', 'Rimemoth'],
  lore: 'Headwater herders say a Crystatic crossing the snowfield at night leaves a line of crackling frost behind it.',
};
