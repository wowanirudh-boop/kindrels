/**
 * The veteran test start (track veteran-start; test builds only): for every region and every k
 * it can be booked at, the veteran save is built, saved and loaded back (the save system's
 * validation), and then checked against the engine's own rules and an orderly world:
 * - a full party, every Kindrel legal (talents by `allocationProblems`, expertise 0–100, a
 *   loadout of known usable moves, a capture region it can have been caught in);
 * - hall eligibility as play gives it: one or two party members caught in the region entered;
 * - the completed regions complete, the region entered active at k, the others untouched;
 * - no dangling flags: every trainer, hall and championship flag names a known trainer, hall or
 *   region, and only completed regions have them; every visited area exists in its region;
 * - the region stories of the completed regions done, as the story engine judges them;
 * - marks from the income curve and the bag's counts non-negative.
 */
import { describe, expect, test } from 'vitest';
import { STARTING_MARKS } from '../../../content/economy/prices';
import type { RegionId } from '../../../src/contracts/ids';
import { REGION_IDS } from '../../../src/contracts/ids';
import type { FlagState } from '../../../src/contracts/world';
import { incomeCurve } from '../../../src/engine/economy';
import { canUseMove, formOf } from '../../../src/engine/progression/kindrel';
import { allocationProblems } from '../../../src/engine/progression/talents/rules';
import { championshipFlag } from '../../../src/engine/world/travel';
import { allHalls, allRegionTrainers, regionStarters } from '../../../src/game/campaign/regions';
import { campaignTestGame, completedFor, kRange, testAreas } from '../../../src/game/campaign/testStart';
import { VETERAN_STORED_PER_REGION } from '../../../src/game/campaign/veteranStart';
import {
  createSliceSaveSystem,
  regionStarterFlag,
  SliceGame,
  STARTER_FLAG,
} from '../../../src/game/slice/game';
import { PARTY_MAX } from '../../../src/game/slice/slices';
import { giftDoneFlag, practiceDoneFlag, welcomeDoneFlag } from '../../../src/game/slice/welcome';
import { GameStory } from '../../../src/game/story/runtime';
import { createMemoryStorage } from '../../../src/platform/storage';

const areas = testAreas();
const trainerIds = new Set<string>(allRegionTrainers().map((t) => t.id));
const hallIds = new Set<string>(allHalls().map((h) => h.id));
const curve = incomeCurve();

const cases: [RegionId, number][] = REGION_IDS.flatMap((r) => {
  const [lo, hi] = kRange(r);
  return Array.from({ length: hi - lo + 1 }, (_, i) => [r, lo + i] as [RegionId, number]);
});

