/**
 * Stiltmoor Hall (track T21): the water/grass hall's interior and door only. Its trainers and
 * hall master are track T24's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'stiltmoor-hall',
  regionId: 'tidewater',
  kind: 'hall',
  name: 'Stiltmoor Hall',
  legend: TIDEWATER_LEGEND,
  ground: [
    '||||||||||||||||',
    '|ooooovvvvooooo|',
    '|opppovvvvopppo|',
    '|opppoommoopppo|',
    '|opppoommoopppo|',
    '|oooooommoooooo|',
    '|oooooommoooooo|',
    '|oooooommoooooo|',
    '|ommmoommoommmo|',
    '|ommmoommoommmo|',
    '|ommmoommoommmo|',
    '|oooooommoooooo|',
    '|oooooommoooooo|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'stiltmoor', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    // The hall's trial guide (track LEADERS-tidewater, `./hall-trials.ts`).
    { kind: 'npc', id: 'trial-guide', x: 11, y: 11, facing: 'left' },
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Stiltmoor Hall: water and grass.' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
