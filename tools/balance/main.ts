/**
 * The balance run (track T25): every simulation at a scale, rendered as the markdown report.
 * `npm run balance` runs the full scale and writes planning/balance/REPORT.md; the tests run
 * the `smoke` scale. The same scale and seed always give the same report.
 */
import { CONTENT } from '../../content/index';
import type { FormId } from '../../src/contracts/ids';
import type { AiTier, Difficulty } from '../../src/contracts/trainer';
import { PAYOFF } from '../../src/engine/ai';
import { deriveSeed, fnv1a32 } from '../../src/engine/rng';
import {
  type CurveRun,
  difficultyCurve,
  type OpponentSource,
  type Persona,
  stageSummaries,
  withinTries,
} from './difficulty';
import { type EarlyRow, earlyRouteCheck, starterTrio } from './early';
import { economyCurve } from './economy';
import { FIRST_REGIONS, type LegRun, naiveLeg } from './naive';
import {
  byRole,
  byStage,
  byType,
  type CallRun,
  type ComboArm,
  type ComboArmRun,
  type CoopRun,
  callUsage,
  comboArm,
  coordinateArm,
  type DuelRun,
  formDuels,
  type Tally,
  type TeamRun,
  teamBattles,
} from './sims';
import { bandPosition, coverageIssues, statBandIssues } from './static';
import { baseTotal, CATALOG_FORMS, poolOf, roleOf, stageClass } from './teams';

export interface Scale {
  name: string;
  duelsPerForm: number;
  duelForms?: number;
  teamBattles: number;
  calls: Partial<Record<AiTier, number>>;
  doublesCalls: Partial<Record<AiTier, number>>;
  combos: Partial<Record<AiTier, number>>;
  coop: Partial<Record<AiTier, number>>;
  curves: { persona: Persona; difficulty: Difficulty; runs: number; opponents?: OpponentSource }[];
  ks: number[];
  /** Runs per matchup of the early-route check (0: skipped). */
  early: number;
  /** Runs per region and starter of the naive first-leg check (0: skipped). */
  naive: number;
}

export const SCALES: Record<'smoke' | 'full', Scale> = {
  smoke: {
    name: 'smoke',
    duelsPerForm: 1,
    duelForms: 40,
    teamBattles: 6,
    calls: { 2: 4, 3: 2 },
    doublesCalls: { 2: 2 },
    combos: { 2: 2 },
    coop: { 2: 2 },
    curves: [{ persona: 'strategist', difficulty: 'normal', runs: 1 }],
    ks: [0],
    early: 2,
    naive: 1,
  },
  full: {
    name: 'full',
    duelsPerForm: 12,
    teamBattles: 1200,
    calls: { 1: 200, 2: 200, 3: 120, 4: 40 },
    doublesCalls: { 2: 60, 3: 40 },
    combos: { 2: 120, 3: 60 },
    coop: { 2: 100, 3: 60 },
    curves: [
      { persona: 'strategist', difficulty: 'normal', runs: 12 },
      { persona: 'expert', difficulty: 'normal', runs: 12 },
      { persona: 'casual', difficulty: 'casual', runs: 8 },
      { persona: 'casual', difficulty: 'master', runs: 6 },
      // T25's generated opponents with the current AI and movesets: separates the effect of
      // the authored region data from that of the moveset and AI changes (T25b).
      { persona: 'expert', difficulty: 'normal', runs: 12, opponents: 'generated' },
    ],
    ks: [0, 1, 2, 3, 4, 5, 6, 7],
    early: 40,
    naive: 20,
  },
};

export const SEED = 2026_12_07;

/** Report sections a run can be limited to (`run.mjs --only=`): the rest are skipped. */
export const SECTIONS = ['duels', 'teams', 'calls', 'combos', 'coop', 'curves', 'early', 'naive'] as const;
export type Section = (typeof SECTIONS)[number];

/** `scale` with only `only` kept (the economy follows the curves). */
export function onlySections(scale: Scale, only: readonly Section[]): Scale {
  const keep = (x: Section) => only.includes(x);
  return {
    ...scale,
    name: `${scale.name} (only ${only.join(', ')})`,
    duelsPerForm: keep('duels') ? scale.duelsPerForm : 0,
    teamBattles: keep('teams') ? scale.teamBattles : 0,
    calls: keep('calls') ? scale.calls : {},
    doublesCalls: keep('calls') ? scale.doublesCalls : {},
    combos: keep('combos') ? scale.combos : {},
    coop: keep('coop') ? scale.coop : {},
    curves: keep('curves') ? scale.curves : [],
    early: keep('early') ? scale.early : 0,
    naive: keep('naive') ? scale.naive : 0,
  };
}
const COMBO_ARMS: ComboArm[] = [
  'combosOnVsOff',
  'reactiveVsSequential',
  'reactiveVsOff',
  'cappedVsUncapped',
  'cappedOnVsOff',
];

