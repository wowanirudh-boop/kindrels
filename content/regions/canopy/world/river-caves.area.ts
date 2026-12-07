/**
 * The river caves (track R5): the underground beneath the reef. The cave mouth opens on the islet in
 * Reef Shallows (Reed Skiff) into a lit chamber with a flooded pool (water habitat); a dark gallery
 * (walk habitat, Glow Lantern) runs east to the passage under Sinkward. Levels [330, 420].
 */
import { defineArea } from '../../../_lib';
import { CANOPY_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'river-caves',
  regionId: 'canopy',
  kind: 'underground',
  name: 'River caves',
  climate: 'coast',
  legend: CANOPY_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxfxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxffffffddddd::::::::::::xxxxxxxxxxxxxxxxxxxx',
    'xxxxxffffffddddd::::::::::::xxxxxxxxxxxxxxxxxxxx',
    'xxxxxffffffxxxxx::::::::::::xxxxxxxxxxxxxxxxxxxx',
    'xxxxxffffffxxxxx::::::::::::xxxxxxxxxxxxxxxxxxxx',
    'xxfffffffffxxxxx::::::::::::xxxxxxxxxxxxxxxxxxxx',
    'xxfwwwfffffxxxxx::::::::::::xxxxxxxddddddddddxxx',
    'xxfwwwfffffdxxxx::::::::::::xxxxxxdddddddddddxxx',
    'xxfffwwwwffddddd::::::::::::ddddddddddddddddixxx',
    'xxfffwwwwffddddd::::::::::::dddddddddddddddddxxx',
    'xxfffwwwwffxxxxx::::::::::::xxxxxxxddddddddddxxx',
    'xxfffffffffxxxxx::::::::::::xxxxxxxddddddddddxxx',
    'xxffffiffffxxxxx::::::::::::xxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxx::::::::::::xxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxx::::::::::::xxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxdddddddddd::::::xxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxdddddddddd::::::xxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxwwwwwwwwwwwwxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxwwwwwwwwwwwwxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxwwwwwwwwwwwwxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'cave-mouth', x: 6, y: 16, to: { areaId: 'reef-shallows', warpId: 'cave-mouth' }, exit: 'up' },
    {
      id: 'sinkhole-passage',
      x: 44,
      y: 12,
      to: { areaId: 'great-sinkhole', warpId: 'river-passage' },
      exit: 'left',
    },
  ],
  objects: [{ kind: 'sign', id: 'mouth-sign', x: 8, y: 12, text: 'The river runs under the reef here.' }],
  habitats: [
    { habitatId: 'river-caves-pool', rect: [3, 10, 3, 2] },
    { habitatId: 'river-caves-pool', rect: [5, 12, 4, 3] },
    { habitatId: 'river-caves-pool', rect: [16, 21, 12, 3] },
    { habitatId: 'river-caves-gallery', rect: [16, 5, 12, 16] },
  ],
  spawn: { x: 6, y: 15, facing: 'up' },
});
