/**
 * Early wild levels (track FIX-MOVEMENT, item 4; speedrun-starwell: "a Lv6 wild against a Lv4
 * party in the starter scrub"). A measurement, not a rule: for every region visited first
 * (k = 0), the walking habitats reachable before the first hall, nearest to the region's
 * arrival town first (in area hops), with each habitat's level range against the first
 * partners' level (`STARTER_LVL`, 5).
 *
 * Levels are `levelAt(bandFor(k), relLevel)`: the band table is a FROZEN contract
 * (src/contracts/bands.ts) and every `relLevel` lives in a region's own habitat file, so there is
 * no engine-wide offset table to tune; the numbers are reported per region.
 *
 * `WRITE_LEVELS=1 npx vitest run tests/sim/world/early-levels.test.ts` also writes the report,
 * planning/fix-movement/ENCOUNTER-LEVELS.md.
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import { type AreaId, REGION_IDS, type RegionId } from '../../../src/contracts/ids';
import type { CompiledArea } from '../../../src/engine/world/format';
import { inRect } from '../../../src/engine/world/format';
import { floodFill } from '../../../src/engine/world/validate/reach';
import { regionPacks } from '../../../src/game/campaign/regions';
import { allAreas } from './allAreas';
import { STARTER_LVL } from './earlyCounters';

const K = 0;

interface HabitatRow {
  habitatId: string;
  areaId: string;
  areaName: string;
  hops: number;
  lo: number;
  hi: number;
  /** The chance a wild here rolls above the starter level (slot weights, uniform per-mille draw). */
  aboveShare: number;
  forms: string[];
}

interface RegionRow {
  regionId: RegionId;
  name: string;
  hubName: string;
  firstHops: number;
  first: HabitatRow[];
  all: HabitatRow[];
}

function measure(): RegionRow[] {
  const areas = allAreas();
  const band = bandFor(K);
  const out: RegionRow[] = [];
  for (const pack of regionPacks().values()) {
    const regionId = pack.id;
    const halls = new Set<string>(pack.halls.map((h) => h.areaId as string));
    for (const a of areas.values())
      if (a.meta.regionId === regionId && a.meta.kind === 'hall') halls.add(a.meta.id);
    const inRegion = (a: CompiledArea) => a.meta.regionId === regionId && !halls.has(a.meta.id);
    const hub = areas.get(pack.def.hubArea);
    if (!hub) throw new Error(`${regionId}: no hub area`);
    const walk = floodFill(
      { areaId: hub.meta.id as AreaId, x: hub.spawn.x, y: hub.spawn.y },
      areas,
      new Set(),
      inRegion,
    );
    // Area hops from the arrival town, over the areas the walk reaches.
    const hops = new Map<string, number>([[hub.meta.id, 0]]);
    const queue = [hub.meta.id as string];
    while (queue.length > 0) {
      const id = queue.shift() as string;
      const a = areas.get(id as AreaId);
      if (!a) continue;
      const next = [
        ...a.seams.map((s) => s.areaId as string),
        ...a.warps.map((w) => w.to.areaId as string),
        ...a.gates.map((g) => g.to.areaId as string),
      ];
      for (const n of next) {
        if (hops.has(n) || !(walk.get(n as AreaId)?.size ?? 0)) continue;
        hops.set(n, (hops.get(id) ?? 0) + 1);
        queue.push(n);
      }
    }
    const habitats = new Map(pack.habitats.map((h) => [h.id as string, h]));
    const rows: HabitatRow[] = [];
    for (const [areaId, d] of hops) {
      const a = areas.get(areaId as AreaId);
      const reached = walk.get(areaId as AreaId);
      if (!a || !reached) continue;
      for (const z of a.habitats) {
        const h = habitats.get(z.habitatId as string);
        if (h?.method !== 'walk') continue;
        let touched = false;
        for (const i of reached)
          if (inRect(z.rect, i % a.width, Math.floor(i / a.width))) {
            touched = true;
            break;
          }
        if (!touched || rows.some((r) => r.habitatId === h.id && r.areaId === areaId)) continue;
        const total = h.slots.reduce((s, x) => s + x.weight, 0);
        // `rollLevel` draws the per-mille position uniformly from [p0, p1].
        const aboveChance = (p0: number, p1: number) => {
          let n = 0;
          for (let p = p0; p <= p1; p++) if (levelAt(band, p) > STARTER_LVL) n++;
          return n / (p1 - p0 + 1);
        };
        const above = h.slots.reduce((s, x) => s + x.weight * aboveChance(x.relLevel[0], x.relLevel[1]), 0);
        rows.push({
          habitatId: h.id,
          areaId,
          areaName: a.meta.name,
          hops: d,
          lo: Math.min(...h.slots.map((x) => levelAt(band, x.relLevel[0]))),
          hi: Math.max(...h.slots.map((x) => levelAt(band, x.relLevel[1]))),
          aboveShare: total > 0 ? above / total : 0,
          forms: [...new Set(h.slots.map((x) => CONTENT.forms.get(x.formId)?.name ?? x.formId))],
        });
      }
    }
    rows.sort((a, b) => a.hops - b.hops || a.lo - b.lo || (a.habitatId < b.habitatId ? -1 : 1));
    const firstHops = rows[0]?.hops ?? -1;
    out.push({
      regionId,
      name: pack.def.name,
      hubName: hub.meta.name,
      firstHops,
      first: rows.filter((r) => r.hops === firstHops),
      all: rows,
    });
  }
  return out.sort((a, b) => (a.regionId < b.regionId ? -1 : 1));
}

