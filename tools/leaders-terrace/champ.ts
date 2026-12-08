import { difficultyCurve } from '../balance/difficulty';
/** The champion8 measurement for Terrace (k = 1): expert at the band top. */
export function main(args: string[]) {
  const runs = Number(args[0] ?? 24);
  const run = difficultyCurve({
    ks: [1],
    persona: 'expert',
    difficulty: 'normal',
    runs,
    seed: 20261208,
    playerChampionshipPos: 1000,
    filter: (o) => o.label === 'champion',
  });
  console.log(
    run.errors.slice(0, 3),
    run.rows.map((r) => `${r.label} ${r.result.rate.toFixed(2)} (${r.result.games})`),
  );
}
