/**
 * Rare expeditions (design document §4 v0.56 and §23 v0.45; owner answer M4b; track T27).
 * Legendaries are fought in the story where they are linked, but captured only here.
 *
 * An expedition goes to one legendary site (`LegendarySiteDef`):
 *
 *   start → approach battles (wild, in order) → the legendary → over
 *
 * Rules (T27 minor decisions, planning/DECISIONS.md):
 * - **Unlock.** A site opens when every condition it lists holds; a captured site never reopens.
 * - **One at a time.** Only one expedition is active; leaving abandons it.
 * - **One capture attempt.** The legendary battle allows exactly one capture throw
 *   (`CAPTURE_THROWS_PER_EXPEDITION`). A failed throw leaves the battle running without
 *   further throws; it then ends when the legendary or the player's side falls, or the player
 *   flees. Losing an approach battle ends the expedition before the legendary.
 * - **Retries.** Unlimited: a failed expedition can be started again from the first approach
 *   battle. Each failed legendary meeting adds a capture bonus (`retryCaptureBonus`), capped,
 *   so a retry is never a pure repeat of bad luck.
 * - **No money.** These are wild battles: they never pay or cost marks (M6).
 *
 * The state is plain JSON (the `endgame` save slice) and every function returns a new state.
 */
import { bandFor, levelAt } from '../../contracts/bands';
import type { ExpeditionCondition, LegendarySiteDef } from '../../contracts/endgame';
import type { FormId, RegionId } from '../../contracts/ids';
import { combine32, fnv1a32 } from '../rng';

/** Capture throws allowed in one legendary battle (owner answer M4b: one capture attempt). */
export const CAPTURE_THROWS_PER_EXPEDITION = 1;
/** Capture bonus per earlier failed meeting with the legendary, as a fraction. */
export const RETRY_CAPTURE_BONUS_STEP = 0.1;
/** The retry bonus never exceeds this. */
export const RETRY_CAPTURE_BONUS_CAP = 0.5;
/** Approach battles sit this far below the legendary's band position, per mille. */
export const APPROACH_POS_BELOW_LEGENDARY = 100;
/** Expeditions fight at the global band (k = 8). */
export const EXPEDITION_K = 8;

export class ExpeditionError extends Error {
  override name = 'ExpeditionError';
}

export interface SiteRecord {
  /** Expeditions started to this site. */
  expeditions: number;
  /** Legendary battles that ended without a capture. */
  failedMeetings: number;
  captured: boolean;
  /** The captured Kindrel's uid. */
  capturedUid: string | null;
}

export interface ActiveExpedition {
  slot: string;
  /** Which expedition to this site this is, from 1. */
  number: number;
  phase: 'approach' | 'legendary';
  /** Approach battles won so far. */
  approachIndex: number;
  throwsLeft: number;
  inBattle: boolean;
}

export interface ExpeditionsState {
  sites: Record<string, SiteRecord>;
  active: ActiveExpedition | null;
}

/** What the save says about the world, for unlock checks. */
export interface ExpeditionContext {
  globalChampionshipComplete: boolean;
  hasFlag(flag: string): boolean;
  hasRegionTitle(regionId: RegionId): boolean;
}

export function initExpeditions(): ExpeditionsState {
  return { sites: {}, active: null };
}

function recordOf(s: ExpeditionsState, slot: string): SiteRecord {
  return s.sites[slot] ?? { expeditions: 0, failedMeetings: 0, captured: false, capturedUid: null };
}

/** Legendaries of a region captured through expeditions. */
export function capturedInRegion(
  s: ExpeditionsState,
  sites: readonly LegendarySiteDef[],
  regionId: RegionId,
): number {
  return sites.filter((d) => d.regionId === regionId && recordOf(s, d.slot).captured).length;
}

export function conditionMet(
  c: ExpeditionCondition,
  ctx: ExpeditionContext,
  s: ExpeditionsState,
  sites: readonly LegendarySiteDef[],
): boolean {
  switch (c.kind) {
    case 'globalChampionship':
      return ctx.globalChampionshipComplete;
    case 'flag':
      return ctx.hasFlag(c.flag);
    case 'regionTitle':
      return ctx.hasRegionTitle(c.regionId);
    case 'capturedInRegion':
      return capturedInRegion(s, sites, c.regionId) >= c.count;
  }
}

/** True when the site's conditions all hold and its legendary is not yet captured. */
export function isSiteOpen(
  site: LegendarySiteDef,
  ctx: ExpeditionContext,
  s: ExpeditionsState,
  sites: readonly LegendarySiteDef[],
): boolean {
  if (recordOf(s, site.slot).captured) return false;
  return site.requires.every((c) => conditionMet(c, ctx, s, sites));
}

