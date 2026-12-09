/**
 * Do Hard and Master field visibly stronger moves? (track DIFFICULTY, brief item 3.) For every
 * region trainer at its region's k, the built team on Normal is compared with Hard and Master:
 * how many trainers field any different move, and the mean rank of each member's best attack
 * (`attackRankValue`: power × own-type bonus × accuracy × stat fit) relative to Normal.
 */

import { bandFor } from '../../../src/contracts/bands';
import type { RegionId, TypeId } from '../../../src/contracts/ids';
import type { Difficulty, TrainerDef } from '../../../src/contracts/trainer';
import { attackRankValue } from '../../../src/engine/progression/learnsets/levelMoveset';
import { buildNpcTeam } from '../../../src/engine/trainers';
import { hallOfTrainer, regionPacks } from '../../../src/game/campaign/regions';
import { gameDb } from '../../../src/game/slice/game';
import { REGION_BY_K } from '../../../tools/balance/difficulty';

export interface MovesRow {
  difficulty: Difficulty;
  trainers: number;
  /** Trainers with at least one move different from Normal's (same member slot). */
  changedMoves: number;
  /** Members whose best attack ranks higher than on Normal. */
  strongerBest: number;
  members: number;
  /** Mean best-attack rank ÷ Normal's, over members present on both. */
  meanBestRatio: number;
}

export function movesReport(difficulties: readonly Difficulty[] = ['hard', 'master']): MovesRow[] {
  const db = gameDb();
  const built = (t: TrainerDef, k: number, difficulty: Difficulty) => {
    const identity = hallOfTrainer(t.id)?.identity;
    return buildNpcTeam(
      t,
      { k, band: bandFor(k), difficulty, saveSeed: 76 },
      { db, ...(identity !== undefined ? { keepType: identity as TypeId } : {}) },
    );
  };
  const best = (formId: string, moves: readonly (string | null)[]) => {
    const form = db.forms.get(formId as never);
    let v = 0;
    for (const id of moves) {
      const m = id ? db.moves.get(id as never) : undefined;
      if (form && m && m.category !== 'status') v = Math.max(v, attackRankValue(form, m));
    }
    return v;
  };
  return difficulties.map((difficulty) => {
    let trainers = 0;
    let changedMoves = 0;
    let strongerBest = 0;
    let members = 0;
    let ratio = 0;
    for (const [k, regionId] of REGION_BY_K.entries()) {
      for (const t of regionPacks().get(regionId as RegionId)?.trainers ?? []) {
        const n = built(t, k, 'normal').kindrels;
        const d = built(t, k, difficulty).kindrels;
        trainers++;
        let changed = false;
        for (const [i, a] of n.entries()) {
          const b = d[i];
          if (!b) continue;
          if (JSON.stringify(a.loadout.moves) !== JSON.stringify(b.loadout.moves)) changed = true;
          const va = best(a.formId, a.loadout.moves);
          const vb = best(b.formId, b.loadout.moves);
          if (va <= 0) continue;
          members++;
          ratio += vb / va;
          if (vb > va + 1e-9) strongerBest++;
        }
        if (changed || d.length !== n.length) changedMoves++;
      }
    }
    return {
      difficulty,
      trainers,
      changedMoves,
      strongerBest,
      members,
      meanBestRatio: ratio / Math.max(1, members),
    };
  });
}
