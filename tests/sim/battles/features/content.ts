/** Random content-backed teams for the C6 sweeps (track T13). Seeded; no global randomness. */
import { CONTENT } from '../../../../content/index';
import type { BattleData, BattleFormat, BattleKindrel, BattleSetup } from '../../../../src/contracts/battle';
import { type CallId, comboId, formId, type KindrelUid } from '../../../../src/contracts/ids';
import type { MoveDef, PlayerCombo, TriggerSpec } from '../../../../src/contracts/move';
import type { Rng } from '../../../../src/contracts/rng';
import { STAMINA_POOL, statsAt } from '../../../../src/engine/battle/core';
import { presetIdFor, rulesFor } from '../../../../src/engine/battle/features';
import { REACTIVE_TRIGGERS } from '../../../../src/engine/battle/features/triggers';
import { heldItemBattleTalent } from '../../../../src/engine/progression/kindrel/held';
import { createRng } from '../../../../src/engine/rng';
import { secondaryGrant } from '../../../../src/engine/trainers/classes';
import { battleClassOf, battleClassOfGrant } from '../../../../src/game/battle/launcher';

export const CONTENT_DATA: BattleData = {
  moves: CONTENT.moves,
  combos: CONTENT.combos,
  calls: CONTENT.calls,
  typeChart: CONTENT.typeChart,
  items: CONTENT.items,
};
const MOVES = [...CONTENT.moves.values()];
const TYPES = [...new Set(MOVES.map((m) => m.type))].sort();
const CALL_IDS = [...CONTENT.calls.values()].filter((c) => c.formats.includes('singles')).map((c) => c.id);
const ALL_CALL_IDS = [...CONTENT.calls.keys()];

/**
 * A level-`level` Kindrel with one or two random types, random base stats (60..110) and four
 * distinct random catalog moves. The form catalog is still empty, so the forms are synthetic.
 */
export function randomKindrel(rng: Rng, uid: string, level: number): BattleKindrel {
  const t1 = rng.pick(TYPES);
  const t2 = rng.pick(TYPES);
  const pool = [...MOVES];
  const moves: MoveDef[] = [];
  while (moves.length < 4) moves.push(pool.splice(rng.int(0, pool.length - 1), 1)[0] as MoveDef);
  const b = () => rng.int(60, 110);
  const stats = statsAt({ hp: b(), atk: b(), def: b(), spa: b(), spd: b(), spe: b() }, level);
  return {
    uid: uid as KindrelUid,
    formId: formId(`form-${uid}`),
    level,
    types: t1 === t2 ? [t1] : [t1, t2],
    stats,
    hp: stats.hp,
    status: null,
    stamina: STAMINA_POOL,
    staminaMax: STAMINA_POOL,
    moves: moves.map((m) => ({ moveId: m.id })),
    combos: [],
    talents: [],
    expertise: {},
  };
}

const CLASSES = [...CONTENT.classes.values()];
const HELD = [...CONTENT.items.values()].filter((i) => i.kind === 'held').map((i) => i.id);
const TRIGGERS: TriggerSpec[] = [
  ...REACTIVE_TRIGGERS.map((on) => ({ on })),
  { on: 'userHpBelow', pct: 50 },
  { on: 'foeStatus' },
  { on: 'weather', weather: 'rain' },
];

/**
 * Track T13b's kit on a random battle, from its own stream (the teams stay the same): a class
 * and a secondary class per side, a held item on half the Kindrels, and a combo of its first
 * two moves (tier 1–3, tier 3 with a random trigger) on a third of them.
 */
function addKit(setup: BattleSetup, seed: number): void {
  const rng = createRng(seed).fork('kit');
  for (const side of setup.sides) {
    const primary = rng.pick(CLASSES);
    side.trainerClass = battleClassOf(primary);
    const other = rng.pick(CLASSES.filter((c) => c.id !== primary.id));
    const call = rng.pick(other.enhancedCalls);
    side.secondaryClass = battleClassOfGrant(secondaryGrant(primary.id, other, call, 3));
    for (const k of side.roster) {
      if (rng.chance(1, 2)) {
        const held = heldItemBattleTalent(rng.pick(HELD), CONTENT.items);
        if (held) k.talents.push(held);
      }
      if (rng.chance(1, 3)) {
        const [a, b] = k.moves;
        if (!a || !b) continue;
        const tier = rng.pick([1, 2, 3, 3] as const);
        const combo: PlayerCombo = {
          comboId: comboId(`c${tier}-${a.moveId}-${b.moveId}`),
          name: 'kit',
          components: [a.moveId, b.moveId],
          tier,
          masteryPts: 0,
        };
        if (tier === 3) combo.trigger = rng.pick(TRIGGERS);
        k.combos.push(combo);
      }
    }
  }
}

export interface RandomBattleOptions {
  format?: BattleFormat;
  /** Add classes, held items and combos (track T13b). */
  kit?: boolean;
}

/** A seeded 6v6 (by default) singles trainer battle with three random Calls a side. */
export function randomBattle(seed: number, size = 6, level = 50, o: RandomBattleOptions = {}): BattleSetup {
  const rng = createRng(seed).fork('team');
  const calls = (format: BattleFormat): CallId[] => {
    const ids = format === 'singles' ? [...CALL_IDS] : [...ALL_CALL_IDS];
    const out: CallId[] = [];
    while (out.length < 3 && ids.length > 0) out.push(ids.splice(rng.int(0, ids.length - 1), 1)[0] as CallId);
    return out;
  };
  const team = (p: string) => Array.from({ length: size }, (_, i) => randomKindrel(rng, `${p}${i}`, level));
  const format = o.format ?? 'singles';
  const ctl = format === 'doubles' ? ['x', 'y'] : ['x'];
  const setup: BattleSetup = {
    kind: 'trainer',
    format,
    seed,
    sides: [
      { trainerId: 'me' as never, roster: team('a'), controllers: [...ctl], callIds: calls(format) },
      { trainerId: 'them' as never, roster: team('b'), controllers: [...ctl], callIds: calls(format) },
    ],
    environment: { weather: 'clear' },
    rules: rulesFor(presetIdFor('trainer')),
  };
  if (o.kit) addKit(setup, seed);
  return setup;
}
