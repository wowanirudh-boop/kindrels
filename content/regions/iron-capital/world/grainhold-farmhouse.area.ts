/**
 * Farmer Jana's farmhouse (track TOWNLIFE-iron-capital): one warm room. The hearth on the back
 * wall, the table by the window, seed potatoes in the corner, and the harness on its peg with
 * nobody to wear it. Her father keeps the fire.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'grainhold-farmhouse',
    name: 'Jana’s farmhouse',
    // biome-ignore format: one row per line keeps the room readable
    rows: [
      'HHHHHHHHHHH',
      'HbbpppppSSH',
      'HppppmmpppH',
      'HSppmmmmppH',
      'HSpppppppjH',
      'HHHHDHHHHHH',
    ],
    back: { areaId: 'grainhold', warpId: 'farmhouse-door' },
    people: [{ id: 'farmhouse-grandad', x: 3, y: 1, facing: 'down' }],
    signs: [
      {
        id: 'harness',
        x: 6,
        y: 1,
        text: 'A harness on the wall, sized for a big puller. Nobody has oiled it since spring.',
      },
      { id: 'fair-rosettes', x: 9, y: 2, text: 'Three harvest-fair rosettes, pinned in a row.' },
    ],
  }),
);
