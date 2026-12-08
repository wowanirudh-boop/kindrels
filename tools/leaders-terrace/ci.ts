import { rateOf } from '../../tests/sim/balance/skillGap';
import { leaders, terraceSkillGap } from './skillgap';
/** The leaders test's CI sample (k = 1, 8 runs, masher and tier 4). */
export function main() {
  for (const def of leaders()) {
    const r = terraceSkillGap({ def, k: 1, runs: 8, seed: 20261209, players: ['masher', 'master'] });
    console.log(def.id, rateOf(r, 'masher').toFixed(3), rateOf(r, 'master').toFixed(3), r.errors.length);
  }
}
