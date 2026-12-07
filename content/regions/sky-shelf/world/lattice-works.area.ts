/**
 * Lattice Works: a forced-evolution laboratory, a story dungeon. This track builds the shell, its door and
 * named script hooks only; the faction beats, encounters and trainers belong to the story and trainer tracks.
 * The dais at the north end is the lab core.
 */
import { defineArea } from '../../../_lib';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'lattice-works',
  regionId: 'sky-shelf',
  kind: 'interior',
  name: 'Lattice Works',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '||||||||||||||||||||||||||||||',
    '|___________vvvvvv___________|',
    '|___________vvvvvv___________|',
    '|____________________________|',
    '|___NNNNNNNNNN__NNNNNNNNNN___|',
    '|____________________________|',
    '|__NNN__________________NNN__|',
    '|__NNN__________________NNN__|',
    '|____________________________|',
    '|___NNNNNNNNNN__NNNNNNNNNN___|',
    '|____________________________|',
    '|__NNN__________________NNN__|',
    '|__NNN__________________NNN__|',
    '|____________________________|',
    '|___NNNNNNNNNN__NNNNNNNNNN___|',
    '|____________________________|',
    '|____________________________|',
    '|____________eeee____________|',
    '|____________eeee____________|',
    '|____________eeee____________|',
    '|____________________________|',
    '|____________________________|',
    '|____________________________|',
    '|||||||||||||||D||||||||||||||',
  ],
  warps: [{ id: 'entrance', x: 15, y: 23, to: { areaId: 'lattice', warpId: 'works-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'lab-sign', x: 12, y: 21, text: 'Lattice Works.' },
    { kind: 'npc', id: 'lab-core', x: 15, y: 3, facing: 'down' },
  ],
  spawn: { x: 15, y: 22, facing: 'up' },
});
