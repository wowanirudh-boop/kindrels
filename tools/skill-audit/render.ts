/**
 * Renders the skill audit's JSON (planning/skill-audit/data/*.json) as the generated tables in
 * planning/skill-audit/results.md. The findings and fix options are written by hand in
 * REPORT.md, which quotes these tables.
 */
import type { DecisionStats } from './core';
import type { EndgameCell } from './endgame';
import type { SweepRow } from './main';
import { CATEGORY_LABEL } from './opponents';
import type { Cell } from './skill';
import type { BossArchetype, RepetitionReport, RouteGrass } from './static';
import type { NaturalRun } from './xp';

type Data = Record<string, { scale: string; section: string; slice: string; data: unknown }>;

const pct = (x: number) => (Number.isFinite(x) ? `${Math.round(x * 100)}%` : '–');
const num = (x: number, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : '–');
const rate = (w: number, g: number) => (g > 0 ? w / g : Number.NaN);
const table = (head: string[], rows: (string | number)[][]) =>
  [
    `| ${head.join(' | ')} |`,
    `|${head.map((_, i) => (i === 0 ? '---' : '---:')).join('|')}|`,
    ...rows.map((r) => `| ${r.join(' | ')} |`),
  ].join('\n');

const BOSS = new Set(['hallLeader', 'rival', 'factionLeader', 'champion', 'council']);
const CAT_ORDER = [
  'wild',
  'route',
  'hallTrainer',
  'hallLeader',
  'rival',
  'factionLeader',
  'bracket',
  'council',
  'champion',
] as const;

function cellsOf(data: Data, prefix: string): Cell[] {
  return Object.entries(data)
    .filter(([k]) => k.startsWith(prefix))
    .flatMap(([, v]) => v.data as Cell[]);
}

interface Agg {
  games: number;
  wins: number;
  turns: number;
  kos: number;
  oneHitKos: number;
  decidedBy2: number;
  decidedGames: number;
  decidedAtSum: number;
  stats: DecisionStats;
  foeStats: DecisionStats;
  opps: Set<string>;
}

function agg(cells: readonly Cell[]): Agg {
  const a: Agg = {
    games: 0,
    wins: 0,
    turns: 0,
    kos: 0,
    oneHitKos: 0,
    decidedBy2: 0,
    decidedGames: 0,
    decidedAtSum: 0,
    stats: zero(),
    foeStats: zero(),
    opps: new Set(),
  };
  for (const c of cells) {
    a.games += c.games;
    a.wins += c.wins;
    a.turns += c.turns;
    a.kos += c.kos;
    a.oneHitKos += c.oneHitKos;
    a.decidedBy2 += c.decidedBy2;
    a.decidedGames += c.decidedGames;
    a.decidedAtSum += c.decidedAtSum;
    for (const k of Object.keys(a.stats) as (keyof DecisionStats)[]) {
      a.stats[k] += c.stats[k];
      a.foeStats[k] += c.foeStats?.[k] ?? 0;
    }
    a.opps.add(c.opp);
  }
  return a;
}

function zero(): DecisionStats {
  return {
    turns: 0,
    moves: 0,
    statusMoves: 0,
    setupMoves: 0,
    combos: 0,
    switches: 0,
    items: 0,
    rests: 0,
    calls: 0,
    greedySame: 0,
    masherSame: 0,
    compared: 0,
  };
}

const VARIANTS = ['masher', 'masher+5', 'masher+10', 'first', 't2', 't2+5', 't2+10', 't4'];

function byOpp(cells: readonly Cell[]): Map<string, Map<string, Cell>> {
  const m = new Map<string, Map<string, Cell>>();
  for (const c of cells) {
    const x = m.get(c.opp) ?? new Map<string, Cell>();
    x.set(c.variant, c);
    m.set(c.opp, x);
  }
  return m;
}

const wr = (c: Cell | undefined) => (c ? rate(c.wins, c.games) : Number.NaN);

