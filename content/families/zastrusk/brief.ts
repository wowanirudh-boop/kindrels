import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zastrusk'),
  version: 2,
  concept:
    'A woolly rhinoceros of the First Wilds glacier: a shaggy slate coat over a high shoulder hump, a low heavy head and a long, flat, forward-swept horn of faceted glacier ice that it sweeps through the snow to graze.',
  inspiration: [
    'woolly rhinoceros: long flattened front horn, small second horn, high shoulder hump, shaggy coat, short pillar legs and three-toed feet',
    'zastrugi, the wind-carved ridges of snow (the name and the swept horn)',
    'glacier ice cleaved into flat facets',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['primeval glacier shore', 'windswept snow steppe below the fossil cliffs'],
  plan: 'heavy',
  motion: 'breathe idle with a slow heave of the wool; slam attack (it swings the ice horn down)',
  typeLogic:
    'Ice: its two horns are faceted glacier ice and its wool fringe is rimed with frost (facets, pale cyan, white). Normal: a plain, heavy grazing animal in a slate wool coat (plain rounds).',
  palette: { base: '#7D8FA0', second: '#DCE6EE', accent: '#9FE8F6', extra: '#3C4A5A' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'a long flat faceted horn of glacier ice and a short second ice horn, with facet seams',
    normal: 'a plain, rounded slate wool body on short pillar legs',
  },
  hook: 'a long, flat, forward-swept horn of faceted glacier ice',
  anchors: [
    'a high shaggy shoulder hump',
    'a frost-white wool fringe hanging from the belly and the jaw',
  ],
  eyes: 'small sleepy eyes with heavy slate lids, two, set low behind the horns',
  stages: [
    {
      formId: formId('zastrusk'),
      name: 'Zastrusk',
      stage: 1,
      cls: 'l',
      scale: 1,
      types: ['ice', 'normal'],
      change:
        'single form: a woolly rhinoceros standing square on four pillar legs, head low, the ice horn swept forward and up',
      anatomy: ['legs', 'jaws', 'horns', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Dolmenhide (heavy stone bull with a short pale horn) — Zastrusk is shaggy wool, not fitted stone, with a long flat ice horn on the nose and a second small horn; Kragtusk (the catalog walrus) shares only the ice-age mood.',
    'Archetypes avoided: a rock-armoured drill-horned rhino standing on its hind legs; a mammoth with tusks; a blue ice bull. Zastrusk stands on four legs, has no tusks, no drill and no armour plates.',
  ],
  nameNotes:
    'Zastrugi (wind-carved snow ridges) + rhino. The current name ends in "tusk", which no longer fits; proposed rename Zastrino (not applied: ids are stable until the integrator renames).',
  alternates: ['Zastrino', 'Axerhine'],
  lore: 'Glacier herders follow a Zastrusk across the snow steppe: where its horn has swept, the grass is bare to graze.',
};