/** Every open site, in data order. */
export function openSites(
  sites: readonly LegendarySiteDef[],
  ctx: ExpeditionContext,
  s: ExpeditionsState,
): LegendarySiteDef[] {
  return sites.filter((d) => isSiteOpen(d, ctx, s, sites));
}

function siteOf(sites: readonly LegendarySiteDef[], slot: string): LegendarySiteDef {
  const d = sites.find((x) => x.slot === slot);
  if (!d) throw new ExpeditionError(`no legendary site ${slot}`);
  return d;
}

/** Starts an expedition to an open site. */
export function startExpedition(
  s: ExpeditionsState,
  slot: string,
  sites: readonly LegendarySiteDef[],
  ctx: ExpeditionContext,
): ExpeditionsState {
  if (s.active) throw new ExpeditionError(`an expedition to ${s.active.slot} is already under way`);
  const site = siteOf(sites, slot);
  if (!isSiteOpen(site, ctx, s, sites)) throw new ExpeditionError(`site ${slot} is not open`);
  const rec = recordOf(s, slot);
  const number = rec.expeditions + 1;
  return {
    sites: { ...s.sites, [slot]: { ...rec, expeditions: number } },
    active: {
      slot,
      number,
      phase: site.approachBattles > 0 ? 'approach' : 'legendary',
      approachIndex: 0,
      throwsLeft: CAPTURE_THROWS_PER_EXPEDITION,
      inBattle: false,
    },
  };
}

/** The capture bonus a site's legendary battle carries, from earlier failed meetings. */
export function retryCaptureBonus(s: ExpeditionsState, slot: string): number {
  const n = recordOf(s, slot).failedMeetings;
  return Math.min(RETRY_CAPTURE_BONUS_CAP, Math.round(n * RETRY_CAPTURE_BONUS_STEP * 1000) / 1000);
}

/** The next battle of the active expedition, for the game to build. */
export interface ExpeditionEncounter {
  slot: string;
  phase: 'approach' | 'legendary';
  /** Approach battle index, or the number of approach battles for the legendary. */
  index: number;
  regionId: RegionId;
  /** The legendary's form; null until the catalog fills the slot (and for approach battles). */
  formId: FormId | null;
  level: number;
  /** Seed for the battle and, on the approach, the species drawn from the site's habitats. */
  seed: number;
  /** Wild battles: they never move money (M6). */
  kind: 'wild';
  canCapture: boolean;
  /** Capture throws still allowed in this battle; null means the wild default (no limit). */
  captureThrows: number | null;
  /** Added to the capture odds' class bonus (a fraction). */
  captureBonus: number;
}

export function encounterSeed(saveSeed: number, slot: string, number: number, battle: string): number {
  return combine32(
    combine32(saveSeed >>> 0, fnv1a32(`expedition:${slot}`)),
    combine32(number >>> 0, fnv1a32(battle)),
  );
}

export function currentEncounter(
  s: ExpeditionsState,
  sites: readonly LegendarySiteDef[],
  saveSeed: number,
): ExpeditionEncounter | null {
  const a = s.active;
  if (!a) return null;
  const site = siteOf(sites, a.slot);
  const band = bandFor(EXPEDITION_K);
  if (a.phase === 'approach')
    return {
      slot: a.slot,
      phase: 'approach',
      index: a.approachIndex,
      regionId: site.regionId,
      formId: null,
      level: levelAt(band, Math.max(0, site.relLevel - APPROACH_POS_BELOW_LEGENDARY)),
      seed: encounterSeed(saveSeed, a.slot, a.number, `approach-${a.approachIndex}`),
      kind: 'wild',
      canCapture: true,
      captureThrows: null,
      captureBonus: 0,
    };
  return {
    slot: a.slot,
    phase: 'legendary',
    index: site.approachBattles,
    regionId: site.regionId,
    formId: site.formId,
    level: levelAt(band, site.relLevel),
    seed: encounterSeed(saveSeed, a.slot, a.number, 'legendary'),
    kind: 'wild',
    canCapture: a.throwsLeft > 0,
    captureThrows: a.throwsLeft,
    captureBonus: retryCaptureBonus(s, a.slot),
  };
}

function active(s: ExpeditionsState): ActiveExpedition {
  if (!s.active) throw new ExpeditionError('no expedition is under way');
  return s.active;
}

