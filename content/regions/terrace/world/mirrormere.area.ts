/**
 * Mirrormere (track R2; redrawn by track TOWNLIFE-terrace): the snow town under the
 * championship court. The town is a ring: an ice road circles the frozen mirror pond, where
 * people skate and fish through holes in the ice, and steep-roofed houses face it from the
 * outer ring. Spokes run from the ring west to the ice fisher's hut, east to the tea house and
 * south to the glacier lake road; north, a stair lined with braziers climbs to the court. The
 * mending house (red roof) stands at the north-west corner, the store (blue roof) north-east.
 */
import type { AreaSource } from '../../../../src/contracts/area';
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { homeDoor, roofsOver, serviceDoors } from './build';
import { TERRACE_LEGEND } from './legend';

const GROUND = [
  '############################################',
  '#<<<<<<<<<<<<<LLLLLLLLLLLLLLLL<<<<<<<<<<<<<#',
  '#<<<<<<<<<T<<<LLLLLLLLLLLLLLLL<<<T<<<<<<<<<#',
  '#<<RRRRRR<<<<<LLLLLLLLLLLLLLLL<<<<<EEEEE<<<#',
  '#<<RRRRRR<<<<<LLLLLLLLLLLLLLLL<<<<<EEEEE<<<#',
  '#<<RRRRRR<<<<<LLLLLLLLDLLLLLLL<<<<<EEEEE<<<#',
  '#<<RRR!RR<<<<<<<<<<9>>>>>9<<<<<<<<<EE!EE<<<#',
  '#<<<>>><<<<<<<<<<<<<>>>>><<<<<<<<<<<<><<<<<#',
  '#<<<><<<<<<<<<<<<<<9>>>>>9<<<<<<<<<<<><<<<<#',
  '#T<<><<<<T<<<<<<<<<<>>>>><<<<<<<<<T<<><<<<T#',
  '#<<<><<<<<<<<<<<9<<9>>>>>9<9<<<<<<<<<><<<<<#',
  '#<HHHHH<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<KKKKK<#',
  '#<HHHHH<<<<<<>>>>>>>>>>>>>>>>>><<<<<<KKKKK<#',
  '#<HHHHH<<<<<<>>>iiiiiiiiiiii>>><<<<<<KKDKK<#',
  '#<<<<<<<<<<<<>>iiiiiiiiiiiiii>><<<<<<<>><<<#',
  '#<<<<<<>>>>>>>>iii~iiiiiiiiii>>>>>>>><<<<<<#',
  '#<<<<<<<<<<<<>>iiiiiiiiiiiiii>><<<<<<<<<<<<#',
  '#<GGGGG<<<<<<>>iiiiiiiiii~iii>><<<<<<HHHHH<#',
  '#<GGGGG<<<<<<>>iiiiii~iiiiiii>><<<<<<HHHHH<#',
  '#<GGDGG<<<<<<>>>iiiiiiiiiiii>>><<<<<<HHHHH<#',
  '#<<<<<<<<<<<<>>>>>>>>>>>>>>>>>><<<<<<<<<<<<#',
  '#<<<<<<<<<<<<<<<<<<<>>>><<<<<<<<<<<<<<<<<<<#',
  '#<<<<<<<<<<<<<9<<<<<>>>><<<<<9<<<<<<<<<<<T<#',
  '#<<<<<HHHHHH<<<<<<<<>>>><<<<<<<<GGGGGG<<<<<#',
  '#<<<<<HHHHHH<<<<<<<<>>>><<<<<<<<GGGGGG<<<<<#',
  '#<T<<<HHHHHH<<<<<<<<>>>><<<<<<<<GGGGGG<<<<<#',
  '#<<<<<<<<<<<<<<<<<<<>>>><<<<<<<<<<<<<<<<<<<#',
  '#<<<<<<<<<<<T<<<<<<<>>>><<<<<<<T<<<<<<<<<<<#',
  '#<<<<<<<<<<<<<<<<<<<>>>><<<<<<<<<<<<<<<<<<<#',
  '####################>>>>####################',
];

const services = serviceDoors({ id: 'mirrormere', name: 'Mirrormere' }, { x: 6, y: 6 }, { x: 37, y: 6 });

const TOWN: AreaSource = {
  id: 'mirrormere',
  regionId: 'terrace',
  kind: 'town',
  name: 'Mirrormere',
  climate: 'cold',
  legend: TERRACE_LEGEND,
  ground: GROUND,
  overhead: roofsOver(GROUND),
  warps: [
    {
      id: 'court-door',
      x: 22,
      y: 5,
      to: { areaId: 'mirrormere-court', warpId: 'court-entrance' },
      exit: 'down',
    },
    ...services.warps,
    homeDoor('teahouse-door', 39, 13, 'mirrormere-tea-house'),
    homeDoor('hut-door', 4, 19, 'mirrormere-fishing-hut'),
  ],
  seams: [{ edge: 'down', areaId: 'glacier-lake', offset: 18, range: [20, 24] }],
  objects: [
    ...services.signs,
    // Track NPC-REGION: a hidden find in the corner.
    pickup(42, 1, 'deep-salve', { hidden: true }),
    // Townsfolk. Solveig brews in the tea house now (`mirrormere-tea-house.area.ts`).
    { kind: 'npc', id: 'ice-fisher', x: 18, y: 14, facing: 'down' },
    { kind: 'npc', id: 'skater', x: 22, y: 17, facing: 'down', wander: { radius: 3 } },
    { kind: 'npc', id: 'snow-sweeper', x: 10, y: 15, facing: 'right', wander: { radius: 2 } },
    { kind: 'npc', id: 'court-fan', x: 27, y: 9, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'glacier-guide', x: 24, y: 24, facing: 'left' },
    { kind: 'npc', id: 'brazier-keeper', x: 18, y: 9, facing: 'right' },
    { kind: 'sign', id: 'lake-sign', x: 24, y: 26, text: 'South: the glacier lake and the ice caves.' },
    { kind: 'sign', id: 'town-sign', x: 19, y: 27, text: 'Mirrormere.' },
    { kind: 'sign', id: 'venue-sign', x: 18, y: 7, text: 'Mirrormere venue.' },
    { kind: 'sign', id: 'pond-sign', x: 12, y: 14, text: 'The mirror pond. Skating at your own risk.' },
  ],
  spawn: { x: 21, y: 28, facing: 'up' },
};

export const AREA = defineArea(TOWN);
