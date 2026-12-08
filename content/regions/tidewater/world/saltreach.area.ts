/**
 * Saltreach (track R1): the salt-pan town at the edge of the dune belt. The salt trader sells the Dune Treads
 * (a counter pickup). The bug and poison hall stands on the north side; the road east leads into Leeward
 * Dunes.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TIDEWATER_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'saltreach',
  regionId: 'tidewater',
  kind: 'town',
  name: 'Saltreach',
  climate: 'arid',
  legend: TIDEWATER_LEGEND,
  ground: [
    '########################################',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbLLLLLLLLLbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbLLLLLLLLLbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbLLLLLLLLLbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbLLLLLLDLLbbbbbbbbbbbbbbbbbb#',
    '#bbbHHHHHHbbbbbbbb___bbbbbbbbbbbbbbbbbb#',
    '#bbbHHHHHHbbbbbbbb___bbbbbHHHHHbbbbbbbb#',
    '#bbbHHHHHHbbbbbbbb___bbbbbHHHHHbbbbbbbb#',
    '#bbbHHHHHHbbbbbbbb___bbbbbHHHHHbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbb___bbbbbHHHHHbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbb___bbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbPPPP___PPPbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbPPPP___PPPbbbbbbbbbbbbbbb#',
    '________________________________________',
    '________________________________________',
    '________________________________________',
    '______________________________HHHHH_____',
    '#bbbbHHHHHbbbbPPPPPPPPPPbbbbbbHHHHHbbbb#',
    '#bbbbHHHHHbbbbPPPPPPPPPPbbbbbbHHHHHbbbb#',
    '#bbbbHHHHHbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbkkbkkbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bzzzzzzzzbbbbbbbbbbbbbbbbzzzzzzzzzzbbb#',
    '#bzzzzzzzzbbbbbbbbbbbbbbbbzzzzzzzzzzbbb#',
    '#bzzzzzzzzbbbbbbbbbbbbbbbbzzzzzzzzzzbbb#',
    '#bzzzzzzzzbbbbbbbbbbbbbbbbzzzzzzzzzzbbb#',
    '#bzzzzzzzzbbbbbbbbbbbbbbbbzzzzzzzzzzbbb#',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '########################################',
  ],
  overhead: [
    '                                        ',
    '                                        ',
    '            rrrrrrrrr                   ',
    '            rrrrrrrrr                   ',
    '            rrrrrrrrr                   ',
    '                                        ',
    '    rrrrrr                              ',
    '    rrrrrr                rrrrr         ',
    '    rrrrrr                rrrrr         ',
    '    rrrrrr                rrrrr         ',
    '                          rrrrr         ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                              rrrrr     ',
    '     rrrrr                    rrrrr     ',
    '     rrrrr                    rrrrr     ',
    '     rrrrr                              ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
  ],
  warps: [
    { id: 'hall-door', x: 18, y: 5, to: { areaId: 'saltreach-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'left', areaId: 'eveningtide-flats', offset: -2, range: [14, 18] },
    { edge: 'right', areaId: 'leeward-dunes', offset: -4, range: [14, 18] },
  ],
  objects: [
    { kind: 'npc', id: 'salt-trader', x: 31, y: 11, facing: 'down' },
    { kind: 'item', id: 'treads-rack', x: 32, y: 12, itemId: 'dune-treads', via: 'npc' },
    { kind: 'sign', id: 'town-sign', x: 2, y: 13, text: 'Saltreach.' },
    { kind: 'sign', id: 'hall-sign', x: 16, y: 7, text: 'Saltreach Hall: bug and poison.' },
    { kind: 'sign', id: 'trader-sign', x: 29, y: 11, text: 'Salt trader: wide soles for the dunes.' },
    // Track ENTRY-tidewater: services, townsfolk and travellers.
    { kind: 'npc', id: 'pan-raker', x: 4, y: 24, facing: 'up' },
    { kind: 'npc', id: 'salt-carter', x: 24, y: 13, facing: 'down' },
    { kind: 'npc', id: 'hall-buzz', x: 15, y: 8, facing: 'down' },
    { kind: 'npc', id: 'dune-scout', x: 37, y: 13, facing: 'left' },
    { kind: 'npc', id: 'tea-seller', x: 10, y: 12, facing: 'down' },
    { kind: 'npc', id: 'pan-child', x: 30, y: 24, facing: 'up', wander: { radius: 2 } },
    // NPC-REGION: living NPCs and pickups (track NPC-REGION).
    { kind: 'npc', id: 'brine-healer', x: 35, y: 25, facing: 'up' },
    { kind: 'npc', id: 'gull-watcher', x: 20, y: 27, facing: 'up', wander: { radius: 3 } },
    pickup(38, 1, 'remedy-tonic', { hidden: true }),
  ],
  spawn: { x: 2, y: 15, facing: 'right' },
});

/** The mending house and the store (track WD-CORE, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, {
  care: { x: 26, y: 7, sign: { x: 27, y: 11 } },
  store: { x: 5, y: 18 },
});
