/**
 * The turn builder against the engine: doubles turns built, edited and committed through the
 * builder are accepted by the driver, and a disabled option carries its reason.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import type { BattleData, SideView, TurnRequest } from '../../contracts/battle';
import { replacementOptions } from '../../engine/battle/core';
import { ComboMemory, greedyAgent } from '../../engine/battle/view';
import { createRng } from '../../engine/rng';
import { BattleDriver } from './driver';
import { FIXTURE_FEATURES, FIXTURE_ITEM_MAP, fixtureBattle, nameOfForm } from './fixtures';
import type { CommandOption, OptionContext } from './options';
import { fightOptions, itemOptions } from './options';
import { TurnBuilder } from './turn';

const DATA: BattleData = {
  moves: CONTENT.moves,
  combos: CONTENT.combos,
  calls: CONTENT.calls,
  typeChart: CONTENT.typeChart,
};

const ctxOf = (bag: Partial<Record<string, number>>): OptionContext => ({
  data: DATA,
  rules: fixtureBattle({ format: 'doubles', kind: 'trainer', seed: 1 }, DATA).setup.rules,
  items: FIXTURE_ITEM_MAP,
  bag,
  itemsUsed: 0,
  comboMemory: new ComboMemory(),
  nameOf: (_uid, formId) => nameOfForm(formId as never),
});

const usable = (list: CommandOption[]) => list.filter((o) => !o.disabledReason);

describe('TurnBuilder', () => {
  it('builds, edits and commits doubles turns the engine accepts, to the end of a battle', () => {
    const { setup } = fixtureBattle({ format: 'doubles', kind: 'trainer', seed: 7 }, DATA);
    const ctx = ctxOf({ ...(setup.sides[0].items ?? {}) });
    const driver = new BattleDriver(setup, DATA, {
      createRng,
      features: FIXTURE_FEATURES,
      foe: () => greedyAgent('npc', DATA),
    });
    let step = driver.start();
    let turns = 0;
    let edits = 0;
    for (let guard = 0; guard < 300 && step.prompt.kind !== 'end'; guard++) {
      const p = step.prompt;
      if (p.kind === 'offer') {
        step = driver.answerOffer(null);
        continue;
      }
      if (p.kind === 'replace') {
        step = driver.answerReplace(replacementOptions(p.view).slice(-p.req.slots.length));
        continue;
      }
      const b = new TurnBuilder(p.view as SideView, p.req as TurnRequest, ctx);
      for (let i = 0; i < b.size; i++) {
        const opts = usable(b.options(i, 'fight'));
        const o = opts[0] as CommandOption;
        b.set(i, o, o.targets.kind === 'one' ? o.targets.choices[0] : undefined);
      }
      // Edit the first slot: clear it and choose its last usable option instead.
      if (b.size > 1) {
        b.clear(0);
        expect(b.complete()).toBe(false);
        expect(b.firstOpen()).toBe(0);
        const opts = usable(b.options(0, 'fight'));
        const o = opts[opts.length - 1] as CommandOption;
        b.set(0, o, o.targets.kind === 'one' ? o.targets.choices.at(-1) : undefined);
        edits++;
      }
      expect(b.complete()).toBe(true);
      step = driver.answerTurn(b.command());
      turns++;
    }
    expect(step.prompt.kind).toBe('end');
    expect(turns).toBeGreaterThan(0);
    expect(edits).toBeGreaterThan(0);
  });

  it('disables a Move the Kindrel cannot afford and says why', () => {
    const { setup } = fixtureBattle({ format: 'singles', kind: 'trainer', seed: 1 }, DATA);
    const driver = new BattleDriver(setup, DATA, {
      createRng,
      features: FIXTURE_FEATURES,
      foe: () => greedyAgent('npc', DATA),
    });
    const p = driver.start().prompt;
    if (p.kind !== 'turn') throw new Error('expected a turn prompt');
    const me = p.view.own.active[0];
    if (!me) throw new Error('no active');
    const tired: SideView = {
      ...p.view,
      own: {
        ...p.view.own,
        active: [{ ...me, kindrel: { ...me.kindrel, stamina: 0 } }, ...p.view.own.active.slice(1)],
      },
    };
    const moves = fightOptions(tired, 0, ctxOf({})).filter((o) => o.group === 'move');
    const costly = moves.filter((o) => (o.cost ?? 0) > 0);
    expect(costly.length).toBeGreaterThan(0);
    for (const o of costly) expect(o.disabledReason).toBe(`Needs ${o.cost} stamina`);
    const b = new TurnBuilder(tired, p.req, ctxOf({}));
    expect(() => b.set(0, costly[0] as CommandOption)).toThrow(/disabled/);
  });

  it('shows a combo’s summed cost and higher priority, and why it is disabled', () => {
    const { setup } = fixtureBattle({ format: 'singles', kind: 'trainer', seed: 1 }, DATA);
    const driver = new BattleDriver(setup, DATA, {
      createRng,
      features: FIXTURE_FEATURES,
      foe: () => greedyAgent('npc', DATA),
    });
    const p = driver.start().prompt;
    if (p.kind !== 'turn') throw new Error('expected a turn prompt');
    const me = p.view.own.active[0];
    if (!me) throw new Error('no active');
    // Running Start: Quick Step (basic, priority +1) then Rolling Charge (advanced).
    const recipe = CONTENT.combos.get('running-start' as never);
    if (!recipe) throw new Error('fixture recipe');
    const combo = {
      comboId: recipe.id,
      name: recipe.name,
      components: recipe.components,
      tier: 1 as const,
      masteryPts: 0,
    };
    const withCombo = (o: Partial<typeof me>): SideView => ({
      ...p.view,
      own: {
        ...p.view.own,
        active: [
          { ...me, kindrel: { ...me.kindrel, stamina: 100, combos: [combo] }, comboCosts: undefined, ...o },
          ...p.view.own.active.slice(1),
        ],
      },
    });
    const optionOf = (v: SideView) =>
      fightOptions(v, 0, ctxOf({})).find((o) => o.group === 'combo') as CommandOption;
    const open = optionOf(withCombo({}));
    expect(open.cost).toBe(10 + 25);
    expect(open.priority).toBe(1);
    expect(open.disabledReason).toBeUndefined();
    expect(optionOf(withCombo({ comboLocked: recipe.id })).disabledReason).toBe('Used last turn');
  });
});

describe('healing items target only the player’s own Kindrels (FIX-MENUS; speedrun-tidewater)', () => {
  for (const format of ['singles', 'doubles'] as const)
    it(`${format}: no foe among the targets, and the first is the player's lead`, () => {
      const { setup } = fixtureBattle({ format, kind: 'wild', seed: 3 }, DATA);
      const driver = new BattleDriver(setup, DATA, {
        createRng,
        features: FIXTURE_FEATURES,
        foe: () => greedyAgent('npc', DATA),
      });
      const step = driver.start();
      if (step.prompt.kind === 'end') throw new Error('the battle ended at once');
      const view = step.prompt.view as SideView;
      const bag: Partial<Record<string, number>> = {};
      for (const [id, def] of FIXTURE_ITEM_MAP) if (def.kind === 'healing') bag[id] = 2;
      const opts = itemOptions(view, ctxOf(bag));
      expect(opts.length).toBeGreaterThan(0);
      for (const o of opts) {
        if (o.targets.kind !== 'one') continue;
        for (const c of o.targets.choices)
          if (typeof c.ref !== 'number') expect(c.ref.side, `${o.id} → ${c.label}`).toBe(view.side);
        const first = o.targets.choices[0];
        if (first && typeof first.ref !== 'number' && !o.disabledReason)
          expect(first.ref).toEqual({ side: view.side, slot: 0 });
      }
    });
});
