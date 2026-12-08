import { CONTENT } from '../../content/index';
import { bandFor } from '../../src/contracts/bands';
import { buildNpcTeam } from '../../src/engine/trainers';
import { hallOfTrainer } from '../../src/game/campaign/regions';
import { leaders } from './skillgap';
export function main(args: string[]) {
  const k = Number(args[0] ?? 1);
  for (const def of leaders()) {
    if (args[1] && !def.id.includes(args[1])) continue;
    const hall = hallOfTrainer(def.id);
    const t = buildNpcTeam(
      def,
      { k, band: bandFor(k), difficulty: 'normal', saveSeed: 1 },
      { db: CONTENT, ...(hall?.identity ? { keepType: hall.identity } : {}) },
    );
    console.log(
      `== ${def.name} (${def.role}) ai${t.aiTier} kit${(t as any).kitTier} calls:${t.callIds.join(',')}`,
    );
    for (const kd of t.kindrels) {
      const f = CONTENT.forms.get(kd.formId)!;
      const b = f.base;
      console.log(
        `  ${kd.formId} L${kd.level} [${f.types.join('/')}] bst${b.hp + b.atk + b.def + b.spa + b.spd + b.spe} ${kd.heldItem ?? ''} :: ${kd.loadout.moves.filter(Boolean).join(', ')}`,
      );
    }
  }
}
