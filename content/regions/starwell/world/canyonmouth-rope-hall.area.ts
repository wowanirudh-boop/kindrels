/**
 * The rope guild's hall in Canyonmouth (track TOWNLIFE-starwell): a long room cut into the red
 * wall, ropes coiled on pegs, a practice wall at the back and the guild's tally of shed rocks.
 */
import { defineArea } from '../../../_lib';
import { landmarkRoom } from './interiors';

export const AREA = defineArea(
  landmarkRoom('canyonmouth', {
    id: 'canyonmouth-rope-hall',
    name: 'Rope guild hall',
    door: 'rope-hall-door',
    ground: [
      '#############',
      '#xx.xx.xx.xx#',
      '#...........#',
      '#.SSS...SSS.#',
      '#...........#',
      '#.F.......B.#',
      '#...........#',
      '######E######',
    ],
    npcs: [
      { id: 'guild-tallyman', x: 6, y: 2, facing: 'down' },
      { id: 'practice-climber', x: 3, y: 2, facing: 'up' },
    ],
    signs: [
      {
        id: 'rock-tally',
        x: 10,
        y: 4,
        text: 'Rocks shed by the red wall. Before the blasting: four a year. This month: thirty-one.',
      },
    ],
  }),
);
