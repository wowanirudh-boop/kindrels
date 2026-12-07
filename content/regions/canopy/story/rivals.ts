/**
 * Canopy's rival flavour lines (bible §5.2: one line per rival per standard region ties a
 * region-neutral beat to the place). The rival scheduler fills Canopy's three slots with beats
 * keyed to the expedition index, never to the region; after each slot, the line of every rival
 * whose beat has just played here follows, once.
 *
 * A rival "played here" when one of their beat flags (`rival-<id>-beat-<n>`, set by the runtime
 * to the expedition index) equals this expedition's index, which during a standard expedition is
 * the completed-region count plus one. Each rival appears at most once per region, so one guard
 * flag per rival keeps the line from repeating at a later slot. (The same mechanism as
 * Tidewater's; the lines are the rival track's to revise.)
 */
import type { EventCmd } from '../../../../src/contracts/story';
import { STORY_COUNT, say, setFlag, when } from '../../../story/hub/script';
import { RIVAL_ROSTER } from '../../../story/rivals';

/** The highest completed-region count during a standard expedition (five regions). */
const LAST_STANDARD_COUNT = 4;
const BEATS = [1, 2, 3] as const;

export const CANOPY_FLAVOUR: Readonly<Record<string, readonly string[]>> = {
  cassia: ['The walkways sway. I stopped noticing on the second day.'],
  theo: [
    'I counted the vine ladders in Highbough. Forty-one, or forty-three.',
    'Two may just be long vines.',
  ],
  nadia: ['We slept on a walkway last night. The whole tree breathes.', 'We’d like to do that again.'],
  kasimir: [
    'Rule: clip your line to the vine before you step.',
    'Reason: the forest floor is a long way down.',
  ],
  rafe: [
    'Got stuck halfway up a vine ladder this morning.',
    'A Kindrel came and pushed. I think it was laughing.',
  ],
};

/** The guard flag of one rival's Canopy line. */
export function canopyFlavourFlag(rival: string): string {
  return `canopy-flavour-${rival}`;
}

/** True when the rival's beat has played in this expedition. */
export function canopyPlayedHereExpr(rival: string): string {
  const terms: string[] = [];
  for (let count = 0; count <= LAST_STANDARD_COUNT; count++)
    for (const b of BEATS)
      terms.push(`(${STORY_COUNT} == ${count} && rival-${rival}-beat-${b} == ${count + 1})`);
  return terms.join(' || ');
}

/** After a rival slot: each rival who has just played here says their Canopy line, once. */
export function flavourAfterSlot(): EventCmd[] {
  return RIVAL_ROSTER.map((r) => {
    const lines = CANOPY_FLAVOUR[r];
    if (!lines) throw new Error(`no Canopy flavour line for rival "${r}"`);
    return when(`!${canopyFlavourFlag(r)} && (${canopyPlayedHereExpr(r)})`, [
      say(r, ...lines),
      setFlag(canopyFlavourFlag(r)),
    ]);
  });
}
