/**
 * Delta Crown arena (track R1): the championship venue. A sand floor ringed by stands, the entrance on the south side.
 * The championship flow is later work; this is the room.
 */
import { defineArea } from '../../../_lib';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'delta-crown-arena',
  regionId: 'tidewater',
  kind: 'venue',
  name: 'Delta Crown arena',
  climate: 'coast',
  legend: TIDEWATER_LEGEND,
  ground: [
    'EEEEEEEEEEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEEEEEEEEEE',
    'EEEEEEEEEEvvvvEEEEEEEEEE',
    'EEEooooooooooooooooooEEE',
    'EEEooooooooooooooooooEEE',
    'EEEoooAAAAAAAAAAAAoooEEE',
    'EEEoooAAAAAAAAAAAAoooEEE',
    'EEEoooAAAAAAAAAAAAoooEEE',
    'EEEoooAAAAAAAAAAAAoooEEE',
    'EEEoooAAAAAAAAAAAAoooEEE',
    'EEEoooAAAAAAAAAAAAoooEEE',
    'EEEoooAAAAAAAAAAAAoooEEE',
    'EEEoooAAAAAAAAAAAAoooEEE',
    'EEEoooAAAAAAAAAAAAoooEEE',
    'EEEooooooooooooooooooEEE',
    'EEEooooooooooooooooooEEE',
    'EEEEEEEEEEooooEEEEEEEEEE',
    'EEEEEEEEEEooooEEEEEEEEEE',
    'EEEEEEEEEEooooEEEEEEEEEE',
    'EEEEEEEEEEEEDEEEEEEEEEEE',
  ],
  warps: [{ id: 'entrance', x: 12, y: 19, to: { areaId: 'delta-crown', warpId: 'arena-door' }, exit: 'up' }],
  objects: [{ kind: 'sign', id: 'arena-sign', x: 12, y: 16, text: 'The championship arena.' }],
  spawn: { x: 12, y: 18, facing: 'up' },
});
