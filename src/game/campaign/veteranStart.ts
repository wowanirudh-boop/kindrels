/**
 * The veteran test start (track veteran-start; TEST BUILDS ONLY): `campaignTestGame` with
 * `veteran: true` (`&veteran=1` on test-hook builds) turns the bare region start into a save that
 * looks like a real player's on entering region R with k regions complete, so blind playtests of
 * the later regions judge difficulty, economy and story from a believable position. Pure: no
 * Phaser, no window. planning/veteran-start/STATUS.md documents every number below.
 *
 * What it builds, on a fresh `SliceGame`:
 * - story: the completed regions are played by the story engine itself (`advanceStory`, the
 *   same generator as the `&chapter=<n>` hook): arrival scenes, faction arcs, rival slots, the
 *   championship flag and the hub chapters due at k, region completion as the world does it;
 * - the world: every trainer of a completed region defeated (and its prize paid), every hall
 *   won and complete, the towns and mending houses of completed regions visited;
 * - a party of `PARTY_MAX`: the first partner, Kindrels caught in completed regions (they keep
 *   their capture region, so hall eligibility is the real rule) and one or two caught in R;
 *   two more per completed region go to storage;
 * - each Kindrel grown with the engine's own rules: EP from a per-region budget, evolution
 *   only along edges the engine finds eligible (`eligibleEdges`/`evolve`), talents by
 *   `autoAllocation` at its level, moves from its learnsets, expertise by replaying battle
 *   pairs through `accrueExpertise` (which keeps the 0–100 cap);
 * - marks from the economy's income curve (`incomeCurve`) and a bag from the expected kits
 *   (`KIT_BY_K`), with the held items worn.
 */
import { KIT_BY_K } from '../../../content/economy/expected';
import { STARTING_MARKS } from '../../../content/economy/prices';
import { bandFor, levelAt } from '../../contracts/bands';
import type { ContentDb } from '../../contracts/content';
import type { FormDef } from '../../contracts/form';
import {
  type AreaId,
  CONTENT_ID_PATTERN,
  type FormId,
  type ItemId,
  type MoveId,
  type RegionId,
  STANDARD_REGION_IDS,
} from '../../contracts/ids';
import type { Inventory } from '../../contracts/item';
import type { Kindrel } from '../../contracts/kindrel';
import type { Rng } from '../../contracts/rng';
import type { FlagState, RegionState, WorldState } from '../../contracts/world';
import { incomeCurve, prizeKeyOf } from '../../engine/economy';
import { MAX_MARKS } from '../../engine/economy/wallet';
import { TYPICAL_EP_STAGE_1_TO_2, TYPICAL_EP_STAGE_2_TO_3 } from '../../engine/progression/ep/ep';
import { eligibleEdges, evolve } from '../../engine/progression/evolution/evolution';
import { accrueExpertise } from '../../engine/progression/expertise/expertise';
import {
  hasMetForm,
  meetForms,
  recordChampionship,
  visitRegion,
} from '../../engine/progression/history/history';
import { addItem } from '../../engine/progression/items/inventory';
import { canUseMove, createKindrel, formOf, learnsetUpTo } from '../../engine/progression/kindrel';
import { LOADOUT_SLOTS } from '../../engine/progression/library/loadout';
import { autoAllocation } from '../../engine/progression/talents/allocate';
import { combine32, createRng, fnv1a32 } from '../../engine/rng';
import { mintKindrelUid } from '../../engine/save';
import type { CompiledArea } from '../../engine/world/format';
import { hallCompleteFlag, trainerDefeatedFlag } from '../../engine/world/travel';
import { PLAYER_ID, regionStarterFlag, type SliceGame, STARTER_FLAG } from '../slice/game';
import { PARTY_MAX } from '../slice/slices';
import { giftDoneFlag, practiceDoneFlag, welcomeDoneFlag } from '../slice/welcome';
import { advanceStory } from '../story/lateSave';
import { careHouseOf } from './play';
import { regionPack, regionStarters } from './regions';
import { hallWonFlag } from './trainers';

// ---- The numbers (planning/veteran-start/STATUS.md) ---------------------------------------

