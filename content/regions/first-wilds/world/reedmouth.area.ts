/**
 * Reedmouth (track TOWNLIFE-first-wilds): the stilt town astride the river mouth, where the
 * river forgets its name and becomes the sea. The channel runs through the middle of the town;
 * the road crosses it on the main boardwalk, a footbridge joins the banks further north, and
 * stilt houses stand in the water along both. The water hall is on the west bank, the
 * smokehouses, net racks and the boat-builder's shed on the east; the old beacon stands on a
 * shingle spit where the channel opens to the sea. The landing pier is empty: the fleet took
 * the boats (the net-mender's quest, `world/quests.ts`).
 */

import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'reedmouth',
  regionId: 'first-wilds',
  kind: 'town',
  name: 'Reedmouth',
  climate: 'coast',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    '############################################',
    '###h#h##hh#hh###~~~~~~~~~~~~~##hhhh#h##hh###',
    '#hLLLLLLLLLLLhh~~~~~~~~~~~~~hhhhhhhhhhhhhhh#',
    '#hLLLLLLLLLLLhhh~~~~~~~~~~~~hhhJJJJJJJhJJJh#',
    '#hLLLLLLLLLLLhhh~~~~~~~~~~~~hhhJJJJJJJhJJJh#',
    '#hLLLLLLLLLLLhhh~JJJJ~~~JJJJ~hhJJJJJJJhJJJh#',
    '#hLLLLLDLLLLLhhh~JJJJ~~~JJJJhhhJJJDJJJhhhhh#',
    '#hhhhh___hhhhhh~~JJJJ~~~JJJJhhhhhhhhhhhhhhh#',
    '#hhhhh___hhhhhhwwwwwwwwwwwwwwwhhhhhhhhhhhhh#',
    '#hhhhh___hhhhhhh~~w~~~~~~~w~~hhhhhhhhhhhhhh#',
    '#hhhhh___hhhhhhh~JJJ~~~~~~w~hhhhhhhhhJJJJJh#',
    '#hhhhh___hhhhhhh~JJJ~~~~~JJJhhhhhhhhhJJJJJh#',
    '#hhhhh___hhhhhh~~JJJ~~~~~JJJhhhhhhhhhJJJJJh#',
    '#hhhhh___hhhhhhh~~~~~~~~~JJJ~hhhhhhhhJJJJJh#',
    '#hhhhh___hhhhhhh~~~~~~~~~~~~hhhhhhhhhhhhh8h#',
    '_______________wwwwwwwwwwwwwww______________',
    '_______________wwwwwwwwwwwwwww______________',
    '_______________wwwwwwwwwwwwwww______________',
    '#hhhhhhhhhhhhhhh~~w~~~~ww~~~hhhhhhhhhhhhh8h#',
    '#qqqqqqqqqqqqqqh~JJJJ~~ww~~~hhhhhhhhhhhhhhh#',
    '#qqqqqqqqqqqqqqh~JJJJ~~ww~~~hhh)))))hh))))h#',
    '#hhhhhhhhhhhhhhh~JJJJ~~ww~~~~hhhhhhhhhhhhhh#',
    '#hhhhhhhhhhhhhh~~~~~~~~ww~~~~hhhhhhhq7hhhhh#',
    '#hJJJJJhhJJJJJhh~~~~~~~ww~~~~~hhhhqqqqhhhhh#',
    '#hJJJJJhhJJJJJhh~~~~~wwww~~~~~~qqqqq~~~~~~~#',
    '#hJJJJJhhJJJJJhh~~~~~~~~~~~~~~~qqqqq~~~~~~~#',
    '#hhhhhhhhhhhhhhh~~~~~~~~~~~~~~~~~hhh~~~~~~~#',
    '#hhhhhhhhhhhhhh~~~~~~~~~~~~~~~~~~~hh~~~~~~~#',
    '##hhh##hhhh#hh#~~~~~~~~~~~~~~~~~~~~q~~~~~~~#',
    '############################################',
  ],
  overhead: [
    '                                            ',
    '                                            ',
    '  rrrrrrrrrrr                               ',
    '  rrrrrrrrrrr                  +++++++ +++  ',
    '  rrrrrrrrrrr                  +++++++ +++  ',
    '  rrrrrrrrrrr    ++++   ++++   +++++++      ',
    '                 ++++   ++++                ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                 +++                 +++++  ',
    '                 +++     +++         +++++  ',
    '                         +++         +++++  ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                 ++++                       ',
    '                 ++++                       ',
    '                                            ',
    '                                            ',
    '  +++++  +++++                              ',
    '  +++++  +++++                              ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    { id: 'hall-door', x: 7, y: 6, to: { areaId: 'reedmouth-hall', warpId: 'entrance' }, exit: 'down' },
    { id: 'shed-door', x: 34, y: 6, to: { areaId: 'reedmouth-boat-shed', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'left', areaId: 'brackwater-estuary', offset: 0, range: [15, 18] },
    { edge: 'right', areaId: 'greatroot-fringe', offset: 0, range: [15, 18] },
  ],
  objects: [
    { kind: 'npc', id: 'reedmouth-hall-watcher', x: 5, y: 8, facing: 'right' },
    { kind: 'npc', id: 'reedmouth-net-mender', x: 36, y: 21, facing: 'up' },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 2,
      y: 14,
      text: 'Reedmouth: where the river forgets its name and becomes the sea.',
    },
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 9,
      y: 7,
      text: 'Reedmouth Hall: water, and the philosophy of patience.',
    },
    { kind: 'npc', id: 'reedmouth-keeper', x: 30, y: 14, facing: 'down' },
    { kind: 'npc', id: 'reedmouth-mudlark', x: 5, y: 27, facing: 'right', wander: { radius: 2 } },
    {
      kind: 'sign',
      id: 'landing-sign',
      x: 24,
      y: 20,
      text: 'Boat landing. Boats: none at present. Ask the keeper.',
    },
    {
      kind: 'sign',
      id: 'beacon-sign',
      x: 35,
      y: 22,
      text: 'The old beacon. Lit by hand since before the halls.',
    },
    { kind: 'npc', id: 'reedmouth-dock-hand', x: 30, y: 19, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'reedmouth-order-warden', x: 12, y: 8, facing: 'down' },
    { kind: 'npc', id: 'reedmouth-beacon-keeper', x: 36, y: 23, facing: 'up' },
    { kind: 'npc', id: 'reedmouth-fish-smoker', x: 39, y: 8, facing: 'down' },
    // The net-mender's quest (track TOWNLIFE-first-wilds): the netter at the end of the pier.
    { kind: 'npc', id: 'reedmouth-net-watcher', x: 21, y: 24, facing: 'left' },
    pickup(42, 21, 'shore-orb', { qty: 2, hidden: true }),
  ],
  spawn: { x: 2, y: 16, facing: 'right' },
});

/** The mending house on the west bank, the store on the east (`content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 9, y: 9 }, store: { x: 29, y: 9 } });
