/**
 * Rimewind Pass, the third route (cold, primeval glacier): a switchback up the ice. A cliff of
 * rope-holds, climbed with the Grapple Line, leads to Mirror Lake.
 */

import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'rimewind-pass',
  regionId: 'first-wilds',
  kind: 'route',
  name: 'Rimewind Pass',
  climate: 'cold',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    'IIIIIIIIIIIIIIIIIIIIIIIIIIIIII___IIIIIIIIIIIIIIIIIIIIIII',
    'InIInnIInnnInInInnIInnInIIInII___IIInIInIInInIInnnIIIInI',
    'IIInnnnnnnnnnnnnnnnnnInnnnnnnn___nnnnnnnInnnInnnnnInnnnI',
    'InnnNNNnnnnnnnnnnnnnnnnnnnnnnn___nnnIIIIInnnnnnnnnnnnnnI',
    'InNNNNNNNnnnnnnnnnnnnnnnnnnnnn___nnnIIIIInnnnnnnnnnnnnII',
    'IINNNNNNNNnnnnnnnnnnnnnnnnnnnn___nnnnIIInnnnnnnnnnnnnnII',
    'IINNNNNNNInnnnnnnnnnnnnnnnnnnn___nnnnnnnnnnnnnnnnnnnnnII',
    'INNNNNNNIIInnnnnnnnnnnnnnnnnnn___nnnnnnnnnnnnnnnnnnnnnII',
    'IINNNNNNIIInnnnnnnnnnnnnnnnnnn___nnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnNNnIIInnnnnnnnnnnnnnnnnnn___nnnnnnnnnnnnnnnnnnnnnII',
    'IInnnnnnnInnnnnnnnnnnnnnnnnnnn___nnnnnnnnnnnnnnnnnnnnnII',
    'IInnnnnnnnnnnnnnnnnnnnnnnnnnnn___nnnnnnnnnnnnnnnnnnnnnII',
    'IIIIIIIIIIIIIIIIIIIIIIIIIIIIIICCCIIIIIIIIIIIIIIIIIIIIIII',
    'IIIIIIIIIIIIIIIIIIIIIIIIIIIIIICCCIIIIIIIIIIIIIIIIIIIIIII',
    'Innnnnnnnnnnnnnnnnnnnnnnnnnnnn___nnnnnnnnnnnnnnnnnnNnnnI',
    'Innnnnnnnnnnnnnnnnnnnnnnnnnnnn___nnnnnnnnnnnnnnNNNNNNNnI',
    'InnnnnnnnNNnNNnnnnnnnnnnnnnnnn___nnnnnnnnnnnnnNNNNNNNNNI',
    'InnnnnNnNNNNNNnNnnnnnnnnnnnnnn___nnnnnnnnnnnnNNNNNNNNNII',
    'InInnnnNNNNINNNNnnnnnnnnnnnnnn_________nnnnnnnNNNNNNNNII',
    'IInnnNNNNNIIINNNNNnnnnnnnnnnnn__________nnnnnnnnNNNNNNnI',
    'IInnnnNNNNNNNNNNNnnnnnnnnnnnnnn_________nnnnnnnnnNnNnnII',
    'InnnnnNNNNNNNNNNNNnnnnnnnnnnnnnnnnnnn___nnnnnniinnnnnnII',
    'InnnnnNNNNNNNNNNnnnnnnnnnnnnnnnnnnnnn___nniiiiiiiiinnnII',
    'InnnnnnnNNNNNNNNnnnnnnnnnnnnnnnnnnnnn___niiiiiiiiiinnnnI',
    'IInnnnnnnnnnNnnnnnnnnnnnnnnnnnnnnnnnn___nniiiiiiiiiinnnI',
    'Innnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn___nniiiiiiiiiinnnI',
    'Innnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn___nnniiiiiiiinnnII',
    'Innnnnnnnnnnnnnnnnnnnnn_________________nnnniniiIIInnnnI',
    'Innnnniiiiiinnnnnnnnnn__________________nnnnnIIIIInnnnnI',
    'IIIniiiiiiiiinnnnnnnnn_________________nNnnnIIIInnnnnnII',
    'IIniiiiiiiiiinnnnnnnnn___nnnnnnnnnnnnnnNNNNNNIIInnnnnIII',
    'IInniiiiiiiiinnnInnnnn___nnnnnnnnnnnnNNNNNNNNNNNNnnnnInI',
    'InInniiiiiiiIIIIIIInnn___nnnnnnnnnnnnNNNNNNNNNNNNnnnnnnI',
    'IInnnnnnniIIIInIInnnnn___nnnnnnnnnnnNNNNNNNNNNNNnnnnnnII',
    'IInnnnnnnnnIIInnnnnnnn___nnnnnnnnnnnNNNNNNNNNNNNNnnnnnnI',
    'InnnInnnnnnnInnnnnnnnn___InnInnnnnInnNNNNNNNNNNnnnnnnnnI',
    'IInInnnnnInInInnIIIInn___IInIInIIInnnIINIINNNNInInIInnnI',
    'IIIIIIIIIIIIIIIIIIIIII___IIIIIIIIIIIIIIIIIIIIIIIIIIIIIII',
  ],
  seams: [
    { edge: 'down', areaId: 'stonecircle', offset: 0, range: [22, 25] },
    { edge: 'up', areaId: 'mirror-lake', offset: 0, range: [30, 33] },
  ],
  objects: [
    { kind: 'npc', id: 'rimewind-climber', x: 27, y: 14, facing: 'up' },
    {
      kind: 'sign',
      id: 'pass-sign',
      x: 21,
      y: 34,
      text: 'Rimewind Pass. The cliff ahead wants a line and a steady hand.',
    },
    // NPC-REGION: new people and pickups.
    pickup(10, 10, 'frost-orb', { qty: 2 }),
    pickup(54, 8, 'deep-salve', { hidden: true }),
    // Track TOWNLIFE-first-wilds: the route event.
    { kind: 'npc', id: 'rimewind-rope-warden', x: 34, y: 14, facing: 'left' },
  ],
  habitats: [
    { habitatId: 'rimewind-snowdrift', rect: [5, 16, 13, 9] },
    { habitatId: 'rimewind-snowdrift', rect: [36, 29, 13, 8] },
    { habitatId: 'rimewind-snowdrift', rect: [1, 3, 9, 7] },
    { habitatId: 'rimewind-snowdrift', rect: [45, 14, 10, 7] },
  ],
  spawn: { x: 23, y: 36, facing: 'up' },
});
