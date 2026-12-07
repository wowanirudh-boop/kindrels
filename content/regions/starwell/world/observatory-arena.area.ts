/**
 * Observatory Arena (track R3): the region's championship venue, under the dome's shadow in
 * Starwell. Interior and door only; the bracket, stages and rivals are the competition tracks'.
 */
import { defineArea } from '../../../_lib';
import { STARWELL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'observatory-arena',
  regionId: 'starwell',
  kind: 'venue',
  name: 'Observatory Arena',
  climate: 'cold',
  legend: STARWELL_LEGEND,
  ground: [
    '||||||||||||||||||||||||||||',
    '|tttttttttttttttttttttttttt|',
    '|tttttttttttttttttttttttttt|',
    '|tttttttttttttttttttttttttt|',
    '|ttsssssssssssssssssssssstt|',
    '|ttsssssssssssssssssssssstt|',
    '|ttsssssssssssssssssssssstt|',
    '|ttsssssssssssssssssssssstt|',
    '|ttsssssssssssssssssssssstt|',
    '|ttsssssssssssssssssssssstt|',
    '|ttsssssssssssssssssssssstt|',
    '|ttsssssssssssssssssssssstt|',
    '|ttsssssssssssssssssssssstt|',
    '|ttsssssssssssssssssssssstt|',
    '|ttsssssssssssssssssssssstt|',
    '|ttttttttttttsstttttttttttt|',
    '|ttttttttttttsstttttttttttt|',
    '|ttttttttttttsstttttttttttt|',
    '|ssssssssssssssssssssssssss|',
    '|||||||||||||D||||||||||||||',
  ],
  warps: [{ id: 'entrance', x: 13, y: 19, to: { areaId: 'starwell', warpId: 'arena-door' }, exit: 'up' }],
  objects: [
    { kind: 'npc', id: 'arena-marshal', x: 13, y: 5, facing: 'down' },
    {
      kind: 'sign',
      id: 'arena-plaque',
      x: 11,
      y: 17,
      text: 'Observatory Arena. The final stage is fought on the sand.',
    },
  ],
  spawn: { x: 13, y: 18, facing: 'up' },
});
