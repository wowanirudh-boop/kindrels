/**
 * Timberfall's forester's lodge (track TOWNLIFE-iron-capital): Forester Hanka's log lodge by the
 * sawmill road. A hearth, a map table of the trail with pins where the Ministry crews set their
 * nets, a ledger of ringed wild Kindrels, and her apprentice keeping count while she is out.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'timberfall-lodge',
    name: 'Forester’s lodge',
    rows: [
      'HHHHHHHHHHH',
      'HHHHHHHHHHH',
      'HbppppSSpTH',
      'HpppppppppH',
      'HpKKKpppppH',
      'HppppppmmpH',
      'HHHHHHDHHHH',
    ],
    back: { areaId: 'timberfall', warpId: 'lodge-door' },
    people: [{ id: 'lodge-apprentice', x: 8, y: 4, facing: 'left' }],
    signs: [
      {
        id: 'trail-map',
        x: 3,
        y: 4,
        text: 'A map of Sawmill Trail. Red pins along the ferns: “Nets seen here.”',
      },
      {
        id: 'ring-ledger',
        x: 6,
        y: 2,
        text: 'Ledger of ringed wild Kindrels. Ringed this year: thirty-one. Lost to the nets: nine.',
      },
    ],
    legend: { H: { tile: 'house-wall', flags: ['SOLID'], color: 0x7a5a3a } },
  }),
);
