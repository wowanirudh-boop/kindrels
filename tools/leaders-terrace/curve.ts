import { difficultyCurve } from '../balance/difficulty';
/** The difficulty curve's expert persona against the Terrace halls (k = 1, its default band). */
export function main(args: string[]) {
  const runs = Number(args[0] ?? 24);
  const run = difficultyCurve({
    ks: [1],
    persona: 'expert',
    difficulty: 'normal',
    runs,
    seed: 20261209,
    filter: (o) => o.stage === 'halls',
  });
  console.log(run.errors.slice(0, 3));
  for (const r of run.rows)
    console.log(`${r.label}: ${Math.round(r.result.rate * 100)}% (${r.result.games})`);
}
