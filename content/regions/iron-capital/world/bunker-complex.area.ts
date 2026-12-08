/**
 * The bunker complex (track R7; world-regions draft §9): the old depot bunkers under Depot Row. The entry room is lit; the halls are dark (Glow Lantern). The barracks hold the walking habitat, the vault five dig spots. A hatch stair at the top climbs to Frostline Pass.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'bunker-complex',
  regionId: 'iron-capital',
  kind: 'underground',
  name: 'Bunker complex',
  climate: 'cold',
  legend: IRON_CAPITAL_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxuxxxxxxxxx',
    'xxxxxxxxddddddddddddddddddddddddddxxxxxx',
    'xxxxxxxxddddddddddddddddddddddddddxxxxxx',
    'xxxxxxxxddddddddddddddddddddddddddxxxxxx',
    'xxxxxxxxddddddddddddddddddddddddddxxxxxx',
    'xxxxddddddddddxxxxxxddxxxxxxxxxxxxxxxxxx',
    'xxxxdddddd%dddxxxxxxddxxxxxxxxxxxxxxxxxx',
    'xxxxdd%dddddddxxxxxxddxx::::::::::xxxxxx',
    'xxxxddddddddddddddddddxx::::::::::xxxxxx',
    'xxxxddddd%dddddddddddddd::::::::::xxxxxx',
    'xxxxddddddddddxxxxxxdddd::::::::::xxxxxx',
    'xxxxd%dddddd%dxxxxxxddxx::::::::::xxxxxx',
    'xxxxddddddddddxxxxxxddxx::::::::::xxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddxx::::::::::xxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddxx::::::::::xxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddxxxxxxxxxxxxxxxxxx',
    'xxxffffffffxxxxxxxxxddxxxxxxxxxxxxxxxxxx',
    'xxxffffffffxxxxxxxxxddxxxxxxxxxxxxxxxxxx',
    'xxxffffffffddddddddddddddddddddddxxxxxxx',
    'xxxffffffffddddddddddddddddddddddxxxxxxx',
    'xxxffffffffxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxffffffffxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxuxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'depot-stair', x: 6, y: 27, exit: 'up', to: { areaId: 'depot-row', warpId: 'bunker-door' } },
    {
      id: 'hatch-stair',
      x: 30,
      y: 3,
      exit: 'down',
      to: { areaId: 'frostline-pass', warpId: 'bunker-hatch' },
    },
  ],
  objects: [
    // NPC-REGION: living NPCs and pickups.
    pickup(33, 4, 'stamina-draught'),
    pickup(3, 26, 'bright-rekindle', { hidden: true }),
    { kind: 'dig', id: 'dig-1', x: 6, y: 10 },
    { kind: 'dig', id: 'dig-2', x: 9, y: 12 },
    { kind: 'dig', id: 'dig-3', x: 12, y: 14 },
    { kind: 'dig', id: 'dig-4', x: 5, y: 14 },
    { kind: 'dig', id: 'dig-5', x: 10, y: 9 },
    { kind: 'sign', id: 'entry-sign', x: 9, y: 23, text: 'Bunker. Halls beyond are unlit.' },
    { kind: 'item', id: 'seam-pickup', x: 31, y: 14, itemId: 'copper-seam' },
  ],
  habitats: [
    { habitatId: 'bunker-halls', rect: [24, 10, 10, 8] },
    { habitatId: 'bunker-dig', rect: [4, 8, 10, 8] },
  ],
  spawn: { x: 6, y: 26, facing: 'up' },
});
