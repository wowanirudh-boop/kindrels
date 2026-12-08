/**
 * The Horizon Quarter (track ENDGAME; design document §23 v0.45): the endgame hub, west of the
 * campus through the Horizon gate, which opens after the epilogue (`hub-epilogue-done`). Eight
 * venues line the plaza, two rows of four, each with its attendant at the door (the facilities
 * of content/endgame/facilities.ts); the grandmaster sets the trials at the south-east corner, and the Crown Circuit's steward
 * (the tournament) stands on the plaza's east side.
 * Along the south walk: the Quarter's mending house healer, a store, the Atlas board (World
 * Arena and expeditions) and the expedition guide. Exits: the Horizon gate back to the campus,
 * and the ferry to the World Arena. The people's lines are in ./horizonScripts.ts.
 */
import { defineArea } from '../../_lib';
import { HUB_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'horizon-quarter',
  regionId: 'hub',
  kind: 'town',
  name: 'Horizon Quarter',
  climate: 'plains',
  legend: HUB_LEGEND,
  ground: [
    '##############################',
    '#BBBBB.BBBBB.BBBBB.BBBBB.BBBB#',
    '#BBBBB.BBBBB.BBBBB.BBBBB.BBBB#',
    '#............................#',
    '#..oooooooooooooooooooooooo..#',
    '#..o......................o..#',
    '#..o..ff..............FF..o..#',
    'g__o..ff.....______...FF..o..#',
    '#..o.........______.......o..#',
    '#..o......................o..#',
    '#..oooooooooooooooooooooooo..#',
    '#............................#',
    '#BBBBB.BBBBB.BBBBB.BBBBB.BBBB#',
    '#BBBBB.BBBBB.BBBBB.BBBBB.BBBB#',
    '#............................#',
    '#.T........................T.#',
    '#............................#',
    '##############################',
  ],
  warps: [{ id: 'campus-gate', x: 0, y: 7, to: { areaId: 'campus', warpId: 'horizon-arch' }, exit: 'right' }],
  objects: [
    // The venues' attendants, one at each door (north row, then south row).
    { kind: 'npc', id: 'hq-horizon-spire', x: 3, y: 3, facing: 'down' },
    { kind: 'npc', id: 'hq-twin-span', x: 9, y: 3, facing: 'down' },
    { kind: 'npc', id: 'hq-colossus-court', x: 15, y: 3, facing: 'down' },
    { kind: 'npc', id: 'hq-hourglass-keep', x: 21, y: 3, facing: 'down' },
    { kind: 'npc', id: 'hq-warden-ring', x: 3, y: 11, facing: 'down' },
    { kind: 'npc', id: 'hq-long-road', x: 9, y: 11, facing: 'down' },
    { kind: 'npc', id: 'hq-lantern-archive', x: 15, y: 11, facing: 'down' },
    { kind: 'npc', id: 'hq-kindred-bridge', x: 21, y: 11, facing: 'down' },
    { kind: 'npc', id: 'hq-grandmaster', x: 27, y: 11, facing: 'down' },
    // The south walk: services.
    { kind: 'npc', id: 'hq-healer', x: 4, y: 15, facing: 'up' },
    { kind: 'npc', id: 'hq-shop-clerk', x: 9, y: 15, facing: 'up' },
    { kind: 'npc', id: 'hq-atlas-board', x: 15, y: 15, facing: 'up' },
    { kind: 'npc', id: 'hq-expedition-guide', x: 21, y: 15, facing: 'up' },
    // The plaza: the professor, two rivals, and the ferry to the World Arena.
    { kind: 'npc', id: 'hq-ashdown', x: 5, y: 8, facing: 'left' },
    { kind: 'npc', id: 'hq-rival-cassia', x: 12, y: 5, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'hq-rival-nadia', x: 19, y: 9, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'hq-ferry', x: 27, y: 3, facing: 'down' },
    // The tournament venue's steward (track ENDGAME: §23's tournaments).
    { kind: 'npc', id: 'hq-crown-circuit', x: 27, y: 7, facing: 'left' },
    {
      kind: 'sign',
      id: 'hq-sign',
      x: 2,
      y: 6,
      text: 'Horizon Quarter. Eight venues, the grandmaster’s trials, and the ferry to the World Arena.',
    },
    {
      kind: 'sign',
      id: 'hq-walk-sign',
      x: 2,
      y: 14,
      text: 'South walk: healer, store, Atlas board, expedition guide.',
    },
  ],
  spawn: { x: 1, y: 7, facing: 'right' },
});
