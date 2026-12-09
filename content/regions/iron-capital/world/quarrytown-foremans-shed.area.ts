/**
 * Quarrytown's foreman's shed (track TOWNLIFE-iron-capital): Foreman Radek's timber shed at the
 * foot of the haul ramp. The survey maps lie open on the desk, the shift board hangs by the
 * door, and his clerk keeps the tally. One name on the board was struck out after the draw,
 * then written back in pencil.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'quarrytown-foremans-shed',
    name: 'Foreman’s shed',
    rows: ['HHHHHHHHHH', 'HHHHHHHHHH', 'HKKKpppbxH', 'HpppppppxH', 'HppppppppH', 'HOpppppFFH', 'HHHHDHHHHH'],
    back: { areaId: 'quarrytown', warpId: 'shed-door' },
    people: [{ id: 'shed-clerk', x: 5, y: 3, facing: 'down' }],
    signs: [
      {
        id: 'survey-maps',
        x: 2,
        y: 2,
        text: 'Survey maps of the deep seams. A side gallery is circled twice: “Old Seven. Sealed?”',
      },
      {
        id: 'shift-board',
        x: 5,
        y: 1,
        text: 'Shift board. Day crew, night crew, blasting crew. One name struck out, then written back in pencil.',
      },
      {
        id: 'sample-sacks',
        x: 8,
        y: 3,
        text: 'Core samples in sacks, tagged for the Ministry’s stone office.',
      },
    ],
  }),
);
