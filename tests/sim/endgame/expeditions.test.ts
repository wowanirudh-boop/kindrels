/**
 * Rare expeditions (P7; owner answer M4b): legendaries are captured only here. Unlock
 * conditions, the one capture attempt, retries and the save slice.
 */
import { describe, expect, it } from 'vitest';
import { LEGENDARY_SITES, STORY_LEGENDARY_FLAGS } from '../../../content/endgame/legendaries';
import type { LegendarySiteDef } from '../../../src/contracts/endgame';
import { flagId, type RegionId } from '../../../src/contracts/ids';
import {
  abandonExpedition,
  beginExpeditionBattle,
  CAPTURE_THROWS_PER_EXPEDITION,
  currentEncounter,
  type ExpeditionContext,
  ExpeditionError,
  type ExpeditionsState,
  initExpeditions,
  isExpeditionsState,
  isSiteOpen,
  openSites,
  RETRY_CAPTURE_BONUS_CAP,
  reportApproach,
  reportCaptureThrow,
  reportLegendaryEnd,
  retryCaptureBonus,
  startExpedition,
} from '../../../src/engine/endgame';

const SITES = LEGENDARY_SITES;
const STORY_FLAGS: string[] = Object.values(STORY_LEGENDARY_FLAGS);
const SEED = 77;

function ctx(o: Partial<{ global: boolean; flags: string[]; titles: RegionId[] }> = {}): ExpeditionContext {
  return {
    globalChampionshipComplete: o.global ?? true,
    // The story is over by the endgame: its legendaries' battle flags are set unless a test says.
    hasFlag: (f) => (o.flags ?? STORY_FLAGS).includes(f),
    hasRegionTitle: (r) => (o.titles ?? []).includes(r),
  };
}

/** Wins every approach battle of the active expedition and starts the legendary battle. */
function reachLegendary(s: ExpeditionsState): ExpeditionsState {
  let state = s;
  while (state.active?.phase === 'approach')
    state = reportApproach(beginExpeditionBattle(state), true, SITES).state;
  return beginExpeditionBattle(state);
}

function capture(s: ExpeditionsState, slot: string, uid = `uid-${slot}`): ExpeditionsState {
  const started = startExpedition(s, slot, SITES, ctx());
  return reportCaptureThrow(reachLegendary(started), true, uid).state;
}

describe('rare expedition unlocks', () => {
  it('nothing opens before the global championship is complete', () => {
    expect(openSites(SITES, ctx({ global: false }), initExpeditions())).toEqual([]);
    expect(() => startExpedition(initExpeditions(), 'tw-leg-01', SITES, ctx({ global: false }))).toThrow(
      ExpeditionError,
    );
  });

  it('after it, the first four sites of every region open; each apex waits for its region', () => {
    const open = openSites(SITES, ctx(), initExpeditions());
    expect(open).toHaveLength(32);
    expect(open.some((d) => d.slot.endsWith('-05'))).toBe(false);
  });

  it('a story legendary’s site also waits for its story battle (track LEGENDS)', () => {
    const open = openSites(SITES, ctx({ flags: [] }), initExpeditions());
    expect(open).toHaveLength(28);
    for (const d of SITES.filter((x) => x.storyFlag)) {
      expect(open.includes(d), d.slot).toBe(false);
      const one = openSites(SITES, ctx({ flags: [d.storyFlag as string] }), initExpeditions());
      expect(one.includes(d), d.slot).toBe(true);
    }
  });

  it("a region's apex opens once its other four legendaries are captured", () => {
    let s = initExpeditions();
    for (const n of [1, 2, 3]) s = capture(s, `fj-leg-0${n}`);
    const apex = SITES.find((d) => d.slot === 'fj-leg-05') as LegendarySiteDef;
    expect(isSiteOpen(apex, ctx(), s, SITES)).toBe(false);
    s = capture(s, 'fj-leg-04');
    expect(isSiteOpen(apex, ctx(), s, SITES)).toBe(true);
    // Another region's apex is unaffected.
    expect(isSiteOpen(SITES.find((d) => d.slot === 'tw-leg-05') as LegendarySiteDef, ctx(), s, SITES)).toBe(
      false,
    );
  });

  it('story-linked sites also need their story flag; title conditions need the title', () => {
    const linked: LegendarySiteDef = {
      ...(SITES[0] as LegendarySiteDef),
      slot: 'test-leg-01',
      storyFlag: flagId('first-wilds-firstborn'),
      requires: [
        { kind: 'globalChampionship' },
        { kind: 'flag', flag: flagId('first-wilds-firstborn') },
        { kind: 'regionTitle', regionId: 'first-wilds' },
      ],
    };
    const sites = [linked];
    const s = initExpeditions();
    expect(isSiteOpen(linked, ctx(), s, sites)).toBe(false);
    expect(isSiteOpen(linked, ctx({ flags: ['first-wilds-firstborn'] }), s, sites)).toBe(false);
    expect(
      isSiteOpen(linked, ctx({ flags: ['first-wilds-firstborn'], titles: ['first-wilds'] }), s, sites),
    ).toBe(true);
  });
});

