/**
 * Sawmill Trail (track R7): the logging road through the pine forest, below the ravine wall that is climbed with the Grapple Line from Harvest Lane. Fern thickets hold the walking habitat, with a night slot. The east end runs into Timberfall.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'sawmill-trail',
  regionId: 'iron-capital',
  kind: 'route',
  name: 'Sawmill Trail',
  climate: 'forest',
  legend: IRON_CAPITAL_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTpppppppTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXT',
    'TXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXT',
    'TXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXT',
    'TpTTTppppppppppppppppp_______pppppppppppppppppppTTTTTppT',
    'TpTTTppppppppppppppppp_______pppppppppppppppppppTTTTTppT',
    'TpTTTppppppppppppppppp_______pppppppppppppppppppTTTTTppT',
    'TpTTTppppppppppppppppp_______pppppppppppppppppppTTTTTppT',
    'Tpppeeeeeeeeeeeeeeeepp_______pppppppppppppppppppTTTTTppT',
    'Tpppeeeeeeeeeeeeeeeepp_______ppppppppppppppppppppppppppT',
    'Tpppeeeeeeeeeeeeeeeepppp___pppeeeeeeeeeeeeeepppppppppppT',
    'Tpppeeeeeeeeeeeeeeeepppp___pppeeeeeeeeeeeeeepppppppppppT',
    'Tpppeeeeeeeeeeeeeeeepppp___pppeeeeeeeeeeeeeepTTTTppppppT',
    'Tpppeeeeeeeeeeeeeeeepppp___pppeeeeeeeeeeeeeepTTTTppppppT',
    'Tpppeeeeeeeeeeeeeeeepppp___pppeeeeeeeeeeeeeepTTTTppppppT',
    'Tpppeeeeeeeeeeeeeeeepppp___pppeeeeeeeeeeeeeepTTTTppppppT',
    'Tpppeeeeeeeeeeeeeeeepppp___pppeeeeeeeeeeeeeepppppppppppT',
    'Tpppeeeeeeeeeeeeeeeepppp___pppeeeeeeeeeeeeeepppppppppppT',
    'Tppppppppppppppppppppppp___ppppppppppppppppppppppppppppT',
    'TpppppppppppppppppppTTTp___ppppppppppppppppppppppppppppT',
    'TpppppppppppppppppppTTTp___pppppppppppppppppppppppppppp_',
    'TpppppppppppppppppppTTTp___pppppppppppppppppppppppppppp_',
    'TpppppppTTTpppppppppTTTp________________________________',
    'TpppppppTTTppppppppppppp________________________________',
    'TpppppppTTTppppppppppppp________________________________',
    'Tpppppppppppppppppppppppppppppppppppppppppppppppppppppp_',
    'TpppppppppppeeeeeeeeeeeeeeeeeeppppTTTpppppppppppppppppp_',
    'TpppppppppppeeeeeeeeeeeeeeeeeeppppTTTpppeeeeeeeeeeeepppT',
    'TpppppppppppeeeeeeeeeeeeeeeeeeppppTTTpppeeeeeeeeeeeepppT',
    'TpppppppppppeeeeeeeeeeeeeeeeeeppppppppppeeeeeeeeeeeepppT',
    'TpppppppppppeeeeeeeeeeeeeeeeeeppppppppppeeeeeeeeeeeepppT',
    'TpppppppppppeeeeeeeeeeeeeeeeeeppppppppppeeeeeeeeeeeepppT',
    'TppppppppppppppppppppppppppppppppppppppppppppppppppppppT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  seams: [
    { edge: 'up', areaId: 'harvest-lane', offset: 0, range: [22, 29] },
    { edge: 'right', areaId: 'timberfall', offset: -8, range: [20, 27] },
  ],
  objects: [
    // TOWNLIFE: the Ministry requisition crew netting the ferns.
    { kind: 'npc', id: 'sawmill-requisitioner', x: 21, y: 12, facing: 'left' },
    { kind: 'sign', id: 'nets-sign', x: 21, y: 14, text: 'Ministry requisition. Keep out of the nets.' },
    // NPC-REGION: living NPCs and pickups.
    pickup(54, 9, 'canopy-orb', { qty: 2 }),
    pickup(1, 4, 'whole-tonic', { hidden: true }),
    { kind: 'sign', id: 'route-sign', x: 21, y: 5, text: 'Sawmill Trail.' },
    { kind: 'item', id: 'salve-pickup', x: 25, y: 18, itemId: 'deep-salve' },
    { kind: 'npc', id: 'sawmill-hiker', x: 27, y: 4, facing: 'down' },
  ],
  habitats: [
    { habitatId: 'sawmill-fern', rect: [4, 8, 16, 10] },
    { habitatId: 'sawmill-fern', rect: [30, 10, 14, 8] },
    { habitatId: 'sawmill-fern', rect: [12, 26, 18, 6] },
    { habitatId: 'sawmill-fern', rect: [40, 27, 12, 5] },
  ],
  spawn: { x: 25, y: 5, facing: 'down' },
});