export interface BalanceRun {
  scale: Scale;
  duels: DuelRun;
  teams: TeamRun;
  calls: CallRun[];
  combos: ComboArmRun[];
  coop: CoopRun[];
  curves: CurveRun[];
  early: EarlyRow[];
  naive: LegRun[];
  errors: number;
}

const tiers = (m: Partial<Record<AiTier, number>>) =>
  (Object.entries(m) as [string, number][]).map(([t, n]) => [Number(t) as AiTier, n] as const);

export function runBalance(scale: Scale, seed = SEED, log: (s: string) => void = () => {}): BalanceRun {
  const step = scale.duelForms ? Math.ceil(CATALOG_FORMS.length / scale.duelForms) : 0;
  const forms = step > 0 ? CATALOG_FORMS.filter((_, i) => i % step === 0) : undefined;
  log('duels');
  const duels = formDuels({ perForm: scale.duelsPerForm, tier: 2, k: 3, seed, ...(forms ? { forms } : {}) });
  log('team battles');
  const teams = teamBattles({ battles: scale.teamBattles, size: 6, tier: 2, k: 4, seed });
  log('calls');
  const calls = [
    ...tiers(scale.calls).map(([t, n]) => callUsage(t, n, seed)),
    ...tiers(scale.doublesCalls).map(([t, n]) => callUsage(t, n, seed, 'doubles')),
  ];
  log('combos');
  const combos = tiers(scale.combos).flatMap(([t, n]) => COMBO_ARMS.map((a) => comboArm(a, t, n, seed)));
  const coop = tiers(scale.coop).flatMap(([t, n]) => [
    coordinateArm(t, n, seed),
    coordinateArm(t, n, seed, true),
    coordinateArm(t, n, seed, true, true),
  ]);
  const curves = scale.curves.map((c) => {
    log(
      `curve ${c.persona} on ${c.difficulty}${c.opponents === 'generated' ? ' (generated opponents)' : ''}`,
    );
    return difficultyCurve({
      ks: scale.ks,
      persona: c.persona,
      difficulty: c.difficulty,
      runs: c.runs,
      seed,
      ...(c.opponents ? { opponents: c.opponents } : {}),
    });
  });
  if (scale.early > 0) log('early routes');
  const early = scale.early > 0 ? earlyRouteCheck(scale.early, seed) : { rows: [], errors: [] };
  if (scale.naive > 0) log('naive first legs');
  const naive: LegRun[] = [];
  for (const regionId of FIRST_REGIONS)
    for (const starter of starterTrio(regionId))
      for (let r = 0; r < scale.naive; r++)
        naive.push(
          naiveLeg(regionId, starter, 'leg', deriveSeed(seed, fnv1a32(`naive:${regionId}:${starter}`) + r)),
        );
  const errors =
    duels.errors.length +
    teams.errors.length +
    calls.reduce((s, c) => s + c.errors.length, 0) +
    combos.reduce((s, c) => s + c.errors.length, 0) +
    coop.reduce((s, c) => s + c.errors.length, 0) +
    curves.reduce((s, c) => s + c.errors.length, 0) +
    early.errors.length;
  return { scale, duels, teams, calls, combos, coop, curves, early: early.rows, naive, errors };
}

// ---- rendering ------------------------------------------------------------------------------

const pct = (x: number, d = 0) => (Number.isFinite(x) ? `${(x * 100).toFixed(d)}%` : '–');
/** Half-width of the 95% normal interval of a rate, in points. */
const margin = (t: Tally) => (t.games > 0 ? 1.96 * Math.sqrt((t.rate * (1 - t.rate)) / t.games) : 1);
const rateCell = (t: Tally) => `${pct(t.rate)} ± ${Math.round(margin(t) * 100)}`;

function table(head: string[], rows: (string | number)[][]): string {
  return [
    `| ${head.join(' | ')} |`,
    `| ${head.map((_, i) => (i === 0 ? '---' : '---:')).join(' | ')} |`,
    ...rows.map((r) => `| ${r.join(' | ')} |`),
  ].join('\n');
}

