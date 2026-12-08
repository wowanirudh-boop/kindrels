/**
 * Rare expeditions as a journey (track ENDGAME, on track LEGENDS' sites): starting an
 * expedition from the Atlas board takes the player to the legendary's site area; there, every
 * `EXPEDITION_STEPS` steps on the site's ground meet the expedition's next encounter (the
 * approach battles, then the legendary), in place of the area's wild rolls while the expedition
 * is under way. When the expedition ends (caught, failed, lost or left), the guide offers the
 * ferry back to the Horizon Quarter.
 *
 * The step counting and one encounter's play are here, headless; the running game wires them
 * to the world (src/game/slice/play.ts: the `stepEncounter` hook, the
 * `endgame.expeditionEncounter` command, `travelTo`).
 */
import type { BattleResult } from '../../contracts/battle';
import type { AreaId } from '../../contracts/ids';
import { formName } from '../slice/catalog';
import type { PreparedBattle, SliceGame } from '../slice/game';
import {
  activeExpeditionSite,
  currentExpeditionEncounter,
  type ExpeditionReport,
  prepareExpeditionBattle,
  reportExpeditionBattle,
  siteLegendaryForm,
} from './expeditions';

/** Steps on the site's ground between two expedition encounters. */
export const EXPEDITION_STEPS = 5;
/** The command a site step runs to play the next encounter (registered by the game). */
export const EXPEDITION_ENCOUNTER_COMMAND = 'endgame.expeditionEncounter';
/** Where the ferry back lands: beside the ferry pilot in the Horizon Quarter. */
export const RETURN_SPOT = Object.freeze({ areaId: 'horizon-quarter' as AreaId, x: 26, y: 3 });

/** The site area of the expedition under way, or null. */
export function expeditionSiteArea(g: SliceGame): AreaId | null {
  return (activeExpeditionSite(g)?.siteArea as AreaId | null | undefined) ?? null;
}

/** Counts the steps on the site's ground; resets off it or when no expedition is under way. */
export class ExpeditionJourney {
  private steps = 0;

  constructor(private readonly g: SliceGame) {}

  /**
   * One step: `none` away from the site (the usual wild roll), `quiet` on the site while the
   * next encounter is still ahead, `encounter` when it is met now.
   */
  step(areaId: string): 'none' | 'quiet' | 'encounter' {
    const site = expeditionSiteArea(this.g);
    if (!site || site !== areaId || !currentExpeditionEncounter(this.g)) {
      this.steps = 0;
      return 'none';
    }
    this.steps++;
    if (this.steps < EXPEDITION_STEPS) return 'quiet';
    this.steps = 0;
    return 'encounter';
  }
}

export interface EncounterOutcome {
  /** The line shown before the battle. */
  intro: string;
  report: ExpeditionReport;
  /** What to tell the player after it. */
  lines: string[];
  /** True when the expedition is over (caught, failed, lost or fled). */
  ended: boolean;
}

/** Plays the expedition's next encounter on `run` (the battle view) and reports it. */
export async function playExpeditionEncounter(
  g: SliceGame,
  run: (p: PreparedBattle) => Promise<BattleResult>,
  say: (lines: readonly string[]) => Promise<void>,
): Promise<EncounterOutcome> {
  const site = activeExpeditionSite(g);
  const enc = currentExpeditionEncounter(g);
  if (!site || !enc) throw new Error('no expedition is under way');
  const intro =
    enc.phase === 'legendary'
      ? // Not "… appears!": the battle opens with "A wild … appeared." (BATTLE-INTRO).
        `${formName(g.db, siteLegendaryForm(g, site))} blocks the trail. One throw, no more.`
      : 'Something stirs on the trail.';
  await say([intro]);
  const b = prepareExpeditionBattle(g);
  const report = reportExpeditionBattle(g, b, await run(b));
  const lines = [...report.after.lines];
  if (report.legendary) lines.push(`${formName(g.db, report.legendary.formId)} joins you.`);
  for (const x of report.rewards ?? [])
    lines.push(`Found at the site: ${g.db.items.get(x.itemId)?.name ?? x.itemId} ×${x.count}.`);
  const ended = report.state.active === null;
  if (ended && !report.legendary)
    lines.push('The expedition is over. You can try again from the Atlas board.');
  if (lines.length > 0) await say(lines);
  return { intro, report, lines, ended };
}