// ---- §1 ----------------------------------------------------------------------------------------

function section1(data: Data): string {
  const cells = cellsOf(data, 'skill-');
  const out: string[] = ['## 1. Skill gap by battle category (Normal)', ''];
  out.push(
    'Win rate of each player arm at par (the player ace level with the foe ace) and over-levelled. Same teams and seeds for every arm. **Gap** = tier 4 − masher at par.',
    '',
  );
  const rows: (string | number)[][] = [];
  for (const cat of CAT_ORDER) {
    const cs = cells.filter((c) => c.cat === cat);
    if (!cs.length) continue;
    const by = (v: string) => agg(cs.filter((c) => c.variant === v));
    const r = VARIANTS.map((v) => {
      const a = by(v);
      return rate(a.wins, a.games);
    });
    const m = by('masher');
    rows.push([
      CATEGORY_LABEL[cat],
      m.opps.size,
      m.games,
      ...r.map(pct),
      `${Math.round(((r[7] as number) - (r[0] as number)) * 100)} pts`,
    ]);
  }
  const eg = Object.entries(data).find(([k]) => k === 'endgame')?.[1]?.data as
    | { facilities: EndgameCell[]; trials: EndgameCell[]; crown: EndgameCell[] }
    | undefined;
  if (eg) {
    for (const [cat, list] of [
      ['facility', eg.facilities],
      ['trial', eg.trials],
      ['crown', eg.crown],
    ] as const) {
      const r = (arm: string) => {
        const xs = list.filter((c) => c.arm === arm);
        return rate(
          xs.reduce((s, c) => s + c.wins, 0),
          xs.reduce((s, c) => s + c.games, 0),
        );
      };
      const ms = list.filter((c) => c.arm === 'masher');
      rows.push([
        CATEGORY_LABEL[cat],
        new Set(ms.map((c) => c.id)).size,
        ms.reduce((s, c) => s + c.games, 0),
        pct(r('masher')),
        'n/a',
        'n/a',
        pct(r('first')),
        pct(r('t2')),
        'n/a',
        'n/a',
        pct(r('t4')),
        `${Math.round((r('t4') - r('masher')) * 100)} pts`,
      ]);
    }
  }
  out.push(
    table(
      [
        'Category',
        'Opponents',
        'Battles per arm',
        'Masher',
        'Masher +5',
        'Masher +10',
        'First-move masher',
        'Tier 2',
        'Tier 2 +5',
        'Tier 2 +10',
        'Tier 4',
        'Gap',
      ],
      rows,
    ),
  );
  out.push('', 'Endgame venues fix both sides’ levels, so over-levelling does not apply there (n/a).', '');

  // By region for the bosses.
  out.push('### Bosses by region (masher / tier 2 / tier 4 at par)', '');
  const regions = [...new Set(cells.map((c) => c.k))].sort((a, b) => a - b);
  const rr: (string | number)[][] = [];
  for (const cat of ['hallLeader', 'rival', 'factionLeader', 'council', 'champion']) {
    const row: (string | number)[] = [CATEGORY_LABEL[cat as keyof typeof CATEGORY_LABEL]];
    for (const k of regions) {
      const cs = cells.filter((c) => c.cat === cat && c.k === k);
      if (!cs.length) {
        row.push('–');
        continue;
      }
      const f = (v: string) => {
        const a = agg(cs.filter((c) => c.variant === v));
        return pct(rate(a.wins, a.games));
      };
      row.push(`${f('masher')} / ${f('t2')} / ${f('t4')}`);
    }
    rr.push(row);
  }
  out.push(table(['Category', ...regions.map((k) => `k ${k}`)], rr), '');

  // Mashers winning and walls.
  const opp = byOpp(cells);
  const easy: (string | number)[][] = [];
  const walls: (string | number)[][] = [];
  const flat: (string | number)[][] = [];
  for (const [, m] of opp) {
    const any = [...m.values()][0] as Cell;
    if (!BOSS.has(any.cat as string)) continue;
    const ma = wr(m.get('masher'));
    const t2 = wr(m.get('t2'));
    const t4 = wr(m.get('t4'));
    const label = `${CATEGORY_LABEL[any.cat as keyof typeof CATEGORY_LABEL]}: ${any.label} (k ${any.k})`;
    if (ma >= 0.5) easy.push([label, pct(ma), pct(t2), pct(t4), m.get('masher')?.games ?? 0]);
    if (t4 < 0.34) walls.push([label, pct(ma), pct(t2), pct(t4), pct(wr(m.get('t2+10')))]);
    if (Math.abs(t4 - ma) <= 0.17) flat.push([label, pct(ma), pct(t4)]);
  }
  out.push(`### Bosses the masher wins at par (≥ 50%): ${easy.length}`, '');
  if (easy.length) out.push(table(['Battle', 'Masher', 'Tier 2', 'Tier 4', 'Runs'], easy), '');
  out.push(`### Walls: bosses tier 4 wins under a third of the time at par: ${walls.length}`, '');
  if (walls.length) out.push(table(['Battle', 'Masher', 'Tier 2', 'Tier 4', 'Tier 2 +10'], walls), '');
  out.push(`### Bosses where skill barely matters (|tier 4 − masher| ≤ 17 pts at par): ${flat.length}`, '');
  if (flat.length) out.push(table(['Battle', 'Masher', 'Tier 4'], flat), '');

  if (eg) {
    out.push('### Endgame venues', '');
    const rows2: (string | number)[][] = [];
    for (const list of [eg.facilities, eg.trials, eg.crown]) {
      const ids = [...new Set(list.map((c) => c.id))];
      for (const id of ids) {
        const xs = list.filter((c) => c.id === id);
        const f = (arm: string) => {
          const c = xs.find((x) => x.arm === arm);
          return c ? pct(rate(c.wins, c.games)) : '–';
        };
        const c4 = xs.find((x) => x.arm === 't4');
        rows2.push([
          xs[0]?.label ?? id,
          xs[0]?.games ?? 0,
          `${xs[0]?.levels[0]} vs ${xs[0]?.levels[1]}`,
          f('masher'),
          f('first'),
          f('t2'),
          f('t4'),
          c4 ? num(c4.turns / Math.max(1, c4.games)) : '–',
        ]);
      }
    }
    out.push(
      table(
        ['Venue', 'Battles', 'Levels', 'Masher', 'First-move masher', 'Tier 2', 'Tier 4', 'Turns (tier 4)'],
        rows2,
      ),
      '',
    );
  }
  return out.join('\n');
}

