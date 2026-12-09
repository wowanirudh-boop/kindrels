/**
 * Pine Isles (track R4): four pine islands across the sound. The east dock of Pinecrest lands
 * on the first; the rest are island hops by skiff. Needle litter holds the walking habitat and
 * the channels hold the water habitat.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FJORD_LEGEND } from './legend';
import { AMBER_QUEST } from './townlife';

/** The hut warden's amber, there once the quest has started. */
const AMBER_QUEST_PICKUP = AMBER_QUEST.pickup as NonNullable<typeof AMBER_QUEST.pickup>;

export const AREA = defineArea({
  id: 'pine-isles',
  regionId: 'fjord',
  kind: 'route',
  name: 'Pine Isles',
  climate: 'forest',
  legend: FJORD_LEGEND,
  ground: [
    '########################################################',
    '########################################################',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~nnnnn~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~nnnTnnnTnn~~~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~nnnTTNNNNnnTnn~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~nnNNNNNNNNnn~~~~~~~~~~nnnTnn~~~~~##',
    '##~~~~~~~~~~~~~~~~~~nnNNNNNNNNNNnn~~~~~~~~~nnnnnnTn~~~##',
    '##~~~~~nnnnnnn~~~~~~nTNNNNNNNNNNTn~~~~~~~~nnnnTnTnn~~~##',
    '##~~~nnTnnnTnn~~~~~~TTNNNNNNNNNNnn~~~~~~~nnnnNNNNNn~~~##',
    '##~~~nnnNNNNNTn~~~~~nnnNNNNNNNNnnn~~~~~~nTnNNNNNNNNT~~##',
    '##~~TnnNNNNNNNnn~~~~~nnnNNNNNnTnnn~~~~~~nnnNNNNNNNNnn~##',
    '##~nnnNNNNNNNNNn~~~~~~nnnTnnTnnn~~~~~~~~nnNNNNNNNNNNn~##',
    '===nnnNNNNNNNNNnn~~~~~~~nnnnnnn~~~~~~~~~nnNNNNNNNNNNn~##',
    '===nTnNNNNNNNNNnn~~~~~~~~~~~~~~~~~~~~~~~nnNNNNNNNNNNn~##',
    '===nnnNNNNNNNNNnn~~~~~~~~~~~~~~~~~~~~~~~nnNNNNNNNNNNT~##',
    '===nnnnNNNNNNNnnn~~~~~~~~~~~~~~~~~~~~~~~TnnNNNNNNNNnn~##',
    '##~nTnnnNNNNNnnnn~~~~~~~~~~nnnnnn~~~~~~~TnnNNNNNNNNnn~##',
    '##~~nTnTnnnnnnnnn~~~~~~~nnnTnnnnnnTn~~~~nnTTnNNNNNnnn~##',
    '##~nnnnnnnnnnnnnn~~~~~~TnnNNNNNNNNnnT~~~~nnnnnnnnnnn~~##',
    '##~~nnnnnTnnnnnT~~~~~~~nTNNNNNNNNNNnnn~~~nnnnTnnnnnn~~##',
    '##~~~nnTnnTnnnn~~~~~~~nnNNNNNNNNNNNNnn~~~~nnnnnTnnn~~~##',
    '##~~~~nnnnnnnnn~~~~~~~nnNNNNNNNNNNNNnn~~~~nTnTnnnnn~~~##',
    '##~~~~~nnnnTTn~~~~~~~~nnTNNNNNNNNNNnTn~~~~~~nnTnn~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~nnnNNNNNNNNnnn~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~nnnTnnnnnTnTn~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~~~nnnTTnnn~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '########################################################',
    '########################################################',
  ],
  seams: [{ edge: 'left', areaId: 'pinecrest', offset: -2, range: [13, 17] }],
  objects: [
    { kind: 'sign', id: 'route-sign', x: 4, y: 12, text: 'Pine Isles. Four islands,  one skiff.' },
    // NPC-REGION: living NPCs and pickups.
    // TOWNLIFE: the hermit on the far isle, and the hut warden's amber (a quest find).
    { kind: 'npc', id: 'hermit-bergljot', x: 44, y: 8, facing: 'down' },
    // Roadside healer (owner decision v0.73): at the hermit's landing, the far end of the isles.
    { kind: 'npc', id: 'herb-keeper-gyda', x: 42, y: 8, facing: 'left' },
    AMBER_QUEST_PICKUP,
    pickup(25, 3, 'field-orb', { qty: 2 }),
    pickup(8, 8, 'remedy-tonic', { hidden: true }),
  ],
  habitats: [
    { habitatId: 'pine-floor', rect: [6, 10, 9, 8] },
    { habitatId: 'pine-floor', rect: [22, 5, 10, 7] },
    { habitatId: 'pine-floor', rect: [24, 19, 12, 6] },
    { habitatId: 'pine-floor', rect: [42, 9, 10, 10] },
    { habitatId: 'pine-sound', rect: [1, 1, 54, 28] },
  ],
  spawn: { x: 3, y: 14, facing: 'right' },
});
