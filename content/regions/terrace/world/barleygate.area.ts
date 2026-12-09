/**
 * Barleygate (track ENTRY-terrace; redrawn by track TOWNLIFE-terrace): the gate village where
 * the arch from the university opens, a threshing village at the foot of the terraces. It holds
 * no hall and no wild grass. The gate road runs straight east to Stepvale; north of it stand the
 * gate-house mending house (red roof, a few steps from the arch), the steam-pool green with the
 * bakery, the weaver's cottage and the narrow store (blue roof); south of it the fenced barley
 * plot, the threshing floor ringed with standing stones, the granary and the goat pen.
 * The greeter meets first-time arrivals (the region intro, `../story/intro.ts`).
 */
import type { AreaSource } from '../../../../src/contracts/area';
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { homeDoor, roofsOver, serviceDoors } from './build';
import { TERRACE_LEGEND } from './legend';

const GROUND = [
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'T............HHHHHH.......T........T',
  'T.......T....HHHHHH...KKKK.....HHHHT',
  'TT...........HHDHHH...KKKK.....HHHHT',
  'T...........p______p..KDKK.....HHHHT',
  'T.RRRRRR....___MM___.......EEEE....T',
  'T.RRRRRR.T..___MM___.......EEEE....T',
  'T.RRRRRR....________.T.....EEEE....T',
  'T.RRR!RR....p______p.......E!EE.YYYT',
  'T...._.........__..................T',
  'g___________________________________',
  'T___________________________________',
  'TFFFFFFFFF.........................T',
  'TFtttttttF..8___8___8..GGGGGGG.FFFFT',
  'TF.........._________..GGGGGGG.F..FT',
  'TFtttttttF..8_______8..GGGGGGG....FT',
  'TFtttttttFT._________T.GGGDGGG.FFFFT',
  'TFFFFFFFFF..8_______8..............T',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
];

const services = serviceDoors({ id: 'barleygate', name: 'Barleygate' }, { x: 5, y: 8 }, { x: 28, y: 8 });

const TOWN: AreaSource = {
  id: 'barleygate',
  regionId: 'terrace',
  kind: 'town',
  name: 'Barleygate',
  climate: 'plains',
  legend: TERRACE_LEGEND,
  ground: GROUND,
  overhead: roofsOver(GROUND),
  warps: [
    { id: 'hub-gate', x: 0, y: 10, to: { areaId: 'campus', warpId: 'terrace-arch' }, exit: 'right' },
    ...services.warps,
    homeDoor('bakery-door', 15, 3, 'barleygate-bakery'),
    homeDoor('granary-door', 26, 16, 'barleygate-granary'),
  ],
  gates: [{ id: 'to-hub', x: 0, y: 10, to: { areaId: 'campus', warpId: 'terrace-arch' }, leadsTo: 'hub' }],
  seams: [{ edge: 'right', areaId: 'stepvale', offset: 3, range: [10, 12] }],
  objects: [
    ...services.signs,
    // Track NPC-REGION: gift givers, the status tutor and a hidden find in the corner.
    { kind: 'npc', id: 'seed-keeper', x: 8, y: 7, facing: 'down' },
    { kind: 'npc', id: 'salve-aunt', x: 22, y: 12, facing: 'up' },
    { kind: 'npc', id: 'runner', x: 34, y: 6, facing: 'left' },
    { kind: 'npc', id: 'herbalist', x: 10, y: 13, facing: 'up' },
    pickup(34, 1, 'mending-salve', { hidden: true }),
    // The greeter, a step from the gate.
    { kind: 'npc', id: 'gate-greeter', x: 4, y: 9, facing: 'left' },
    // Townsfolk. Baker Rue works inside the bakery now (`barleygate-bakery.area.ts`).
    { kind: 'npc', id: 'barley-farmer', x: 11, y: 15, facing: 'left', wander: { radius: 1 } },
    { kind: 'npc', id: 'flag-weaver', x: 24, y: 6, facing: 'down' },
    { kind: 'npc', id: 'youngster', x: 20, y: 12, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'goat-herder', x: 33, y: 17, facing: 'up', wander: { radius: 1 } },
    { kind: 'npc', id: 'pilgrim', x: 17, y: 9, facing: 'down' },
    { kind: 'npc', id: 'old-climber', x: 31, y: 12, facing: 'left' },
    // Signs.
    { kind: 'sign', id: 'town-sign', x: 2, y: 9, text: 'Barleygate. Gate to the Terrace Highlands.' },
    {
      kind: 'sign',
      id: 'road-sign',
      x: 33,
      y: 9,
      text: 'East: Stepvale and its hall. Then the barley fields.',
    },
    {
      kind: 'sign',
      id: 'threshing-sign',
      x: 16,
      y: 17,
      text: 'The threshing floor. Stones older than the town.',
    },
  ],
  spawn: { x: 1, y: 10, facing: 'right' },
};

export const AREA = defineArea(TOWN);
