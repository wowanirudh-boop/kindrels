/**
 * The deep mines (track R7; world-regions draft §3.7): under Quarry Track. Only the antechamber by the quarry stair is lit; the galleries beyond are dark and need the Glow Lantern. The rubble gallery holds the walking habitat, the dig chamber six dig spots. The adit stair climbs to Quarry Track.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'deep-mines',
  regionId: 'iron-capital',
  kind: 'underground',
  name: 'Deep mines',
  climate: 'arid',
  legend: IRON_CAPITAL_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxx::::::::::::::::xxxxxxxxxxxuxxxxxx',
    'xxxxxxxxxx::::::::::::::::xxxxxxxxxxxddxxxxx',
    'xxxxxxxxxx::::::::::::::::xxxxxxxxxxxddxxxxx',
    'xxxxxxxxxx::::::::::::::::xxxxxxxxxxxddxxxxx',
    'xxxxxxxxxx::::::::::::::::xxxxxxxxxxxddxxxxx',
    'xxxxxxxxxx::::::::::::::::xxxxxxxxxxxddxxxxx',
    'xxxxxxxxxx::::::::::::::::xxxxxxxxxxxddxxxxx',
    'xxxxxxxxxx::::::::::::::::xxxxxxxxxxxddxxxxx',
    'xxxxxxxxxxxxxxxxddxxxxxxxxxxxxddddddddddxxxx',
    'xxxxxxxxxxxxxxxxddxxxxxxxxxxxxddddd%ddddxxxx',
    'xxxxxxxxxxxxxxxxddxxxxxxxxxxxxdd%dddddddxxxx',
    'xxxxxxxxxxxxxxxxddxxxxxxxxxxxxddddddddddxxxx',
    'xxxxxxxxxxxxxxxxddxxxxxxxxxxxxd%ddddd%ddxxxx',
    'xxxxxxxxxxxxxxxxddxxxxxxxxxxxxddddddddddxxxx',
    'xxxxxuxxxxxxxxxxddxxxxxxxxxxxxddd%ddddddxxxx',
    'xxfffffffffxxxxxddxxxxxxxxxxxxdddddd%dddxxxx',
    'xxfffffffffxxxxxddxxxxxxxxxxxxddddddddddxxxx',
    'xxfffffffffddddddddddddddddddddddddxxxxxxxxx',
    'xxfffffffffddddddddddddddddddddddddxxxxxxxxx',
    'xxfffffffffxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxfffffffffxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxfffffffffxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'quarry-stair', x: 5, y: 18, exit: 'down', to: { areaId: 'quarrytown', warpId: 'mine-door' } },
    { id: 'adit-stair', x: 37, y: 4, exit: 'down', to: { areaId: 'quarry-track', warpId: 'adit-stair' } },
  ],
  objects: [
    // TOWNLIFE: Kolja, hiding his Kindrel from the draw past the dark galleries.
    { kind: 'npc', id: 'mines-lost-miner', x: 38, y: 20, facing: 'left' },
    // NPC-REGION: living NPCs and pickups.
    pickup(2, 19, 'remedy-tonic'),
    pickup(2, 25, 'summit-orb', { hidden: true }),
    { kind: 'dig', id: 'dig-1', x: 32, y: 14 },
    { kind: 'dig', id: 'dig-2', x: 35, y: 13 },
    { kind: 'dig', id: 'dig-3', x: 37, y: 16 },
    { kind: 'dig', id: 'dig-4', x: 33, y: 18 },
    { kind: 'dig', id: 'dig-5', x: 36, y: 19 },
    { kind: 'dig', id: 'dig-6', x: 31, y: 16 },
    {
      kind: 'sign',
      id: 'antechamber-sign',
      x: 8,
      y: 22,
      text: 'Beyond this chamber the galleries are dark.',
    },
    { kind: 'item', id: 'nodule-pickup', x: 20, y: 6, itemId: 'iron-nodule' },
  ],
  habitats: [
    { habitatId: 'mines-galleries', rect: [10, 4, 16, 8] },
    { habitatId: 'mines-dig', rect: [30, 12, 10, 9] },
  ],
  spawn: { x: 5, y: 19, facing: 'down' },
});
