/**
 * The great sinkhole (track R5; world-regions draft §3.7): the underground below Sinkward. The lit
 * antechamber holds the Survey Pick; the dark rubble gallery (walk habitat), the dig chamber (four dig
 * spots) and the loom chamber (the clue site) need the Glow Lantern. The east passage leads to the river
 * caves. Levels [280, 380].
 */
import { defineArea } from '../../../_lib';
import { CANOPY_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'great-sinkhole',
  regionId: 'canopy',
  kind: 'underground',
  name: 'Great sinkhole',
  climate: 'forest',
  legend: CANOPY_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxddddddddddddddxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxddddddddddddddxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddddddddxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddddddddxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddddddddxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddddddddxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxx:::::::::::xxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxx:::::::::::xxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxx:::::::::::xxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxx:::::::::::xxxxxxxxxxxxxxxx',
    'xxfffffffffxxxxxx:::::::::::xxxxxxxxddddddxx',
    'xxfffffffffxxxxxx:::::::::::xxxxxxxxddddddxx',
    'xxfffffffffxxxxxx:::::::::::ddddddddddddddxx',
    'xxfffffffffdddddd:::::::::::dddddddddddddixx',
    'xxfffffffffdddddd:::::::::::xxxxxxxxddddddxx',
    'xxfffffffffxxxxxx:::::::::::xxxxxxxxddddddxx',
    'xxfffffffffxxxxxx:::::::::::xxxxxxxxxxxxxxxx',
    'xxfffffffffxxxxxx:::::::::::xxxxxxxxxxxxxxxx',
    'xxfffifffffxxxxxx:::::::::::xxxxxxxxxxxxxxxx',
    'xxfxxxxxxxxxxxxxx:::::::::::xxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxx:::::::::::xxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxddxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxddxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxddxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxddddddddddddddddddxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxdd%ddddddd%dddddddxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxdddddd%ddddddd%dddxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxddddddddddddddddddxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'sinkward-stair', x: 5, y: 19, to: { areaId: 'sinkward', warpId: 'sinkhole-stair' }, exit: 'up' },
    {
      id: 'river-passage',
      x: 41,
      y: 14,
      to: { areaId: 'river-caves', warpId: 'sinkhole-passage' },
      exit: 'left',
    },
  ],
  objects: [
    { kind: 'item', id: 'pick', x: 3, y: 12, itemId: 'survey-pick' },
    {
      kind: 'sign',
      id: 'antechamber-sign',
      x: 7,
      y: 12,
      text: 'Beyond this chamber the galleries are dark.',
    },
    { kind: 'dig', id: 'dig-1', x: 20, y: 26 },
    { kind: 'dig', id: 'dig-2', x: 24, y: 27 },
    { kind: 'dig', id: 'dig-3', x: 28, y: 26 },
    { kind: 'dig', id: 'dig-4', x: 32, y: 27 },
    { kind: 'npc', id: 'loom-inscription', x: 29, y: 2, facing: 'down' },
  ],
  habitats: [
    { habitatId: 'sinkhole-galleries', rect: [17, 7, 11, 15] },
    { habitatId: 'sinkhole-dig', rect: [18, 25, 18, 4] },
  ],
  spawn: { x: 5, y: 18, facing: 'up' },
});