// ---- §2 ----------------------------------------------------------------------------------------

function section2(data: Data): string {
  const out: string[] = ['## 2. Grind as a substitute for skill', ''];
  const sweep = Object.entries(data)
    .filter(([k]) => k.startsWith('sweep-'))
    .flatMap(([, v]) => v.data as SweepRow[]);
  if (sweep.length) {
    out.push(
      'Levels over par at which the masher (no thought at all) wins half (d50) and four in five (d80) of its battles. Swept 0, 2, 4, 6, 8, 10, 12, 15, 18, 21, 25, 30, 40.',
      '',
    );
    const rows: (string | number)[][] = [];
    for (const cat of ['hallLeader', 'rival', 'factionLeader', 'champion']) {
      const xs = sweep.filter((s) => s.cat === cat);
      if (!xs.length) continue;
      // Not reached within the sweep counts as above it, so the median is over every battle.
      const d = (key: 'd50' | 'd80') =>
        xs.map((s) => s[key] ?? Number.POSITIVE_INFINITY).sort((a, b) => a - b);
      const med = (a: number[]) => {
        const m = a.length ? (a[Math.floor((a.length - 1) / 2)] as number) : Number.NaN;
        return m === Number.POSITIVE_INFINITY ? '> 40' : num(m, 0);
      };
      const d50 = d('d50');
      const d80 = d('d80');
      rows.push([
        CATEGORY_LABEL[cat as keyof typeof CATEGORY_LABEL],
        xs.length,
        med(d50),
        med(d80),
        xs.filter((s) => s.d50 === 0).length,
        xs.filter((s) => s.d50 !== null && s.d50 <= 5).length,
        xs.filter((s) => s.d50 !== null && s.d50 <= 10).length,
        xs.filter((s) => s.d80 === null).length,
      ]);
    }
    out.push(
      table(
        [
          'Category',
          'Battles',
          'Median d50',
          'Median d80',
          'Masher wins at par (d50 = 0)',
          'd50 ≤ 5',
          'd50 ≤ 10',
          'No d80 within +40',
        ],
        rows,
      ),
      '',
    );
    out.push('### Per battle (d50 / d80)', '');
    const per: (string | number)[][] = sweep
      .filter((s) => s.cat === 'hallLeader' || s.cat === 'champion' || s.cat === 'factionLeader')
      .map((s) => [`${s.label} (k ${s.k})`, s.d50 ?? '> 40', s.d80 ?? '> 40']);
    out.push(table(['Battle', 'd50', 'd80'], per), '');
  }
  const xp = data.xp?.data as NaturalRun[] | undefined;
  if (xp) {
    out.push(
      '### The natural route: level at each hall door (Smart player, trainers plus two wild battles each, no grinding)',
      '',
      'Gap = party ace − hall leader ace, mean over runs. Positive: the player arrives over-levelled.',
      '',
    );
    const ks = [...new Set(xp.map((r) => r.k))].sort((a, b) => a - b);
    const rows: (string | number)[][] = [];
    for (const k of ks) {
      const rs = xp.filter((r) => r.k === k);
      const halls = rs[0]?.checkpoints.filter((c) => c.cat === 'hallLeader').length ?? 0;
      const gaps: string[] = [];
      for (let h = 0; h < halls; h++) {
        const g = rs.map((r) => {
          const c = r.checkpoints.filter((x) => x.cat === 'hallLeader')[h];
          return c ? c.partyAce - c.foeAce : 0;
        });
        gaps.push(num(g.reduce((a, b) => a + b, 0) / g.length, 1));
      }
      const champ = rs.map((r) => r.checkpoints.find((c) => c.cat === 'champion'));
      const cg = champ.filter((c) => c !== undefined).map((c) => c.partyAce - c.foeAce);
      const first = rs.map((r) => r.checkpoints.find((c) => c.cat === 'council'));
      const fg = first.filter((c) => c !== undefined).map((c) => c.partyAce - c.foeAce);
      const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : Number.NaN);
      rows.push([
        `k ${k} ${rs[0]?.region}`,
        rs.length,
        num(mean(rs.map((r) => r.startLevel)), 0),
        num(mean(rs.map((r) => r.trainers)), 0),
        num(mean(rs.map((r) => r.wildBattles)), 0),
        gaps.join(', '),
        num(mean(fg), 1),
        num(mean(cg), 1),
        num(mean(rs.map((r) => r.losses)), 1),
        num(mean(rs.map((r) => r.skipped)), 1),
      ]);
    }
    out.push(
      table(
        [
          'Region',
          'Runs',
          'Start level',
          'Trainers fought',
          'Wild battles',
          'Gap at hall 1, 2, …',
          'Gap at council 1',
          'Gap at champion',
          'Losses',
          'Skipped',
        ],
        rows,
      ),
      '',
    );
  }
  if (xp && sweep.length) {
    out.push(
      '### The masher at the level the natural route delivers',
      '',
      'For each boss of the sweep, the mean natural-route gap at its door (party ace − boss ace, rounded down) and the masher’s win rate at the largest swept offset not above it. “≥ 80%” = the sweep stopped earlier because the masher already won 80%.',
      '',
    );
    const rows: (string | number)[][] = [];
    for (const cat of ['hallLeader', 'champion'] as const) {
      let n = 0;
      let at50 = 0;
      let at80 = 0;
      const gaps: number[] = [];
      for (const sw of sweep.filter((x) => x.cat === cat)) {
        const id = sw.opp.slice(sw.opp.indexOf(':') + 1);
        const cps = xp.flatMap((r) => r.checkpoints.filter((c) => c.what === id));
        if (!cps.length) continue;
        const gap = Math.floor(cps.reduce((a, c) => a + c.partyAce - c.foeAce, 0) / cps.length);
        gaps.push(gap);
        const reached = sw.curve.filter(([d]) => d <= gap);
        const last = reached[reached.length - 1];
        const stoppedEarly =
          sw.curve.length > 0 && (sw.curve[sw.curve.length - 1] as [number, number])[1] >= 0.8;
        const r = last ? last[1] : 0;
        const beyond = stoppedEarly && last === sw.curve[sw.curve.length - 1];
        n++;
        if (r >= 0.5 || beyond) at50++;
        if (r >= 0.8 || beyond) at80++;
      }
      gaps.sort((a, b) => a - b);
      rows.push([
        CATEGORY_LABEL[cat],
        n,
        gaps.length ? (gaps[Math.floor((gaps.length - 1) / 2)] as number) : '–',
        `${at50} (${pct(at50 / Math.max(1, n))})`,
        `${at80} (${pct(at80 / Math.max(1, n))})`,
      ]);
    }
    out.push(
      table(
        [
          'Category',
          'Battles',
          'Median natural gap (levels)',
          'Masher ≥ 50% at that level',
          'Masher ≥ 80% at that level',
        ],
        rows,
      ),
      '',
    );
  }
  const st = data.static?.data as { grass: RouteGrass[] } | undefined;
  if (st) {
    out.push('### Wild battles a route forces', '');
    const regions = [...new Set(st.grass.map((g) => g.region))];
    const rows = regions.map((r) => {
      const gs = st.grass.filter((g) => g.region === r);
      return [
        r,
        gs.length,
        num(gs.reduce((s, g) => s + g.grassTiles, 0) / gs.length, 0),
        gs.filter((g) => g.grassMin === 0).length,
        num(
          gs.reduce((s, g) => s + g.battlesMin, 0),
          1,
        ),
        num(
          gs.reduce((s, g) => s + g.battlesShortest, 0),
          1,
        ),
      ];
    });
    out.push(
      table(
        [
          'Region',
          'Areas with grass',
          'Grass tiles per area',
          'Areas crossable with no grass',
          'Forced wild battles (least-grass path, whole region)',
          'Expected wild battles (shortest path, whole region)',
        ],
        rows,
      ),
      '',
    );
  }
  return out.join('\n');
}

