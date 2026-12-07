/**
 * The area compile step (world-regions draft §3.2): finds `*.area.ts` modules, compiles each
 * `AREA` export, checks the links between all of them and, given an output folder, writes one
 * JSON file per area plus `manifest.json` (every area's size and the tile keys it uses).
 * Run through `cli.mjs`, which loads TypeScript with Vite's module runner.
 */
import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { AreaId, RegionId } from '../../src/contracts/ids';
import {
  type AreaSource,
  areaToJson,
  type CompiledArea,
  compileArea,
  type FormatIssue,
  formatIssue,
} from '../../src/engine/world/format';
import { checkLinks, formatValidationIssue } from '../../src/engine/world/validate';

/** Where area sources live: region content and the engine fixtures. */
export const DEFAULT_ROOTS = ['content', 'src/game/world/fixtures'];

export function findAreaFiles(roots: readonly string[], cwd = process.cwd()): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    let names: string[];
    try {
      names = readdirSync(dir);
    } catch {
      return;
    }
    for (const name of names.sort()) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name.endsWith('.area.ts')) out.push(path);
    }
  };
  for (const r of roots) walk(resolve(cwd, r));
  return out;
}

export interface CompileReport {
  areas: Map<AreaId, { area: CompiledArea; file: string }>;
  /** Format and link problems, one line each. */
  problems: string[];
}

export async function compileAreaFiles(
  files: readonly string[],
  cwd = process.cwd(),
): Promise<CompileReport> {
  const areas = new Map<AreaId, { area: CompiledArea; file: string }>();
  const problems: string[] = [];
  for (const file of files) {
    const rel = relative(cwd, file);
    const mod = (await import(/* @vite-ignore */ pathToFileURL(file).href)) as { AREA?: AreaSource };
    if (!mod.AREA) {
      problems.push(`${rel}: exports no AREA`);
      continue;
    }
    const { area, issues } = compileArea(mod.AREA);
    problems.push(...issues.map((i: FormatIssue) => `${rel}: ${formatIssue(i)}`));
    if (!area) continue;
    if (areas.has(area.meta.id)) {
      problems.push(`${rel}: area "${area.meta.id}" is also defined in ${areas.get(area.meta.id)?.file}`);
      continue;
    }
    areas.set(area.meta.id, { area, file: rel });
  }
  // Links between every compiled area, grouped by region.
  const all = new Map([...areas].map(([id, v]) => [id, v.area]));
  const byRegion = new Map<string, CompiledArea[]>();
  for (const a of all.values()) byRegion.set(a.meta.regionId, [...(byRegion.get(a.meta.regionId) ?? []), a]);
  for (const [regionId, own] of byRegion)
    problems.push(...checkLinks(regionId as RegionId, own, all).map(formatValidationIssue));
  return { areas, problems };
}

export function writeCompiled(report: CompileReport, outDir: string): void {
  mkdirSync(outDir, { recursive: true });
  const manifest: Record<string, { file: string; width: number; height: number; tiles: readonly string[] }> =
    {};
  for (const [id, { area, file }] of report.areas) {
    writeFileSync(join(outDir, `${id}.json`), `${JSON.stringify(areaToJson(area))}\n`);
    manifest[id] = { file, width: area.width, height: area.height, tiles: area.manifest };
  }
  writeFileSync(join(outDir, 'manifest.json'), `${JSON.stringify({ areas: manifest }, null, 2)}\n`);
}

/** The command: compile, report, optionally write; returns the exit code. */
export async function main(argv: readonly string[]): Promise<number> {
  let outDir: string | undefined;
  const roots: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i] ?? '';
    if (a === '--out') outDir = argv[++i];
    else if (!a.startsWith('--')) roots.push(a);
  }
  const files = findAreaFiles(roots.length > 0 ? roots : DEFAULT_ROOTS);
  const report = await compileAreaFiles(files);
  for (const p of report.problems) console.error(p);
  if (outDir && report.problems.length === 0) writeCompiled(report, outDir);
  console.log(
    `compile-areas: ${report.areas.size} of ${files.length} area(s) compiled, ${report.problems.length} problem(s)` +
      (outDir && report.problems.length === 0 ? `, written to ${outDir}` : ''),
  );
  return report.problems.length === 0 ? 0 : 1;
}
