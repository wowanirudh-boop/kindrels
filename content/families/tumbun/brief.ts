import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tumbun'),
  version: 1,
  concept:
    'A chimney-sweep jerboa-hare of the city rooftops whose huge brush tail sweeps soot from flues; the bristles are soot-tipped.',
  inspiration: [
    'desert jerboas: long hind feet, tall ears and a long tail ending in a tufted brush',
    'mountain hares and their tall ears',
    'a chimney sweep round flue brush on its rod',
  ],
  catalog: { kind: 'shared', home: 'iron-capital', tier: 2, regions: ['canopy', 'iron-capital'] },
  habitats: ['rooftops and chimney stacks', 'canopy hollows where it nests in old trunks'],
  plan: 'hopper',
  motion: 'breathe idle with a tail-brush twitch; pounce attack (a hop and a brush swat)',
  typeLogic:
    'Normal: a plain furry rooftop animal with soft round forms; the soot is dirt from its trade, not an element.',
  palette: { base: '#C9A9A6', second: '#F5EDE6', accent: '#3B3536', extra: '#8C6E70' },
  typeCueSlot: 'base',
  shapeCues: { normal: 'plain round head and body, soft wedge ears and a round brush' },
  hook: 'a long tail ending in a huge round brush of soot-tipped bristles',
  anchors: [
    'tall ears with soot tips',
    'long hind feet with soot soles',
    'a cream muzzle and belly on dusty rose fur',
  ],
  eyes: 'round, two, large and dark with a rose-brown iris; small nose, short mouth line',
  stages: [
    {
      formId: formId('tumbun'),
      name: 'Tumbun',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['normal'],
      change: 'base: a crouched round kit with tall ears, a big head, long feet and one round tail brush',
      anatomy: ['legs', 'jaws', 'tail'],
    },
    {
      formId: formId('tumblebuck'),
      name: 'Tumblebuck',
      stage: 2,
      from: formId('tumbun'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change:
        'stands up tall on its long feet; the tail rises over the back like a sweep rod with a larger brush; adds a cream chest ruff',
      anatomy: ['legs', 'jaws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other hoppers and rabbits; the round soot brush on a long bare tail is the only hook (no scarf, no hat).',
    'Archetypes avoided: a pink rabbit with ear-hands; a brown fluffy rabbit with fuzzy cuffs; a blue water rabbit with a ball tail.',
    'Dusty rose base, not brown or white, so it never reads as a plain bunny.',
  ],
  nameNotes:
    'Tumble + bun (a bunny, and a sweep tumbling down a flue); tumble + buck (a male hare). Shared "Tumb-" sound.',
  alternates: ['Tuftbun', 'Tumbrush'],
  lore: 'Rooftop folk leave a crust on the chimney pot; a Tumbun sweeps the flue by morning.',
};