// ---- §3 ----------------------------------------------------------------------------------------

function section3(data: Data): string {
  const cells = cellsOf(data, 'skill-');
  const out: string[] = ['## 3. Decision density', ''];
  out.push(
    'From the tier-4 player at par (Normal). **Obvious** = the tier-4 choice equals the greedy best-damage action; **masher-same** = it equals the masher’s strongest-power move. Per battle: actions by the player. **One-hit KOs** = knock-outs (both sides) from a single damaging hit. **Decided by turn 2** = the winner led on remaining HP from the end of turn 2 to the end.',
    '',
  );
  const rows: (string | number)[][] = [];
  for (const cat of CAT_ORDER) {
    const a = agg(cells.filter((c) => c.cat === cat && c.variant === 't4'));
    if (!a.games) continue;
    const g = a.games;
    const s = a.stats;
    rows.push([
      CATEGORY_LABEL[cat],
      g,
      num(a.turns / g),
      pct(s.greedySame / Math.max(1, s.compared)),
      pct(s.masherSame / Math.max(1, s.compared)),
      num(s.switches / g, 2),
      num(s.calls / g, 2),
      num(s.combos / g, 2),
      num(s.statusMoves / g, 2),
      num(s.setupMoves / g, 2),
      num(s.items / g, 2),
      pct(a.oneHitKos / Math.max(1, a.kos)),
      pct(a.decidedBy2 / Math.max(1, a.decidedGames)),
      num(a.decidedAtSum / Math.max(1, a.decidedGames), 1),
    ]);
  }
  out.push(
    table(
      [
        'Category',
        'Battles',
        'Turns',
        'Obvious',
        'Masher-same',
        'Switches',
        'Calls',
        'Combos',
        'Status moves',
        'Setup moves',
        'Items',
        'One-hit KOs',
        'Decided by turn 2',
        'Mean turn decided',
      ],
      rows,
    ),
    '',
  );
  // Masher turns too.
  const mrows: (string | number)[][] = [];
  for (const cat of CAT_ORDER) {
    const a = agg(cells.filter((c) => c.cat === cat && c.variant === 'masher'));
    if (!a.games) continue;
    mrows.push([
      CATEGORY_LABEL[cat],
      num(a.turns / a.games),
      pct(a.oneHitKos / Math.max(1, a.kos)),
      pct(a.decidedBy2 / Math.max(1, a.decidedGames)),
    ]);
  }
  out.push(
    '### The masher’s battles',
    '',
    table(['Category', 'Turns', 'One-hit KOs', 'Decided by turn 2'], mrows),
    '',
  );

  const abl = cellsOf(data, 'ablation-');
  if (abl.length) {
    out.push(
      '### What each tool is worth: tier 4 with one tool taken away (paired seeds, par, Normal)',
      '',
      '`noSwitch` and `noStatus` replace a voluntary switch or a status move with the greedy best-damage action; `noCalls`, `noItems`, `noCombos` remove them from the battle.',
      '',
    );
    const vs = ['t4', 't4/noSwitch', 't4/noStatus', 't4/noCalls', 't4/noItems', 't4/noCombos'];
    const rows2: (string | number)[][] = [];
    for (const cat of ['hallLeader', 'rival', 'factionLeader', 'champion']) {
      const cs = abl.filter((c) => c.cat === cat);
      if (!cs.length) continue;
      const base = agg(cs.filter((c) => c.variant === 't4'));
      const b = rate(base.wins, base.games);
      rows2.push([
        CATEGORY_LABEL[cat as keyof typeof CATEGORY_LABEL],
        base.games,
        pct(b),
        ...vs.slice(1).map((v) => {
          const a = agg(cs.filter((c) => c.variant === v));
          const r = rate(a.wins, a.games);
          return `${pct(r)} (${r - b >= 0 ? '+' : ''}${Math.round((r - b) * 100)})`;
        }),
      ]);
      // How often the tool was used by the full tier 4 per battle.
    }
    out.push(
      table(
        [
          'Category',
          'Battles',
          'Tier 4',
          'No switches',
          'No status moves',
          'No Calls',
          'No items',
          'No combos',
        ],
        rows2,
      ),
      '',
    );
    // Outcome changes: paired battles flipped.
    const flips: (string | number)[][] = [];
    const om = byOpp(abl);
    const totals = new Map<string, { flipped: number; games: number }>();
    for (const [, m] of om) {
      const base = m.get('t4');
      if (!base) continue;
      for (const v of vs.slice(1)) {
        const c = m.get(v);
        if (!c) continue;
        const t = totals.get(v) ?? { flipped: 0, games: 0 };
        // Win-count difference per opponent: a lower bound on the battles flipped.
        t.flipped += Math.abs(c.wins - base.wins);
        t.games += base.games;
        totals.set(v, t);
      }
    }
    for (const [v, t] of totals) flips.push([v, t.games, t.flipped, pct(t.flipped / Math.max(1, t.games))]);
    out.push(
      'Battles whose result changed (lower bound: the per-opponent difference in wins over paired seeds):',
      '',
      table(['Ablation', 'Battles', 'Results changed', 'Share'], flips),
      '',
    );
  }
  return out.join('\n');
}

