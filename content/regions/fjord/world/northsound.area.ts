/**
 * Northsound (track R4): the championship venue, at the head of the fjord. The arena is the
 * walled yard at the north; its gate faces the main street. The doubles hall stands to the west.
 * The harbour to the south is closed to boats.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FJORD_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'northsound',
  regionId: 'fjord',
  kind: 'venue',
  name: 'Northsound',
  climate: 'coast',
  legend: FJORD_LEGEND,
  ground: [
    '############################################',
    '############################################',
    '#####..##...##LLLLLLLLLLLLLLLL#.#.#####.####',
    '##............LooooooooooooooL............##',
    '##.LLLLLLLLL..LoooooUUUUoooooL...HHHHH....##',
    '##.LLLLLLLLL..LoooooUUUUoooooL...HHHHH....##',
    '##.LLLLLLLLL..LooooooooooooooL...HHHHH....##',
    '##.LLLLLLLLL..LooooooooooooooL...HHHHH....##',
    '##.LLLLLLLLL..LooooooooooooooL............##',
    '##.LLLLDLLLL..LooooooooooooooL............##',
    '##....._......LLLLLLLgggLLLLLL............##',
    '##....._.............___..................##',
    '____________________________________________',
    '____________________________________________',
    '____________________________________________',
    '____________________________________________',
    '##........................................##',
    '##..HHHHH...HHHHH.................HHHHH...##',
    '##..HHHHH...HHHHH.................HHHHH...##',
    '##..HHHHH...HHHHH.................HHHHH...##',
    '##........................................##',
    '##................====....................##',
    '##~~~~~~~~~~~~~~~~====~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~====~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~====~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~====~~~~~~~~~~~~~~~~~~~~##',
    '############################################',
    '############################################',
  ],
  overhead: [
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '   rrrrrrrrr                     rrrrr      ',
    '   rrrrrrrrr                     rrrrr      ',
    '   rrrrrrrrr                     rrrrr      ',
    '   rrrrrrrrr                                ',
    '   rrrrrrrrr                                ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '    rrrrr   rrrrr                 rrrrr     ',
    '    rrrrr   rrrrr                 rrrrr     ',
    '    rrrrr                         rrrrr     ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    { id: 'hall-door', x: 7, y: 9, to: { areaId: 'northsound-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [{ edge: 'left', areaId: 'basalt-flats', offset: 0, range: [12, 16] }],
  objects: [
    { kind: 'sign', id: 'town-sign', x: 2, y: 11, text: 'Northsound. Head of the fjord.' },
    { kind: 'sign', id: 'arena-sign', x: 19, y: 11, text: 'Northsound Arena: the championship.' },
    { kind: 'sign', id: 'hall-sign', x: 9, y: 10, text: 'Northsound Hall: doubles.' },
    // Townsfolk (track ENTRY-fjord). The mending house (red roof) and the store (blue roof)
    // are stamped on below (track WD-fjord).
    { kind: 'npc', id: 'ferry-pilot', x: 19, y: 21, facing: 'up' },
    { kind: 'npc', id: 'arena-fan', x: 25, y: 11, facing: 'left' },
    { kind: 'npc', id: 'herring-seller', x: 8, y: 20, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'council-watcher', x: 40, y: 11, facing: 'left', wander: { radius: 1 } },
    { kind: 'npc', id: 'bracket-keeper', x: 28, y: 17, facing: 'up' },
    { kind: 'npc', id: 'net-weaver', x: 30, y: 20, facing: 'down', wander: { radius: 2 } },
    // NPC-REGION: living NPCs and pickups.
    { kind: 'npc', id: 'cheer-sol', x: 35, y: 14, facing: 'down' },
    pickup(39, 2, 'remedy-tonic', { hidden: true }),
  ],
  spawn: { x: 3, y: 12, facing: 'right' },
});

/** The mending house and the store (track WD-fjord, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 33, y: 4 }, store: { x: 12, y: 16 } });
