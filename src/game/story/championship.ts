/**
 * A region's championship in its story (track GAP-STORYIDS). The championship scene ends in one
 * `battle` against the region's championship marker (`championshipMarker`, content/story/hub/
 * script.ts), which the story engine plays as a single battle. The game runs the venue's registrar
 * in its place: the real 64-trainer bracket, the High Council and the final stage, one battle at
 * a time (`../campaign/championshipRun`). The registrar's win sets the world's championship flag,
 * and the battle's win list then plays; a run left part way leaves the scene to go on without it,
 * and the registrar at the venue resumes the run.
 */
import { CHAMPIONSHIP_MARKER_SUFFIX, when } from '../../../content/story/hub/script';
import type { RegionId } from '../../contracts/ids';
import type { EventCmd } from '../../contracts/story';
import { championshipFlag } from '../../engine/world/travel';
import { CHAMPIONSHIP_COMMAND } from '../campaign/championship';

const LIST_KEYS = ['then', 'else', 'win', 'lose', 'caught', 'fled'] as const;

/** The region a championship battle's marker names, or null for any other battle. */
export function championshipMarkerRegion(c: EventCmd): RegionId | null {
  const t = c.trainer;
  if (c.cmd !== 'battle' || c.kind !== 'championship' || typeof t !== 'string') return null;
  return t.endsWith(CHAMPIONSHIP_MARKER_SUFFIX)
    ? (t.slice(0, -CHAMPIONSHIP_MARKER_SUFFIX.length) as RegionId)
    : null;
}

/** Every championship marker battle of a script, at any depth, as the registrar's command. */
export function withChampionshipRegistrar(script: readonly EventCmd[]): EventCmd[] {
  return script.flatMap((c): EventCmd[] => {
    const region = championshipMarkerRegion(c);
    if (region) {
      const win = Array.isArray(c.win) ? withChampionshipRegistrar(c.win as EventCmd[]) : [];
      return [{ cmd: CHAMPIONSHIP_COMMAND, region }, when(championshipFlag(region), win)];
    }
    const out: EventCmd = { ...c };
    for (const key of LIST_KEYS) {
      const v = c[key];
      if (Array.isArray(v))
        (out as Record<string, unknown>)[key] = withChampionshipRegistrar(v as EventCmd[]);
    }
    if (Array.isArray(c.branches))
      (out as Record<string, unknown>).branches = (c.branches as EventCmd[][]).map(withChampionshipRegistrar);
    return [out];
  });
}
