/**
 * The Championship screen's English strings (ui-ux §3.8: British spelling, sentence case,
 * named parameters, no concatenation). Kept beside the screen so the shared table stays small.
 */
import { formatEntry, type StringTable } from '../../strings';

export const CHAMP_EN = {
  title: 'Championship',
  you: 'You',
  tbd: 'To be decided',
  bye: 'Waiting',

  // Stage tracker
  'tracker.label': 'Championship stages',
  'stage.bracket': 'Bracket',
  'stage.council': 'High Council',
  'stage.champion': 'Champion',
  'stage.rival': 'Rival',
  'stage.rivals': 'Rivals',
  'state.done': 'Cleared',
  'state.current': 'Now',
  'state.upcoming': 'Ahead',
  'checkpoint.bracket': 'Checkpoint after the bracket',
  'checkpoint.council': 'Checkpoint after the High Council',
  'checkpoint.champion': 'Checkpoint after the champion battle',
  'checkpoint.rival': 'Checkpoint after the rival battle',
  'checkpoint.state': '{name}: {state}',
  attempt: 'Attempt {n}',
  restarts: { one: '{count} restart', other: '{count} restarts' },
  'council.progress': 'High Council {done}/{total}',
  'final.progress': 'Final stage {done}/{total}',
  placing: 'Bracket finish: {place}',
  'place.1': 'first',
  'place.2': 'second',
  'place.3': 'third',
  complete: 'Championship won',
  registration: 'The draw is made when you register.',

  // Rounds
  'round.final': 'Final',
  'round.sf': 'Semi-finals',
  'round.qf': 'Quarter-finals',
  'round.rN': 'Round of {n}',
  'round.third': 'Third-place match',
  'tab.final': 'Final',
  'tab.sf': 'Semis',
  'tab.qf': 'Quarters',
  'tab.rN': 'Last {n}',
  'tabs.label': 'Rounds',

  // Bracket and path
  'bracket.label': 'Bracket of {n}',
  'bracket.hint': 'Select the bracket, then use the arrows to pan it.',
  'bracket.panning': 'Panning: arrows move the bracket; cancel to stop.',
  'zoom.in': 'Zoom in',
  'zoom.out': 'Zoom out',
  'zoom.max': 'Largest size',
  'zoom.min': 'Smallest size',
  'path.title': 'My path',
  'path.none': 'You have no matches in this draw yet.',
  'path.vs': 'against {name}',
  'result.won': 'Won',
  'result.lost': 'Lost',
  'result.open': 'Next',
  'result.pending': 'Waiting',
  'match.label': '{a} against {b}',
  'match.winner': 'Winner: {name}',
  vs: 'vs',

  // Scouting
  'scout.title': 'Next opponent',
  'scout.none': 'No battle ahead.',
  'scout.tier': 'Tier',
  'scout.tierValue': 'Tier {tier}',
  'scout.record': 'This draw',
  'scout.recordValue': { one: '{count} win', other: '{count} wins' },
  'scout.round': 'Match',
  'scout.role': 'Role',
  'scout.rival': 'Rival',
  'scout.entrant': 'Entrant',
  'scout.councillor': 'High Council member {n} of {total}',
  'scout.champion': 'Reigning champion',
} as const satisfies StringTable;

export type ChampKey = keyof typeof CHAMP_EN;

/** A string from the table, filled with named parameters. */
export function cs(key: ChampKey, params?: Readonly<Record<string, string | number>>): string {
  return formatEntry(CHAMP_EN[key], params);
}
