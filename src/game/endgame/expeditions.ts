/**
 * Rare expeditions in the game layer (track I7; engine: T27's `expeditions.ts`). Lists the open
 * legendary sites, starts an expedition, builds each battle as a wild battle (the legendary's
 * with T27's one capture throw and its retry bonus, which the battle layer enforces through
 * `captureThrows` / `captureBonus`), and reports results into the `endgame` save slice.
 *
 * PLACEHOLDERS while the catalog and regions fill the site stubs:
 * - **The legendary.** A site whose `formId` is null meets a legendary form of the game's form
 *   db: the n-th legendary (by catalog index) whose family is at home in the site's region, n
 *   from the slot's number; else one picked by the slot's hash among all legendaries.
 * - **Approach battles.** Sites have no area or habitat yet: each approach battle meets a
 *   non-legendary form at home in the site's region, drawn by the encounter's seed; the area
 *   and habitat ids are `<region>-expedition-site`.
 */
import { LEGENDARY_SITES } from '../../../content/endgame/legendaries';
import type { BattleResult } from '../../contracts/battle';
import type { LegendarySiteDef } from '../../contracts/endgame';
import type { FormDef } from '../../contracts/form';
import type { AreaId, FormId, HabitatId, RegionId } from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import type { WildEncounter } from '../../contracts/world';
import {
  abandonExpedition,
  beginExpeditionBattle,
  currentEncounter,
  type ExpeditionContext,
  type ExpeditionEncounter,
  type ExpeditionResult,
  type ExpeditionsState,
  openSites,
  reportApproach,
  reportCaptureThrow,
  reportLegendaryEnd,
  startExpedition,
} from '../../engine/endgame';
import { createRng, fnv1a32 } from '../../engine/rng';
import type { SliceGame } from '../slice/game';
import { applyEndgameBattle, type EndgameAfter, type EndgameBattle, prepareEndgameBattle } from './battles';
import { ENDGAME_SLICE } from './endgameSlice';
import { isGlobalChampionshipComplete } from './global';

function endgame(g: SliceGame) {
  return g.system.handle(g.save, ENDGAME_SLICE);
}

function sitesOf(o: { sites?: readonly LegendarySiteDef[] }): readonly LegendarySiteDef[] {
  return o.sites ?? LEGENDARY_SITES;
}

export interface ExpeditionOptions {
  /** The site list; defaults to content's `LEGENDARY_SITES`. */
  sites?: readonly LegendarySiteDef[];
}

/** The expeditions part of the endgame slice (a copy). */
export function expeditionsState(g: SliceGame): ExpeditionsState {
  return structuredClone(endgame(g).get().expeditions);
}

function setExpeditions(g: SliceGame, s: ExpeditionsState): void {
  endgame(g).set({ ...endgame(g).get(), expeditions: s });
}

/** What the save says for unlock checks. */
export function expeditionContext(g: SliceGame): ExpeditionContext {
  return {
    globalChampionshipComplete: isGlobalChampionshipComplete(g),
    hasFlag: (flag) => {
      const v = (g.flags.get() as Record<string, boolean | number | undefined>)[flag];
      return v === true || (typeof v === 'number' && v !== 0);
    },
    hasRegionTitle: (r) => g.world.get().regions[r]?.status === 'complete',
  };
}

/** Every open site, in data order. */
export function openExpeditionSites(g: SliceGame, o: ExpeditionOptions = {}): LegendarySiteDef[] {
  return openSites(sitesOf(o), expeditionContext(g), endgame(g).get().expeditions);
}

/** The site of the expedition under way, or null. */
export function activeExpeditionSite(g: SliceGame, o: ExpeditionOptions = {}): LegendarySiteDef | null {
  const a = endgame(g).get().expeditions.active;
  return a ? (sitesOf(o).find((s) => s.slot === a.slot) ?? null) : null;
}

const byIndex = (a: FormDef, b: FormDef) => a.index - b.index || (a.id < b.id ? -1 : 1);

/** The legendary a site meets: its own form, else a placeholder from the form db. */
export function siteLegendaryForm(g: SliceGame, site: LegendarySiteDef): FormId {
  if (site.formId) return site.formId;
  const legendaries = [...g.db.forms.values()].filter((f) => f.legendary === true).sort(byIndex);
  const home = legendaries.filter((f) => g.db.families.get(f.familyId)?.homeRegion === site.regionId);
  const n = Number(/(\d+)$/.exec(site.slot)?.[1] ?? '1');
  const pick = home[(n - 1) % Math.max(1, home.length)];
  if (pick) return pick.id;
  const any =
    legendaries.length > 0 ? legendaries : [...g.db.forms.values()].filter((f) => f.final).sort(byIndex);
  const f = any[fnv1a32(site.slot) % Math.max(1, any.length)];
  if (!f) throw new Error('the form db has no form for a legendary site');
  return f.id;
}

