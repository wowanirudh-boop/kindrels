/**
 * The game's side of conditional evolution and exploration EP (track EVO), headless:
 *
 * - where the player stands reaches the evolution checks: a plains tile lets Axomere take its
 *   plains branch, an arid tile its arid one, and the shell screens' model sees the same place;
 * - a rest at a mending house moves the in-game day on (and with it the weather);
 * - exploration EP (design document §12 v0.51) uses the engine's amounts: 1 EP per 300 steps,
 *   at most 10 per area per region visit, 4 for a new area, 12 for a hidden habitat, 2 for a
 *   first dig; every party Kindrel gains it, a region visit resets the walking cap, nothing is
 *   given before the first partner, and a gain that readies an evolution says so; the walking
 *   cap survives a save and reload; a wild form seen for the first time gives 1 EP, once.
 */
import { describe, expect, it } from 'vitest';
import { type AreaId, type FormId, formId, type KindrelUid } from '../../../src/contracts/ids';
import { EXPLORATION_EP } from '../../../src/engine/progression/ep/ep';
import { eligibleEdges } from '../../../src/engine/progression/evolution';
import { createKindrel } from '../../../src/engine/progression/kindrel';
import { explorationEp, explorationEpText } from '../../../src/game/slice/exploreEp';
import { createSliceSaveSystem, SliceGame, STARTER_FORMS } from '../../../src/game/slice/game';
import { sliceShellModel } from '../../../src/game/slice/shellScreens';
import { createMemoryStorage } from '../../../src/platform/storage';
import { play, wild, wildRequest } from '../slice/helpers';

function newGame(starter = true): SliceGame {
  const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 7, { now: () => 0 });
  if (starter) g.chooseStarter(STARTER_FORMS[0] as FormId);
  return g;
}

/** Adds an Axomere with enough EP for its branches. */
function withAxomere(g: SliceGame): KindrelUid {
  const [first] = g.party();
  const k = createKindrel(
    {
      uid: 'axo-1' as KindrelUid,
      formId: 'axomere' as FormId,
      level: 20,
      capture: first?.capture as never,
    },
    g.db,
  );
  g.setParty([...g.party(), { ...k, ep: 560 }]);
  return k.uid;
}

const area = 'glasswater-flats' as AreaId;

describe('where the player stands reaches evolution', () => {
  it('opens the plains branch on a plains tile and the arid branch on an arid one', () => {
    const g = newGame();
    const uid = withAxomere(g);
    const branches = () =>
      eligibleEdges(g.party().find((k) => k.uid === uid) as never, g.db, g.evoContext()).map((e) => e.to);
    expect(branches()).toEqual(['axowave']);
    expect(sliceShellModel(g).evolveTo(uid, formId('axowave')).ok).toBe(true);
    expect(g.party().find((k) => k.uid === uid)).toMatchObject({ formId: 'axowave', ep: 460 });
    expect(branches()).toEqual(['axotarn']);
    g.setPlace(() => ({ climate: 'plains', underground: false, weather: 'clear' }));
    expect(branches()).toContain('axobrawl');
    expect(branches()).not.toContain('axodelve');
    g.setPlace(() => ({ climate: 'arid', underground: false, weather: 'heat' }));
    expect(branches()).toEqual(expect.arrayContaining(['axodelve', 'axoglow']));
    expect(g.evolvableNow()).toContain(uid);
  });

  it('gives the shell screens the same place', () => {
    const g = newGame();
    const uid = withAxomere(g);
    expect(sliceShellModel(g).evolveTo(uid, formId('axowave')).ok).toBe(true);
    g.setPlace(() => ({ climate: 'plains', underground: false, weather: 'fog' }));
    const model = sliceShellModel(g);
    expect(model.evoContext()).toMatchObject({ climate: 'plains', weather: 'fog' });
    expect(model.evolveProblem(uid, 'axobrawl' as FormId)).toBeNull();
    expect(model.evolveProblem(uid, 'axofen' as FormId)).toBeNull();
    expect(model.evolveProblem(uid, 'axodelve' as FormId)).not.toBeNull();
  });

  it('moves the day on with a rest', () => {
    const g = newGame();
    const day = g.world.get().gameDay;
    g.restOvernight();
    expect(g.world.get().gameDay).toBe(day + 1);
  });
});

