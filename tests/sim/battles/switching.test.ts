/** Voluntary switch limits and the switch offer (owner direction v0.64, track SWITCH-K). */
import { describe, expect, it } from 'vitest';
import type { BattleAgent, BattleSetup, SideView, SwitchOfferRequest } from '../../../src/contracts/battle';
import {
  IllegalCommandError,
  legalActionsFromView,
  replacementOptions,
  SWITCH_RULES,
} from '../../../src/engine/battle/core';
import { kindrel, ofKind, rester, run, setup } from './helpers/fixtures';

const LIMITS = { switchLimits: true };
const { SETTLE_TURNS, MAX_VOLUNTARY } = SWITCH_RULES;

/** Switches to the next bench member whenever a switch is legal; logs each view. */
function switcher(id: string, views: SideView[]): BattleAgent {
  return {
    id,
    chooseTurn(view) {
      views.push(structuredClone(view));
      const sw = legalActionsFromView(view).find((a) => a.kind === 'switch');
      return { actions: [sw ?? { kind: 'rest', slot: 0 }] };
    },
    chooseReplacements: (view) => [replacementOptions(view)[0] as number],
  };
}

const canSwitch = (v: SideView) => legalActionsFromView(v).some((a) => a.kind === 'switch');

describe('settle lock and cap', () => {
  it('a Kindrel stays in for 2 of its own turns; at most 3 voluntary switches per battle', () => {
    expect([SETTLE_TURNS, MAX_VOLUNTARY]).toEqual([2, 3]);
    const views: SideView[] = [];
    const s = setup(
      ['a1', 'a2', 'a3', 'a4'].map((u) => kindrel(u)),
      [kindrel('b1')],
      1,
      { ...LIMITS, turnLimit: 14 },
    );
    const { result, events } = run(s, [switcher('a', views), rester()]);
    // Lead: locked turns 1-2, switches turn 3; each newcomer is locked 2 turns, then switches.
    expect(views.map(canSwitch)).toEqual([
      false,
      false,
      true, // lead
      false,
      false,
      true, // a2
      false,
      false,
      true, // a3
      false,
      false,
      false,
      false,
      false, // a4: cap reached
    ]);
    expect(views.map((v) => v.own.switchLimit?.settling[0])).toEqual([
      2, 1, 0, 2, 1, 0, 2, 1, 0, 2, 1, 0, 0, 0,
    ]);
    expect(views.at(-1)?.own.switchLimit).toMatchObject({ left: 0, max: 3 });
    expect(ofKind(events, 'switchIn').filter((e) => e.reason === 'switch')).toHaveLength(3);
    expect(result.commandLog.length).toBe(14);
  });

  it('the engine rejects a switch while settling or after the cap', () => {
    const s = setup([kindrel('a1'), kindrel('a2')], [kindrel('b1')], 1, LIMITS);
    const eager: BattleAgent = {
      id: 'a',
      chooseTurn: () => ({ actions: [{ kind: 'switch', slot: 0, rosterIndex: 1 }] }),
      chooseReplacements: () => [],
    };
    expect(() => run(s, [eager, rester()])).toThrow(IllegalCommandError);
  });

  it('without the rule (hand-built setups) switching stays free', () => {
    const views: SideView[] = [];
    const s = setup([kindrel('a1'), kindrel('a2')], [kindrel('b1')], 1, { turnLimit: 3 });
    run(s, [switcher('a', views), rester()]);
    expect(views.map(canSwitch)).toEqual([true, true, true]);
    expect(views[0]?.own.switchLimit).toBeUndefined();
  });
});