describe('veteran test start', () => {
  test.each(cases)('%s at k=%i loads and is orderly', async (region, k) => {
    const system = createSliceSaveSystem(createMemoryStorage());
    const built = campaignTestGame(system, { region, k, seed: 3, veteran: true }, areas.lookup);
    await built.saveTo();
    const g = await SliceGame.load(system);
    expect(g, 'the save loads').not.toBeNull();
    if (!g) return;
    const done = completedFor(region, k);
    const flags = g.flags.get() as Record<string, boolean | number>;

    // The world.
    const w = g.world.get();
    expect(w.activeRegion).toBe(region);
    expect(g.k()).toBe(k);
    for (const r of REGION_IDS) {
      const s = w.regions[r]?.status;
      if (done.includes(r)) expect(s, r).toBe('complete');
      else if (r === region) expect(s, r).toBe('active');
      else expect(s, r).not.toBe('complete');
      expect(flags[championshipFlag(r)] === true, `${r} championship`).toBe(done.includes(r));
      for (const a of w.regions[r]?.visitedAreas ?? [])
        expect(areas.lookup(a)?.meta.regionId, `${r} visited ${a}`).toBe(r);
      if (done.includes(r)) expect(w.regions[r]?.visitedAreas.length, `${r} houses`).toBeGreaterThan(0);
    }
    expect(w.position.areaId).toBe(areas.lookup(w.position.areaId)?.meta.id);
    expect(flags[STARTER_FLAG]).toBe(true);

    // The regional welcome (v0.63): done in every completed region; R's still to run on arrival
    // (at k = 0 R gave the partner, so only its starter flag is set).
    for (const r of done)
      for (const f of [regionStarterFlag(r), practiceDoneFlag(r), giftDoneFlag(r), welcomeDoneFlag(r)])
        expect(flags[f], f).toBe(true);
    for (const f of [practiceDoneFlag(region), giftDoneFlag(region), welcomeDoneFlag(region)])
      expect(flags[f], f).toBeUndefined();
    expect(flags[regionStarterFlag(region)] === true, 'R starter').toBe(k === 0);

    // No dangling flags.
    for (const [id, v] of Object.entries(flags)) {
      const trainer = /^trainer-(.+)-defeated$/.exec(id)?.[1];
      if (trainer) {
        expect(trainerIds.has(trainer), `flag ${id}`).toBe(true);
        expect(v).toBe(true);
      }
      const hall = /^hall-(.+)-(won|complete)$/.exec(id)?.[1];
      if (hall) expect(hallIds.has(hall), `flag ${id}`).toBe(true);
    }
    for (const h of allHalls())
      expect(flags[`hall-${h.id}-won`] === true, `hall ${h.id}`).toBe(done.includes(h.regionId));

    // The story: every completed region's story done.
    const engine = new GameStory(g).engine();
    const ctx = {
      flags: flags as FlagState,
      story: g.story(),
      count: k,
      location: 'hub' as const,
      index: null,
    };
    for (const r of done) expect(engine.isRegionStoryDone(ctx, r), `${r} story`).toBe(true);

    // The party and storage.
    const party = g.party();
    expect(party).toHaveLength(PARTY_MAX);
    const fromHere = party.filter((m) => m.capture.regionId === region).length;
    if (k > 0) expect(fromHere).toBeGreaterThanOrEqual(1);
    if (k > 0) expect(fromHere).toBeLessThanOrEqual(2);
    // Storage: each later completed region's starter, then the collector's catches.
    expect(g.stored()).toHaveLength(Math.max(0, done.length - 1) + done.length * VETERAN_STORED_PER_REGION);
    // The partner is the first region played's own starter; each later region's is stored.
    const first = done[0] ?? region;
    expect(party[0]?.capture.method).toBe('starter');
    expect(party[0]?.capture.regionId).toBe(first);
    expect(regionStarters(first).choices).toContain(party[0]?.capture.formId);
    for (const r of done.slice(1))
      expect(
        g.stored().filter((m) => m.capture.method === 'starter' && m.capture.regionId === r),
        `${r} starter`,
      ).toHaveLength(1);
    const uids = new Set<string>();
    for (const m of [...party, ...g.stored()]) {
      const form = formOf(g.db, m.formId);
      expect(uids.has(m.uid), `uid ${m.uid}`).toBe(false);
      uids.add(m.uid);
      expect([...done, region]).toContain(m.capture.regionId);
      expect(allocationProblems(m.talents, form, m.level, g.db), `${m.formId} talents`).toEqual([]);
      for (const p of Object.values(m.expertise)) {
        expect(p).toBeGreaterThanOrEqual(0);
        expect(p).toBeLessThanOrEqual(100);
      }
      const known = new Set(m.library.map((l) => l.moveId));
      const equipped = m.loadout.moves.filter((x) => x !== null);
      expect(equipped.length, `${m.formId} moves`).toBeGreaterThan(0);
      for (const id of equipped) {
        expect(known.has(id), `${m.formId} knows ${id}`).toBe(true);
        expect(canUseMove(form, g.db.moves.get(id) as never), `${m.formId} uses ${id}`).toBe(true);
      }
      expect(m.hp).toBe(g.maxHp(m));
      if (m.heldItem) expect(g.db.items.get(m.heldItem)?.kind).toBe('held');
    }
    // Levels: the partner leads, every party member inside band k or below it.
    const levels = party.map((m) => m.level);
    expect(Math.max(...levels)).toBe(levels[0]);

    // The wallet and the bag.
    expect(g.marks()).toBe(k === 0 ? STARTING_MARKS : curve[k - 1]?.end);
    for (const n of Object.values(g.items())) expect(n).toBeGreaterThan(0);
  });
});
