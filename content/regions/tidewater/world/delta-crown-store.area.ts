/**
 * Delta Crown's store: a smart shop near the arena with a ticket tout who will not leave.
 * Drawn by hand (track TOWNLIFE-tidewater, `./interiors.ts`).
 */
import { defineArea } from '../../../_lib';
import { storeRoom } from './interiors';

export const AREA = defineArea(
  storeRoom({
    town: 'delta-crown',
    name: 'Delta Crown',
    ground: [
      'WWWWWWWWWWWWWWWWW',
      'WWWWWWWWWWWWWWWWW',
      'WSSSSlfffffflSSSW',
      'WfffffffffffffffW',
      'WfffkkkkfkkkkfffW',
      'WfffffffffffffffW',
      'WpfffffffffffffpW',
      'WfffffffffffffffW',
      'WWWWWWWWDWWWWWWWW',
    ],
    clerk: { x: 8, y: 4 },
    shopper: { x: 12, y: 6, facing: 'up' },
    notice: { x: 1, y: 5, text: 'Arena-day prices. Orbs, salves and charms.' },
    colors: { W: 0xd8d0e0, f: 0xe8e4ee },
    extra: [{ kind: 'npc', id: 'ticket-tout', x: 3, y: 6, facing: 'right' }],
  }),
);
