/**
 * The hub's scripts (world-regions draft §3.6, §3.8): the travel desk. It books an expedition
 * with `travel.expedition`, which fixes the region's band and opens its gate, or a revisit of a
 * completed region with `travel.revisit`. Functional lines only; the story is gated on owner
 * decision M3.
 *
 * Content may import only contracts, so the trigger shape here mirrors the script engine's
 * `TriggerDef` (an `interact` trigger); the game passes these to the engine as they are.
 */
import type { RegionId } from '../../../src/contracts/ids';
import type { EventCmd, FlagExpr } from '../../../src/contracts/story';

export interface InteractTrigger {
  id: string;
  on: 'interact';
  areaId: string;
  /** The object id the player faces. */
  target: string;
  region: RegionId | 'hub';
  when?: FlagExpr;
  once?: boolean;
  script: readonly EventCmd[];
}

/** Set once the desk has booked the Tidewater expedition. */
export const TIDEWATER_BOOKED_FLAG = 'hub-tidewater-booked';

const DESK = 'Travel desk';

/** An `if` command (built with shorthand properties, as the script engine's tests do). */
function ifCmd(when: FlagExpr, then: readonly EventCmd[], otherwise: readonly EventCmd[]): EventCmd {
  return { cmd: 'if', when, then, else: otherwise };
}

const say = (line: string): EventCmd => ({ cmd: 'say', speaker: DESK, lines: [line] });

export const DESK_OPTIONS = ['Tidewater Delta expedition', 'Revisit Tidewater Delta', 'Not now'] as const;

export const HUB_TRIGGERS: readonly InteractTrigger[] = [
  {
    id: 'hub-travel-desk',
    on: 'interact',
    areaId: 'campus',
    target: 'travel-clerk',
    region: 'hub',
    script: [
      {
        cmd: 'choose',
        speaker: DESK,
        lines: ['Where would you like to go?'],
        options: [...DESK_OPTIONS],
        branches: [
          [
            ifCmd(
              TIDEWATER_BOOKED_FLAG,
              [say('Your expedition is booked. The east gate is open.')],
              [
                { cmd: 'travel.expedition', region: 'tidewater' },
                { cmd: 'setFlag', flag: TIDEWATER_BOOKED_FLAG },
                say('Booked: an expedition to the Tidewater Delta. The east gate is open.'),
              ],
            ),
          ],
          [
            ifCmd(
              'tidewater-championship-complete',
              [
                { cmd: 'travel.revisit', region: 'tidewater' },
                say('Booked: a revisit. The east gate is open.'),
              ],
              [say('A region opens for revisits once its expedition is complete.')],
            ),
          ],
          [],
        ],
      },
    ],
  },
];
