/**
 * The sunken customs cellars (track R1; world-regions draft §3.7): the second underground area, under the ruined
 * customs house on Eveningtide Flats. A lit antechamber by the stair, then DARK corridors (the Glow Lantern):
 * the rubble gallery (walking habitat), a flooded stretch (the Reed Skiff), the dig chamber (four dig spots
 * and the dig habitat) and, beyond it, the lit room where a story hook lives.
 */
import { defineArea } from '../../../_lib';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'customs-cellars',
  regionId: 'tidewater',
  kind: 'underground',
  name: 'Sunken customs cellars',
  climate: 'coast',
  legend: TIDEWATER_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxffffffffxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxffffffffxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxffffffffxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxffffffffxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxffffffffxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxfffddfffxx',
    'xxxxxxxxxxxc::::::::::cxxxxxxxxxxddxxxxx',
    'xxxxxxxxxxx::::::::::::xxxxxxxxxxddxxxxx',
    'xxxxxxxxxxx::::::::::::xxxddddddddxxxxxx',
    'xxxxxxxxxxx::::::::::::xxxddddd%ddxxxxxx',
    'xxxxxxxxxxx::::::::::::xxxdd%dddddxxxxxx',
    'xxxxxxxxxxx::::::::::::xxxddddddddxxxxxx',
    'xxxxxxxxxxxc::::::::::cxxxddd%dd%dxxxxxx',
    'xxfffffffffddxxxxxxxxxxxxxddddddddxxxxxx',
    'xxfffffffffddxxxxxxxxxxxxxxddxxxxxxxxxxx',
    'xxfffffffffdddddddwwwwdddddddxxxxxxxxxxx',
    'xxfffffffffdddddddwwwwdddddddxxxxxxxxxxx',
    'xxfffffffffxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxfffffffffxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxuxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    {
      id: 'customs-stair',
      x: 5,
      y: 21,
      to: { areaId: 'eveningtide-flats', warpId: 'customs-door' },
      exit: 'up',
    },
  ],
  objects: [
    {
      kind: 'sign',
      id: 'antechamber-sign',
      x: 8,
      y: 16,
      text: 'Customs ledgers, rotted to pulp. The lower rooms are dark.',
    },
    { kind: 'dig', id: 'dig-1', x: 28, y: 12 },
    { kind: 'dig', id: 'dig-2', x: 31, y: 11 },
    { kind: 'dig', id: 'dig-3', x: 29, y: 14 },
    { kind: 'dig', id: 'dig-4', x: 32, y: 14 },
  ],
  habitats: [
    { habitatId: 'customs-cellars-galleries', rect: [11, 8, 12, 7] },
    { habitatId: 'customs-cellars-dig', rect: [26, 10, 8, 6] },
  ],
  spawn: { x: 5, y: 20, facing: 'up' },
});