const pct = (x: number) => `${Math.round(x * 100)}%`;

function render(rows: readonly RegionRow[]): string {
  const lines = [
    '# Early wild levels against the first partners (track FIX-MOVEMENT, item 4)',
    '',
    `Generated by \`WRITE_LEVELS=1 npx vitest run tests/sim/world/early-levels.test.ts\`. Do not edit by hand.`,
    '',
    `Region visited first (k = ${K}, band ${bandFor(K).lo}–${bandFor(K).hi}); first partners at Lv ${STARTER_LVL}.`,
    'Level = `levelAt(band, relLevel)`; the band table is a frozen contract and each `relLevel` is set in the',
    'region\'s own habitat file, so there is no engine-wide offset to tune. "Above Lv 5" is the chance that',
    'a wild met there is above the first partners (slot weights; `rollLevel` draws the position uniformly).',
    '',
    '## The first walking habitats of each region (nearest to the arrival town)',
    '',
    '| Region | Arrival town | Habitat | Area | Hops | Wild levels | Above Lv 5 |',
    '|---|---|---|---|---|---|---|',
  ];
  for (const r of rows)
    for (const h of r.first)
      lines.push(
        `| ${r.name} | ${r.hubName} | ${h.habitatId} | ${h.areaName} | ${h.hops} | ${h.lo}–${h.hi} | ${pct(h.aboveShare)} |`,
      );
  lines.push('', '## Every walking habitat reachable before the first hall', '');
  for (const r of rows) {
    lines.push(
      `### ${r.name}`,
      '',
      '| Habitat | Area | Hops | Wild levels | Above Lv 5 | Species |',
      '|---|---|---|---|---|---|',
    );
    for (const h of r.all)
      lines.push(
        `| ${h.habitatId} | ${h.areaName} | ${h.hops} | ${h.lo}–${h.hi} | ${pct(h.aboveShare)} | ${h.forms.join(', ')} |`,
      );
    lines.push('');
  }
  return `${lines.join('\n')}\n`;
}

const table = measure();
if (process.env.WRITE_LEVELS === '1')
  writeFileSync(resolve(process.cwd(), 'planning/fix-movement/ENCOUNTER-LEVELS.md'), render(table));

describe('early wild levels (measurement)', () => {
  it('finds walking habitats before the first hall in all eight regions', () => {
    expect(table.map((r) => r.regionId).sort()).toEqual([...REGION_IDS].sort());
    for (const r of table) {
      expect(r.first.length, r.regionId).toBeGreaterThan(0);
      for (const h of r.all) expect(h.lo, h.habitatId).toBeLessThanOrEqual(h.hi);
    }
  });

  it('measures the Starwell dunes the playtest met (Lv 3–6 at k = 0)', () => {
    const sw = table.find((r) => r.regionId === 'starwell');
    const dunes = sw?.all.find((h) => h.habitatId.includes('dune'));
    expect(dunes, 'a Starwell dune habitat').toBeDefined();
    expect(dunes?.hi).toBeGreaterThan(STARTER_LVL);
  });
});
