/**
 * Tethergreen: the small gate village where the university's north arch lands (track
 * ENTRY-sky-shelf). It sits west of Anchorrest, so the first place a visitor stands in is a
 * friendly one with no hall: the Wardens' gate warden, a healer's stall, a shop and a handful of
 * villagers. No wild ground. The path runs east into Anchorrest (Starstone Hall).
 */
import { defineArea } from '../../../_lib';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'tethergreen',
  regionId: 'sky-shelf',
  kind: 'town',
  name: 'Tethergreen',
  climate: 'plains',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^ggggggg^^^^^^^^^^^^^',
    '^^^^^^^ggTgggTgggggggggg^^^^^^^^',
    '^^^^^gggggggggggggggggTgggg^^^^^',
    '^^^^gHHHHHgggggggHHHHHgggggg^^^^',
    '^^^ggHHHHHgggggggHHHHHggggTgg^^^',
    '^^^ggHHDHHgggTgggHHDHHgggggggg^^',
    '^^ggTgg.ggggggggggg.gggggggggT^^',
    '^^gTggg.ggk.kgggggg.ggk.kggTggg^',
    '^gggggg.gggggggTggg.ggggggggTgg^',
    '^g......ggggggggggg.ggggTgggggg^',
    '^g......ggggggggggg.gggggggggggg',
    '................................',
    '................................',
    '^...............................',
    '^g......ggggggggggggg.gggggggggg',
    '^g......ggggg....gggg.ggggggggg^',
    '^^Tgggg.ggggg.##.gggg.ggggggTgg^',
    '^^gggHHHHHggg.##.ggHHHHHgggggg^^',
    '^^^TgHHHHHggg....ggHHHHHggTggg^^',
    '^^^ggHHDHHgTgggggggHHDHHggggg^^^',
    '^^^^#ggggggggggggggggggggTgg^^^^',
    '^^^^^^gggTgggggggTgggg#ggg^^^^^^',
    '^^^^^^^^ggggggggggggggg^^^^^^^^^',
    '^^^^^^^^^^^ggggggg^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [{ id: 'hub-gate', x: 0, y: 14, to: { areaId: 'campus', warpId: 'sky-shelf-arch' }, exit: 'right' }],
  gates: [{ id: 'to-hub', x: 0, y: 14, to: { areaId: 'campus', warpId: 'sky-shelf-arch' }, leadsTo: 'hub' }],
  seams: [{ edge: 'right', areaId: 'anchorrest', offset: 0, range: [12, 18] }],
  objects: [
    { kind: 'sign', id: 'arch-sign', x: 1, y: 12, text: 'West: the university arch.' },
    { kind: 'sign', id: 'village-sign', x: 3, y: 11, text: 'Tethergreen. Gate of the Sky Shelf.' },
    { kind: 'sign', id: 'healer-sign', x: 13, y: 11, text: 'Healer. Rest your Kindrels here, free.' },
    { kind: 'sign', id: 'shop-sign', x: 25, y: 11, text: 'Shop: orbs, salves and charms.' },
    { kind: 'sign', id: 'east-sign', x: 28, y: 13, text: 'East: Anchorrest and Starstone Hall (astra).' },
    {
      kind: 'sign',
      id: 'tether-sign',
      x: 13,
      y: 17,
      text: 'The First Tether: the Wardens’ oldest mooring stone.',
    },
    // The gate warden meets the player on the first visit (the region intro walks her to the arch).
    { kind: 'npc', id: 'gate-warden', x: 5, y: 12, facing: 'down' },
    { kind: 'npc', id: 'tethergreen-healer', x: 11, y: 10, facing: 'down' },
    { kind: 'npc', id: 'tethergreen-shop-clerk', x: 23, y: 10, facing: 'down' },
    { kind: 'npc', id: 'kite-kid', x: 16, y: 12, facing: 'down' },
    { kind: 'npc', id: 'meadow-forager', x: 26, y: 13, facing: 'left' },
    { kind: 'npc', id: 'hall-student', x: 24, y: 18, facing: 'up' },
    { kind: 'npc', id: 'tether-elder', x: 17, y: 19, facing: 'left' },
    { kind: 'npc', id: 'lift-lineman', x: 10, y: 17, facing: 'up' },
    { kind: 'npc', id: 'post-courier', x: 9, y: 23, facing: 'up' },
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});
