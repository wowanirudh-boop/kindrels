/**
 * Starwell's rival flavour lines (bible §5.2: one line per rival per standard region ties a
 * region-neutral beat to the place). The rival scheduler fills Starwell's three slots with beats
 * keyed to the expedition index, never to the region; after each slot, the line of every rival
 * whose beat has just played here follows, once.
 *
 * A rival "played here" when one of their beat flags (`rival-<id>-beat-<n>`, set by the runtime
 * to the expedition index) equals this expedition's index, which during a standard expedition is
 * the completed-region count plus one. Each rival appears at most once per region, so one guard
 * flag per rival keeps the line from repeating at a later slot.
 */
import type { EventCmd } from '../../../../src/contracts/story';
import { STORY_COUNT, say, setFlag, when } from '../../../story/hub/script';
import { RIVAL_ROSTER } from '../../../story/rivals';

/** The highest completed-region count during a standard expedition (five regions). */
const LAST_STANDARD_COUNT = 4;
const BEATS = [1, 2, 3] as const;

export const STARWELL_FLAVOUR: Readonly<Record<string, readonly string[]>> = {
  cassia: ['I trained at noon on the dunes. My Kindrels wanted shade.', 'I let them have it. Once.'],
  theo: [
    'The sun-clocks here are accurate to about ninety seconds.',
    'The observatory says three minutes. One of us is wrong. Probably me.',
  ],
  nadia: ['We sat with the oasis keeper’s hatchlings. They chose the shade too.', 'We’re learning.'],
  kasimir: ['Rule: carry twice the water you think.', 'Reason: the desert counts better than you.'],
  rafe: ['Got lost in the slot canyon. Twice. Found a hall the second time.', 'Wrong hall, but still.'],
};

/** The guard flag of one rival's Starwell line. */
export function flavourFlag(rival: string): string {
  return `starwell-flavour-${rival}`;
}

/** True when the rival's beat has played in this expedition. */
export function playedHereExpr(rival: string): string {
  const terms: string[] = [];
  for (let count = 0; count <= LAST_STANDARD_COUNT; count++)
    for (const b of BEATS)
      terms.push(`(${STORY_COUNT} == ${count} && rival-${rival}-beat-${b} == ${count + 1})`);
  return terms.join(' || ');
}

/** After a rival slot: each rival who has just played here says their Starwell line, once. */
export function flavourAfterSlot(): EventCmd[] {
  return RIVAL_ROSTER.map((r) => {
    const lines = STARWELL_FLAVOUR[r];
    if (!lines) throw new Error(`no Starwell flavour line for rival "${r}"`);
    return when(`!${flavourFlag(r)} && (${playedHereExpr(r)})`, [say(r, ...lines), setFlag(flavourFlag(r))]);
  });
}