// ---- §4, §5 ------------------------------------------------------------------------------------

function section45(data: Data): string {
  const st = data.static?.data as { repetition: RepetitionReport; archetypes: BossArchetype[] } | undefined;
  if (!st) return '';
  const r = st.repetition;
  const out: string[] = ['## 4. Repetition', ''];
  out.push(
    table(
      ['Measure', 'Value'],
      [
        ['Trainers (all regions, all roles)', r.trainers],
        ['Trainers with 2+ Kindrels', r.multi],
        [
          '… with a near-identical team (family overlap ≥ 50%) in the same region',
          `${r.nearSameRegion} (${pct(r.nearSameRegion / r.multi)})`,
        ],
        [
          '… with a near-identical team in another region',
          `${r.nearOtherRegion} (${pct(r.nearOtherRegion / r.multi)})`,
        ],
        [
          '… with exactly the same families as another trainer',
          `${r.exactDuplicate} (${pct(r.exactDuplicate / r.multi)})`,
        ],
        ['… fielding a mono-type team', `${r.monoType} (${pct(r.monoType / r.multi)})`],
        [
          'Distinct families fielded by trainers / non-legendary families',
          `${r.distinctFamilies} / ${r.catalogFamilies}`,
        ],
        ['Distinct AI plans (tier × profile)', r.plans.length],
        ['Dialogue lines (intro, defeat, after) / distinct', `${r.lines} / ${r.distinctLines}`],
        ['Lines said by 2+ trainers', r.linesShared],
      ],
    ),
    '',
  );
  out.push('### Most-fielded families', '', table(['Family', 'Trainers'], r.topFamilies), '');
  out.push(
    '### By region',
    '',
    table(
      ['Region', 'Trainers', 'Most common team type', 'Share', 'Distinct families'],
      r.byRegion.map((x) => [x.region, x.trainers, x.topCore, pct(x.topCoreShare), x.distinctFamilies]),
    ),
    '',
  );
  out.push('### AI plans (tier / profile)', '', table(['Plan', 'Trainers'], r.plans.slice(0, 15)), '');
  out.push(
    '### Most reused lines',
    '',
    table(
      ['Line', 'Trainers'],
      r.reusedLines.map(([l, n]) => [`“${l}”`, n]),
    ),
    '',
  );

  out.push('## 5. Variety of strategy (boss teams)', '');
  out.push(
    'Each boss team as the game builds it on Normal. A plan tag counts when at least a third of the members carry it (at least two; stall needs half, since a heal move is common kit); doubles counts by format. **Plain offence** = no tag.',
    '',
  );
  const roles = ['hallMaster', 'rival', 'factionLeader', 'councillor', 'champion'];
  const tags = [
    'weather',
    'terrain',
    'hazards',
    'setup',
    'stall',
    'doubles',
    'speedControl',
    'status',
    'disruption',
    'plainOffence',
  ];
  const rows = roles.map((role) => {
    const xs = st.archetypes.filter((a) => a.role === role);
    return [
      role,
      xs.length,
      ...tags.map((t) => xs.filter((a) => a.plan.includes(t as never)).length),
      new Set(xs.map((a) => a.plan.join('+'))).size,
    ];
  });
  out.push(table(['Role', 'Teams', ...tags, 'Distinct plans'], rows), '');
  const plans = new Map<string, number>();
  for (const a of st.archetypes) plans.set(a.plan.join(' + '), (plans.get(a.plan.join(' + ')) ?? 0) + 1);
  out.push(
    '### Plans by frequency',
    '',
    table(
      ['Plan', 'Teams'],
      [...plans].sort((a, b) => b[1] - a[1]),
    ),
    '',
  );
  // Does the boss play its plan? Foe actions in the tier-4 battles.
  const cells = cellsOf(data, 'skill-').filter((c) => c.variant === 't4' && BOSS.has(c.cat as string));
  if (cells.length) {
    const rows2 = ['hallLeader', 'rival', 'factionLeader', 'council', 'champion'].map((cat) => {
      const a = agg(cells.filter((c) => c.cat === cat));
      const g = Math.max(1, a.games);
      return [
        CATEGORY_LABEL[cat as keyof typeof CATEGORY_LABEL],
        a.games,
        num(a.foeStats.statusMoves / g, 2),
        num(a.foeStats.setupMoves / g, 2),
        num(a.foeStats.switches / g, 2),
        num(a.foeStats.calls / g, 2),
        num(a.foeStats.combos / g, 2),
        pct(a.foeStats.statusMoves / Math.max(1, a.foeStats.moves + a.foeStats.combos)),
      ];
    });
    out.push(
      '### What the bosses actually do (foe actions per battle, against the tier-4 player)',
      '',
      table(
        [
          'Category',
          'Battles',
          'Status moves',
          'Setup moves',
          'Switches',
          'Calls',
          'Combos',
          'Status share of moves',
        ],
        rows2,
      ),
      '',
    );
  }
  return out.join('\n');
}

