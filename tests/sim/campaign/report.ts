/**
 * The campaign report format: a stable JSON file for diffs and tools, and a Markdown table
 * for reviewers. Rates are per mille and means have two decimals, so reports diff cleanly.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fnv1a32, hex32 } from '../../../src/engine/rng';
import type { CampaignResult, CampaignRow } from './campaign';

export const REPORT_FORMAT = 'kindrels-campaign-report';
export const REPORT_VERSION = 1;

export interface ReportRow {
  region: string;
  visit: number;
  persona: string;
  difficulty: string;
  runs: number;
  winPermille: number;
  attemptsMean: number;
  levelAtHallMean: number;
  turnsPerAttemptMean: number;
  faults: number;
}

export interface CampaignReport {
  format: typeof REPORT_FORMAT;
  version: number;
  model: string;
  baseSeed: number;
  runsPerScenario: number;
  rows: ReportRow[];
  faults: CampaignResult['faults'];
  /** FNV-1a of the rows: the same seed and model must give the same hash. */
  hash: string;
}

const mean2 = (sum: number, n: number) => (n ? Math.round((sum * 100) / n) / 100 : 0);

function toRow(r: CampaignRow): ReportRow {
  return {
    region: r.regionId,
    visit: r.visitIndex,
    persona: r.persona,
    difficulty: r.difficulty,
    runs: r.runs,
    winPermille: r.runs ? Math.round((r.wins * 1000) / r.runs) : 0,
    attemptsMean: mean2(r.attempts, r.runs),
    levelAtHallMean: mean2(r.levelAtHall, r.runs),
    turnsPerAttemptMean: mean2(r.turns, r.attempts),
    faults: r.faults,
  };
}

export function buildReport(result: CampaignResult): CampaignReport {
  const rows = result.rows.map(toRow);
  return {
    format: REPORT_FORMAT,
    version: REPORT_VERSION,
    model: result.model,
    baseSeed: result.baseSeed,
    runsPerScenario: result.runsPerScenario,
    rows,
    faults: result.faults,
    hash: hex32(fnv1a32(JSON.stringify(rows))),
  };
}

export function reportJson(report: CampaignReport): string {
  return `${JSON.stringify(report, null, 2)}\n`;
}

export function reportMarkdown(report: CampaignReport): string {
  const head = [
    `# Campaign simulation: ${report.model}`,
    '',
    `Seed ${report.baseSeed}, ${report.runsPerScenario} runs per scenario, hash \`${report.hash}\`.`,
    '',
    '| Region | Visit | Persona | Difficulty | Runs | Win % | Attempts | Level at hall | Turns per attempt | Faults |',
    '|---|---:|---|---|---:|---:|---:|---:|---:|---:|',
  ];
  const rows = report.rows.map(
    (r) =>
      `| ${r.region} | ${r.visit} | ${r.persona} | ${r.difficulty} | ${r.runs} | ${(r.winPermille / 10).toFixed(1)} | ` +
      `${r.attemptsMean.toFixed(2)} | ${r.levelAtHallMean.toFixed(2)} | ${r.turnsPerAttemptMean.toFixed(2)} | ${r.faults} |`,
  );
  const faults = report.faults.length
    ? [
        '',
        `## Faults (${report.faults.length})`,
        '',
        ...report.faults
          .slice(0, 50)
          .map(
            (f) =>
              `- ${f.scenario.regionId}/${f.scenario.visitIndex}/${f.scenario.persona}/${f.scenario.difficulty} seed ${f.seed}: ${f.outcome} (${f.message})`,
          ),
      ]
    : [];
  return `${[...head, ...rows, ...faults].join('\n')}\n`;
}

/** Writes `<name>.json` and `<name>.md` into `dir`; returns the two paths. */
export function writeReport(dir: string, name: string, report: CampaignReport): [string, string] {
  mkdirSync(dir, { recursive: true });
  const json = join(dir, `${name}.json`);
  const md = join(dir, `${name}.md`);
  writeFileSync(json, reportJson(report));
  writeFileSync(md, reportMarkdown(report));
  return [json, md];
}