const sortByRate = (m: Map<string, Tally>) =>
  [...m].sort((a, b) => b[1].rate - a[1].rate || (a[0] < b[0] ? -1 : 1));

/** Least-squares line of win rate on base total, per duel pool; returns each form's residual. */
function residuals(d: DuelRun): Map<FormId, { rate: number; fit: number; games: number }> {
  const out = new Map<FormId, { rate: number; fit: number; games: number }>();
  const pools = new Map<string, [FormId, number, number, number][]>();
  for (const [id, t] of d.byForm) {
    const f = CONTENT.forms.get(id);
    if (!f || t.games === 0) continue;
    const p = pools.get(poolOf(f)) ?? [];
    p.push([id, baseTotal(f), t.rate, t.games]);
    pools.set(poolOf(f), p);
  }
  for (const rows of pools.values()) {
    const n = rows.length;
    const mx = rows.reduce((s, r) => s + r[1], 0) / n;
    const my = rows.reduce((s, r) => s + r[2], 0) / n;
    const sxx = rows.reduce((s, r) => s + (r[1] - mx) ** 2, 0);
    const sxy = rows.reduce((s, r) => s + (r[1] - mx) * (r[2] - my), 0);
    const b = sxx > 0 ? sxy / sxx : 0;
    for (const [id, x, y, g] of rows) out.set(id, { rate: y, fit: my + b * (x - mx), games: g });
  }
  return out;
}

