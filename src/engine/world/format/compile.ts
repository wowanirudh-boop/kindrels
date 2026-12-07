/**
 * The area compiler: `AreaSource` → `CompiledArea`. It reports every problem it finds as an
 * issue instead of throwing, so an author sees them all at once; an area with any issue of
 * severity 'error' yields no compiled data.
 */
import {
  type AreaId,
  CONTENT_ID_PATTERN,
  type FlagId,
  type HabitatId,
  type ItemId,
} from '../../../contracts/ids';
import type { AreaKind, AreaMeta } from '../../../contracts/world';
import { weatherTableProblems } from '../encounters/weather';
import type {
  CompiledArea,
  CompiledGate,
  CompiledHabitatZone,
  CompiledObject,
  CompiledSeam,
  CompiledWarp,
  TileInfo,
} from './compiled';
import { flagMask, isTileFlagName, MAX_ELEVATION, TILE_FLAGS } from './flags';
import type { AreaSource, Direction, LegendEntry, Rect } from './source';

export interface FormatIssue {
  code:
    | 'bad-id'
    | 'bad-legend'
    | 'empty-ground'
    | 'ragged-row'
    | 'unknown-char'
    | 'layer-size'
    | 'bad-elevation'
    | 'out-of-bounds'
    | 'duplicate-id'
    | 'missing-climate'
    | 'bad-seam'
    | 'blocked-exit'
    | 'bad-weather';
  areaId: string;
  message: string;
  at?: { x: number; y: number };
}

export interface CompileResult {
  area: CompiledArea | null;
  issues: FormatIssue[];
}

/** Area kinds that are outdoors or underground and so need a climate (AreaMeta). */
export const CLIMATE_REQUIRED_KINDS: readonly AreaKind[] = ['town', 'route', 'underground'];

/** Placeholder colour for a legend entry without one: a stable hash of its tile key. */
export function placeholderColor(key: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  // Mid-range channels so text and actors stay readable on top.
  const ch = (shift: number) => 0x40 + ((h >>> shift) & 0x7f);
  return (ch(0) << 16) | (ch(8) << 8) | ch(16);
}

const STEP: Record<Direction, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

