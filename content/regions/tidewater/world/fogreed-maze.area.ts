/**
 * Fogreed Maze (track R1): the foggy reed maze between Rootwater Mangrove and Lantern Market. A seeded perfect maze
 * (every reed tile is reachable), two-tile corridors, fog as the zone weather. West entry at rows 22-23,
 * east exit at rows 10-11.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'fogreed-maze',
  regionId: 'tidewater',
  kind: 'route',
  name: 'Fogreed Maze',
  climate: 'forest',
  legend: TIDEWATER_LEGEND,
  climateZones: [
    {
      rect: [0, 0, 46, 31],
      climate: 'forest',
      weather: [
        { weather: 'fog', weight: 60 },
        { weather: 'clear', weight: 30 },
        { weather: 'rain', weight: 10 },
      ],
    },
  ],
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T;;;;;T;;;;;T;;;;;T;;T;;;;;;;;;;;;;;;;;;;;T;;T',
    'T;;;;;T;;;;;T;;;;;T;;T;;;;;;;;;;;;;;;;;;;;T;;T',
    'TTTT;;T;;T;;T;;T;;T;;T;;TTTT;;TTTTTTTTTT;;T;;T',
    'T;;T;;;;;T;;;;;T;;T;;T;;T;;T;;T;;;;;;;;T;;;;;T',
    'T;;T;;;;;T;;;;;T;;T;;T;;T;;T;;T;;;;;;;;T;;;;;T',
    'T;;TTTTTTTTTTTTT;;T;;T;;T;;T;;T;;TTTT;;TTTT;;T',
    'T;;T;;;;;;;;;;;T;;T;;;;;;;;T;;T;;;;;T;;;;;T;;T',
    'T;;T;;;;;;;;;;;T;;T;;;;;;;;T;;T;;;;;T;;;;;T;;T',
    'T;;T;;TTTT;;T;;T;;T;;TTTTTTT;;T;;T;;TTTTTTT;;T',
    'T;;;;;T;;T;;T;;T;;T;;;;;T;;;;;T;;T;;;;;T;;;__;',
    'T;;;;;T;;T;;T;;T;;T;;;;;T;;;;;T;;T;;;;;T;;;__;',
    'T;;TTTT;;T;;TTTT;;TTTT;;T;;TTTT;;TTTT;;T;;TTTT',
    'T;;;;;T;;T;;;;;T;;T;;;;;T;;T;;;;;;;;T;;T;;;;;T',
    'T;;;;;T;;T;;;;;T;;T;;;;;T;;T;;;;;;;;T;;T;;;;;T',
    'TTTT;;T;;TTTT;;T;;T;;TTTT;;TTTTTTT;;T;;TTTT;;T',
    'T;;T;;;;;T;;;;;T;;T;;;;;T;;;;;T;;;;;T;;;;;T;;T',
    'T;;T;;;;;T;;;;;T;;T;;;;;T;;;;;T;;;;;T;;;;;T;;T',
    'T;;TTTT;;T;;TTTT;;TTTT;;TTTT;;T;;TTTT;;TTTT;;T',
    'T;;;;;T;;T;;;;;;;;T;;;;;T;;;;;T;;;;;T;;;;;;;;T',
    'T;;;;;T;;T;;;;;;;;T;;;;;T;;;;;T;;;;;T;;;;;;;;T',
    'T;;TTTT;;TTTTTTTTTTTTTTTT;;TTTTTTT;;TTTTTTTTTT',
    ';__;;;T;;;;;T;;;;;;;;;;;;;;T;;;;;T;;T;;;;;;;;T',
    ';__;;;T;;;;;T;;;;;;;;;;;;;;T;;;;;T;;T;;;;;;;;T',
    'T;;T;;TTTT;;T;;TTTTTTTTTTTTT;;TTTT;;T;;TTTT;;T',
    'T;;T;;;;;T;;T;;T;;;;;;;;;;;;;;T;;;;;T;;T;;T;;T',
    'T;;T;;;;;T;;T;;T;;;;;;;;;;;;;;T;;;;;T;;T;;T;;T',
    'T;;TTTT;;T;;T;;T;;TTTTTTTTTT;;T;;TTTT;;T;;T;;T',
    'T;;;;;T;;;;;...T;;;;;;;;;;;T;;;;;;;;;;;T;;;;;T',
    'T;;;;;T;;;;;...T;;;;;;;;;;;T;;;;;;;;;;;T;;;;;T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  seams: [
    { edge: 'left', areaId: 'rootwater-mangrove', offset: 5, range: [22, 24] },
    { edge: 'right', areaId: 'lantern-market', offset: 2, range: [10, 12] },
  ],
  habitats: [{ habitatId: 'fogreed-maze', rect: [1, 1, 44, 29] }],
  objects: [
    // Track ENTRY-tidewater: a traveller with tips.
    { kind: 'npc', id: 'maze-traveller', x: 2, y: 23, facing: 'right' },
    // TOWNLIFE-tidewater: Wick, the lantern seller's apprentice, lost at a dead end (quest `lost-in-fog`).
    { kind: 'npc', id: 'lost-apprentice', x: 44, y: 29, facing: 'up' },
    // FIX-GUIDANCE v0.73: a roadside healer at the reed cutters' camp, a cleared nook of mud deep
    // in the maze (it heals, but is never a wake-up point).
    { kind: 'npc', id: 'camp-nurse', x: 14, y: 29, facing: 'left' },
    // NPC-REGION: living NPCs and pickups (track NPC-REGION).
    pickup(44, 1, 'remedy-tonic'),
    pickup(1, 29, 'lull-orb', { hidden: true }),
  ],
  spawn: { x: 1, y: 22, facing: 'right' },
});
