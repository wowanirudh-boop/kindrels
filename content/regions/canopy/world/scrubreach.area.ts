/**
 * Scrubreach (track R5): the scrub desert behind the coastal range. Thorn patches (walk habitat) in
 * dry ground with deep-sand belts (slow without Dune Treads, which a nomad hands over). A road runs
 * west to Sinkward and south to Reefmouth. Levels [350, 430].
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { CANOPY_LEGEND } from './legend';
import { FOSSIL_QUEST_PICKUP } from './quests';

export const AREA = defineArea({
  id: 'scrubreach',
  regionId: 'canopy',
  kind: 'route',
  name: 'Scrubreach',
  climate: 'arid',
  legend: CANOPY_LEGEND,
  ground: [
    '########################################################',
    '#sssssssssssssssssssssCssssssCsssssssssssssssssssssssss#',
    '#ssssssssssssssssssssssssssssCsssssCsssssssssssssssssss#',
    '#sCssszzzzzzzzzzzzsssssszzzzzzzzzzzzsssssssssssssssssss#',
    '#ssssszzzzzzzzzzzzsssssszzzzzzzzzzzzssCssssssssssssssss#',
    '#ssssszzzzzzzzzzzzssssCszzzzzzzzzzzzsssssssssssssssssss#',
    '#ssssszzzzzzzzzzzzCCsssszzzzzzzzzzzzsssssssssssssssssss#',
    '#ssssszzzzzzzzzzzzsssssszzzzzzzzzzzzsssssssssssssssssss#',
    '#sSSSSzzzzzzzzzzzzSSSSSSzzzzzzzzzzzzssssssssSSSSSSSSSSs#',
    '#sSSSSssss___ssCssSSSSSSsCss___sssssssssssssSSSSSSSSSSs#',
    '#sSSSSssss___sssssSSSSSSssss___sssssssssssCsSSSSSSSSSSs#',
    '#sSSSSssss___sssssSSSSSSssss___sssssssssssssSSSSSSSSSSs#',
    '____________________________________________SSSSSSSSSSs#',
    '____________________________________________SSSSSSSSSSs#',
    '____________________________________________SSSSSSSSSSs#',
    '____________________________________________SSSSSSSSSSs#',
    '#sssssssss___sssssSSSSSSssssss___sssssss____SSSSSSSSSSs#',
    '#sssssssss___sssssSSSSSSsszzzzzzzzzzzzss____SSSSSSSSSSs#',
    '#ssssszzzzzzzzzzzzSSSSSSsszzzzzzzzzzzzss____SSSSSSSSSSs#',
    '#ssssszzzzzzzzzzzzSSSSSSsszzzzzzzzzzzzsC____SSSSSSSSSSs#',
    '#ssssszzzzzzzzzzzzSSSSSSsszzzzzzzzzzzzss____sssssssssss#',
    '#ssssszzzzzzzzzzzzSSSSSSsszzzzzzzzzzzzss____sssssssssss#',
    '#ssssszzzzzzzzzzzzsssssssszzzzzzzzzzzzCs____CsssCsssssC#',
    '#sssCszzzzzzzzzzzzsssssssszzzzzzzzzzzzss____sssssssssCs#',
    '#sssssCsssssssssssssssssssssssssssssssss____sssssssssss#',
    '#sssssssssssssssssssssssssssssssssssssCs____sssssssssss#',
    '#ssssssssssssssssssssssssssCssssssssssss____sssssssssss#',
    '########################################____############',
  ],
  seams: [
    { edge: 'down', areaId: 'reefmouth', offset: -32, range: [40, 44] },
    { edge: 'left', areaId: 'sinkward', offset: 0, range: [12, 16] },
  ],
  objects: [
    // TOWNLIFE-canopy: the dig's porter, the Ministry's stakes and the student's lost fossil.
    { kind: 'npc', id: 'scrubreach-porter', x: 32, y: 9, facing: 'down' },
    {
      kind: 'sign',
      id: 'stake-sign',
      x: 33,
      y: 9,
      text: 'A survey stake, painted with a Ministry of Works number.',
    },
    FOSSIL_QUEST_PICKUP,
    // NPC-REGION: living NPCs, pickups.
    pickup(54, 1, 'dune-orb', { qty: 2 }),
    pickup(54, 26, 'remedy-tonic', { hidden: true }),
    { kind: 'item', id: 'rack-treads', x: 14, y: 13, itemId: 'dune-treads', via: 'npc' },
    { kind: 'npc', id: 'scrubreach-nomad', x: 14, y: 12, facing: 'down' },
    { kind: 'sign', id: 'route-sign', x: 3, y: 11, text: 'Scrubreach. Water is two days behind you.' },
    // A traveller with tips (track ENTRY-canopy).
    { kind: 'npc', id: 'scrubreach-traveller', x: 38, y: 10, facing: 'down' },
  ],
  habitats: [
    { habitatId: 'scrubreach-thorns', rect: [6, 3, 12, 6] },
    { habitatId: 'scrubreach-thorns', rect: [24, 3, 12, 6] },
    { habitatId: 'scrubreach-thorns', rect: [26, 17, 12, 7] },
    { habitatId: 'scrubreach-thorns', rect: [6, 18, 12, 6] },
  ],
  spawn: { x: 2, y: 13, facing: 'right' },
});