export function renderReport(run: BalanceRun): string {
  const s: string[] = [];
  const d = run.duels;
  s.push(`## Run\n\nScale \`${run.scale.name}\`, seed ${SEED}. Battles that threw: ${run.errors}.`);
  s.push(
    `Duels: ${d.battles} one-on-one battles, ${run.scale.duelsPerForm} started by each form (it also defends in others'), AI tier 2 both sides, band k = 3 middle (both Kindrels the same level). Unevolved forms meet unevolved forms, evolved meet evolved, legendaries meet legendaries.`,
  );
  s.push(
    `Team battles: ${run.teams.battles} six-on-six battles of random evolved catalog forms, AI tier 2, band k = 4 (entrant B position 900), mean ${run.teams.meanTurns.toFixed(1)} turns, ${run.teams.turnLimit} turn-limit endings.`,
  );

  s.push('## 1. Type, role and stage balance (duels)');
  s.push('A form with two types counts for both. ± is the 95% interval in points.');
  s.push(
    table(
      ['Type', 'Win rate', 'Games', 'Team-battle win rate'],
      sortByRate(byType(d)).map(([k, t]) => [
        k,
        rateCell(t),
        t.games,
        rateCell(run.teams.byType.get(k) ?? ({ games: 0, wins: 0, rate: 0 } as Tally)),
      ]),
    ),
  );
  s.push(
    table(
      ['Role tree', 'Win rate', 'Games', 'Forms'],
      sortByRate(byRole(d)).map(([k, t]) => [
        k,
        rateCell(t),
        t.games,
        CATALOG_FORMS.filter((f) => roleOf(f) === k).length,
      ]),
    ),
  );
  s.push(
    table(
      ['Stage', 'Win rate (within its pool)', 'Games'],
      sortByRate(byStage(d)).map(([k, t]) => [k, rateCell(t), t.games]),
    ),
  );

  s.push('## 2. Form and stat outliers');
  const res = residuals(d);
  const ranked = [...res].sort(
    (a, b) => b[1].rate - b[1].fit - (a[1].rate - a[1].fit) || (a[0] < b[0] ? -1 : 1),
  );
  const row = ([id, r]: [FormId, { rate: number; fit: number; games: number }]) => {
    const f = CONTENT.forms.get(id);
    return [
      id,
      f ? `${stageClass(f)} ${f.types.join('/')}` : '',
      f ? baseTotal(f) : '',
      f ? pct(bandPosition(f)) : '',
      pct(r.rate),
      pct(r.fit),
      r.games,
    ];
  };
  s.push(
    `Stat bands: ${statBandIssues()} catalog forms outside the stat-total bands. The tables rank forms by win rate above (or below) the rate their base total predicts within their pool (a straight line fitted per pool).`,
  );
  s.push(
    table(
      [
        'Strongest for their total',
        'Stage, types',
        'Base total',
        'Band position',
        'Win rate',
        'Predicted',
        'Games',
      ],
      ranked.slice(0, 15).map(row),
    ),
  );
  s.push(
    table(
      [
        'Weakest for their total',
        'Stage, types',
        'Base total',
        'Band position',
        'Win rate',
        'Predicted',
        'Games',
      ],
      ranked.slice(-15).reverse().map(row),
    ),
  );

  s.push('## 3. Moves (team battles)');
  const moves = [...run.teams.moves].filter(([, m]) => m.carried >= 20);
  const contrib = (m: (typeof moves)[number][1]) => m.usedIn.rate - 0.5;
  const mrow = ([id, m]: (typeof moves)[number]) => {
    const def = CONTENT.moves.get(id);
    return [
      id,
      def ? `${def.type} ${def.category} ${def.power}` : '',
      m.carried,
      m.uses,
      (m.uses / m.carried).toFixed(2),
      rateCell(m.usedIn),
    ];
  };
  s.push(
    `Moves carried by at least 20 Kindrels (${moves.length} moves). "Win rate when used" is the share of battles won by the side that used the move; 50% is neutral.`,
  );
  s.push(
    table(
      [
        'Most used per carrier',
        'Type, category, power',
        'Carried',
        'Uses',
        'Uses per carrier',
        'Win rate when used',
      ],
      [...moves]
        .sort((a, b) => b[1].uses / b[1].carried - a[1].uses / a[1].carried)
        .slice(0, 10)
        .map(mrow),
    ),
  );
  s.push(
    table(
      [
        'Least used per carrier',
        'Type, category, power',
        'Carried',
        'Uses',
        'Uses per carrier',
        'Win rate when used',
      ],
      [...moves]
        .sort((a, b) => a[1].uses / a[1].carried - b[1].uses / b[1].carried)
        .slice(0, 10)
        .map(mrow),
    ),
  );
  const used = moves.filter(([, m]) => m.usedIn.games >= 30);
  s.push(
    table(
      [
        'Highest win contribution',
        'Type, category, power',
        'Carried',
        'Uses',
        'Uses per carrier',
        'Win rate when used',
      ],
      [...used]
        .sort((a, b) => contrib(b[1]) - contrib(a[1]))
        .slice(0, 10)
        .map(mrow),
    ),
  );
  s.push(
    table(
      [
        'Lowest win contribution',
        'Type, category, power',
        'Carried',
        'Uses',
        'Uses per carrier',
        'Win rate when used',
      ],
      [...used]
        .sort((a, b) => contrib(a[1]) - contrib(b[1]))
        .slice(0, 10)
        .map(mrow),
    ),
  );

  s.push('## 4. Learnset coverage');
  const cov = coverageIssues();
  const kinds = ['noAttack', 'noStab', 'oneAttackType', 'lateFirstAttack', 'offStatStab'] as const;
  s.push(
    table(
      ['Problem', 'Forms', 'Examples'],
      kinds.map((k) => {
        const l = cov.filter((c) => c.kind === k);
        return [
          k,
          l.length,
          l
            .slice(0, 6)
            .map((c) => `${c.formId} (${c.detail})`)
            .join('; ') || '–',
        ];
      }),
    ),
  );

  s.push('## 5. Trainer Calls');
  s.push(
    `Mirror teams (the same six evolved forms on both sides), band k = 4, every Call of the format on both sides. Share = uses per side-turn. Target: no Call above about ${pct(PAYOFF.CALL_RATE_TARGET)} of AI turns.`,
  );
  const callIds = [...new Set(run.calls.flatMap((c) => [...c.share.keys()]))].sort();
  s.push(
    table(
      ['Format, tier', 'Battles', ...callIds, 'All Calls'],
      run.calls.map((c) => [
        `${c.format} ${c.tier}`,
        c.battles,
        ...callIds.map((id) => pct(c.share.get(id) ?? 0, 1)),
        pct(c.total, 1),
      ]),
    ),
  );

  s.push('## 6. Combos');
  s.push(
    'Mirror teams where every Kindrel carries two catalog combos whose four moves are its moves (the most combo-heavy loadout); one side changed per arm, sides alternating. "Tested" is the first-named side.',
  );
  s.push(
    table(
      [
        'Arm',
        'Tier',
        'Battles',
        'Tested side wins',
        'Combos per side-turn (tested, other)',
        'Reactive fired per arming',
      ],
      run.combos.map((c) => [
        c.arm,
        c.tier,
        c.battles,
        rateCell(c.tested),
        `${c.comboShare[0].toFixed(3)}, ${c.comboShare[1].toFixed(3)}`,
        c.arm.startsWith('reactive') ? pct(c.reactiveFired) : '–',
      ]),
    ),
  );
  s.push(
    'Cooperative combos (doubles): partners split two catalog recipes; the tested side may call Coordinate, the other may not. "Forced" adds Coordinate whenever the partners’ moves make a catalog recipe (either order, a support move included) or both attack one foe, and the side has the CP (a measuring device, not an AI).',
  );
  s.push(
    table(
      [
        'Tier',
        'Forced',
        'Recipes',
        'Battles',
        'Tested side wins',
        'Coordinate per side-turn',
        'Cooperative combos per battle',
      ],
      run.coop.map((c) => [
        c.tier,
        c.force ? 'yes' : 'no',
        c.attackPairsOnly ? 'attack pairs' : 'all',
        c.battles,
        rateCell(c.tested),
        pct(c.coordinateShare, 1),
        c.coopCombos.toFixed(2),
      ]),
    ),
  );

  s.push('## 7. Difficulty curve');
  s.push(
    "Opponents are the regions' authored trainers (T24) unless a heading says generated: each hall master in hall order, the real championship draw (63 entrants: generated from the region's and earlier regions' families plus the 12 returning named trainers; the player's six opponents as the championship machine gives them, with the entrant tiers met in brackets), the authored High Council and champion. No rival is authored yet, so the rival is generated at the champion's position. The player fields eight, built as a story trainer at the hall's position or at 900 in the championship.",
  );
  for (const c of run.curves) {
    const o = c.options;
    s.push(
      `### ${o.persona} player (AI tier ${({ expert: 3, strategist: 2, casual: 1 } as const)[o.persona]}) on ${o.difficulty}, ${o.runs} runs per battle${o.opponents === 'generated' ? ', generated opponents (T25 stand-ins)' : ''}`,
    );
    const sums = stageSummaries(c);
    s.push(
      table(
        [
          'k',
          'Halls: weakest hall',
          'Bracket: top 3',
          'Council: 4 in a row',
          'Final: champion and rival',
          'Errors',
        ],
        o.ks.map((k) => {
          const g = (st: string) => sums.find((x) => x.k === k && x.stage === st)?.perTry ?? Number.NaN;
          return [
            k,
            pct(g('halls')),
            pct(g('bracket')),
            pct(g('council')),
            pct(g('final')),
            c.errors.filter((e) => e.startsWith(`k${k} `)).length,
          ];
        }),
      ),
    );
    s.push(
      table(
        ['k', 'Battle', 'Foe AI tier', 'Levels (player, foe ace)', 'Player wins'],
        c.rows.map((r) => [
          r.k,
          r.tiers
            ? `${r.label} [${Object.entries(r.tiers)
                .sort((a, b) => (a[0] < b[0] ? -1 : 1))
                .map(([t, n]) => `${t}×${n}`)
                .join(' ')}]`
            : r.label,
          r.aiTier,
          `${r.levels[0]}, ${r.levels[1]}`,
          rateCell(r.result),
        ]),
      ),
    );
  }
  s.push(curveVerdicts(run.curves));

  s.push('## 8. Economy with simulated losses');
  s.push(
    "T28's region curve with its planned losses (2 hall masters, 1 councillor, 1 rival per region) replaced by the losses of a Normal curve above: a battle won with chance p costs 1/p − 1 losses (p floored at 20%), each paying that battle's prize. Income = field + halls + finds + championship prizes. Kit share is of income net of the simulated penalties (– when they exceed income).",
  );
  for (const normal of run.curves.filter(
    (c) => c.options.difficulty === 'normal' && c.options.opponents !== 'generated',
  )) {
    const eco = economyCurve(normal);
    s.push(`### ${normal.options.persona} player on normal`);
    s.push(
      table(
        [
          'k',
          'Income',
          'Planned penalties',
          'Simulated penalties',
          'Kit cost',
          'Kit share of net',
          'Balance at end',
        ],
        eco.map((e) => [
          e.k,
          e.income,
          e.plannedPenalties,
          e.simulatedPenalties,
          e.kitCost,
          pct(e.kitShare),
          e.end,
        ]),
      ),
    );
  }
  if (run.early.length > 0) {
    s.push('## 9. Early routes: starters against the first two habitats');
    s.push(
      "Each region's first two walking habitats, each starter one on one against every species, at the slot's middle level (the starter never below level 5). Standard regions as the opening region (k = 0, stage-1 starters); advanced regions at their own k with the starters' final forms. Casual persona (AI tier 1, one heal item, no Calls) against the Wild tier, wild-battle rules. Flagged: under 50%. Encounter share: the species' share of the habitat's encounter weight.",
    );
    const flagged = run.early.filter((r) => r.result.rate < 0.5);
    s.push(`${flagged.length} of ${run.early.length} matchups flagged.`);
    const byKey = new Map<string, { share: number; who: string[] }>();
    for (const r of flagged) {
      const key = `${r.regionId} / ${r.habitatId} / ${r.starter}`;
      const e = byKey.get(key) ?? { share: 0, who: [] };
      e.share += r.weightShare;
      e.who.push(`${r.wild} ${pct(r.result.rate)}`);
      byKey.set(key, e);
    }
    s.push(
      table(
        ['Region / habitat / starter', 'Encounter share lost', 'Flagged species (starter win rate)'],
        [...byKey]
          .sort((a, b) => b[1].share - a[1].share || (a[0] < b[0] ? -1 : 1))
          .map(([k, e]) => [k, pct(e.share), e.who.join(', ')]),
      ),
    );
  }
  if (run.naive.length > 0) {
    s.push('## 10. The naive first-time player: each region as the first, to its first hall');
    s.push(
      "Scripted player (`tools/balance/naive.ts`): always its first affordable damaging move, no items or Calls; catches the first two new wild species it knocks under 40% (assumed caught); fights every placed route trainer of the first leg in story order with 2 wild Kindrels before each; heals only at the start, after a whiteout and at the hall's door; after a loss grinds 4 wild battles (17 in all, about 10 minutes of grass) and tries again (a route trainer is walked past once the budget is spent). In the hall it fights the juniors and then the master (the game heals after each junior). Normal difficulty, k = 0.",
    );
    const avg = (xs: LegRun[], f: (x: LegRun) => number) =>
      (xs.reduce((a, x) => a + f(x), 0) / Math.max(1, xs.length)).toFixed(1);
    s.push(
      table(
        [
          'Region',
          'Runs',
          'Level at the hall',
          'Hall master ace',
          'Route losses',
          'Grind battles',
          'Hall won on try 1',
          'Within 2 tries',
        ],
        FIRST_REGIONS.map((r) => {
          const xs = run.naive.filter((x) => x.regionId === r);
          return [
            r,
            xs.length,
            avg(xs, (x) => x.levelAtHall),
            avg(xs, (x) => x.hallMasterAce),
            avg(xs, (x) => x.routeLosses),
            avg(xs, (x) => x.grindUsed),
            pct(xs.filter((x) => x.hallTry === 1).length / Math.max(1, xs.length)),
            pct(xs.filter((x) => x.hallTry >= 1).length / Math.max(1, xs.length)),
          ];
        }),
      ),
    );
  }
  return s.join('\n\n');
}