describe('exemptions', () => {
  it('replacing a fainted Kindrel is never limited or counted, and starts the lock', () => {
    const views: SideView[] = [];
    // a1 faints to the first hit; the replacement is free even with the cap used up.
    const s = setup(
      [kindrel('a1', { hp: 1, stats: { spe: 1 } }), kindrel('a2')],
      [kindrel('b1', { stats: { spe: 999 } })],
      1,
      { ...LIMITS, turnLimit: 5 },
    );
    const hitter: BattleAgent = {
      id: 'b',
      chooseTurn: (v) => ({
        actions: [legalActionsFromView(v).find((a) => a.kind === 'move') ?? { kind: 'rest', slot: 0 }],
      }),
      chooseReplacements: () => [],
    };
    const { events } = run(s, [switcher('a', views), hitter]);
    expect(ofKind(events, 'switchIn').filter((e) => e.reason === 'replacement')).toHaveLength(1);
    expect(views[1]?.own.switchLimit).toMatchObject({ left: 3, settling: [2] });
  });

  it('only a switch chosen as the action counts: the cap reads the side’s voluntary switches', () => {
    // No move, trait or item forces a switch yet; the engine counts switches only where it
    // executes a chosen switch action (plain or Withdraw), so forced ones will not count.
    const views: SideView[] = [];
    const s = setup(
      ['a1', 'a2'].map((u) => kindrel(u)),
      [kindrel('b1')],
      1,
      { ...LIMITS, turnLimit: 4 },
    );
    run(s, [switcher('a', views), rester()]);
    expect(views.map((v) => v.own.switchLimit?.left)).toEqual([3, 3, 3, 2]);
  });
});

describe('switch offer', () => {
  function offerSetup(
    o: Partial<BattleSetup['rules']> = {},
    kind: BattleSetup['kind'] = 'trainer',
  ): BattleSetup {
    const s = setup(
      [kindrel('a1', { stats: { spe: 999 } }), kindrel('a2')],
      [kindrel('b1', { hp: 1 }), kindrel('b2')],
      1,
      { ...LIMITS, switchOffer: true, turnLimit: 4, ...o },
    );
    return { ...s, kind };
  }
  function offered(answer: number | null, asked: SwitchOfferRequest[], views: SideView[]): BattleAgent {
    return {
      id: 'a',
      chooseTurn(view) {
        views.push(structuredClone(view));
        const mv = legalActionsFromView(view).find((a) => a.kind === 'move');
        return { actions: [mv ?? { kind: 'rest', slot: 0 }] };
      },
      chooseReplacements: (view) => [replacementOptions(view)[0] as number],
      chooseSwitchOffer(_view, req) {
        asked.push(req);
        return answer;
      },
    };
  }

  it('asks before the foe’s next Kindrel lands; the switch is free, uncounted and unlocked', () => {
    const asked: SwitchOfferRequest[] = [];
    const views: SideView[] = [];
    const { events } = run(offerSetup(), [offered(1, asked, views), rester()]);
    expect(asked).toHaveLength(1);
    expect(asked[0]).toMatchObject({ side: 0, slot: 0, incoming: { uid: 'b2' } });
    const kinds = events.map((e) =>
      e.kind === 'switchIn' ? `in:${(e as unknown as { reason: string }).reason}` : e.kind,
    );
    // After the turn of the faint: the offer's switch-out and switch-in, then the foe's
    // replacement, with no turn (and no foe action) between.
    const out = kinds.indexOf('switchOut');
    expect(kinds.slice(kinds.indexOf('faint'), out + 3)).not.toContain('turnStart');
    expect(kinds.slice(out, out + 4)).toEqual(['switchOut', 'in:offer', 'in:replacement', 'turnStart']);
    // Turn 2: the newcomer is free to switch (no lock) and no switch was used.
    expect(views[1]?.own.active[0]?.uid).toBe('a2');
    expect(views[1]?.own.switchLimit).toMatchObject({ left: 3, settling: [0] });
  });

  it('"Keep going" changes nothing', () => {
    const asked: SwitchOfferRequest[] = [];
    const views: SideView[] = [];
    const kept = run(offerSetup(), [offered(null, asked, views), rester()]);
    const none = run(offerSetup({ switchOffer: false }), [offered(null, [], []), rester()]);
    expect(asked).toHaveLength(1);
    expect(kept.events).toEqual(none.events);
  });

  it('is not made in wild battles, with the rule off, or to agents that do not answer offers', () => {
    const asked: SwitchOfferRequest[] = [];
    run(offerSetup({}, 'wild'), [offered(1, asked, []), rester()]);
    run(offerSetup({ switchOffer: false }), [offered(1, asked, []), rester()]);
    expect(asked).toHaveLength(0);
    const plain = offered(1, asked, []);
    delete (plain as { chooseSwitchOffer?: unknown }).chooseSwitchOffer;
    const { events } = run(offerSetup(), [plain, rester()]);
    expect(ofKind(events, 'switchIn').some((e) => e.reason === 'offer')).toBe(false);
  });

  it('rejects an illegal pick', () => {
    expect(() => run(offerSetup(), [offered(0, [], []), rester()])).toThrow(IllegalCommandError);
  });
});
