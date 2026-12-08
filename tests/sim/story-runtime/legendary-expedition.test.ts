/**
 * A story legendary's rare expedition through the game layer (track LEGENDS): after the whole
 * story (a generated endgame save), the tomb guardian's site in the sun tombs is open; the
 * approach battles meet the sun tombs' own wildlife at the site area; the legendary battle is the
 * tomb guardian itself with one capture throw; the capture brings the first-capture reward once,
 * records the site's region, and closes the site for good. A region's apex stays shut until its
 * other four legendaries are captured.
 */
import { describe, expect, it } from 'vitest';
import { expeditionOf } from '../../../content/endgame/expeditions';
import { legendarySite } from '../../../content/endgame/legendaries';
import type { SideView, SlotRef, TurnCommand } from '../../../src/contracts/battle';
import type { ItemId } from '../../../src/contracts/ids';
import { capturedInRegion } from '../../../src/engine/endgame';
import {
  expeditionsState,
  openExpeditionSites,
  prepareExpeditionBattle,
  reportExpeditionBattle,
  siteApproachHabitats,
  startSiteExpedition,
} from '../../../src/game/endgame';
import { createSliceSaveSystem, SliceGame } from '../../../src/game/slice/game';
import { advanceToEndgame } from '../../../src/game/story/lateSave';
import { createMemoryStorage } from '../../../src/platform/storage';
import { play } from '../slice/helpers';

const SUMMIT = 'summit-orb' as ItemId;
const SLOT = 'sw-leg-04';

/** Greedy until the foe is below 30% HP, then the battle's one throw. */
function weakThrow(): (view: SideView) => TurnCommand | null {
  let thrown = false;
  return (view) => {
    const i = view.foe.active.findIndex((f) => f && f.hpPct > 0);
    const foe = view.foe.active[i];
    if (thrown || !foe || foe.hpPct > 30) return null;
    thrown = true;
    const target: SlotRef = { side: 1, slot: i as 0 };
    return { actions: [{ kind: 'capture', orbId: SUMMIT, target, slot: 0 }] };
  };
}

describe('the tomb guardian’s rare expedition (LEGENDS)', () => {
  const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 4242);
  advanceToEndgame(g);
  const site = legendarySite(SLOT);
  if (!site) throw new Error('no site');

  it('is open after the story and the global championship; the apexes are not', () => {
    const open = openExpeditionSites(g).map((s) => s.slot);
    expect(open).toContain(SLOT);
    expect(open).toHaveLength(32);
    expect(open.some((s) => s.endsWith('-05'))).toBe(false);
  });

  it('meets the site’s wildlife, then the guardian with one throw; the capture rewards once', () => {
    const habitatForms = new Set(siteApproachHabitats(g, site).flatMap((h) => h.slots.map((x) => x.formId)));
    g.setItems({ ...g.items(), [SUMMIT]: 60 });
    const reward = expeditionOf(SLOT)?.reward ?? [];
    expect(reward.length).toBeGreaterThan(0);
    const before = Object.fromEntries(reward.map((r) => [r.itemId, g.items()[r.itemId] ?? 0]));
    const marks0 = g.marks();
    for (let attempt = 0; attempt < 40; attempt++) {
      startSiteExpedition(g, SLOT);
      for (let i = 0; i < site.approachBattles; i++) {
        g.healAll();
        const b = prepareExpeditionBattle(g);
        expect(b.encounter.phase).toBe('approach');
        expect(habitatForms.has(b.request.wild?.formId as never)).toBe(true);
        expect(b.request.wild?.areaId).toBe('sun-tombs');
        const r = reportExpeditionBattle(g, b, play(b));
        expect(r.after.end === 'won' || r.after.end === 'caught').toBe(true);
      }
      g.healAll();
      const leg = prepareExpeditionBattle(g);
      expect(leg.encounter.phase).toBe('legendary');
      expect(leg.request.wild?.formId).toBe('gorgipede');
      expect(leg.request.wild?.areaId).toBe('sun-tombs');
      expect(leg.features.captureThrows).toBe(1);
      const r = reportExpeditionBattle(g, leg, play(leg, weakThrow()));
      expect(r.after.throws).toBeLessThanOrEqual(1);
      if (!r.legendary) {
        expect(r.rewards).toBeUndefined();
        continue;
      }
      expect(r.legendary.formId).toBe('gorgipede');
      expect(r.rewards).toEqual(reward.map((x) => ({ ...x })));
      for (const x of reward) expect(g.items()[x.itemId]).toBe((before[x.itemId] ?? 0) + x.count);
      expect(g.marks()).toBe(marks0);
      // Captured once: the site never reopens, and the region counts it.
      expect(expeditionsState(g).sites[SLOT]).toMatchObject({ captured: true });
      expect(openExpeditionSites(g).some((s) => s.slot === SLOT)).toBe(false);
      expect(() => startSiteExpedition(g, SLOT)).toThrow();
      expect(capturedInRegion(expeditionsState(g), [site], 'starwell')).toBe(1);
      const all = [...g.party(), ...g.stored()];
      const k = all.find((x) => x.uid === r.legendary?.uid);
      expect(k?.formId).toBe('gorgipede');
      return;
    }
    throw new Error('never caught');
  });
});
