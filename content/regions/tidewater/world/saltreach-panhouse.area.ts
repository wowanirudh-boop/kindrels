/**
 * The pan reeve's house in Saltreach (track TOWNLIFE-tidewater): the pan ledger, a rug, and the
 * reeve who keeps count of every pan the sea takes.
 */
import { defineArea } from '../../../_lib';
import { room } from './interiors';

export const AREA = defineArea(
  room({
    id: 'saltreach-panhouse',
    name: 'Pan reeve’s house',
    ground: [
      'WWWWWWWWWWWW',
      'WWWWWWWWWWWW',
      'WyaaSSSSaaxW',
      'WaaaaaaaaaaW',
      'WaammmmaaaaW',
      'WaammmmaaaxW',
      'WWWWWDWWWWWW',
    ],
    back: { areaId: 'saltreach', warpId: 'panhouse-door' },
    colors: { W: 0xe8d0a8, m: 0x9a6a3a },
    objects: [
      { kind: 'npc', id: 'pan-clerk', x: 7, y: 3, facing: 'down' },
      { kind: 'npc', id: 'reeve-child', x: 3, y: 5, facing: 'right' },
      {
        kind: 'sign',
        id: 'ledger',
        x: 9,
        y: 3,
        text: 'The pan ledger. Two pans lost to the spring tide, both on the seaward side.',
      },
    ],
  }),
);