/** The form an approach battle meets (placeholder: a regional non-legendary form by seed). */
export function approachForm(g: SliceGame, regionId: RegionId, seed: number): FormId {
  const forms = [...g.db.forms.values()].filter((f) => f.legendary !== true).sort(byIndex);
  const home = forms.filter((f) => g.db.families.get(f.familyId)?.homeRegion === regionId);
  const list = home.length > 0 ? home : forms;
  if (list.length === 0) throw new Error('the form db is empty');
  return createRng(seed).pick(list).id;
}

/** The wild encounter of an expedition battle. */
export function expeditionWild(
  g: SliceGame,
  enc: ExpeditionEncounter,
  site: LegendarySiteDef,
): WildEncounter {
  const formId =
    enc.phase === 'legendary'
      ? (enc.formId ?? siteLegendaryForm(g, site))
      : approachForm(g, enc.regionId, enc.seed);
  return {
    formId,
    level: enc.level,
    regionId: enc.regionId,
    areaId: (site.siteArea ?? `${enc.regionId}-expedition-site`) as AreaId,
    habitatId: `${enc.regionId}-expedition-site` as HabitatId,
    climate: g.db.regions.get(enc.regionId)?.signature ?? 'plains',
    weather: 'clear',
    period: 'day',
  };
}

/** Starts an expedition to an open site (one at a time). */
export function startSiteExpedition(g: SliceGame, slot: string, o: ExpeditionOptions = {}): ExpeditionsState {
  const s = startExpedition(endgame(g).get().expeditions, slot, sitesOf(o), expeditionContext(g));
  setExpeditions(g, s);
  return structuredClone(s);
}

/** The next battle of the expedition under way, or null. */
export function currentExpeditionEncounter(
  g: SliceGame,
  o: ExpeditionOptions = {},
): ExpeditionEncounter | null {
  return currentEncounter(endgame(g).get().expeditions, sitesOf(o), g.save.seed);
}

export interface ExpeditionBattle extends EndgameBattle {
  encounter: ExpeditionEncounter;
  /** The site list the expedition runs on. */
  sites: readonly LegendarySiteDef[];
}

/** The next battle, ready for the view: the legendary's carries the throw limit and retry bonus. */
export function prepareExpeditionBattle(g: SliceGame, o: ExpeditionOptions = {}): ExpeditionBattle {
  const enc = currentExpeditionEncounter(g, o);
  const site = activeExpeditionSite(g, o);
  if (!enc || !site) throw new Error('no expedition is under way');
  const legendary = enc.phase === 'legendary';
  const b = prepareEndgameBattle(g, {
    kind: 'wild',
    origin: 'expedition',
    encounter: expeditionWild(g, enc, site),
    seed: enc.seed,
    ...(legendary ? { captureThrows: enc.captureThrows ?? 0, captureBonus: enc.captureBonus } : {}),
  });
  return { ...b, encounter: enc, sites: sitesOf(o) };
}

export interface ExpeditionReport {
  after: EndgameAfter;
  /** The engine's effects, in order (a legendary battle with a failed throw has two). */
  effects: ExpeditionResult['effect'][];
  /** The captured legendary, if this battle caught it. */
  legendary?: Kindrel;
  state: ExpeditionsState;
}

/**
 * Applies a played expedition battle and reports it. Approach: a win (or a capture) moves on;
 * a loss or fleeing ends the expedition. Legendary: the one throw is reported (a capture ends
 * the expedition with the Kindrel in the party or storage); without a capture the meeting
 * counts as failed and raises the next expedition's capture bonus.
 */
export function reportExpeditionBattle(
  g: SliceGame,
  b: ExpeditionBattle,
  result: BattleResult,
): ExpeditionReport {
  const after = applyEndgameBattle(g, b, result);
  let s = beginExpeditionBattle(endgame(g).get().expeditions);
  const effects: ExpeditionResult['effect'][] = [];
  const out: Partial<ExpeditionReport> = {};
  if (b.encounter.phase === 'approach') {
    const r = reportApproach(s, after.end === 'won' || after.end === 'caught', b.sites);
    s = r.state;
    effects.push(r.effect);
  } else {
    if (after.throws > 0) {
      const caught = after.end === 'caught' && after.caught !== undefined;
      const r = reportCaptureThrow(s, caught, after.caught?.kindrel.uid);
      s = r.state;
      effects.push(r.effect);
      if (caught && after.caught) out.legendary = after.caught.kindrel;
    }
    if (s.active) {
      const r = reportLegendaryEnd(s);
      s = r.state;
      effects.push(r.effect);
    }
  }
  setExpeditions(g, s);
  return { after, effects, ...out, state: structuredClone(s) };
}

/** Leaves the site between battles; the expedition ends. */
export function leaveExpedition(g: SliceGame): ExpeditionsState {
  const s = abandonExpedition(endgame(g).get().expeditions);
  setExpeditions(g, s);
  return structuredClone(s);
}