describe('a rare expedition', () => {
  it('walks the approach battles, then meets the legendary at band k = 8', () => {
    let s = startExpedition(initExpeditions(), 'tw-leg-01', SITES, ctx());
    const first = currentEncounter(s, SITES, SEED);
    expect(first).toMatchObject({ phase: 'approach', index: 0, kind: 'wild', captureThrows: null });
    s = reportApproach(beginExpeditionBattle(s), true, SITES).state;
    const r = reportApproach(beginExpeditionBattle(s), true, SITES);
    expect(r.effect).toBe('reachedLegendary');
    const legend = currentEncounter(r.state, SITES, SEED);
    expect(legend).toMatchObject({ phase: 'legendary', canCapture: true, captureThrows: 1, captureBonus: 0 });
    expect(legend?.level).toBeGreaterThan(first?.level ?? 0);
    expect(legend?.level).toBeGreaterThanOrEqual(380);
    expect(legend?.level).toBeLessThanOrEqual(460);
    // Same save, same expedition, same seeds.
    expect(currentEncounter(r.state, SITES, SEED)).toEqual(legend);
    expect(currentEncounter(r.state, SITES, SEED + 1)?.seed).not.toBe(legend?.seed);
  });

  it('allows exactly one capture throw; a success captures and closes the site', () => {
    expect(CAPTURE_THROWS_PER_EXPEDITION).toBe(1);
    const at = reachLegendary(startExpedition(initExpeditions(), 'te-leg-02', SITES, ctx()));
    const missed = reportCaptureThrow(at, false);
    expect(missed.effect).toBe('throwFailed');
    expect(currentEncounter(missed.state, SITES, SEED)?.canCapture).toBe(false);
    expect(() => reportCaptureThrow(missed.state, true, 'k1')).toThrow(/already used/);

    const caught = reportCaptureThrow(at, true, 'k1');
    expect(caught.effect).toBe('captured');
    expect(caught.state.active).toBeNull();
    expect(caught.state.sites['te-leg-02']).toEqual({
      expeditions: 1,
      failedMeetings: 0,
      captured: true,
      capturedUid: 'k1',
    });
    expect(() => startExpedition(caught.state, 'te-leg-02', SITES, ctx())).toThrow(/not open/);
  });

  it('a failed meeting can be retried from the start, with a growing, capped capture bonus', () => {
    let s = initExpeditions();
    for (let i = 0; i < 7; i++) {
      s = startExpedition(s, 'sw-leg-03', SITES, ctx());
      const at = reachLegendary(s);
      s = reportLegendaryEnd(reportCaptureThrow(at, false).state).state;
    }
    expect(s.sites['sw-leg-03']).toMatchObject({ expeditions: 7, failedMeetings: 7, captured: false });
    expect(retryCaptureBonus(s, 'sw-leg-03')).toBe(RETRY_CAPTURE_BONUS_CAP);
    s = startExpedition(s, 'sw-leg-03', SITES, ctx());
    expect(s.active?.phase).toBe('approach');
    expect(s.active?.number).toBe(8);
    expect(retryCaptureBonus(initExpeditions(), 'sw-leg-03')).toBe(0);
  });

  it('losing an approach battle ends the expedition without a meeting', () => {
    const s = startExpedition(initExpeditions(), 'ca-leg-01', SITES, ctx());
    const r = reportApproach(beginExpeditionBattle(s), false, SITES);
    expect(r.effect).toBe('failed');
    expect(r.state.active).toBeNull();
    expect(r.state.sites['ca-leg-01']).toMatchObject({ expeditions: 1, failedMeetings: 0 });
  });

  it('one expedition at a time; leaving is allowed only between battles', () => {
    const s = startExpedition(initExpeditions(), 'ic-leg-01', SITES, ctx());
    expect(() => startExpedition(s, 'ic-leg-02', SITES, ctx())).toThrow(/under way/);
    expect(() => abandonExpedition(beginExpeditionBattle(s))).toThrow(ExpeditionError);
    expect(abandonExpedition(s).active).toBeNull();
  });

  it('every state along the way is a valid slice value', () => {
    let s = startExpedition(initExpeditions(), 'sk-leg-01', SITES, ctx());
    expect(isExpeditionsState(s)).toBe(true);
    s = reachLegendary(s);
    expect(isExpeditionsState(JSON.parse(JSON.stringify(s)))).toBe(true);
    expect(
      isExpeditionsState({
        sites: { x: { expeditions: 1, failedMeetings: 0, captured: true, capturedUid: null } },
        active: null,
      }),
    ).toBe(false);
  });
});
