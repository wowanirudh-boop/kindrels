/** Fixture: the region's gatehouse; its east gate leads to the hub yard. */
import type { AreaSource } from '../../../engine/world/format';
import { FIXTURE_LEGEND } from './legend';

export const AREA: AreaSource = {
  id: 'fx-gatehouse',
  regionId: 'tidewater',
  kind: 'interior',
  name: 'Fixture gatehouse',
  legend: FIXTURE_LEGEND,
  ground: [
    'wwwwwwwwwwwwwwww',
    'wffffffffffffffw',
    'wffffffffffffffw',
    'wffffffffffffffw',
    'ffffffffffffffgg',
    'wffffffffffffffw',
    'wffffffffffffffw',
    'wfffppppfffffffw',
    'wwwwwwwwwwwwwwww',
  ],
  warps: [
    { id: 'mat-west', x: 0, y: 4, to: { areaId: 'fx-lane', warpId: 'door' }, exit: 'right' },
    { id: 'gate-return', x: 15, y: 4, to: { areaId: 'fx-hub-yard', warpId: 'from-gate' }, exit: 'left' },
  ],
  gates: [
    {
      id: 'east-gate',
      x: 15,
      y: 4,
      to: { areaId: 'fx-hub-yard', warpId: 'from-gate' },
      leadsTo: 'hub',
      closedText: 'The gate is closed while an expedition is under way.',
    },
  ],
  objects: [{ kind: 'npc', id: 'gatekeeper', x: 13, y: 2, facing: 'down' }],
  spawn: { x: 2, y: 4, facing: 'right' },
};