export function beginExpeditionBattle(s: ExpeditionsState): ExpeditionsState {
  const a = active(s);
  if (a.inBattle) throw new ExpeditionError('a battle is already in progress');
  return { ...s, active: { ...a, inBattle: true } };
}

export type ExpeditionEffect = 'advanced' | 'reachedLegendary' | 'failed' | 'throwFailed' | 'captured';

export interface ExpeditionResult {
  state: ExpeditionsState;
  effect: ExpeditionEffect;
}

/** Reports an approach battle: a win moves on, a loss (or fleeing) ends the expedition. */
export function reportApproach(
  s: ExpeditionsState,
  won: boolean,
  sites: readonly LegendarySiteDef[],
): ExpeditionResult {
  const a = active(s);
  if (a.phase !== 'approach' || !a.inBattle) throw new ExpeditionError('no approach battle in progress');
  if (!won) return { state: { ...s, active: null }, effect: 'failed' };
  const site = siteOf(sites, a.slot);
  const approachIndex = a.approachIndex + 1;
  const reached = approachIndex >= site.approachBattles;
  return {
    state: {
      ...s,
      active: { ...a, inBattle: false, approachIndex, phase: reached ? 'legendary' : 'approach' },
    },
    effect: reached ? 'reachedLegendary' : 'advanced',
  };
}

/**
 * Reports the expedition's one capture throw, inside the legendary battle. A success captures
 * the legendary (with the new Kindrel's uid) and ends the expedition; a failure uses the throw
 * up and the battle goes on.
 */
export function reportCaptureThrow(s: ExpeditionsState, caught: boolean, uid?: string): ExpeditionResult {
  const a = active(s);
  if (a.phase !== 'legendary' || !a.inBattle) throw new ExpeditionError('no legendary battle in progress');
  if (a.throwsLeft <= 0) throw new ExpeditionError('the capture attempt is already used');
  if (!caught)
    return { state: { ...s, active: { ...a, throwsLeft: a.throwsLeft - 1 } }, effect: 'throwFailed' };
  if (!uid) throw new ExpeditionError('a capture needs the new Kindrel uid');
  const rec = recordOf(s, a.slot);
  return {
    state: { sites: { ...s.sites, [a.slot]: { ...rec, captured: true, capturedUid: uid } }, active: null },
    effect: 'captured',
  };
}

/**
 * Reports the end of the legendary battle without a capture (the legendary fell, the player's
 * side fell, or the player fled). The expedition ends and the site stays open for a retry.
 */
export function reportLegendaryEnd(s: ExpeditionsState): ExpeditionResult {
  const a = active(s);
  if (a.phase !== 'legendary' || !a.inBattle) throw new ExpeditionError('no legendary battle in progress');
  const rec = recordOf(s, a.slot);
  return {
    state: {
      sites: { ...s.sites, [a.slot]: { ...rec, failedMeetings: rec.failedMeetings + 1 } },
      active: null,
    },
    effect: 'failed',
  };
}

/** Leaves the site between battles; the expedition is over (it counts as started). */
export function abandonExpedition(s: ExpeditionsState): ExpeditionsState {
  const a = active(s);
  if (a.inBattle) throw new ExpeditionError('cannot leave during a battle');
  return { ...s, active: null };
}

function isObj(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}
const isCount = (v: unknown) => Number.isInteger(v) && (v as number) >= 0;

export function isSiteRecord(x: unknown): x is SiteRecord {
  return (
    isObj(x) &&
    isCount(x.expeditions) &&
    isCount(x.failedMeetings) &&
    typeof x.captured === 'boolean' &&
    (x.capturedUid === null || typeof x.capturedUid === 'string') &&
    (x.captured === false || typeof x.capturedUid === 'string')
  );
}

export function isActiveExpedition(x: unknown): x is ActiveExpedition {
  return (
    isObj(x) &&
    typeof x.slot === 'string' &&
    isCount(x.number) &&
    (x.number as number) >= 1 &&
    (x.phase === 'approach' || x.phase === 'legendary') &&
    isCount(x.approachIndex) &&
    isCount(x.throwsLeft) &&
    (x.throwsLeft as number) <= CAPTURE_THROWS_PER_EXPEDITION &&
    typeof x.inBattle === 'boolean'
  );
}

export function isExpeditionsState(x: unknown): x is ExpeditionsState {
  return (
    isObj(x) &&
    isObj(x.sites) &&
    Object.values(x.sites).every(isSiteRecord) &&
    (x.active === null || isActiveExpedition(x.active))
  );
}
