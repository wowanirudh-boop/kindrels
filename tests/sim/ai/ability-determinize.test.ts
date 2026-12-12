import { expect, it } from 'vitest';
import type { SideView } from '../../../src/contracts/battle';
import { determinize } from '../../../src/engine/battle/view';
import { createRng } from '../../../src/engine/rng';
import { FX_DATA, fxRun, fxSetup, idle, slotAgent, wall } from '../battles/helpers/effects';

it('carries visible ability timing and exhaustion into the estimated battle without copying unseen foes', () => {
  const foe = wall('foe', { hp: 40000 });
  foe.ability = 'Coppice';
  const seen: SideView[] = [];
  const observer = slotAgent('a', (view, slot) => {
    seen.push(structuredClone(view));
    return { kind: 'rest', slot };
  });
  fxRun(fxSetup([wall('own')], [foe, wall('unseen')], { rules: { turnLimit: 2 } }), [observer, idle('b')]);
  const view = seen[1] as SideView;
  const publicFoe = view.foe.active[0];
  if (!publicFoe) throw new Error('missing foe');
  expect(publicFoe.abilityTiming).toMatchObject({ entry: 0, regrow: 2, activeTurns: 2 });
  publicFoe.abilityUsed = true;
  publicFoe.exhausted = true;
  const own = view.own.active[0];
  if (!own) throw new Error('missing own Kindrel');
  own.exhausted = true;
  own.kindrel.stamina = 10;
  const result = determinize(view, createRng(1), FX_DATA);
  const ownState = result.state.sides[0].roster[0];
  const known = result.state.sides[1].roster[0];
  const unseen = result.state.sides[1].roster[1];
  if (!ownState || !known || !unseen) throw new Error('missing estimated Kindrel');
  expect(ownState.exhausted).toBe(true);
  expect(result.setup.sides[0].roster[0]?.exhausted).toBe(true);
  expect(known).toMatchObject({ exhausted: true, abilityEntry: 0, shootTurn: 2, turnsActive: 2 });
  expect(known.k.abilityUsed).toBe(true);
  expect(unseen.exhausted).toBe(false);
  expect(unseen.k.abilityUsed).not.toBe(true);
  expect(unseen.shootTurn).toBeUndefined();
});

it('does not reveal Coppice timing at the rounded half-HP boundary', () => {
  const foe = wall('foe', { hp: 50001 });
  foe.ability = 'Coppice';
  let view: SideView | undefined;
  fxRun(fxSetup([wall('own')], [foe], { rules: { turnLimit: 1 } }), [
    slotAgent('a', (v, slot) => {
      view = v;
      return { kind: 'rest', slot };
    }),
    idle('b'),
  ]);
  expect((view as SideView | undefined)?.foe.active[0]?.abilityTiming?.regrow).toBeUndefined();
});
