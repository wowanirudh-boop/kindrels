import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zastrino'),
  version: 4,
  concept:
    'A woolly rhinoceros of the First Wilds glacier: a shaggy russet-ginger wool coat of long guard hairs with frost-tipped fringes over a high soft shoulder hump crested with frost-tipped locks, a low heavy head, a long, flat, forward-swept horn of faceted glacier ice that it sweeps through the snow to graze, and a tall second ice horn behind it.',
  inspiration: [
    'woolly rhinoceros: long flattened front horn, small second horn, high shoulder hump, a shaggy reddish-brown coat with a long belly fringe, short pillar legs and three-toed feet',
    'hoar frost settling on the tips of long winter fur',
    'zastrugi, the wind-carved ridges of snow (the name and the swept horn)',
    'glacier ice cleaved into flat facets',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['primeval glacier shore', 'windswept snow steppe below the fossil cliffs'],
  plan: 'heavy',
  motion: 'breathe idle with a slow heave of the wool; slam attack (it swings the ice horn down)',
  typeLogic:
    'Ice: its two horns are faceted glacier ice and its wool fringe is rimed with frost (facets, pale cyan, white). Normal: a plain, heavy grazing animal in a russet wool coat (plain rounds, no plates).',
  palette: { base: '#A45F33', second: '#EFE6DA', accent: '#9FE8F6', extra: '#4A3024' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'a long flat faceted horn of glacier ice and a tall second ice horn behind it, with facet seams; frost-white tips on the hump locks',
    normal: 'a plain, rounded russet wool body on short pillar legs, the wool lying in soft swept locks',
  },
  hook: 'two horns of faceted glacier ice, a long forward-swept one and a tall one behind it, under a frost-tipped wool crest on the hump',
  anchors: [
    'a shaggy russet-ginger coat over a high soft shoulder hump, crested with long swept-back locks tipped white with frost',
    'a thick wool fringe hanging from the belly and the jaw, its tips white with frost',
  ],
  eyes: 'small sleepy eyes with heavy umber lids, two, set low behind the horns',
  stages: [
    {
      formId: formId('zasplet'),
      name: 'Zasplet',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['ice', 'normal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws', 'horns', 'tail'],
    },
    {
      formId: formId('astrino'),
      name: 'Zastrifry',
      stage: 2,
      from: formId('zasplet'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'normal'],
      change: 'A developing crest and the emerging markings of Zastrino',
      anatomy: ['legs', 'jaws', 'horns', 'tail'],
    },
    {
      formId: formId('zastrino'),
      name: 'Zastrino',
      stage: 3,
      from: formId('astrino'),
      cls: 'l',
      scale: 1,
      types: ['ice', 'normal'],
      change:
        'single form: a russet woolly rhinoceros standing square on four pillar legs, head low, the long ice horn swept forward and up with a tall second ice horn behind it, frost-tipped locks cresting the hump',
      anatomy: ['legs', 'jaws', 'horns', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Dolmenhide (heavy stone bull with a short pale horn) — Zastrino is shaggy wool, not fitted stone, with a long flat ice horn on the nose and a second small horn; Kragtitan (the catalog walrus) shares only the ice-age mood.',
    'Archetypes avoided: a grey rock-plated rhino with a ridged back; a rock-armoured drill-horned rhino standing on its hind legs; a mammoth with tusks; a blue ice bull. Zastrino is russet wool all over (no grey, no plates or ridges on the back), stands on four legs, and has no tusks and no drill.',
  ],
  nameNotes:
    'Zastrugi (wind-carved snow ridges) + rhino. Renamed from the walrus-era name when version 2 made it a woolly rhinoceros.',
  alternates: ['Axerhine'],
  lore: 'Glacier herders follow a Zastrino across the snow steppe: where its horn has swept, the grass is bare to graze.',
};
