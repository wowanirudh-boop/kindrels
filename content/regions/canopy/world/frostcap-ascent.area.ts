/**
 * Frostcap Ascent (track R5): the climb to the frost-capped table-mountain summit. The lower snowfield
 * (two drift patches) ends at an icefall gorge crossed by rope slopes (Grapple Line); the summit plateau
 * beyond has two more patches and the pass east to the caldera. Levels [430, 520].
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { CANOPY_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'frostcap-ascent',
  regionId: 'canopy',
  kind: 'route',
  name: 'Frostcap Ascent',
  climate: 'cold',
  legend: CANOPY_LEGEND,
  ground: [
    '############################################',
    '#NNCNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN#',
    '#NNNNNNNNNNNNNNNCCNNNNNNNNNNNNNNNNNNNCNNNNN#',
    '#NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN#',
    '#NNNNNNNNNNNNNNNNNNNNNNNNCNNNNCNNNNNNNNNNNN#',
    '#NNNNNNCNNNNNNNNNNNCNNNNNNNNNNNNNNNNNNNNNNN#',
    '#NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN#',
    '#NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNCNNNNNCNNNN#',
    '#NNNNNNNNNNNNNNNNNNC________________________',
    '#NNNNNNNNCNNNNNNNNNN________________________',
    '#NNNNnnnnnnnnnnNNNNN________________________',
    '#NCNNnnnnnnnnnnNNNNN________________________',
    '#NNNNnnnnnnnnnnNNNNN____NNNNNNNNNNNNNNNNNNN#',
    '#NNNNnnnnnnnnnnNNCNN____NNNNNNNNNNNNNNNNCNN#',
    '#NNNNnnnnnnnnnn_____________________NNNNNNN#',
    '#NNNNnnnnnnnnnn___________nnnnnnnnnnNNNCNNN#',
    '#NCNNNNN__________________nnnnnnnnnnNNCNNNN#',
    '#NNNNNNN__________________nnnnnnnnnnNNNNNNN#',
    '#NNNNNNN__________________nnnnnnnnnnNNNNNNC#',
    '#NNNNNNN__________________nnnnnnnnnnNNNNNNN#',
    '#NNNNNNNNNNNNNNN________NNNNNNNNNNNNNNNNNNN#',
    '#NNNNNNNNNNNNNNN________NNNNNNNNNNNNCNNNNNN#',
    '#CCCCCCCCCCCCCCCCCCYYYYCCCCCCCCCCCCCCCCCCCC#',
    '#CCCCCCCCCCCCCCCCCCYYYYCCCCCCCCCCCCCCCCCCCC#',
    '#NNNNNNNNNNNCNNN________CNNNNNNNNNNNNNNNNNN#',
    '#NNNNNNNNNNNNNNN________NNNNNNNNNNNNNNCNNNN#',
    '#NNNnnnnnnnnnnNN________NNNNnnnnnnnnnnNNNNN#',
    '#NNNnnnnnnnnnnNN________NNNNnnnnnnnnnnNNNNN#',
    '#NNNnnnnnnnnnnNN________NNNNnnnnnnnnnnNNNNN#',
    '#NNNnnnnnnnnnnNN________NNNNnnnnnnnnnnCCCCC#',
    '#NNNnnnnnnnnnnNN________NNNNnnnnnnnnnnCNNNC#',
    '#NNNnnnnnnnnnnNN________NNNNnnnnnnnnnnCNNNC#',
    '#NNNNNNNNNNNNNNN________NNNNCNNNNNNNNNNNNNC#',
    '#NNNNNNNNNNNNNNN________NNNNNNNNNNNNNNCNNNC#',
    '#NNNNNNCCNNNNNNN________NNNNNNNNNNNNNNCCCCC#',
    '################________####################',
  ],
  seams: [
    { edge: 'down', areaId: 'sinkward', offset: 0, range: [17, 21] },
    { edge: 'right', areaId: 'caldera-rim', offset: 2, range: [8, 12] },
  ],
  objects: [
    // TOWNLIFE-canopy: a hidden hollow in the east rocks, where the snow-watcher shelters.
    { kind: 'npc', id: 'frostcap-watcher', x: 40, y: 31, facing: 'left' },
    pickup(41, 33, 'remedy-tonic', { hidden: true }),
    // NPC-REGION: living NPCs, pickups.
    pickup(41, 3, 'frost-orb', { qty: 2 }),
    pickup(1, 34, 'deep-salve', { hidden: true }),
    { kind: 'sign', id: 'route-sign', x: 19, y: 33, text: 'Frostcap Ascent. Ropes ahead.' },
    { kind: 'sign', id: 'rope-sign', x: 22, y: 21, text: 'Rope slopes: a grapple line is needed.' },
    // A traveller with tips (track ENTRY-canopy).
    { kind: 'npc', id: 'frostcap-climber', x: 14, y: 24, facing: 'right' },
  ],
  habitats: [
    { habitatId: 'frostcap-snowfield', rect: [4, 26, 10, 6] },
    { habitatId: 'frostcap-snowfield', rect: [28, 26, 10, 6] },
    { habitatId: 'frostcap-summit', rect: [5, 10, 10, 6] },
    { habitatId: 'frostcap-summit', rect: [26, 15, 10, 5] },
  ],
  spawn: { x: 19, y: 33, facing: 'up' },
});
