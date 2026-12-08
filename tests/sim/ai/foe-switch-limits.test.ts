/**
 * The AI's view of the foe's switch limits (track PERFBAL, the gap SWITCH-K left open). The
 * foe's switches used and the turns since its Kindrel came out are seen on the field, so the
 * view shows them as `foe.switchLimit` (GDD §20 fair AI: public facts only, never a command).
 * The prediction (`foeOptions`) and the search's sampled worlds (`determinize`) now respect them.
 */
import { describe, expect, it } from 'vitest';
import type { BattleAgent, SideView } from '../../../src/contracts/battle';
import { foeMaySwitch } from '../../../src/engine/ai/search';
import { legalActionsFromView, replacementOptions, switchBlock } from '../../../src/engine/battle/core';
import { determinize } from '../../../src/engine/battle/view';
import { createRng } from '../../../src/engine/rng';
import { DATA, kindrel, run, setup } from '../battles/helpers/fixtures';

/** Switches whenever the rules let it, logging its views. */
function switcher(views: SideView[]): BattleAgent {
  return {
    id: 'a',
    chooseTurn(view) {
      views.push(structuredClone(view));
      const sw = legalActionsFromView(view).find((a) => a.kind === 'switch');
      return { actions: [sw ?? { kind: 'rest', slot: 0 }] };
    },
    chooseReplacements: (view) => [replacementOptions(view)[0] as number],
  };
}

/** Rests, logging what it sees of the foe. */
function watcher(views: SideView[]): BattleAgent {
  return {
    id: 'b',
    chooseTurn(view) {
      views.push(structuredClone(view));
      return { actions: [{ kind: 'rest', slot: 0 }] };
    },
    chooseReplacements: (view) => [replacementOptions(view)[0] as number],
  };
}

function battle() {
  const own: SideView[] = [];
  const seen: SideView[] = [];
  const s = setup(
    ['a1', 'a2', 'a3', 'a4'].map((u) => kindrel(u)),
    [kindrel('b1')],
    1,
    { switchLimits: true, turnLimit: 14 },
  );
  run(s, [switcher(own), watcher(seen)]);
  return { own, seen };
}

describe("the foe's switch limits in the view (PERFBAL)", () => {
  it("each turn the watcher sees exactly the switcher's own limits", () => {
    const { own, seen } = battle();
    expect(seen).toHaveLength(own.length);
    expect(seen.map((v) => v.foe.switchLimit)).toEqual(own.map((v) => v.own.switchLimit));
    expect(seen.map((v) => v.foe.switchLimit?.settling[0])).toEqual([
      2, 1, 0, 2, 1, 0, 2, 1, 0, 2, 1, 0, 0, 0,
    ]);
    expect(seen.at(-1)?.foe.switchLimit).toMatchObject({ left: 0, max: 3 });
  });

  it('no limits in the rules: no foe limit data, and a switch is always predicted possible', () => {
    const own: SideView[] = [];
    const seen: SideView[] = [];
    run(setup([kindrel('a1'), kindrel('a2')], [kindrel('b1')], 1, { turnLimit: 3 }), [
      switcher(own),
      watcher(seen),
    ]);
    expect(seen[0]?.foe.switchLimit).toBeUndefined();
    expect(foeMaySwitch(seen[0] as SideView, 0)).toBe(true);
  });

  it('the prediction expects a foe switch only when the foe could make one', () => {
    const { own, seen } = battle();
    for (let i = 0; i < seen.length; i++) {
      const couldSwitch = legalActionsFromView(own[i] as SideView).some((a) => a.kind === 'switch');
      expect(foeMaySwitch(seen[i] as SideView, 0), `turn ${i + 1}`).toBe(couldSwitch);
    }
  });

  it("the search's sampled world blocks the foe's switch the same way the real battle does", () => {
    const { own, seen } = battle();
    for (let i = 0; i < seen.length; i++) {
      const { state } = determinize(seen[i] as SideView, createRng(i + 1), DATA);
      const foeSide = state.sides[1 - (seen[i] as SideView).side];
      const idx = foeSide?.active[0];
      const ks = idx === null || idx === undefined ? undefined : foeSide?.roster[idx];
      if (!ks) throw new Error('no foe active');
      const blocked = switchBlock(state, ks) !== null;
      const couldSwitch = legalActionsFromView(own[i] as SideView).some((a) => a.kind === 'switch');
      expect(blocked, `turn ${i + 1}`).toBe(!couldSwitch);
    }
  });
});
