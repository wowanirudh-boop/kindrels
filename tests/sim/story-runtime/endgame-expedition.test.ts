/**
 * One rare expedition through the game layer (track I7 acceptance; T27's rules): the site opens
 * after the global championship, the approach battles are won, and the legendary battle allows
 * exactly one capture throw, enforced by the battle itself (a second throw is refused by the
 * headless driver). A failed meeting raises the next expedition's capture bonus. Battles run
 * through the same `BattleDriver` the battle view uses.
 */
import { describe, expect, it } from 'vitest';
import { STORY_LEGENDARY_FLAGS } from '../../../content/endgame/legendaries';
import type { BattleResult, SideView, SlotRef, TurnCommand } from '../../../src/contracts/battle';
import type { ItemId } from '../../../src/contracts/ids';
import { greedyAgent } from '../../../src/engine/battle/view';
import { RETRY_CAPTURE_BONUS_STEP } from '../../../src/engine/endgame';
import { createRng } from '../../../src/engine/rng';
import { BattleDriver } from '../../../src/game/battle/driver';
import {
  createLateSave,
  currentExpeditionEncounter,
  type ExpeditionBattle,
  expeditionsState,
  GLOBAL_COMPLETE_FLAG,
  openExpeditionSites,
  prepareExpeditionBattle,
  reportExpeditionBattle,
  setFlagInPlace,
  siteLegendaryForm,
  startSiteExpedition,
} from '../../../src/game/endgame';
import { createSliceSaveSystem } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';
import { play } from '../slice/helpers';

const ORB = 'field-orb' as ItemId;
const SUMMIT = 'summit-orb' as ItemId;

function throwCmd(view: SideView, orbId: ItemId = ORB): TurnCommand | null {
  const foe = view.foe.active.findIndex((f) => f && f.hpPct > 0);
  if (foe < 0) return null;
  const target: SlotRef = { side: 1, slot: foe as 0 };
  return { actions: [{ kind: 'capture', orbId, target, slot: 0 }] };
}

/** Greedy until the foe is below 30% HP, then the battle's one throw. */
function weakThrow(): (view: SideView) => TurnCommand | null {
  let thrown = false;
  return (view) => {
    const foe = view.foe.active.find((f) => f && f.hpPct > 0);
    if (thrown || !foe || foe.hpPct > 30) return null;
    thrown = true;
    return throwCmd(view, SUMMIT);
  };
}

/**
 * Plays the legendary battle: one throw on the first turn; on the second turn a second throw
 * is tried and must be refused; then the greedy player finishes the battle.
 */
function playLegendary(b: ExpeditionBattle): { result: BattleResult; refused: boolean } {
  const driver = new BattleDriver(b.setup, b.data, {
    createRng,
    features: b.features,
    foe: b.foe,
    playerId: 'player',
  });
  const greedy = greedyAgent('player', b.data);
  const rng = createRng(1);
  let step = driver.start();
  let turn = 0;
  let refused = false;
  for (let i = 0; i < 400; i++) {
    const pr = step.prompt;
    if (pr.kind === 'end') return { result: pr.result, refused };
    if (pr.kind === 'offer') {
      step = driver.answerOffer(null);
      continue;
    }
    if (pr.kind === 'replace') {
      step = driver.answerReplace(greedy.chooseReplacements(pr.view, pr.req, rng));
      continue;
    }
    turn++;
    const cmd = throwCmd(pr.view);
    if (turn === 1 && cmd) {
      step = driver.answerTurn(cmd);
      continue;
    }
    if (turn === 2 && cmd) {
      try {
        step = driver.answerTurn(cmd);
        continue;
      } catch {
        refused = true;
      }
    }
    step = driver.answerTurn(greedy.chooseTurn(pr.view, pr.req, rng));
  }
  throw new Error('battle did not end');
}

