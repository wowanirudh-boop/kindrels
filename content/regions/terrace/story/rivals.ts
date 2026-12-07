/**
 * Terrace's rival flavour lines (bible §5.2: one line per rival per standard region ties a
 * region-neutral beat to the place). The rival scheduler fills Terrace's three slots with beats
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

export const TERRACE_FLAVOUR: Readonly<Record<string, readonly string[]>> = {
  cassia: ['I ran every terrace step before breakfast. The steps did not win.'],
  theo: [
    'The air is thinner up here. By my notes I think eleven percent slower.',
    'I am rechecking that figure.',
  ],
  nadia: [
    'The keepers never ask the Elder for anything. I find that beautiful.',
    'I asked mine if it wanted to climb. It said yes. Loudly.',
  ],
  kasimir: ['Rule: two at a time on the rope bridge.', 'Reason: the bridge says so, and I believe it.'],
  rafe: ['Counted the terrace steps on the way up. Lost count at four hundred.', 'Started again. Obviously.'],
};

/** The guard flag of one rival's Terrace line. */
export function flavourFlag(rival: string): string {
  return `terrace-flavour-${rival}`;
}

/** True when the rival's beat has played in this expedition. */
export function playedHereExpr(rival: string): string {
  const terms: string[] = [];
  for (let count = 0; count <= LAST_STANDARD_COUNT; count++)
    for (const b of BEATS)
      terms.push(`(${STORY_COUNT} == ${count} && rival-${rival}-beat-${b} == ${count + 1})`);
  return terms.join(' || ');
}

/** After a rival slot: each rival who has just played here says their Terrace line, once. */
export function flavourAfterSlot(): EventCmd[] {
  return RIVAL_ROSTER.map((r) => {
    const lines = TERRACE_FLAVOUR[r];
    if (!lines) throw new Error(`no Terrace flavour line for rival "${r}"`);
    return when(`!${flavourFlag(r)} && (${playedHereExpr(r)})`, [say(r, ...lines), setFlag(flavourFlag(r))]);
  });
}
