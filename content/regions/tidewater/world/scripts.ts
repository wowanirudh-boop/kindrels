/**
 * Tidewater slice scripts: functional lines only (the story is gated on owner decision M3,
 * and trainers are track T24's).
 */
import type { InteractTrigger } from '../../../hub/world/scripts';

export const TIDEWATER_TRIGGERS: readonly InteractTrigger[] = [
  {
    id: 'stiltmoor-boatwright',
    on: 'interact',
    areaId: 'stiltmoor',
    target: 'boatwright',
    region: 'tidewater',
    script: [
      {
        cmd: 'say',
        speaker: 'Boatwright',
        lines: ['Take a skiff from the rack. Stand up, paddle slow, and the channels are yours.'],
      },
    ],
  },
];