describe('a rare expedition in the game (I7)', () => {
  const g = createLateSave(createSliceSaveSystem(createMemoryStorage()), 777);

  it('no site is open before the global championship', () => {
    expect(openExpeditionSites(g)).toEqual([]);
    setFlagInPlace(g, GLOBAL_COMPLETE_FLAG, true);
    // This save skips the story, so the four story legendaries' sites stay shut (track LEGENDS:
    // a story legendary's site needs its story battle), and every region's apex waits for its
    // other four legendaries.
    expect(openExpeditionSites(g)).toHaveLength(28);
    for (const f of Object.values(STORY_LEGENDARY_FLAGS)) setFlagInPlace(g, f, true);
    expect(openExpeditionSites(g)).toHaveLength(32);
  });

  const SLOT = 'tw-leg-01';

  it('the site’s legendary is a legendary form of the site region', () => {
    const site = openExpeditionSites(g).find((s) => s.slot === SLOT);
    if (!site) throw new Error('site not open');
    const form = g.db.forms.get(siteLegendaryForm(g, site));
    expect(form?.legendary).toBe(true);
    expect(g.db.families.get(form?.familyId as never)?.homeRegion).toBe('tidewater');
  });

  it('approach battles won, one throw only, a failed meeting raises the bonus, a retry captures', () => {
    const marks0 = g.marks();
    startSiteExpedition(g, SLOT);
    for (let i = 0; i < 2; i++) {
      g.healAll();
      const b = prepareExpeditionBattle(g);
      expect(b.encounter.phase).toBe('approach');
      expect(b.features.captureThrows).toBeUndefined();
      const r = reportExpeditionBattle(g, b, play(b));
      expect(r.after.end).toBe('won');
      expect(r.effects).toEqual([i === 0 ? 'advanced' : 'reachedLegendary']);
    }

    g.healAll();
    const orbs0 = g.items()[ORB] ?? 0;
    const leg = prepareExpeditionBattle(g);
    expect(leg.encounter.phase).toBe('legendary');
    expect(leg.request.wild?.formId).toBe(
      siteLegendaryForm(g, leg.sites.find((s) => s.slot === SLOT) as never),
    );
    expect(leg.features.captureThrows).toBe(1);
    expect(leg.features.captureBonus ?? 0).toBe(0);
    // Control: the same battle without the limit accepts the second throw.
    const { captureThrows: _limit, ...unlimited } = leg.features;
    expect(playLegendary({ ...leg, features: unlimited }).refused).toBe(false);
    const { result, refused } = playLegendary(leg);
    expect(refused).toBe(true);
    const thrown = result.commandLog.flatMap(([c]) => c.actions).filter((a) => a.kind === 'capture');
    expect(thrown).toHaveLength(1);
    expect(result.captured).toBeUndefined();

    const r = reportExpeditionBattle(g, leg, result);
    expect(r.effects).toEqual(['throwFailed', 'failed']);
    expect(g.items()[ORB]).toBe(orbs0 - 1);
    const s = expeditionsState(g);
    expect(s.active).toBeNull();
    expect(s.sites[SLOT]).toMatchObject({ expeditions: 1, failedMeetings: 1, captured: false });
    expect(g.marks()).toBe(marks0);

    // The retry starts from the first approach battle and carries the bonus to the legendary.
    startSiteExpedition(g, SLOT);
    expect(currentExpeditionEncounter(g)?.phase).toBe('approach');
    for (let i = 0; i < 2; i++) {
      g.healAll();
      const b = prepareExpeditionBattle(g);
      reportExpeditionBattle(g, b, play(b));
    }
    const again = prepareExpeditionBattle(g);
    expect(again.encounter.phase).toBe('legendary');
    expect(again.features.captureThrows).toBe(1);
    expect(again.features.captureBonus).toBeCloseTo(RETRY_CAPTURE_BONUS_STEP);

    // Weaken the legendary, then the one throw (a Summit Orb); retry until it holds. Each retry
    // meets a new seed and a larger bonus; this save catches it on the ninth meeting.
    g.setItems({ ...g.items(), [SUMMIT]: 50 });
    let b = prepareExpeditionBattle(g);
    for (let attempt = 0; attempt < 40; attempt++) {
      g.healAll();
      const r = reportExpeditionBattle(g, b, play(b, weakThrow()));
      expect(r.after.throws).toBeLessThanOrEqual(1);
      if (r.legendary) {
        expect(r.effects).toEqual(['captured']);
        const all = [...g.party(), ...g.stored()];
        expect(all.some((k) => k.uid === r.legendary?.uid)).toBe(true);
        expect(g.db.forms.get(r.legendary.formId)?.legendary).toBe(true);
        const st = expeditionsState(g).sites[SLOT];
        expect(st).toMatchObject({ captured: true, capturedUid: r.legendary.uid });
        expect(openExpeditionSites(g).some((x) => x.slot === SLOT)).toBe(false);
        return;
      }
      startSiteExpedition(g, SLOT);
      for (let i = 0; i < 2; i++) {
        g.healAll();
        const a = prepareExpeditionBattle(g);
        reportExpeditionBattle(g, a, play(a));
      }
      b = prepareExpeditionBattle(g);
    }
    throw new Error('never caught');
  });
});