/** Band position (per mille, band k) of the first partner: a little below the middle. */
export const VETERAN_PARTNER_POS = 450;
/** Band position of the newest completed region's catch; each older region's is lower. */
export const VETERAN_MEMBER_POS = 400;
/** How much lower (per mille) each older region's catch stands. */
export const VETERAN_MEMBER_STEP = 30;
/** Band position of a Kindrel caught in R on arrival (a first-route wild level). */
export const VETERAN_NEW_CATCH_POS = 150;
/** Band position (band of the capture region's k) a stored Kindrel was caught at. */
export const VETERAN_STORED_POS = 300;
/** Kindrels per completed region that went to storage. */
export const VETERAN_STORED_PER_REGION = 2;
/**
 * EP a Kindrel earns over one region in the party: the two typical thresholds together, since
 * the review (N7) sets them so a starter reaches its third stage after one region.
 */
export const VETERAN_EP_PER_REGION = TYPICAL_EP_STAGE_1_TO_2 + TYPICAL_EP_STAGE_2_TO_3;
/** Battle pairs a party Kindrel fights per region (the expertise replay); half in its capture region. */
export const VETERAN_PAIRS_PER_REGION = 30;
/** Share of the last completed region's consumable kit still in the bag, as a fraction. */
export const VETERAN_KIT_LEFT = 1 / 3;

// ---- Helpers ------------------------------------------------------------------------------

const isStandard = (id: RegionId) => (STANDARD_REGION_IDS as readonly string[]).includes(id);

/** The forms a player can catch in a region: its habitat forms the db holds, else its catalog. */
export function wildForms(region: RegionId, db: Pick<ContentDb, 'forms'>): FormId[] {
  const pack = regionPack(region);
  const wild = [...new Set((pack?.habitats ?? []).flatMap((h) => h.slots.map((s) => s.formId)))]
    .filter((id) => db.forms.has(id))
    .sort();
  if (wild.length > 0) return wild;
  const cat = [...(pack?.catalog?.exclusive ?? []), ...(pack?.catalog?.shared ?? [])];
  return [...new Set(cat)].filter((id) => db.forms.has(id)).sort();
}

function shuffled<T>(list: readonly T[], rng: Rng): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/** Every area of a region reachable by warps from its hub area. */
export function regionAreaIds(region: RegionId, lookup: (id: string) => CompiledArea | undefined): string[] {
  const pack = regionPack(region);
  if (!pack) return [];
  const seen = new Set<string>();
  const queue: string[] = [pack.def.hubArea, ...Object.values(pack.def.climateMap).flat()];
  while (queue.length > 0) {
    const id = queue.shift() as string;
    if (seen.has(id)) continue;
    const area = lookup(id);
    if (!area || area.meta.regionId !== region) continue;
    seen.add(id);
    for (const w of area.warps) if (!seen.has(w.to.areaId)) queue.push(w.to.areaId);
  }
  return [...seen].sort();
}

/** The towns of a region with a mending house, and their houses (the areas fast travel needs). */
export function mendingAreas(region: RegionId, lookup: (id: string) => CompiledArea | undefined): AreaId[] {
  const out = new Set<string>();
  for (const id of regionAreaIds(region, lookup)) {
    const house = careHouseOf(id, lookup);
    if (house) {
      out.add(id);
      out.add(house);
    }
  }
  return [...out].sort() as AreaId[];
}

/** Marks a party member's history: regions visited and championships won since its capture. */
function withHistory(
  k: Kindrel,
  played: readonly RegionId[],
  won: readonly RegionId[],
  day: number,
): Kindrel {
  let h = k.history;
  for (const r of played) h = visitRegion(h, r);
  for (const r of won) h = recordChampionship(h, r, day);
  return { ...k, history: h };
}

