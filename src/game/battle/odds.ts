/**
 * Honest odds on the command panel (track FIX-GUIDANCE; speedrun playtests: "Low chance" showed
 * at full HP for every target, yet a "Low chance" orb held on the first throw and a "Fair chance"
 * missed four times in a row; Run failed with no odds shown).
 *
 * - **Capture**: the label comes from the real capture formula (`captureOdds`, design document
 *   §22) for that orb on that foe: its HP and stamina shares, status and level as the screen shows
 *   them, and the battle's own static factors (resistance, orb, class, knowledge). The panel shows
 *   the band and the rounded percentage.
 * - **Run**: the engine's rule (`runRun`): the faster side always gets away; otherwise
 *   `RUN_BASE_PCT`, plus `RUN_STEP_PCT` for each earlier try. The foe's Speed is estimated from
 *   what the screen shows (the same estimate the AI uses), so "faster" reads as "likely".
 */
import type {
  BattleData,
  BattleKindrel,
  BattleSetup,
  PublicKindrelView,
  SideView,
  SlotIndex,
  SlotRef,
} from '../../contracts/battle';
import type { ItemId, MoveId } from '../../contracts/ids';
import type { BattleFeatureOptions } from '../../engine/battle/features';
import { RUN_BASE_PCT, RUN_STEP_PCT } from '../../engine/battle/features/rules';
import { fighterAt, viewSpeed } from '../../engine/battle/view/estimate';
import { previewDamage } from '../../engine/battle/view/forecast';
import { CAPTURE_ODDS_SCALE, captureOdds } from '../../engine/progression/capture/odds';

export type CatchBand = 'low' | 'fair' | 'good';

/** Under this chance (per throw) the label is "Low". */
export const CATCH_FAIR_FROM = 0.25;
/** From this chance (per throw) the label is "Good". */
export const CATCH_GOOD_FROM = 0.55;

/** The band of a per-throw chance (0–1). */
export function catchBand(p: number): CatchBand {
  return p >= CATCH_GOOD_FROM ? 'good' : p >= CATCH_FAIR_FROM ? 'fair' : 'low';
}

/** A chance as a rounded whole percentage, never 0 or 100 unless it is. */
export function pct(p: number): number {
  if (p <= 0) return 0;
  if (p >= 1) return 100;
  return Math.min(99, Math.max(1, Math.round(p * 100)));
}

/**
 * One throw's chance (0–1) of `orbId` on `foe`, from the capture formula, or null when the orb
 * cannot be used on it (or the battle has no capture). `target` is the foe's battle copy.
 */
export function catchChance(
  features: Pick<BattleFeatureOptions, 'capture' | 'captureBonus'>,
  target: BattleKindrel,
  foe: Pick<PublicKindrelView, 'hpPct' | 'staminaPct' | 'status' | 'level'>,
  orbId: ItemId,
): number | null {
  const fixed = features.capture?.({ side: 0, orbId, target });
  if (!fixed) return null;
  const share = (x: number) => Math.max(0, Math.min(100, x));
  const odds = captureOdds({
    ...fixed,
    classBonus: fixed.classBonus + Math.max(0, features.captureBonus ?? 0),
    hp: share(foe.hpPct),
    maxHp: 100,
    stamina: share(foe.staminaPct),
    staminaMax: 100,
    status: foe.status,
    foeLevel: Math.max(1, foe.level),
  });
  return odds / CAPTURE_ODDS_SCALE;
}

/** The foe's battle copy in the setup, by uid. */
export function foeTarget(setup: BattleSetup, uid: string): BattleKindrel | undefined {
  return setup.sides[1].roster.find((k) => k.uid === uid);
}

/** What the Run button shows: the chance, and whether the player looks faster. */
export interface RunOdds {
  /** 0–100: the chance when not faster. */
  pct: number;
  /** True when the player's fastest active Kindrel looks faster than the foe's (a sure escape). */
  faster: boolean;
}

/**
 * The run odds now: `tries` failed tries so far this battle. Speeds come from the view (the foe's
 * estimated as the AI does).
 */
export function runOdds(view: SideView, tries: number): RunOdds {
  const best = (side: 0 | 1, n: number): number | null => {
    let top: number | null = null;
    for (let slot = 0; slot < n; slot++) {
      const f = fighterAt(view, { side, slot: slot as SlotIndex });
      if (!f || f.hp <= 0) continue;
      const s = viewSpeed(f);
      if (top === null || s > top) top = s;
    }
    return top;
  };
  const own = view.side;
  const other = own === 0 ? 1 : 0;
  const mine = best(own, view.own.active.length);
  const theirs = best(other, view.foe.active.length);
  const faster = theirs === null || (mine !== null && mine >= theirs);
  return { pct: Math.min(100, RUN_BASE_PCT + RUN_STEP_PCT * Math.max(0, tries)), faster };
}

/**
 * A practice catch's highlighted Move (track FIX-GUIDANCE; speedrun-starwell: following the
 * highlighted best Move knocked the practice Kindrel out and failed the tutorial): of the damaging
 * `moves`, the one least likely to knock the first live foe out, the hardest-hitting of those;
 * undefined when none hurts it.
 */
export function gentleMoveId(
  view: SideView,
  slot: SlotIndex,
  moves: readonly { id: string; moveId: MoveId }[],
  data: BattleData,
): string | undefined {
  const foeSlot = view.foe.active.findIndex((f) => f !== null && f.hpPct > 0);
  if (foeSlot < 0) return undefined;
  const user: SlotRef = { side: view.side, slot };
  const target: SlotRef = { side: view.side === 0 ? 1 : 0, slot: foeSlot as SlotIndex };
  let best: { id: string; ko: number; dmg: number } | undefined;
  for (const m of moves) {
    const p = previewDamage(view, user, m.moveId, target, data);
    if (p.expected <= 0) continue;
    const same = best !== undefined && Math.abs(p.koChance - best.ko) < 1e-9;
    if (!best || (!same && p.koChance < best.ko) || (same && p.expected > best.dmg))
      best = { id: m.id, ko: p.koChance, dmg: p.expected };
  }
  return best?.id;
}