function curveVerdicts(curves: CurveRun[]): string {
  const lines: string[] = ['### Against the TC9 targets (as the report reads them)'];
  const find = (p: Persona, d: Difficulty) =>
    curves.find(
      (c) => c.options.persona === p && c.options.difficulty === d && c.options.opponents !== 'generated',
    );
  for (const p of ['strategist', 'expert'] as const) {
    const n = find(p, 'normal');
    if (!n) continue;
    const sums = stageSummaries(n);
    const hallsOk = sums.filter((x) => x.stage === 'halls' && x.tries <= 2).length;
    const stagesOk = sums.filter((x) => x.stage !== 'halls' && x.tries <= 3).length;
    lines.push(
      `- Normal, ${p}: halls within 2 expected tries in ${hallsOk} of ${sums.filter((x) => x.stage === 'halls').length} regions (the weakest hall decides); championship stages within 3 expected tries in ${stagesOk} of ${sums.filter((x) => x.stage !== 'halls').length}.`,
    );
  }
  const cc = find('casual', 'casual');
  if (cc) {
    const sums = stageSummaries(cc);
    const ok = sums.filter((x) => withinTries(x.perTry, 5) >= 0.5).length;
    lines.push(
      `- Casual persona on Casual: ${ok} of ${sums.length} stages cleared within 5 tries with at least even odds.`,
    );
  }
  const cm = find('casual', 'master');
  if (cm) {
    const sums = stageSummaries(cm);
    const cleared = cm.options.ks.filter((k) =>
      sums.filter((x) => x.k === k).every((x) => withinTries(x.perTry, 5) >= 0.5),
    ).length;
    lines.push(
      `- Casual persona on Master: ${cleared} of ${cm.options.ks.length} regions cleared (every stage within 5 tries at even odds); the target is none.`,
    );
  }
  return lines.join('\n');
}