export function compileArea(src: AreaSource): CompileResult {
  const issues: FormatIssue[] = [];
  const areaId = src.id;
  const issue = (code: FormatIssue['code'], message: string, at?: { x: number; y: number }) =>
    issues.push(at ? { code, areaId, message, at } : { code, areaId, message });

  if (!CONTENT_ID_PATTERN.test(src.id)) issue('bad-id', `area id "${src.id}" is not lower-case kebab case`);
  if (CLIMATE_REQUIRED_KINDS.includes(src.kind) && !src.climate)
    issue('missing-climate', `a ${src.kind} area needs a climate`);

  // Legend.
  const legend = new Map<string, LegendEntry>();
  for (const [ch, entry] of Object.entries(src.legend)) {
    if ([...ch].length !== 1) {
      issue('bad-legend', `legend key "${ch}" must be one character`);
      continue;
    }
    for (const f of entry.flags ?? [])
      if (!isTileFlagName(f)) issue('bad-legend', `legend "${ch}" has unknown flag "${f}"`);
    if (entry.elevation !== undefined && !validElevation(entry.elevation))
      issue('bad-legend', `legend "${ch}" elevation ${entry.elevation} is not 0..${MAX_ELEVATION}`);
    legend.set(ch, entry);
  }

  // Ground layer and size.
  const rows = src.ground.map((r) => [...r]);
  const height = rows.length;
  const width = rows[0]?.length ?? 0;
  if (height === 0 || width === 0) {
    issue('empty-ground', 'the ground layer is empty');
    return { area: null, issues };
  }
  rows.forEach((r, y) => {
    if (r.length !== width)
      issue('ragged-row', `row ${y} has ${r.length} tiles, expected ${width}`, { x: 0, y });
  });

  const tiles: TileInfo[] = [];
  const tileOf = new Map<string, number>();
  const tileFor = (entry: LegendEntry): number => {
    const known = tileOf.get(entry.tile);
    if (known !== undefined) return known;
    const idx = tiles.length;
    tiles.push({ key: entry.tile, color: entry.color ?? placeholderColor(entry.tile) });
    tileOf.set(entry.tile, idx);
    return idx;
  };

  const n = width * height;
  const ground = new Uint16Array(n);
  const flags = new Uint16Array(n);
  const elevation = new Uint8Array(n);
  const overhead = new Uint16Array(n);
  const unknown = new Set<string>();

  for (let y = 0; y < height; y++) {
    const row = rows[y] ?? [];
    for (let x = 0; x < width; x++) {
      const ch = row[x];
      const entry = ch === undefined ? undefined : legend.get(ch);
      const i = y * width + x;
      if (ch === undefined || !entry) {
        flags[i] = TILE_FLAGS.SOLID;
        if (ch === undefined) continue; // a short row, already reported
        if (!unknown.has(ch))
          issue('unknown-char', `ground character "${ch}" is not in the legend`, { x, y });
        unknown.add(ch);
        continue;
      }
      ground[i] = tileFor(entry);
      flags[i] = flagMask((entry.flags ?? []).filter(isTileFlagName));
      elevation[i] = validElevation(entry.elevation ?? 0) ? (entry.elevation ?? 0) : 0;
    }
  }

  // Elevation layer.
  if (src.elevation) {
    if (!sameSize(src.elevation, width, height))
      issue('layer-size', `the elevation layer is not ${width}×${height}`);
    src.elevation.forEach((r, y) => {
      [...r].forEach((ch, x) => {
        if (x >= width || y >= height || ch === '.') return;
        const v = Number(ch);
        if (!/^[0-9]$/.test(ch) || !validElevation(v))
          issue('bad-elevation', `elevation "${ch}" is not '.' or 0..${MAX_ELEVATION}`, { x, y });
        else elevation[y * width + x] = v;
      });
    });
  }

  // Overhead layer.
  if (src.overhead) {
    if (!sameSize(src.overhead, width, height))
      issue('layer-size', `the overhead layer is not ${width}×${height}`);
    src.overhead.forEach((r, y) => {
      [...r].forEach((ch, x) => {
        if (x >= width || y >= height || ch === ' ' || ch === '.') return;
        const entry = legend.get(ch);
        if (!entry) issue('unknown-char', `overhead character "${ch}" is not in the legend`, { x, y });
        else overhead[y * width + x] = tileFor(entry) + 1;
      });
    });
  }

  const inside = (x: number, y: number) =>
    Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < width && y < height;
  const rectInside = (r: Rect) =>
    r[2] > 0 && r[3] > 0 && inside(r[0], r[1]) && inside(r[0] + r[2] - 1, r[1] + r[3] - 1);
  const ids = new Set<string>();
  const unique = (kind: string, id: string) => {
    if (ids.has(id)) issue('duplicate-id', `${kind} id "${id}" is used twice in this area`);
    ids.add(id);
  };
  const checkRef = (what: string, id: string) => {
    if (!CONTENT_ID_PATTERN.test(id)) issue('bad-id', `${what} "${id}" is not lower-case kebab case`);
  };

  // Warps.
  const warps: CompiledWarp[] = [];
  for (const w of src.warps ?? []) {
    unique('warp', w.id);
    checkRef('warp target area', w.to.areaId);
    if (!inside(w.x, w.y)) {
      issue('out-of-bounds', `warp "${w.id}" at (${w.x}, ${w.y}) is outside the area`, { x: w.x, y: w.y });
      continue;
    }
    const ex = w.x + STEP[w.exit].dx;
    const ey = w.y + STEP[w.exit].dy;
    if (!inside(ex, ey) || ((flags[ey * width + ex] ?? 0) & TILE_FLAGS.SOLID) !== 0)
      issue('blocked-exit', `warp "${w.id}" exits ${w.exit} onto a blocked or outside tile`, {
        x: w.x,
        y: w.y,
      });
    warps.push({
      id: w.id,
      x: w.x,
      y: w.y,
      to: { areaId: w.to.areaId as AreaId, warpId: w.to.warpId },
      exit: w.exit,
      oneWay: w.oneWay === true,
    });
  }

  // Seams.
  const seams: CompiledSeam[] = [];
  for (const s of src.seams ?? []) {
    checkRef('seam area', s.areaId);
    const length = s.edge === 'left' || s.edge === 'right' ? height : width;
    const range: [number, number] = s.range ? [s.range[0], s.range[1]] : [0, length];
    if (!Number.isInteger(s.offset)) issue('bad-seam', `seam ${s.edge} offset ${s.offset} is not an integer`);
    if (
      !(
        Number.isInteger(range[0]) &&
        Number.isInteger(range[1]) &&
        range[0] >= 0 &&
        range[1] <= length &&
        range[0] < range[1]
      )
    )
      issue('bad-seam', `seam ${s.edge} range [${range[0]}, ${range[1]}) is not inside 0..${length}`);
    const overlap = seams.find((o) => o.edge === s.edge && o.range[0] < range[1] && range[0] < o.range[1]);
    if (overlap) issue('bad-seam', `two seams overlap on the ${s.edge} edge`);
    seams.push({ edge: s.edge, areaId: s.areaId as AreaId, offset: s.offset, range });
  }

  // Gates.
  const gates: CompiledGate[] = [];
  for (const g of src.gates ?? []) {
    unique('gate', g.id);
    checkRef('gate target area', g.to.areaId);
    const rect: Rect = [g.x, g.y, g.w ?? 1, g.h ?? 1];
    if (!rectInside(rect)) {
      issue('out-of-bounds', `gate "${g.id}" is outside the area`, { x: g.x, y: g.y });
      continue;
    }
    if (g.opensWhen !== undefined) checkRef('gate flag', g.opensWhen);
    gates.push({
      id: g.id,
      rect,
      to: { areaId: g.to.areaId as AreaId, warpId: g.to.warpId },
      leadsTo: g.leadsTo,
      ...(g.opensWhen !== undefined ? { opensWhen: g.opensWhen as FlagId } : {}),
      ...(g.closedText !== undefined ? { closedText: g.closedText } : {}),
    });
  }

  // Objects.
  const objects: CompiledObject[] = [];
  for (const o of src.objects ?? []) {
    unique('object', o.id);
    if (!inside(o.x, o.y)) {
      issue('out-of-bounds', `object "${o.id}" at (${o.x}, ${o.y}) is outside the area`, { x: o.x, y: o.y });
      continue;
    }
    if (o.kind === 'item') {
      checkRef('item', o.itemId);
      objects.push({ ...o, itemId: o.itemId as ItemId });
    } else objects.push({ ...o });
  }

  // Habitat zones and climate zones.
  const habitats: CompiledHabitatZone[] = [];
  for (const h of src.habitats ?? []) {
    checkRef('habitat', h.habitatId);
    if (!rectInside(h.rect)) issue('out-of-bounds', `habitat zone "${h.habitatId}" is outside the area`);
    else habitats.push({ habitatId: h.habitatId as HabitatId, rect: h.rect });
  }
  for (const z of src.climateZones ?? []) {
    if (!rectInside(z.rect)) issue('out-of-bounds', `a ${z.climate} climate zone is outside the area`);
    if (z.weather)
      for (const p of weatherTableProblems(z.weather))
        issue('bad-weather', `a ${z.climate} climate zone: ${p}`);
  }

  // Spawn: the given one, else the first open tile.
  let spawn = src.spawn ? { x: src.spawn.x, y: src.spawn.y, facing: src.spawn.facing ?? 'down' } : null;
  if (spawn && !inside(spawn.x, spawn.y)) {
    issue('out-of-bounds', `spawn (${spawn.x}, ${spawn.y}) is outside the area`, spawn);
    spawn = null;
  }
  if (!spawn) {
    const i = flags.findIndex((f) => (f & TILE_FLAGS.SOLID) === 0);
    spawn = { x: Math.max(0, i) % width, y: Math.floor(Math.max(0, i) / width), facing: 'down' };
  }

  const meta: AreaMeta = {
    id: src.id as AreaId,
    regionId: src.regionId,
    kind: src.kind,
    name: src.name,
    ...(src.climate ? { climate: src.climate } : {}),
    ...(src.climateZones
      ? {
          climateZones: src.climateZones.map((z) => ({
            rect: [z.rect[0], z.rect[1], z.rect[2], z.rect[3]] as [number, number, number, number],
            climate: z.climate,
            ...(z.weather
              ? { weather: z.weather.map((w) => ({ weather: w.weather, weight: w.weight })) }
              : {}),
          })),
        }
      : {}),
  };

  if (issues.length > 0) return { area: null, issues };
  return {
    area: {
      meta,
      width,
      height,
      tiles,
      ground,
      overhead,
      flags,
      elevation,
      warps,
      seams,
      gates,
      objects,
      habitats,
      spawn,
      manifest: tiles.map((t) => t.key),
    },
    issues,
  };
}

function validElevation(v: number): boolean {
  return Number.isInteger(v) && v >= 0 && v <= MAX_ELEVATION;
}

function sameSize(layer: readonly string[], width: number, height: number): boolean {
  return layer.length === height && layer.every((r) => [...r].length === width);
}

/** Compiles or throws with every issue listed; for fixtures and tools. */
export function compileAreaOrThrow(src: AreaSource): CompiledArea {
  const { area, issues } = compileArea(src);
  if (!area) throw new Error(`area "${src.id}" does not compile:\n${issues.map(formatIssue).join('\n')}`);
  return area;
}

export function formatIssue(i: FormatIssue): string {
  return `${i.areaId}${i.at ? ` (${i.at.x}, ${i.at.y})` : ''}: [${i.code}] ${i.message}`;
}
