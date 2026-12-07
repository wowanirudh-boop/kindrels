/** Fixtures for track T13b: classes from the real catalog, held items, combos with effects. */
import { CONTENT } from '../../../../content/index';
import type {
  BattleClass,
  BattleData,
  BattleEvent,
  BattleSetup,
  SideView,
} from '../../../../src/contracts/battle';
import { type ClassId, type ComboId, comboId, moveId } from '../../../../src/contracts/ids';
import type { ComboDef, MoveDef, PlayerCombo, TriggerSpec } from '../../../../src/contracts/move';
import { simulateBattle } from '../../../../src/engine/battle/core';
import { halfStrength, secondaryGrant } from '../../../../src/engine/trainers/classes';
import { battleClassOf, battleClassOfGrant } from '../../../../src/game/battle/launcher';
import { createTestRng } from '../helpers/testRng';
import { F_DATA, F_MOVES, FEATURES, type FMove, fm, planned } from './helpers';

const extra = (id: string, o: Partial<MoveDef>): MoveDef => ({
  ...(F_MOVES.tap as MoveDef),
  id: moveId(id),
  name: id,
  ...o,
});

/** Moves T13b adds: a contact move, a cheap and a dear move for Withdraw's follow-up. */
export const T_MOVES = {
  claw: extra('claw', { power: 40, accuracy: null, tags: ['contact'] }),
  nip: extra('nip', { power: 20, accuracy: null }),
} as const;

/** A catalog recipe with its own effect (burns the target) for combo and cooperative tests. */
export const RECIPE: ComboDef = {
  id: comboId('tap-hammer'),
  name: 'Tap Hammer',
  components: [fm('tap'), fm('hammer')],
  resolution: 'sequential',
  effects: [{ kind: 'inflict', status: 'burn' }],
};

export const T_DATA: BattleData = {
  ...F_DATA,
  moves: new Map([...F_DATA.moves, ...Object.values(T_MOVES).map((m) => [m.id, m] as const)]),
  combos: new Map([[RECIPE.id, RECIPE]]),
  calls: CONTENT.calls,
  items: CONTENT.items,
};

export const tm = (m: keyof typeof T_MOVES) => T_MOVES[m].id;

/** A player combo; tier 3 takes a trigger. */
export function pc(a: FMove, b: FMove, tier: PlayerCombo['tier'] = 1, trigger?: TriggerSpec, id?: string) {
  const out: PlayerCombo = {
    comboId: (id ?? `c${tier}-${fm(a)}-${fm(b)}`) as ComboId,
    name: `${a} ${b}`,
    components: [fm(a), fm(b)],
    tier,
    masteryPts: 0,
  };
  if (trigger) out.trigger = trigger;
  return out;
}

/** A real class from the catalog, as the battle applies it. */
export function cls(id: string): BattleClass {
  return battleClassOf(CONTENT.classes.get(id as ClassId) as never);
}

/** A real class as a secondary class (rank 3), granting `call`. */
export function secondary(primary: string, id: string, call: string): BattleClass {
  return battleClassOfGrant(
    secondaryGrant(primary as ClassId, CONTENT.classes.get(id as ClassId) as never, call as never, 3),
  );
}
export { halfStrength };

/** Gives side `side` a class (and optionally a secondary class). */
export function withClass(s: BattleSetup, side: 0 | 1, c: BattleClass, second?: BattleClass): BattleSetup {
  const sides = [...s.sides] as BattleSetup['sides'];
  sides[side] = { ...sides[side], trainerClass: c, ...(second ? { secondaryClass: second } : {}) };
  return { ...s, sides };
}

export function tRun(s: BattleSetup, agents: Parameters<typeof simulateBattle>[1], data = T_DATA) {
  return simulateBattle(s, agents, data, {
    createRng: createTestRng,
    features: { capture: FEATURES.capture },
  });
}

/** An agent that records every view it is shown and rests. */
export function watcher(id: string, views: SideView[]) {
  return planned(id, (view, req) => {
    views.push(view);
    return { actions: req.slots.map((slot) => ({ kind: 'rest' as const, slot })) };
  });
}

export const total = (
  events: readonly BattleEvent[],
  kind: string,
  field = 'amount',
  pred: (e: BattleEvent) => boolean = () => true,
) => events.filter((e) => e.kind === kind && pred(e)).reduce((n, e) => n + (e[field] as number), 0);

export const byUid = (uid: string) => (e: Readonly<Record<string, unknown>>) =>
  (e.who as { uid?: string } | undefined)?.uid === uid || e.uid === uid;
