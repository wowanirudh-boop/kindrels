/**
 * Glacier Steps, the fourth route (cold): the ice field above Mirror Lake, with a tarn (a
 * water habitat, crossed with the skiff).
 */

import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';
import { AMBER_QUEST } from './quests';

export const AREA = defineArea({
  id: 'glacier-steps',
  regionId: 'first-wilds',
  kind: 'route',
  name: 'Glacier Steps',
  climate: 'cold',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    'IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII',
    'IInnnInnInnnnIIIIInnnnnnIIIIInnInIIInInnnIInnnInInnnnInI',
    'IInnnnnnnnnInnnnnnnnnInnnnnnnnnnnnnnnnnnInnnnnnInnnnnnnI',
    'IInnnnnnnnnnnnnIIInnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'IInnnnnnnnnNNNnIIInnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnIII',
    'IInnnnnnNNNNNNNIIInnnnnnnnnnnnnnnnnnnnInnnnnIIInnnnnnInI',
    'InnnnnnnNNINNNNNnNnnnnnnnnnnnnnnnnnnnIIIInnIIIIInnnnnnII',
    'IInnnnnnNIiiNNNNNnnnnnnnnnnnnnnnnnnnnII~I~nIIIIInnnInnnI',
    'IInnnnnii___iiNNNNnnnnnnnnnnnnnnnnn~~~~~~~~~~~nnnnIIInII',
    'IInnnniii___iiinnnnnnnnnnnnnnnnnnn~~~~~~~~~~~~~nnIIIIInI',
    'IInnniiii___iiiinnnnnnnnnnnnnnnnn~~~~~~~~~~~~~~~nnIIIIII',
    'Innnnniii___iiinnnnnnnnnnnnnnnnn~~~~~~~~~~~~~~~~nnnnnnnI',
    'Innnnnnii___iiInnnnnnnnnnnnnnnnn~~~~~~~~~~~~~~~~nnnnnnII',
    'IInnnnnnn___IIIInnnnnnnnnnnnnnnnn~~~~~~~~~~~~~~~nnnnnnnI',
    'IIInnnnnn___IIIInnnnnnnnnnnnnnnnn~~~~~~~~~~~~~~~nnnnnnnI',
    'Innnnnnnn___IIIInnnnnnnnnnnnnnnnnn~~~~~~~~~~~~~~nnnnnnII',
    'Innnnnnnn___IIInnnnnnnnnnnnnnnnnnnnn~~~~~~~~~nnnnnnnnnnI',
    'Innnnnnnn___nnnnnnnnnnnnnnnnnnnnnnnnnn~~~~nnnnnnnnnnnnnI',
    'Innnnnnnn___nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'IInnnnnnn______________________________________nnnnnnnII',
    'IInnnnnnn______________________________________nnnnnnnII',
    'IInnnnnnnN_____________________________________nnnnnnnII',
    'IInnnnnnNNNNNNNNnnnnnn___nnnnnnnnnnnnnnnnnnnnnnnnnnInnII',
    'IInnnnnNNNNNNNNNNnnnnn___nnnnnnnnnnIIInnnnnnnnnnnnIIIInI',
    'InnnnnNNNNNNNNNNNNnnnn___nnnnnnnnnnIIInnnnnnnnnnnIIIIIII',
    'InnnnnNNNNNNNNNNNNnnnn___nnnnnnnnnnIInnnnnnnnnnnnIIIIIII',
    'IInnnnNNNNNNNNNNNnnnnn___nnnnnnnnnnnnnnnnnnnnnnnnnnnnIII',
    'InnnnnnNNNNNNNNNnnnnnn___nnnnnnnnnnnnnnnnnnnnnnnnnnnnnII',
    'IInnnnnnNNNNNNnNnnnnnn___nnnnnnnnnnnnnnnnnnnnnnnnnnnnnII',
    'InnnnnnnnnNNnnnnnnnnnn___nnnnnNnNNnnnnnnnnnnnnnnnnnnnnnI',
    'Innnnnnnnnnnnnnnnnnnnn___nnnNNNNNNNNnnnnnnnnnnnnnnnnnnII',
    'Innnnnnnnnnnnnnnnnnnnn___nnnNNNNNNNNNnnnnnnnnnnnnnnnnnII',
    'Innnnnnnnnnnnnnnnnnnnn___nNNNNNNNNNNNNnnnnnnnnnnnnnnnnnI',
    'Innnnnnnnnnnnnnnnnnnnn___nNNNNNNNNNNNNNnnnnnnnnnnnnnnnnI',
    'IInnnnnnnnnnnnnnnnnnnn___nnNNNNNNNNNNNNnnnnnnnnnnnnnnnnI',
    'InnnnInnnnnnnnnnnnInnn___nnNNIINNNNNNnNnnnnnnInnnnInInII',
    'IIIIIIIInnIInIInnnnIII___InIINNINNNNNInInInInIIIInInInnI',
    'IIIIIIIIIIIIIIIIIIIIII___IIIIIIIIIIIIIIIIIIIIIIIIIIIIIII',
  ],
  seams: [{ edge: 'down', areaId: 'mirror-lake', offset: 0, range: [22, 25] }],
  objects: [
    { kind: 'npc', id: 'glacier-steps-walker', x: 20, y: 23, facing: 'down' },
    {
      kind: 'sign',
      id: 'steps-sign',
      x: 21,
      y: 34,
      text: 'Glacier Steps. The ice here is older than the language on the signs.',
    },
    // NPC-REGION: new people and pickups.
    pickup(39, 5, 'whole-tonic'),
    pickup(54, 11, 'bright-rekindle', { hidden: true }),
    // Track TOWNLIFE-first-wilds: the route event.
    AMBER_QUEST.pickup,
    // Roadside healer (owner decision v0.73): heals, never a wake-up point.
    { kind: 'npc', id: 'glacier-steps-hut-nurse', x: 28, y: 17, facing: 'down' },
  ],
  habitats: [
    { habitatId: 'glacier-tarn', rect: [32, 7, 16, 11] },
    { habitatId: 'glacier-icefield', rect: [6, 21, 12, 9] },
    { habitatId: 'glacier-icefield', rect: [26, 29, 13, 8] },
    { habitatId: 'glacier-icefield', rect: [8, 4, 10, 5] },
  ],
  spawn: { x: 23, y: 36, facing: 'up' },
});
