// Catalog slot: fj-x2-10
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kalfrost'),
  version: 1,
  concept:
    'A pine-island reindeer in a frosted winter coat whose velvet antlers grow lichen and frost-moss and gather rime.',
  inspiration: [
    'island reindeer with thick winter coats, pale neck manes and broad splayed hooves with dewclaws',
    'reindeer lichen and hoarfrost on pine branches',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['pine islands', 'heath and moor', 'the glacier ice field'],
  plan: 'ungulate',
  motion: 'breathe idle with a slow mane sway; lunge attack with the antlers',
  typeLogic:
    "Ice: a winter animal with a frosted coat, rime crystals and icicles on its antlers. Grass: lichen and frost-moss grow on the velvet antlers, the reindeer's own winter food.",
  palette: { base: '#D8D2C4', second: '#7C6A56', accent: '#8FAE48', extra: '#BCE2EE' },
  typeCueSlot: 'extra',
  shapeCues: {
    ice: 'hexagonal rime crystals and hanging icicles on the antlers, a frosted pale coat',
    grass: 'lichen tufts draping from the antlers',
  },
  hook: 'velvet antlers hung with lichen tufts and rime',
  anchors: [
    'frosted pale fawn coat with a long pale neck mane',
    'grey-brown face with a pale furred muzzle and dark nose',
    'grey-brown legs on broad splayed cloven hooves with dewclaws',
  ],
  eyes: 'gentle (soft lower lid), two, grey-brown irises',
  stages: [
    {
      formId: formId('kalfrost'),
      name: 'Kalfrost',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['ice', 'grass'],
      change:
        'base: a big-headed calf on long legs with two velvet nub antlers tufted with lichen and a rime crystal',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('kaldrift'),
      name: 'Kaldrift',
      stage: 2,
      from: formId('kalfrost'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'grass'],
      change: 'A developing crest and the emerging markings of Kalrimstag',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('kalrimstag'),
      name: 'Kalrimstag',
      stage: 3,
      from: formId('kaldrift'),
      cls: 'l',
      scale: 1,
      types: ['ice', 'grass'],
      change:
        'a tall stag with a long mane; adds a great branching antler crown hung with lichen, rime and icicles',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Ledgehorn (slateling line, a woolly goat with curled horns and a slate ridge); kept apart by branching antlers, a long neck mane, a smooth coat and splayed hooves.',
    'Archetypes avoided: a deer with seasonal flower antlers; a deer with a glowing antler orb; a moose (no palmate shovel crown, no bell).',
  ],
  nameNotes: 'Kalf (calf) + frost; Kal + rime + stag. Shared root "Kal".',
  alternates: ['Rimecalf', 'Lavhorn'],
  lore: 'Island herders follow the Kalrimstag in hard winters: where it scrapes the snow, the lichen is good.',
};