/** The expertise replay: `pairs` battle pairs over a region's forms, through the engine's accrual. */
function fight(k: Kindrel, region: RegionId, pairs: number, db: Pick<ContentDb, 'forms'>, rng: Rng): Kindrel {
  const pool = shuffled(wildForms(region, db), rng);
  if (pool.length === 0) return k;
  let expertise = k.expertise;
  let history = k.history;
  const met = new Set<number>();
  for (let i = 0; i < pairs; i++) {
    const foe = db.forms.get(pool[i % pool.length] as FormId) as FormDef;
    const firstMeeting = !met.has(foe.index) && !hasMetForm(history, foe.index);
    met.add(foe.index);
    expertise = accrueExpertise(
      expertise,
      { dealt: 1, taken: 1, foeTypes: foe.types },
      { ratio: 1, faintedAndLost: false, firstMeeting },
    );
    history = meetForms(history, [foe.index]);
  }
  return { ...k, expertise, history };
}

/**
 * Grows a Kindrel as play would: talents at its level, EP from the budget, evolution along
 * every eligible edge (the first one when it branches; conditions only the world or the bag can
 * meet are not met here), then the moves its form knows at its level, latest equipped.
 */
function grow(
  k0: Kindrel,
  ep: number,
  db: Pick<ContentDb, 'forms' | 'moves' | 'archetypes'>,
  place: { regionId: RegionId; gameDay: number },
): Kindrel {
  const talents = (k: Kindrel): Kindrel => {
    const form = formOf(db, k.formId);
    const primary = form.talentPaths[0];
    return primary ? { ...k, talents: autoAllocation(form, k.level, k.talents, primary, db) } : k;
  };
  let k = talents({ ...k0, ep: Math.max(0, Math.round(ep * 10) / 10) });
  for (let guard = 0; guard < 4; guard++) {
    const edge = eligibleEdges(k, db, { inventory: {} })[0];
    if (!edge) break;
    k = talents(evolve(k, edge.to, db, { inventory: {} }, place).kindrel);
  }
  // The moves: everything learned is in the library (missed ones from `ready` included).
  const form = formOf(db, k.formId);
  const library = [...k.library];
  for (const id of [...k.ready, ...learnsetUpTo(form, k.level)])
    if (!library.some((l) => l.moveId === id)) library.push({ moveId: id, masteryPts: 0 });
  const usable = (id: MoveId) => {
    const def = db.moves.get(id);
    return def !== undefined && canUseMove(form, def);
  };
  const latest = learnsetUpTo(form, k.level).filter(usable);
  const rest = library.map((l) => l.moveId).filter((id) => usable(id) && !latest.includes(id));
  const moves: (MoveId | null)[] = [...rest, ...latest].slice(-LOADOUT_SLOTS.moves);
  while (moves.length < LOADOUT_SLOTS.moves) moves.push(null);
  return { ...k, library, ready: [], loadout: { ...k.loadout, moves } };
}

// ---- The save -----------------------------------------------------------------------------

/** What `veteranize` put in the save, for tests and the status page. */
export interface VeteranReport {
  completed: RegionId[];
  marks: number;
  partyLevels: number[];
  stored: number;
  scenesPlayed: number;
}

/**
 * Turns a fresh `SliceGame` into the veteran save for `region` at k (k already clamped):
 * story, world, party, storage, wallet and bag. The caller starts the expedition to `region`
 * and places the player (as the plain test start does).
 */
