/**
 * Rare expeditions in the game layer (track I7; engine: T27's `expeditions.ts`; content: track
 * LEGENDS). Lists the open legendary sites, starts an expedition, builds each battle as a wild
 * battle (the legendary's with T27's one capture throw and its retry bonus, which the battle
 * layer enforces through `captureThrows` / `captureBonus`), and reports results into the
 * `endgame` save slice.
 *
 * - **The legendary.** Each site names its form (`content/endgame/legendaries.ts`).
 * - **Approach battles.** Each meets a wild Kindrel of the site area's own habitats
 *   (`content/endgame/expeditions.ts` `approachHabitats`), drawn by the encounter's seed with
 *   the habitats' slot weights; legendaries never appear there.
 * - **Rewards.** The capture grants the expedition's first-capture items to the bag, once.
 */
import { expeditionOf } from '../../../content/endgame/expeditions';
import { LEGENDARY_SITES } from '../../../content/endgame/legendaries';
import type { BattleResult } from '../../contracts/battle';
import type { ExpeditionDef, ExpeditionReward, LegendarySiteDef } from '../../contracts/endgame';
import type { AreaId, FormId, HabitatId } from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import type { HabitatDef, WildEncounter } from '../../contracts/world';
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
import { addItem } from '../../engine/progression/items/inventory';
import { createRng } from '../../engine/rng';
import { allHabitats } from '../campaign/regions';
import type { SliceGame } from '../slice/game';
import { contentAreaSources } from '../world/areas';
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

/** The expedition content of a site; every site has one (checked by the content tests). */
export function siteExpedition(site: LegendarySiteDef): ExpeditionDef {
  const e = expeditionOf(site.slot);
  if (!e) throw new Error(`no expedition content for site ${site.slot}`);
  return e;
}

/** The legendary a site meets. */
export function siteLegendaryForm(g: SliceGame, site: LegendarySiteDef): FormId {
  if (!site.formId || !g.db.forms.has(site.formId))
    throw new Error(`site ${site.slot} has no legendary form`);
  return site.formId;
}

/** The site's destination: its area's name (the area id if the area is unknown). */
export function siteDestination(site: LegendarySiteDef): string {
  if (!site.siteArea) throw new Error(`site ${site.slot} has no area`);
  return contentAreaSources().get(site.siteArea)?.name ?? site.siteArea;
}

/** The approach habitats of a site, as the game's habitat data holds them (catalog forms only). */
export function siteApproachHabitats(g: SliceGame, site: LegendarySiteDef): HabitatDef[] {
  const ids = new Set<string>(siteExpedition(site).approachHabitats);
  return allHabitats(g.db.forms)
    .filter((h) => ids.has(h.id))
    .map((h) => ({ ...h, slots: h.slots.filter((x) => g.db.forms.get(x.formId)?.legendary !== true) }))
    .filter((h) => h.slots.length > 0);
}

/** What an approach battle meets: a habitat of the site and a form from its slots, by weight. */
export function approachPick(
  g: SliceGame,
  site: LegendarySiteDef,
  seed: number,
): { formId: FormId; habitat: HabitatDef } {
  const habitats = siteApproachHabitats(g, site);
  if (habitats.length === 0) throw new Error(`site ${site.slot} has no approach habitat`);
  const rng = createRng(seed);
  const habitat = rng.pick(habitats);
  const weight = (w: number) => Math.max(1, Math.round(w));
  const total = habitat.slots.reduce((n, x) => n + weight(x.weight), 0);
  let roll = rng.int(1, total);
  for (const x of habitat.slots) {
    roll -= weight(x.weight);
    if (roll <= 0) return { formId: x.formId, habitat };
  }
  throw new Error(`site ${site.slot}: the approach draw ran past the habitat's slots`);
}

/** The wild encounter of an expedition battle. */
export function expeditionWild(
  g: SliceGame,
  enc: ExpeditionEncounter,
  site: LegendarySiteDef,
): WildEncounter {
  const approach = enc.phase === 'approach' ? approachPick(g, site, enc.seed) : null;
  const legendaryHabitat = siteApproachHabitats(g, site)[0];
  const habitat = approach?.habitat ?? legendaryHabitat;
  return {
    formId: approach ? approach.formId : (enc.formId ?? siteLegendaryForm(g, site)),
    level: enc.level,
    regionId: enc.regionId,
    areaId: site.siteArea as AreaId,
    habitatId: (habitat?.id ?? `${site.slot}-site`) as HabitatId,
    climate: habitat?.climate ?? g.db.regions.get(enc.regionId)?.signature ?? 'plains',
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
  /** The first-capture items added to the bag with the legendary. */
  rewards?: ExpeditionReward[];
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
      if (caught && after.caught) {
        out.legendary = after.caught.kindrel;
        out.rewards = grantExpeditionReward(g, siteOfSlot(b.sites, b.encounter.slot));
      }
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

function siteOfSlot(sites: readonly LegendarySiteDef[], slot: string): LegendarySiteDef {
  const site = sites.find((x) => x.slot === slot);
  if (!site) throw new Error(`no legendary site ${slot}`);
  return site;
}

/** Adds a site's first-capture reward to the bag (the capture itself happens once). */
function grantExpeditionReward(g: SliceGame, site: LegendarySiteDef): ExpeditionReward[] {
  const reward = siteExpedition(site).reward;
  let items = g.items();
  for (const r of reward) items = addItem(items, r.itemId, r.count);
  g.setItems(items);
  return reward.map((r) => ({ ...r }));
}

/** Leaves the site between battles; the expedition ends. */
export function leaveExpedition(g: SliceGame): ExpeditionsState {
  const s = abandonExpedition(endgame(g).get().expeditions);
  setExpeditions(g, s);
  return structuredClone(s);
}