describe('exploration EP', () => {
  const run = (g: SliceGame) => {
    const gains: { ep: number; source: string; readyNow: KindrelUid[] }[] = [];
    return { gains, sink: explorationEp(g, (x) => gains.push(x)) };
  };

  it('gives 1 EP per 300 steps to every party Kindrel, capped per area per region visit', () => {
    const g = newGame();
    withAxomere(g);
    const before = g.party().map((k) => k.ep);
    const { gains, sink } = run(g);
    for (let i = 0; i < 299; i++) sink.step({ areaId: area, distance: 1 });
    expect(gains).toEqual([]);
    sink.step({ areaId: area, distance: 1 });
    expect(gains.map((x) => x.ep)).toEqual([1]);
    expect(g.party().map((k) => k.ep)).toEqual(before.map((ep) => ep + 1));
    // Far past the cap: 10 per area in all.
    for (let i = 0; i < 40; i++) sink.step({ areaId: area, distance: 300 });
    expect(gains.reduce((n, x) => n + x.ep, 0)).toBe(EXPLORATION_EP.walkCapPerArea);
    // Another area has its own cap; a new region visit resets them.
    sink.step({ areaId: 'rootwater-mangrove' as AreaId, distance: 300 });
    sink.enterRegion({ regionId: 'terrace', first: true });
    sink.step({ areaId: area, distance: 300 });
    expect(gains.reduce((n, x) => n + x.ep, 0)).toBe(EXPLORATION_EP.walkCapPerArea + 2);
  });

  it('gives the discovery amounts', () => {
    const g = newGame();
    const { gains, sink } = run(g);
    sink.discover({ kind: 'area', id: 'a' });
    sink.discover({ kind: 'habitat', id: 'h' });
    sink.discover({ kind: 'dig', id: 'd' });
    expect(gains.map((x) => [x.ep, x.source])).toEqual([
      [4, 'discovery'],
      [12, 'discovery'],
      [2, 'discovery'],
    ]);
    expect(explorationEpText(gains[0] as never)).toBe('Your team gained 4 EP from a discovery.');
    expect(explorationEpText({ ep: 1, source: 'walk' })).toBe('Your team gained 1 EP exploring.');
  });

  it('gives nothing before the first partner', () => {
    const g = newGame(false);
    const { gains, sink } = run(g);
    sink.discover({ kind: 'area', id: 'a' });
    sink.step({ areaId: area, distance: 3000 });
    expect(gains).toEqual([]);
  });

  it('names a Kindrel the gain readies to evolve', () => {
    const g = newGame();
    const uid = withAxomere(g);
    g.setParty(g.party().map((k) => (k.uid === uid ? { ...k, ep: 98 } : k)));
    const { gains, sink } = run(g);
    sink.discover({ kind: 'dig', id: 'd' });
    expect(gains[0]?.readyNow).toContain(uid);
  });

  it('keeps the walking cap across a save and a reload', async () => {
    const storage = createMemoryStorage();
    const g = SliceGame.create(createSliceSaveSystem(storage), 7, { now: () => 0 });
    g.chooseStarter(STARTER_FORMS[0] as FormId);
    const a = run(g);
    for (let i = 0; i < 12; i++) a.sink.step({ areaId: area, distance: 300 });
    expect(a.gains.reduce((n, x) => n + x.ep, 0)).toBe(EXPLORATION_EP.walkCapPerArea);
    await g.saveTo();
    const back = await SliceGame.load(createSliceSaveSystem(storage));
    expect(back).not.toBeNull();
    if (!back) return;
    const b = run(back);
    for (let i = 0; i < 12; i++) b.sink.step({ areaId: area, distance: 300 });
    expect(b.gains).toEqual([]);
    b.sink.enterRegion({ regionId: 'terrace', first: false });
    b.sink.step({ areaId: area, distance: 300 });
    expect(b.gains.map((x) => x.ep)).toEqual([1]);
  });
});

describe('a wild form seen for the first time', () => {
  it('gives every party Kindrel the new-form EP once, and not for a form already seen', () => {
    const g = newGame();
    const before = g.party()[0]?.ep ?? 0;
    expect(g.hasSeenForm('dripseed' as FormId)).toBe(false);
    const p1 = g.prepare(wildRequest(wild('dripseed', 3)));
    const a1 = g.afterBattle(p1, play(p1));
    expect(a1.firstSighting).toMatchObject({ formId: 'dripseed', ep: EXPLORATION_EP.newForm });
    expect(g.hasSeenForm('dripseed' as FormId)).toBe(true);
    g.healAll();
    const p2 = g.prepare(wildRequest(wild('dripseed', 3)));
    const a2 = g.afterBattle(p2, play(p2));
    expect(a2.firstSighting).toBeUndefined();
    const battleEp = [a1, a2].reduce((n, a) => n + (a.growth[0]?.ep ?? 0), 0);
    expect(g.party()[0]?.ep).toBeCloseTo(before + battleEp + EXPLORATION_EP.newForm, 5);
  });

  it('counts the partner’s own form as seen', () => {
    const g = newGame();
    expect(g.hasSeenForm(STARTER_FORMS[0] as FormId)).toBe(true);
  });
});