export function veteranize(
  g: SliceGame,
  region: RegionId,
  done: readonly RegionId[],
  seed: number,
  lookup: (id: string) => CompiledArea | undefined,
): VeteranReport {
  const k = done.length;
  // 1. Story: the completed regions in this order, played by the story engine.
  const standardOrder = [
    ...done.filter(isStandard),
    ...STANDARD_REGION_IDS.filter((r) => !done.includes(r)),
  ] as RegionId[];
  const story = advanceStory(g, { count: k, standardOrder, finalHub: true });
  const order = story.order;
  if (order.join() !== done.join())
    throw new Error(`veteran start: played ${order.join()} but expected ${done.join()}`);
  const flags = g.flags.get() as Record<string, boolean | number>;
  flags[STARTER_FLAG] = true;
  // The regional welcome (owner direction v0.63) played in every completed region: its starter
  // taken and every step done, so none replays there. R's welcome is left to run on arrival
  // (at k = 0 only its starter flag is set: the partner is R's own).
  for (const r of done)
    for (const f of [regionStarterFlag(r), practiceDoneFlag(r), giftDoneFlag(r), welcomeDoneFlag(r)])
      flags[f] = true;
  if (done.length === 0) flags[regionStarterFlag(region)] = true;

  // 2. The world of the completed regions: trainers beaten, halls won, mending houses visited.
  const paid = new Set(g.wallet.get().paid);
  let w: WorldState = g.world.get();
  const regions: Partial<Record<RegionId, RegionState>> = { ...w.regions };
  for (const r of done) {
    const pack = regionPack(r);
    for (const t of pack?.trainers ?? []) {
      // Rivals are the story's (their beats played above); the world flags the others.
      const flag = trainerDefeatedFlag(t.id);
      if (t.role === 'rival' || !CONTENT_ID_PATTERN.test(flag)) continue;
      flags[flag] = true;
      paid.add(prizeKeyOf({ trainerId: t.id, prizeKey: '' }));
    }
    for (const h of pack?.def.hallIds ?? []) {
      flags[hallWonFlag(h)] = true;
      flags[hallCompleteFlag(h)] = true;
    }
    const prev = regions[r];
    if (prev) {
      const visited = [...new Set([...prev.visitedAreas, ...mendingAreas(r, lookup)])].sort() as AreaId[];
      regions[r] = { ...prev, visitedAreas: visited };
    }
  }
  w = { ...w, regions };
  g.world.set(w);
  g.flags.set(flags as FlagState);

  // 3. Marks: the income curve's balance at the end of the last completed region.
  const curve = incomeCurve();
  const marks = Math.min(MAX_MARKS, k === 0 ? STARTING_MARKS : (curve[k - 1]?.end ?? STARTING_MARKS));
  g.wallet.set({ marks, paid: [...paid].sort() });

  // 4. The bag: the new-game bag, a third of the last kit's consumables, every held item bought.
  let bag: Inventory = g.items();
  KIT_BY_K.slice(0, k).forEach((kit, i) => {
    for (const [id, n] of Object.entries(kit)) {
      const def = g.db.items.get(id as ItemId);
      if (!def) continue;
      if (def.kind === 'held') bag = addItem(bag, id as ItemId, n);
      else if (i === k - 1) {
        const left = Math.ceil((n ?? 0) * VETERAN_KIT_LEFT);
        if (left > 0) bag = addItem(bag, id as ItemId, left);
      }
    }
  });

  // 5. The Kindrels.
  const rng = createRng(combine32(seed, fnv1a32(`veteran:${region}:${k}`)));
  const uidRng = rng.fork('uid');
  const taken = new Set<string>();
  const uid = () => {
    const u = mintKindrelUid(uidRng, taken);
    taken.add(u);
    return u;
  };
  const day = g.world.get().gameDay;
  const band = bandFor(k);
  const used = new Set<FormId>();
  const catchOf = (
    r: RegionId,
    level: number,
    formId: FormId,
    method: 'starter' | 'beam' = 'beam',
  ): Kindrel =>
    createKindrel(
      {
        uid: uid(),
        formId,
        level,
        capture: {
          method,
          regionId: r,
          gameDay: day,
          realTime: 0,
          level,
          formId,
          originalTrainer: PLAYER_ID,
        },
      },
      g.db,
    );
  const db = g.db;
  const won = (from: number) => done.slice(from);

  // The first partner: the first region played's own trio (owner direction v0.63), given there
  // with the starter method and in the party for every region since.
  const first = done[0] ?? region;
  const starterOf = (r: RegionId) => {
    const offer = regionStarters(r);
    const choices = offer.choices.filter((id) => db.forms.has(id as FormId));
    return { formId: choices[rng.int(0, choices.length - 1)] as FormId, level: offer.level };
  };
  const firstOffer = starterOf(first);
  const partnerForm = firstOffer.formId;
  let partner = createKindrel(
    {
      uid: uid(),
      formId: partnerForm,
      level: levelAt(band, VETERAN_PARTNER_POS),
      capture: {
        method: 'starter',
        regionId: first,
        gameDay: day,
        realTime: 0,
        level: firstOffer.level,
        formId: partnerForm,
        originalTrainer: PLAYER_ID,
      },
    },
    db,
  );
  for (const r of done) partner = fight(partner, r, VETERAN_PAIRS_PER_REGION, db, rng.fork(`fight:p:${r}`));
  partner = grow(partner, VETERAN_EP_PER_REGION * k, db, { regionId: done[k - 1] ?? region, gameDay: day });
  partner = withHistory(partner, done, won(0), day);
  const party: Kindrel[] = [partner];

  // How many come from R: two when it is the first region (nothing else to catch), else one
  // or two by seed; the rest from the completed regions, newest first.
  const fromR = k === 0 ? PARTY_MAX - 1 : rng.int(1, 2);
  const fromDone = PARTY_MAX - 1 - fromR;
  const pick = (r: RegionId): FormId | undefined => {
    const pool = shuffled(wildForms(r, db), rng.fork(`pick:${r}:${used.size}`));
    const f = pool.find((id) => !used.has(id)) ?? pool[0];
    if (f) used.add(f);
    return f;
  };
  for (let i = 0; i < fromDone && k > 0; i++) {
    const j = k - 1 - (i % k);
    const r = done[j] as RegionId;
    const f = pick(r);
    if (!f) continue;
    const level = levelAt(band, Math.max(0, VETERAN_MEMBER_POS - VETERAN_MEMBER_STEP * (k - 1 - j)));
    const capLevel = levelAt(bandFor(j), VETERAN_STORED_POS);
    let m = catchOf(r, level, f);
    m = { ...m, capture: { ...m.capture, level: Math.min(capLevel, level) } };
    m = fight(m, r, Math.floor(VETERAN_PAIRS_PER_REGION / 2), db, rng.fork(`fight:${i}:${r}`));
    for (const later of done.slice(j + 1))
      m = fight(m, later, VETERAN_PAIRS_PER_REGION, db, rng.fork(`fight:${i}:${later}`));
    const regionsHeld = k - j - 0.5;
    m = grow(m, VETERAN_EP_PER_REGION * regionsHeld, db, { regionId: done[k - 1] as RegionId, gameDay: day });
    m = withHistory(m, done.slice(j), won(j), day);
    party.push(m);
  }
  while (party.length < PARTY_MAX) {
    const f = pick(region);
    if (!f) break;
    let m = catchOf(region, levelAt(band, VETERAN_NEW_CATCH_POS), f);
    m = grow(m, 0, db, { regionId: region, gameDay: day });
    m = withHistory(m, [region], [], day);
    party.push(m);
  }

  // Held items: one each, worn by the party in order, taken from the bag.
  const held = (Object.entries(bag) as [ItemId, number][])
    .filter(([id, n]) => n > 0 && db.items.get(id)?.kind === 'held')
    .map(([id]) => id)
    .sort();
  party.forEach((m, i) => {
    const id = held[i];
    if (!id) return;
    party[i] = { ...m, heldItem: id };
    const left = (bag[id] ?? 0) - 1;
    if (left > 0) bag[id] = left;
    else delete bag[id];
  });

  // Storage: each later completed region's own starter (one per region, v0.63; the party was
  // full, so it went to storage at the trio's level), then a collector's extra catches at the
  // level they were caught at.
  const stored: Kindrel[] = [];
  for (const r of done.slice(1)) {
    const offer = starterOf(r);
    used.add(offer.formId);
    let m = catchOf(r, offer.level, offer.formId, 'starter');
    m = grow(m, 0, db, { regionId: r, gameDay: day });
    stored.push(withHistory(m, [r], [], day));
  }
  done.forEach((r, j) => {
    for (let n = 0; n < VETERAN_STORED_PER_REGION; n++) {
      const f = pick(r);
      if (!f) continue;
      let m = catchOf(r, levelAt(bandFor(j), VETERAN_STORED_POS), f);
      m = grow(m, 0, db, { regionId: r, gameDay: day });
      stored.push(withHistory(m, [r], [], day));
    }
  });

  g.setParty(party);
  g.setStored(stored);
  g.setItems(bag);
  return {
    completed: [...done],
    marks,
    partyLevels: party.map((m) => m.level),
    stored: stored.length,
    scenesPlayed: story.scenesPlayed.length,
  };
}
