/**
 * The university hub (track T21): the campus green, the travel desk under the university's
 * south front (the clerk stands at the counter, (21, 7)) and the east gate into the Tidewater
 * Delta, closed until the desk books an expedition (world-regions draft §3.6).
 */
import { defineArea } from '../../_lib';
import { HUB_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'campus',
  regionId: 'hub',
  kind: 'town',
  name: 'University campus',
  climate: 'plains',
  legend: HUB_LEGEND,
  ground: [
    '####################################',
    '#.........BBBBBBBBBBBBBBBB.........#',
    '#..TT.....BBBBBBBBBBBBBBBB.....T...#',
    '#.........BBBBBBBBBBBBBBBB...T.....#',
    '#....fff..BBBBBBBBBBBBBBBB.........#',
    '#....fff........._.................#',
    '#....fff........._.................#',
    '#............ooooookkkkk..FFF......#',
    '#.T..........ooooooooooo..FFF......#',
    '#............ooooooooooo...........#',
    '#............ooooooooooo..........gA',
    '#____________ooooooooooo__________gg',
    '#............ooooooooooo..........gA',
    '#............ooooooooooo...........#',
    '#.......FFF..oooooooooooFFF.....T..#',
    '#.......FFF......_......FFF........#',
    '#................_..........T......#',
    '#..T......T......_.................#',
    '#................_.......T.........#',
    '#....T..........._.............T...#',
    '#................_.................#',
    '####################################',
  ],
  overhead: [
    '                                    ',
    '          rrrrrrrrrrrrrrrr          ',
    '          rrrrrrrrrrrrrrrr          ',
    '          rrrrrrrrrrrrrrrr          ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
  ],
  warps: [
    { id: 'tidewater-arch', x: 35, y: 11, to: { areaId: 'stiltmoor', warpId: 'hub-gate' }, exit: 'left' },
  ],
  gates: [
    {
      id: 'tidewater-gate',
      x: 35,
      y: 11,
      to: { areaId: 'stiltmoor', warpId: 'hub-gate' },
      leadsTo: 'tidewater',
      closedText: 'The east gate opens once the travel desk has booked a journey to the Tidewater Delta.',
    },
  ],
  objects: [
    { kind: 'npc', id: 'travel-clerk', x: 21, y: 7, facing: 'down' },
    { kind: 'sign', id: 'desk-sign', x: 24, y: 8, text: 'Travel desk: expeditions and revisits.' },
    { kind: 'sign', id: 'gate-sign', x: 33, y: 10, text: 'East gate: the Tidewater Delta.' },
  ],
  spawn: { x: 17, y: 16, facing: 'up' },
});
