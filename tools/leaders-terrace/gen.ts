/**
 * Suggests 4-move priority lists for the Terrace leaders: the plan moves given in PLANS, then
 * the attacks the level moveset picks at k = 4 (the highest band a standard region is met at).
 */
import { CONTENT } from '../../content/index';
import { TERRACE_HALL_TRAINERS } from '../../content/regions/terrace/trainers/halls';
import { bandFor } from '../../src/contracts/bands';
import { buildNpcTeam } from '../../src/engine/trainers';
import { hallOfTrainer } from '../../src/game/campaign/regions';
import { leaders } from './skillgap';
export function main(args: string[]) {
  const k = Number(args[1] ?? 4);
  for (const def of leaders()) {
    if (args[0] && !def.id.includes(args[0])) continue;
    const hall = hallOfTrainer(def.id);
    const bare = { ...def, team: { members: def.team.members.map(({ moves, ...m }) => m) } };
    const t = buildNpcTeam(
      bare,
      { k, band: bandFor(k), difficulty: 'normal', saveSeed: 1 },
      { db: CONTENT, ...(hall?.identity ? { keepType: hall.identity } : {}) },
    );
    console.log(`== ${def.name}`);
    t.kindrels.forEach((kd, i) => {
      const plan = def.team.members[i]?.moves ?? [];
      const attacks = kd.loadout.moves.filter(
        (x): x is NonNullable<typeof x> =>
          !!x && CONTENT.moves.get(x)!.category !== 'status' && !plan.includes(x),
      );
      const out = [...plan, ...attacks].slice(0, 4);
      const f = CONTENT.forms.get(kd.formId)!;
      const lv = (id: string) => f.learnset.find((e) => e.moveId === id)?.level ?? '-';
      console.log(`  ${kd.formId} L${kd.level}: ${out.map((m) => `${m}@${lv(m)}`).join(', ')}`);
    });
  }
}

/** The full priority lists as `{ trainer id: [[form, moves]] }` (for patching the data). */
export function lists(k = 4): Record<string, string[][]> {
  const out: Record<string, string[][]> = {};
  const juniors = TERRACE_HALL_TRAINERS.flatMap((h) => h.juniors);
  for (const def of [...leaders(), ...juniors]) {
    const hall = hallOfTrainer(def.id);
    const bare = { ...def, team: { members: def.team.members.map(({ moves, ...m }) => m) } };
    const t = buildNpcTeam(
      bare,
      { k, band: bandFor(k), difficulty: 'normal', saveSeed: 1 },
      { db: CONTENT, ...(hall?.identity ? { keepType: hall.identity } : {}) },
    );
    out[def.id] = t.kindrels.slice(0, def.team.members.length).map((kd, i) => {
      const plan = (def.team.members[i]?.moves ?? []) as string[];
      const attacks = kd.loadout.moves.filter(
        (x): x is NonNullable<typeof x> =>
          !!x && CONTENT.moves.get(x)!.category !== 'status' && !plan.includes(x),
      );
      return [...plan, ...attacks].slice(0, 4);
    });
  }
  return out;
}
export function json() {
  console.log(JSON.stringify(lists()));
}
