/** Random content-backed teams for the C6 sweeps (track T13). Seeded; no global randomness. */
import { CONTENT } from '../../../../content/index';
import type { BattleData, BattleKindrel, BattleSetup } from '../../../../src/contracts/battle';
import { type CallId, formId, type KindrelUid } from '../../../../src/contracts/ids';
import type { MoveDef } from '../../../../src/contracts/move';
import type { Rng } from '../../../../src/contracts/rng';
import { STAMINA_POOL, statsAt } from '../../../../src/engine/battle/core';
import { presetIdFor, rulesFor } from '../../../../src/engine/battle/features';
import { createRng } from '../../../../src/engine/rng';

export const CONTENT_DATA: BattleData = {
  moves: CONTENT.moves,
  combos: CONTENT.combos,
  calls: CONTENT.calls,
  typeChart: CONTENT.typeChart,
};
const MOVES = [...CONTENT.moves.values()];
const TYPES = [...new Set(MOVES.map((m) => m.type))].sort();
const CALL_IDS = [...CONTENT.calls.values()].filter((c) => c.formats.includes('singles')).map((c) => c.id);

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

/** A seeded 6v6 (by default) singles trainer battle with three random Calls a side. */
export function randomBattle(seed: number, size = 6, level = 50): BattleSetup {
  const rng = createRng(seed).fork('team');
  const calls = (): CallId[] => {
    const ids = [...CALL_IDS];
    const out: CallId[] = [];
    while (out.length < 3 && ids.length > 0) out.push(ids.splice(rng.int(0, ids.length - 1), 1)[0] as CallId);
    return out;
  };
  const team = (p: string) => Array.from({ length: size }, (_, i) => randomKindrel(rng, `${p}${i}`, level));
  return {
    kind: 'trainer',
    format: 'singles',
    seed,
    sides: [
      { trainerId: 'me' as never, roster: team('a'), controllers: ['a'], callIds: calls() },
      { trainerId: 'them' as never, roster: team('b'), controllers: ['b'], callIds: calls() },
    ],
    environment: { weather: 'clear' },
    rules: rulesFor(presetIdFor('trainer')),
  };
}