// ---- §6 ----------------------------------------------------------------------------------------

function section6(data: Data): string {
  const out: string[] = ['## 6. Difficulty settings', ''];
  const normal = cellsOf(data, 'skill-').filter((c) =>
    ['hallLeader', 'rival', 'factionLeader', 'champion'].includes(c.cat as string),
  );
  const diff = cellsOf(data, 'difficulty-');
  if (!diff.length) return '';
  out.push(
    'The player stays at the Normal par; the foe is built on each difficulty (its levels, AI tier and kit). Normal comes from §1.',
    '',
  );
  const rows: (string | number)[][] = [];
  for (const d of ['casual', 'normal', 'hard', 'master']) {
    for (const cat of ['hallLeader', 'rival', 'factionLeader', 'champion']) {
      const cs = (d === 'normal' ? normal : diff.filter((c) => c.difficulty === d)).filter(
        (c) => c.cat === cat,
      );
      if (!cs.length) continue;
      const f = (v: string) => {
        const a = agg(cs.filter((c) => c.variant === v));
        return rate(a.wins, a.games);
      };
      const t = agg(cs.filter((c) => c.variant === 't4'));
      const lv = cs.find((c) => c.variant === 't4')?.levels ?? [0, 0];
      const tier =
        Math.round(
          (cs.filter((c) => c.variant === 't4').reduce((s, c) => s + c.foeTier, 0) /
            Math.max(1, cs.filter((c) => c.variant === 't4').length)) *
            10,
        ) / 10;
      rows.push([
        d,
        CATEGORY_LABEL[cat as keyof typeof CATEGORY_LABEL],
        t.games,
        pct(f('masher')),
        pct(f('masher+10')),
        pct(f('t2')),
        pct(f('t4')),
        `${Math.round((f('t4') - f('masher')) * 100)} pts`,
        tier,
        num(t.turns / Math.max(1, t.games)),
        `${lv[0]} vs ${lv[1]}`,
      ]);
    }
  }
  out.push(
    table(
      [
        'Difficulty',
        'Category',
        'Battles',
        'Masher',
        'Masher +10',
        'Tier 2',
        'Tier 4',
        'Gap',
        'Foe AI tier (mean)',
        'Turns (tier 4)',
        'Levels (last run)',
      ],
      rows,
    ),
    '',
  );
  return out.join('\n');
}

export function renderResults(data: Data): string {
  const scales = [...new Set(Object.values(data).map((d) => d.scale))].join(', ');
  return [
    '# Skill audit: generated tables',
    '',
    `Generated by \`node tools/skill-audit/run.mjs render\` from planning/skill-audit/data/*.json (scale: ${scales}); do not edit by hand. The findings are in REPORT.md.`,
    '',
    section1(data),
    section2(data),
    section3(data),
    section45(data),
    section6(data),
  ].join('\n');
}
