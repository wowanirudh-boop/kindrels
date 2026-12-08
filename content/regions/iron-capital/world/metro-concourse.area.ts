/**
 * The metro concourse (track R7; world-regions draft §9): four stops (Foundry Ward, Old Quarter, Canal Ward, Portwatch) joined by a dark tunnel. The platforms are lit; the tunnel needs the Glow Lantern. The stops are fixed warps (no item); the story track decides when the line counts as restored and fast travel opens. A dig chamber lies off the tunnel.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'metro-concourse',
  regionId: 'iron-capital',
  kind: 'underground',
  name: 'Metro concourse',
  climate: 'hot',
  legend: IRON_CAPITAL_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxuxxxxxxxxxxxuxxxxxxxxxxxuxxxxxxxxxxxuxxxxx',
    'xxxxPPPPPxxxxxxxPPPPPxxxxxxxPPPPPxxxxxxxPPPPPxxx',
    'xxxxPPPPPxxxxxxxPPPPPxxxxxxxPPPPPxxxxxxxPPPPPxxx',
    'xxxxPPPPPxxxxxxxPPPPPxxxxxxxPPPPPxxxxxxxPPPPPxxx',
    'xxxxPPPPPxxxxxxxPPPPPxxxxxxxPPPPPxxxxxxxPPPPPxxx',
    'xxxxPPPPPxxxxxxxPPPPPxxxxxxxPPPPPxxxxxxxPPPPPxxx',
    'xxxxxdddxxxxxxxxxdddxxxxxxxxxdddxxxxxxxxxdddxxxx',
    'xxdddddddd::::::ddddddddddddddddddd::::::dddddxx',
    'xxRRRRRRRR::::::RRRRRRRRRRRRRRRRRRR::::::RRRRRxx',
    'xxdddddddd::::::ddddddddddddddddddd::::::dddddxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxddxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxddxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxddxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxddddddddddddddddxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxdddddd%dddddddddxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxdd%dddddddddddddxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxdddddddddd%dddddxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxddddddddddddddddxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxddddddddddddd%ddxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxdddd%ddd%dddddddxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxddddddddddddddddxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'foundry-stair', x: 6, y: 2, exit: 'down', to: { areaId: 'foundry-ward', warpId: 'metro-stair' } },
    { id: 'canal-stair', x: 30, y: 2, exit: 'down', to: { areaId: 'canal-ward', warpId: 'metro-stair' } },
    {
      id: 'old-quarter-stair',
      x: 18,
      y: 2,
      exit: 'down',
      to: { areaId: 'old-quarter', warpId: 'metro-stair' },
    },
    { id: 'portwatch-stair', x: 42, y: 2, exit: 'down', to: { areaId: 'portwatch', warpId: 'metro-stair' } },
  ],
  objects: [
    // NPC-REGION: living NPCs and pickups.
    pickup(8, 7, 'rekindle-spark', { hidden: true }),
    { kind: 'dig', id: 'dig-1', x: 20, y: 17 },
    { kind: 'dig', id: 'dig-2', x: 24, y: 16 },
    { kind: 'dig', id: 'dig-3', x: 28, y: 18 },
    { kind: 'dig', id: 'dig-4', x: 31, y: 20 },
    { kind: 'dig', id: 'dig-5', x: 22, y: 21 },
    { kind: 'dig', id: 'dig-6', x: 26, y: 21 },
    { kind: 'sign', id: 'platform-sign', x: 8, y: 6, text: 'Metro. The tunnel beyond is unlit.' },
  ],
  habitats: [
    { habitatId: 'metro-tunnel', rect: [10, 9, 6, 3] },
    { habitatId: 'metro-tunnel', rect: [35, 9, 6, 3] },
    { habitatId: 'metro-dig', rect: [18, 15, 16, 8] },
  ],
  spawn: { x: 6, y: 3, facing: 'down' },
});
