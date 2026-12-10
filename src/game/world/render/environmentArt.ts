/**
 * The environment art of one area (track E1): resolves each tile into a material
 * (`content/art/environment`), paints sprites once (cached per area), and composes chunks of
 * the ground and overhead layers from them: ground, edge transitions, shore, elevation faces
 * and shadows, then tufts and props in row order so nearer things overlap farther ones.
 *
 * Collision and every other flag stay data-driven: the art only reads them to choose a look.
 */
import {
  CLIMATE_CAVES,
  type GroundPainter,
  HALL_AREA_TYPES,
  HALL_TYPES,
  type HallFloor,
  MASS_PAINTERS,
  type MassPainter,
  type MaterialSpec,
  materialOf,
  PROP_PAINTERS,
  type PropPainter,
  REGION_CAVES,
  REGION_HALLS,
  REGION_OVERRIDES,
  REGION_STYLES,
  type RegionArtStyle,
  SPECIAL_PAINTERS,
  type SpecialPainter,
  type Tuft,
} from '../../../../content/art/environment';
import { type CompiledArea, LEDGE_MASK, TILE_FLAGS } from '../../../engine/world/format';
import { type BuildingSpec, paintWholeBuilding } from './paint/buildings';
import { GROUND_PRIORITY, HARD_GROUND, LIQUID_GROUND, paintGround } from './paint/ground';
import { paintFloorDecal, paintHallInlay } from './paint/interiors';
import { paintMass, paintSpecial, SPECIAL_OVER_GROUND, type SpecialArgs } from './paint/masses';
import {
  E,
  FULL_PROPS,
  JOINED_PROPS,
  N,
  PLAIN_JOINED,
  PROP_H,
  PROP_OX,
  PROP_OY,
  PROP_W,
  paintProp,
  S,
  W,
} from './paint/props';
import { REGIONAL_PROPS } from './paint/regional';
import { paintTuft, TUFT_RISE, tuftColor } from './paint/tufts';
import { type Ctx, css, darken, hash, hashStr, INK, lighten, mix, Rng, surface, T } from './paint/util';

const GROUND_SET = new Set<string>([
  'grass',
  'dirt',
  'mud',
  'sand',
  'snow',
  'ice',
  'salt',
  'ash',
  'rock-ground',
  'cave-floor',
  'forest-floor',
  'moss',
  'paving',
  'tiles',
  'planks',
  'carpet',
  'metal',
  'rail',
  'arena',
  'water',
  'lava',
  'void',
]);
const PROP_SET = new Set<string>(PROP_PAINTERS);
const MASS_SET = new Set<string>(MASS_PAINTERS);
const SPECIAL_SET = new Set<string>(SPECIAL_PAINTERS);

/** Ground variants per kind (picked per tile by hash). */
const GROUND_VARIANTS = 8;
/** Depth of an edge transition band, in pixels. */
const FRINGE = 5;
/** Height of the rock face under a raised tile whose south neighbour is lower. */
const ELEV_FACE = 10;

type Kind = 'ground' | 'prop' | 'mass' | 'special';

interface Resolved {
  kind: Kind;
  spec: MaterialSpec;
  color: number;
  /** For ground kinds: the ground id; otherwise −1 (the ground comes from `under`). */
  ground: number;
  /** Ground painter to put beneath (props, masses that do not fill, over-ground specials). */
  under: GroundPainter | undefined;
  tuft: Tuft | undefined;
  /** The tile-table entry (this area's table only). */
  entry: number;
  /** The visual tile key, so joins (fences, walls, trees) match their own kind, across seams too. */
  key: string;
}

interface GroundInfo {
  painter: GroundPainter;
  variant: string | undefined;
  color: number;
}

/** Default colours for a ground a prop names as its `under` with no such neighbour. */
const UNDER_COLORS: Partial<Record<GroundPainter, number>> = {
  water: 0x4a8fc4,
  sand: 0xdcc48a,
  ash: 0x4a4240,
  grass: 0x8ab460,
  dirt: 0xa88f62,
};

function kindOf(spec: MaterialSpec): Kind {
  if (GROUND_SET.has(spec.paint)) return 'ground';
  if (PROP_SET.has(spec.paint)) return 'prop';
  if (MASS_SET.has(spec.paint)) return 'mass';
  if (SPECIAL_SET.has(spec.paint)) return 'special';
  return 'ground';
}

function defaultTuft(painter: GroundPainter): Tuft {
  switch (painter) {
    case 'sand':
      return 'dune';
    case 'snow':
      return 'snow';
    case 'cave-floor':
    case 'rock-ground':
    case 'salt':
    case 'ice':
      return 'rubble';
    case 'ash':
      return 'ember';
    case 'water':
      return 'kelp';
    case 'mud':
      return 'reed';
    case 'forest-floor':
      return 'fern';
    case 'dirt':
      return 'scrub';
    case 'metal':
      return 'steam';
    default:
      return 'grass';
  }
}

export class EnvironmentArt {
  readonly style: RegionArtStyle;
  private readonly resolved: Resolved[] = [];
  private readonly grounds: GroundInfo[] = [];
  private readonly groundIds = new Map<string, number>();
  /** Per tile: index into `resolved`. */
  private readonly tileRes: Uint16Array;
  /** Per tile: the ground drawn beneath it. */
  private readonly tileGround: Int16Array;
  /** Per tile: overhead resolved index + 1, or 0. */
  private readonly overRes: Uint16Array;
  /** Whole rectangular buildings detected in this area, and per-tile index (-1 if none). */
  private readonly buildings: (BuildingSpec & { x0: number; y0: number })[] = [];
  private readonly buildingTile: Int16Array;
  private readonly sprites = new Map<string, HTMLCanvasElement>();
  /** Tile keys no table entry or rule knew (for the coverage test and the review). */
  readonly fallbacks = new Set<string>();

  constructor(readonly area: CompiledArea) {
    this.style = interiorStyle(area, REGION_STYLES[area.meta.regionId] ?? REGION_STYLES.hub);
    const n = area.width * area.height;
    this.tileRes = new Uint16Array(n);
    this.tileGround = new Int16Array(n).fill(-1);
    this.overRes = new Uint16Array(n);
    this.buildingTile = new Int16Array(n).fill(-1);
    const resKey = new Map<string, number>();
    const overrides = REGION_OVERRIDES[area.meta.regionId] ?? {};
    const resolve = (entry: number, flags: number, clustered = false): number => {
      const solid = (flags & TILE_FLAGS.SOLID) !== 0;
      const enc = (flags & TILE_FLAGS.ENCOUNTER) !== 0;
      const key = `${entry}|${solid ? 1 : 0}|${enc ? 1 : 0}|${clustered ? 1 : 0}`;
      const known = resKey.get(key);
      if (known !== undefined) return known;
      const tile = area.tiles[entry] ?? { key: 'unknown', color: 0x888888 };
      const { spec: base, fallback } = materialOf(
        tile.key,
        {
          solid,
          water: (flags & TILE_FLAGS.WATER) !== 0,
          encounter: enc,
          sand: (flags & TILE_FLAGS.DEEP_SAND) !== 0,
          climb: (flags & TILE_FLAGS.CLIMB) !== 0,
          stairs: (flags & TILE_FLAGS.STAIRS) !== 0,
        },
        overrides,
      );
      if (fallback) this.fallbacks.add(tile.key);
      const plain = solid && base.solid ? base.solid : base;
      const spec0 = clustered && plain.cluster ? plain.cluster : plain;
      // Halls lay their region's floor; caves tint their floors with the cave's look.
      const { spec, color } = this.interiorMaterial(tile.key, spec0, tile.color);
      const kind = kindOf(spec);
      const ground = kind === 'ground' ? this.groundId(spec.paint as GroundPainter, spec.variant, color) : -1;
      const tuft = enc
        ? (spec.tuft ?? (kind === 'ground' ? defaultTuft(spec.paint as GroundPainter) : 'grass'))
        : undefined;
      const r: Resolved = {
        kind,
        spec,
        color,
        ground,
        under: spec.under,
        tuft,
        entry,
        key: tile.key,
      };
      const idx = this.resolved.length;
      this.resolved.push(r);
      resKey.set(key, idx);
      return idx;
    };
    for (let i = 0; i < n; i++) {
      this.tileRes[i] = resolve(area.ground[i] ?? 0, area.flags[i] ?? 0, inBlock(area, i));
      const ov = area.overhead[i] ?? 0;
      if (ov > 0) this.overRes[i] = resolve(ov - 1, 0) + 1;
    }
    for (let i = 0; i < n; i++) {
      const r = this.res(i);
      if (r.ground >= 0) this.tileGround[i] = r.ground;
    }
    // A roof on the overhead layer stops above a building's front row, so its facade shows.
    for (let i = 0; i < n; i++) {
      const ov = this.overRes[i] ?? 0;
      if (ov === 0 || this.resolved[ov - 1]?.spec.paint !== 'roof') continue;
      const r = this.res(i);
      if (r.kind !== 'mass' || (r.spec.paint !== 'building' && r.spec.paint !== 'hall-wall')) continue;
      const x = i % area.width;
      const y = Math.floor(i / area.width);
      const isBuildingTile = (o: Resolved) =>
        (o.key === r.key && o.kind === 'mass') || (o.kind === 'special' && o.spec.paint === 'door');
      if (this.below(x, y, isBuildingTile) === 0) this.overRes[i] = 0;
    }
    // Props, masses and over-ground specials take the ground of their neighbours.
    for (let i = 0; i < n; i++) if (this.tileGround[i] === -1) this.tileGround[i] = this.groundBeneath(i);
    // Detect whole rectangular exterior buildings so each is painted as one unified 3/4 structure.
    this.detectBuildings();
  }

  private detectBuildings(): void {
    if (this.style.hall) return;
    const a = this.area;
    const n = a.width * a.height;
    const visited = new Uint8Array(n);
    const isBldg = (r: Resolved) =>
      r.kind === 'mass' && (r.spec.paint === 'building' || r.spec.paint === 'hall-wall');

    for (let i = 0; i < n; i++) {
      if (visited[i]) continue;
      const r0 = this.res(i);
      if (!isBldg(r0)) continue;
      const queue = [i];
      visited[i] = 1;
      const cells: number[] = [];
      let minX = a.width;
      let maxX = -1;
      let minY = a.height;
      let maxY = -1;
      for (let q = 0; q < queue.length; q++) {
        const cur = queue[q] as number;
        cells.push(cur);
        const cx = cur % a.width;
        const cy = Math.floor(cur / a.width);
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ] as const) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (!this.inside(nx, ny)) continue;
          const ni = this.idx(nx, ny);
          if (visited[ni]) continue;
          const nr = this.res(ni);
          if (nr.kind === 'mass' && nr.key === r0.key) {
            visited[ni] = 1;
            queue.push(ni);
          }
        }
      }
      const w = maxX - minX + 1;
      const h = maxY - minY + 1;
      if (w < 2 || h < 2) continue;
      // Verify the bounding box consists strictly of this building's mass tiles + bottom-row doors.
      const doors: number[] = [];
      let rectOk = true;
      for (let y = minY; y <= maxY && rectOk; y++) {
        for (let x = minX; x <= maxX; x++) {
          const ci = this.idx(x, y);
          const cr = this.res(ci);
          if (cr.kind === 'mass' && cr.key === r0.key) continue;
          if (y === maxY && cr.kind === 'special' && cr.spec.paint === 'door') {
            doors.push(x - minX);
            continue;
          }
          rectOk = false;
          break;
        }
      }
      if (!rectOk) continue;
      const bid = this.buildings.length;
      this.buildings.push({
        x0: minX,
        y0: minY,
        w,
        h,
        color: r0.color,
        variant: r0.spec.variant,
        isHall: r0.spec.paint === 'hall-wall',
        style: this.style,
        doors,
        seed: hash(minX, minY, hashStr(r0.key)),
      });
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const ci = this.idx(x, y);
          this.buildingTile[ci] = bid;
          // Suppress tile-by-tile overhead roof on tiles already covered by our whole-building roof.
          const ov = this.overRes[ci] ?? 0;
          if (ov > 0 && this.resolved[ov - 1]?.spec.paint === 'roof') this.overRes[ci] = 0;
        }
      }
    }
  }

  private res(i: number): Resolved {
    return this.resolved[this.tileRes[i] ?? 0] as Resolved;
  }

  private groundId(painter: GroundPainter, variant: string | undefined, color: number): number {
    const key = `${painter}|${variant ?? ''}|${color}`;
    const known = this.groundIds.get(key);
    if (known !== undefined) return known;
    const id = this.grounds.length;
    this.grounds.push({ painter, variant, color });
    this.groundIds.set(key, id);
    return id;
  }

  /** The most common ground among the eight neighbours (preferring the prop's own `under`). */
  private groundBeneath(i: number): number {
    const a = this.area;
    const r = this.res(i);
    const x0 = i % a.width;
    const y0 = Math.floor(i / a.width);
    const counts = new Map<number, number>();
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const x = x0 + dx;
        const y = y0 + dy;
        if (x < 0 || y < 0 || x >= a.width || y >= a.height) continue;
        const nr = this.res(y * a.width + x);
        if (nr.ground < 0) continue;
        const g = this.grounds[nr.ground];
        if (r.under && g?.painter !== r.under) continue;
        // Natural ground wins over paving, so a boulder by a road stands in the grass.
        const soft = g && !HARD_GROUND.has(g.painter) ? 4 : 1;
        counts.set(nr.ground, (counts.get(nr.ground) ?? 0) + (dx && dy ? 1 : 2) * soft);
      }
    let best = -1;
    let bestN = 0;
    for (const [g, c] of counts)
      if (c > bestN) {
        best = g;
        bestN = c;
      }
    if (best >= 0) return best;
    if (r.under) return this.groundId(r.under, undefined, UNDER_COLORS[r.under] ?? r.color);
    const nearMass = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ].some(([dx, dy]) => {
      const nx = x0 + (dx ?? 0);
      const ny = y0 + (dy ?? 0);
      return this.inside(nx, ny) && this.res(this.idx(nx, ny)).kind === 'mass';
    });
    if (nearMass && r.under === undefined) {
      // Set into rock or walls: stand on dark stone like the mass around it, not on a lit floor.
      return this.groundId('cave-floor', undefined, darken(this.style.stone, 0.35));
    }
    if (r.under === undefined && r.kind === 'prop') {
      // No ground neighbour (a wall of trees): a dark earth tinted by the prop.
      return this.groundId('forest-floor', undefined, darken(r.color, 0.35));
    }
    return this.groundId('dirt', undefined, darken(r.color, 0.3));
  }

  // ---- Neighbourhood --------------------------------------------------------------------

  private inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.area.width && y < this.area.height;
  }

  private idx(x: number, y: number): number {
    return y * this.area.width + x;
  }

  // ---- Seams: tiles beyond the edge come from the neighbour area's art ------------------

  /** Every area's art by id, so a painter can read across a seam into its neighbour. */
  private static readonly byId = new Map<string, EnvironmentArt>();
  private static readonly listeners = new Set<(id: string) => void>();

  /** Makes this art visible to its seam neighbours and tells views to repaint their seam edges. */
  static register(art: EnvironmentArt): void {
    EnvironmentArt.byId.set(art.area.meta.id, art);
    for (const l of EnvironmentArt.listeners) l(art.area.meta.id);
  }

  /** Calls `fn` with the id of each area whose art registers from now on; returns an unsubscribe. */
  static onRegister(fn: (id: string) => void): () => void {
    EnvironmentArt.listeners.add(fn);
    return () => EnvironmentArt.listeners.delete(fn);
  }

  /** The neighbour tile across a seam for (x, y) just outside this area, or null. */
  private peer(x: number, y: number): { art: EnvironmentArt; x: number; y: number } | null {
    const a = this.area;
    let edge: 'left' | 'right' | 'up' | 'down';
    let along: number;
    if (x < 0 && y >= 0 && y < a.height) [edge, along] = ['left', y];
    else if (x >= a.width && y >= 0 && y < a.height) [edge, along] = ['right', y];
    else if (y < 0 && x >= 0 && x < a.width) [edge, along] = ['up', x];
    else if (y >= a.height && x >= 0 && x < a.width) [edge, along] = ['down', x];
    else return null;
    // Neighbours are placed edge to edge along the whole side, not only over the walkable range,
    // so any seam on this edge whose neighbour has the tile gives the context; in-range first.
    const seams = a.seams
      .filter((sm) => sm.edge === edge)
      .sort(
        (p, q) =>
          Number(along >= q.range[0] && along < q.range[1]) -
          Number(along >= p.range[0] && along < p.range[1]),
      );
    for (const s of seams) {
      const art = EnvironmentArt.byId.get(s.areaId);
      if (!art) continue;
      const nb = art.area;
      const p =
        edge === 'left'
          ? { x: nb.width + x, y: y + s.offset }
          : edge === 'right'
            ? { x: x - a.width, y: y + s.offset }
            : edge === 'up'
              ? { x: x + s.offset, y: nb.height + y }
              : { x: x + s.offset, y: y - a.height };
      if (art.inside(p.x, p.y)) return { art, ...p };
    }
    return null;
  }

  /** True inside the area or across a seam (a tile that is really there). */
  private known(x: number, y: number): boolean {
    return this.inside(x, y) || this.peer(x, y) !== null;
  }

  /** The tile at (x, y): inside, across a seam, or clamped to the area (edges continue outward). */
  private resAt(x: number, y: number): Resolved {
    if (!this.inside(x, y)) {
      const p = this.peer(x, y);
      if (p) return p.art.res(p.art.idx(p.x, p.y));
    }
    const cx = Math.max(0, Math.min(this.area.width - 1, x));
    const cy = Math.max(0, Math.min(this.area.height - 1, y));
    return this.res(this.idx(cx, cy));
  }

  private groundAt(x: number, y: number): number {
    if (!this.inside(x, y)) {
      const p = this.peer(x, y);
      if (p) {
        const g = p.art.grounds[p.art.tileGround[p.art.idx(p.x, p.y)] ?? 0];
        if (g) return this.groundId(g.painter, g.variant, g.color);
      }
    }
    const cx = Math.max(0, Math.min(this.area.width - 1, x));
    const cy = Math.max(0, Math.min(this.area.height - 1, y));
    return this.tileGround[this.idx(cx, cy)] ?? 0;
  }

  private zAt(x: number, y: number): number {
    if (!this.inside(x, y)) {
      const p = this.peer(x, y);
      if (p) return p.art.area.elevation[p.art.idx(p.x, p.y)] ?? 0;
      return this.zAt(
        Math.max(0, Math.min(this.area.width - 1, x)),
        Math.max(0, Math.min(this.area.height - 1, y)),
      );
    }
    return this.area.elevation[this.idx(x, y)] ?? 0;
  }

  private flagsAt(x: number, y: number): number {
    if (this.inside(x, y)) return this.area.flags[this.idx(x, y)] ?? 0;
    const p = this.peer(x, y);
    return p ? (p.art.area.flags[p.art.idx(p.x, p.y)] ?? 0) : 0;
  }

  /** Same-kind neighbour mask; a map edge with no seam counts as joined so masses run off the map. */
  private conn(x: number, y: number, same: (r: Resolved) => boolean): number {
    let m = 0;
    const test = (nx: number, ny: number) => !this.known(nx, ny) || same(this.resAt(nx, ny));
    if (test(x, y - 1)) m |= N;
    if (test(x + 1, y)) m |= E;
    if (test(x, y + 1)) m |= S;
    if (test(x - 1, y)) m |= W;
    return m;
  }

  private below(x: number, y: number, same: (r: Resolved) => boolean): number {
    let k = 0;
    while (k < 3) {
      const ty = y + k + 1;
      if (!this.known(x, ty)) return 3;
      if (!same(this.resAt(x, ty))) break;
      k++;
    }
    return k;
  }

  private overConn(x: number, y: number, entry: number): number {
    const key = this.resolved.find((r) => r.entry === entry)?.key;
    const same = (nx: number, ny: number) => {
      if (!this.inside(nx, ny)) {
        // Across a seam, a roof or canopy continues if the neighbour has the same overhead kind there.
        const p = this.peer(nx, ny);
        if (!p) return true;
        const pv = p.art.overRes[p.art.idx(p.x, p.y)] ?? 0;
        return pv > 0 && p.art.resolved[pv - 1]?.key === key;
      }
      const v = this.overRes[this.idx(nx, ny)] ?? 0;
      return v > 0 && this.resolved[v - 1]?.entry === entry;
    };
    return (
      (same(x, y - 1) ? N : 0) |
      (same(x + 1, y) ? E : 0) |
      (same(x, y + 1) ? S : 0) |
      (same(x - 1, y) ? W : 0)
    );
  }

  // ---- Sprites ---------------------------------------------------------------------------

  private sprite(key: string, w: number, h: number, paint: (ctx: Ctx) => void): HTMLCanvasElement {
    const known = this.sprites.get(key);
    if (known) return known;
    const s = surface(w, h);
    paint(s.ctx);
    this.sprites.set(key, s.canvas);
    return s.canvas;
  }

  private groundSprite(g: number, v: number): HTMLCanvasElement {
    const info = this.grounds[g] as GroundInfo;
    return this.sprite(`g:${g}:${v}`, T, T, (ctx) =>
      paintGround(ctx, info.painter, info.color, new Rng(hash(g, v, hashStr(info.painter))), info.variant),
    );
  }

  /** The ground `g` reaching into a tile from side `dir` (0 N, 1 E, 2 S, 3 W, 4 NE, 5 SE, 6 SW, 7 NW). */
  private fringeSprite(g: number, dir: number): HTMLCanvasElement {
    return this.sprite(`f:${g}:${dir}`, T, T, (ctx) => {
      const info = this.grounds[g] as GroundInfo;
      ctx.drawImage(this.groundSprite(g, 0), 0, 0);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = '#000';
      fringeMask(ctx, dir);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      // A soft dark lip along the edge, so the higher ground reads as lying on top.
      ctx.strokeStyle = css(darken(info.color, 0.35), 0.26);
      ctx.lineWidth = 1;
      fringeEdge(ctx, dir, 0.5);
      ctx.stroke();
    });
  }

  /** Ground `g` covering the corner half of a tile, cut along a soft diagonal (corner ids 4–7). */
  private diagSprite(g: number, corner: number): HTMLCanvasElement {
    return this.sprite(`dg:${g}:${corner}`, T, T, (ctx) => {
      const info = this.grounds[g] as GroundInfo;
      ctx.drawImage(this.groundSprite(g, 1), 0, 0);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = '#000';
      diagPath(ctx, corner, 2, true);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = css(darken(info.color, 0.35), 0.26);
      ctx.lineWidth = 1;
      diagPath(ctx, corner, 1.5, false);
      ctx.stroke();
    });
  }

  /** Shallow light and a foam line along a diagonal shore, on the water side. */
  private diagShoreSprite(g: number, corner: number): HTMLCanvasElement {
    return this.sprite(`ds:${g}:${corner}`, T, T, (ctx) => {
      const info = this.grounds[g] as GroundInfo;
      ctx.save();
      ctx.translate(T / 2, T / 2);
      ctx.rotate(((corner === 7 ? 0 : corner - 3) * Math.PI) / 2);
      ctx.translate(-T / 2, -T / 2);
      // Drawn for the north-west corner: shallow light fading over 14px perpendicular to the diagonal
      // (matching shoreSprite's 14px shallow band so diagonal and straight shore tiles blend seamlessly).
      const grad = ctx.createLinearGradient(T / 2, T / 2, T / 2 + 11, T / 2 + 11);
      const light = lighten(info.color, 0.35);
      grad.addColorStop(0, css(light, 0.55));
      grad.addColorStop(1, css(light, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, T, T);
      ctx.restore();
      if (info.painter === 'water') {
        ctx.strokeStyle = 'rgba(255,255,255,0.8)';
        ctx.lineWidth = 1.2;
        diagPath(ctx, corner, 5, false);
        ctx.stroke();
      }
    });
  }

  /** Shallow water and foam along a shore, on the water tile, toward side `dir` (0–3). */
  private shoreSprite(g: number, dir: number, hard: boolean): HTMLCanvasElement {
    return this.sprite(`s:${g}:${dir}:${hard ? 1 : 0}`, T, T, (ctx) => {
      const info = this.grounds[g] as GroundInfo;
      ctx.save();
      rotateTo(ctx, dir);
      const grad = ctx.createLinearGradient(0, 0, 0, 14);
      const light = info.painter === 'lava' ? 0xffe080 : lighten(info.color, 0.35);
      grad.addColorStop(0, css(light, 0.55));
      grad.addColorStop(1, css(light, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, T, 14);
      if (info.painter === 'water') {
        ctx.strokeStyle = 'rgba(255,255,255,0.72)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        const depth = hard ? 2 : FRINGE + 1.5;
        for (let x = 0; x <= T; x += 2) {
          const y = depth + Math.sin((x / T) * Math.PI * 2) * 1.1;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      if (hard) {
        ctx.fillStyle = css(INK, 0.3);
        ctx.fillRect(0, 0, T, 3);
      }
      ctx.restore();
    });
  }

  private elevationFace(g: number): HTMLCanvasElement {
    return this.sprite(`e:${g}`, T, ELEV_FACE, (ctx) => {
      const info = this.grounds[g] as GroundInfo;
      const stone = mix(this.style.stone, info.color, 0.3);
      const grad = ctx.createLinearGradient(0, 0, 0, ELEV_FACE);
      grad.addColorStop(0, css(lighten(stone, 0.05)));
      grad.addColorStop(1, css(darken(stone, 0.35)));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, T, ELEV_FACE);
      const rng = new Rng(hash(g, 77));
      ctx.fillStyle = css(darken(stone, 0.4), 0.8);
      for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(rng.range(1, 30)), 3, 1, ELEV_FACE - 4);
      ctx.fillStyle = css(INK, 0.85);
      ctx.fillRect(0, 0, T, 2);
      ctx.fillStyle = css(lighten(info.color, 0.3));
      ctx.fillRect(0, 2, T, 1);
    });
  }

  /** Posts under a deck edge to the north, standing in the water, and the deck's shadow. */
  private pilingSprite(g: number): HTMLCanvasElement {
    return this.sprite(`pl:${g}`, T, T, (ctx) => {
      const info = this.grounds[g] as GroundInfo;
      const grad = ctx.createLinearGradient(0, 0, 0, 10);
      grad.addColorStop(0, css(INK, 0.55));
      grad.addColorStop(1, css(INK, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, T, 10);
      for (const x of [4, 18]) {
        ctx.fillStyle = css(INK, 0.85);
        ctx.fillRect(x - 1, 0, 6, 12);
        ctx.fillStyle = css(0x5a3e28);
        ctx.fillRect(x, 0, 4, 11);
        ctx.fillStyle = css(0x7a5a3a);
        ctx.fillRect(x, 0, 1, 11);
        // Reflection and a ring of foam where the post meets the water.
        ctx.fillStyle = css(darken(info.color, 0.3), 0.6);
        ctx.fillRect(x, 12, 4, 4);
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.fillRect(x - 2, 11, 8, 1);
      }
    });
  }

  private undersideSprite(g: number, v: number): HTMLCanvasElement {
    return this.sprite(`u:${g}:${v}`, T, T, (ctx) => {
      const info = this.grounds[g] as GroundInfo;
      const stone = mix(this.style.stone, info.color, 0.25);
      const rng = new Rng(hash(g, v, 31));
      // A tapering rock mass under the land edge; depth varies along the edge so it never reads as teeth.
      const depth = (x: number) => 20 + Math.sin((x + v * T) * 0.11) * 6 + Math.sin((x + v * T) * 0.29) * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(T, 0);
      for (let x = T; x >= 0; x -= 2) ctx.lineTo(x, depth(x));
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, 0, 0, 28);
      grad.addColorStop(0, css(lighten(stone, 0.05)));
      grad.addColorStop(1, css(darken(stone, 0.55)));
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = css(INK, 0.8);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Strata and a lit top band.
      ctx.fillStyle = css(lighten(stone, 0.18));
      ctx.fillRect(0, 2, T, 2);
      ctx.fillStyle = css(darken(stone, 0.3), 0.7);
      for (const y of [8, 13]) ctx.fillRect(Math.round(rng.range(0, 6)), y, Math.round(rng.range(18, 26)), 1);
      ctx.fillStyle = css(INK, 0.85);
      ctx.fillRect(0, 0, T, 2);
    });
  }

  private tuftSprite(r: Resolved, rid: number, v: number): HTMLCanvasElement {
    return this.sprite(`t:${rid}:${v}`, T, T + TUFT_RISE, (ctx) => {
      const tuft = r.tuft ?? 'grass';
      paintTuft(ctx, tuft, tuftColor(r.color, tuft), new Rng(hash(rid, v, 91)));
    });
  }

  private propSprite(r: Resolved, rid: number, conn: number, v: number): HTMLCanvasElement {
    const painter = r.spec.paint as PropPainter;
    return this.sprite(`p:${rid}:${conn}:${v}`, PROP_W, PROP_H, (ctx) =>
      paintProp(ctx, painter === 'regional' ? (REGIONAL_PROPS[r.spec.variant ?? ''] ?? painter) : painter, {
        color: r.color,
        rng: new Rng(hash(rid, v, conn, 13)),
        variant: r.spec.variant,
        style: this.style,
        conn,
      }),
    );
  }

  private buildingSprite(b: BuildingSpec & { x0: number; y0: number }): HTMLCanvasElement {
    const key = `wb:${b.w}:${b.h}:${b.color}:${b.variant ?? ''}:${b.isHall ? 1 : 0}:${b.doors.join(',')}:${b.seed}`;
    return this.sprite(key, b.w * T, b.h * T, (ctx) => paintWholeBuilding(ctx, b));
  }

  private massSprite(r: Resolved, rid: number, x: number, y: number): HTMLCanvasElement {
    const isBldg = r.spec.paint === 'building' || r.spec.paint === 'hall-wall';
    const same = (o: Resolved) =>
      (o.key === r.key && o.kind === 'mass') || (isBldg && o.kind === 'special' && o.spec.paint === 'door');
    const conn = this.conn(x, y, same);
    const below = Math.min(2, this.below(x, y, same));
    const win = (x * 7 + y * 3) % 5 !== 0 ? 1 : 0;
    const v = hash(x, y) % (this.style.cave ? 4 : 2);
    const feature = hash(x, y, 17) % 5 === 0;
    // Hall walls carry a type banner on every third face.
    const banner = this.style.hall !== undefined && below === 0 && (x + y) % 3 === 1;
    return this.sprite(
      `m:${rid}:${conn}:${below}:${win}:${v}:${feature ? 1 : 0}:${banner ? 1 : 0}`,
      T,
      T,
      (ctx) =>
        paintMass(ctx, r.spec.paint as MassPainter, {
          color: r.color,
          rng: new Rng(hash(rid, conn, below, v)),
          variant: r.spec.variant,
          style: this.style,
          conn,
          below,
          feature,
          banner,
          // Window choice only depends on `win`; pass coordinates that reproduce it.
          x: win ? 1 : 0,
          y: 0,
        }),
    );
  }

  private specialSprite(r: Resolved, rid: number, x: number, y: number, overhead = false): HTMLCanvasElement {
    const painter = r.spec.paint as SpecialPainter;
    const conn = overhead
      ? this.overConn(x, y, r.entry)
      : this.conn(
          x,
          y,
          (o) => o.key === r.key || (painter === 'rope-bridge' && o.spec.paint === 'rope-bridge'),
        );
    const zW = this.zAt(x - 1, y);
    const zE = this.zAt(x + 1, y);
    const sideways = painter === 'stairs' && zW !== zE;
    const a = this.area;
    const edges = [y, a.width - 1 - x, a.height - 1 - y, x];
    const toward = painter === 'gate' ? edges.indexOf(Math.min(...edges)) : 0;
    // A roof over a battle hall takes the hall's colours; a door inherits its building's variant.
    const feature = painter === 'roof' && hash(x, y, 17) % 5 === 0;
    const hallRoof = overhead && painter === 'roof' && this.res(this.idx(x, y)).spec.paint === 'hall-wall';
    let doorVariant: string | undefined;
    if (painter === 'door') {
      for (const dx of [-1, 1]) {
        if (!this.inside(x + dx, y)) continue;
        const nr = this.res(this.idx(x + dx, y));
        if (nr.kind !== 'mass') continue;
        doorVariant = nr.spec.paint === 'hall-wall' ? 'hall' : nr.spec.variant;
        break;
      }
    }
    const v = hash(x, y) % 2;
    return this.sprite(
      `x:${rid}:${conn}:${sideways ? 1 : 0}:${v}:${overhead ? 1 : 0}:${toward}:${hallRoof ? 1 : 0}:${feature ? 1 : 0}:${doorVariant ?? ''}`,
      T,
      T,
      (ctx) => {
        const args: SpecialArgs = {
          color: r.color,
          rng: new Rng(hash(rid, conn, v)),
          variant: hallRoof ? 'hall' : (doorVariant ?? r.spec.variant),
          style: this.style,
          conn,
          below: 0,
          x,
          y,
          sideways,
          toward,
          feature,
        };
        paintSpecial(ctx, painter, args);
      },
    );
  }

  // ---- Composition -------------------------------------------------------------------------

  /** A hall's floor and a cave's tint for one tile kind (outside interiors, unchanged). */
  private interiorMaterial(
    key: string,
    spec: MaterialSpec,
    color: number,
  ): { spec: MaterialSpec; color: number } {
    const hall = this.style.hall;
    if (hall && HALL_MAIN_FLOORS.has(key)) {
      const [paint, variant] = HALL_FLOOR_PAINT[hall.floor];
      return { spec: { paint, ...(variant ? { variant } : {}) }, color: mix(color, hall.floorColor, 0.65) };
    }
    if (hall && (key === 'hall-aisle' || key === 'hall-mat'))
      return { spec, color: mix(color, hall.color, 0.5) };
    const cave = this.style.cave;
    if (cave && (spec.paint === 'cave-floor' || spec.paint === 'rock-ground'))
      return { spec, color: mix(color, cave.floor, 0.45) };
    return { spec, color };
  }

  /** A flat cave-floor detail on about one tile in five (frost, puddles, embers, roots...). */
  private paintFloorDetail(ctx: Ctx, x: number, y: number, px: number, py: number, r: Resolved): void {
    const cave = this.style.cave;
    if (!cave || cave.floorDeco.length === 0) return;
    const g = this.grounds[r.ground];
    if (!g || LIQUID_GROUND.has(g.painter) || HARD_GROUND.has(g.painter)) return;
    const h = hash(x, y, 23);
    if (h % 100 >= 20) return;
    const f = cave.floorDeco[(h >>> 8) % cave.floorDeco.length] ?? 'pebbles';
    const v = (h >>> 16) % 3;
    const spr = this.sprite(`fd:${f}:${v}`, T, T, (c) => paintFloorDecal(c, f, cave, new Rng(hash(v, 41))));
    ctx.drawImage(spr, px, py);
  }

  /** True when the tile at i has any ground or overhead art (for cropping sparse layers). */
  hasOverhead(i: number): boolean {
    return (this.overRes[i] ?? 0) > 0;
  }

  /** Paints the ground layer for tiles [tx0, tx0 + w) × [ty0, ty0 + h) at (0, 0) of ctx. */
  paintGroundChunk(ctx: Ctx, tx0: number, ty0: number, w: number, h: number): void {
    const a = this.area;
    // 1. Ground (or the full-tile art of masses and specials).
    for (let y = ty0; y < ty0 + h; y++)
      for (let x = tx0; x < tx0 + w; x++) {
        const px = (x - tx0) * T;
        const py = (y - ty0) * T;
        const i = this.idx(x, y);
        const rid = this.tileRes[i] ?? 0;
        const r = this.res(i);
        const inWholeBldg = (this.buildingTile[i] ?? -1) >= 0;
        const fills =
          !inWholeBldg &&
          (r.kind === 'mass' ||
            (r.kind === 'special' && !SPECIAL_OVER_GROUND.has(r.spec.paint as SpecialPainter)) ||
            (r.kind === 'prop' && FULL_PROPS.has(r.spec.paint as PropPainter)));
        // Cliffs and whole buildings draw their ground too: rounded/tapered corners show it cleanly.
        if (!fills || (r.kind === 'mass' && r.spec.paint === 'cliff'))
          ctx.drawImage(this.groundSprite(this.tileGround[i] ?? 0, hash(x, y, 5) % GROUND_VARIANTS), px, py);
        if (this.style.cave && r.kind === 'ground' && !r.tuft) this.paintFloorDetail(ctx, x, y, px, py, r);
        if (this.style.hall && HALL_MAIN_FLOORS.has(r.key) && x % 4 === 2 && y % 4 === 2)
          ctx.drawImage(
            this.sprite('hall-inlay', T, T, (c) => paintHallInlay(c, this.style)),
            px,
            py,
          );
        if (inWholeBldg) continue;
        if (r.kind === 'mass') ctx.drawImage(this.massSprite(r, rid, x, y), px, py);
        else if (r.kind === 'special') {
          if (r.spec.paint === 'door') this.paintDoorWall(ctx, x, y, px, py);
          if (r.spec.paint !== 'rope-bridge') ctx.drawImage(this.specialSprite(r, rid, x, y), px, py);
        }
      }
    // 2. Edge transitions and shores.
    for (let y = ty0; y < ty0 + h; y++)
      for (let x = tx0; x < tx0 + w; x++) this.paintEdges(ctx, x, y, (x - tx0) * T, (y - ty0) * T);
    // 3. Elevation, ledges and cast shadows.
    for (let y = ty0; y < ty0 + h; y++)
      for (let x = tx0; x < tx0 + w; x++) this.paintRelief(ctx, x, y, (x - tx0) * T, (y - ty0) * T);
    // 3b. Whole unified buildings (drawn after ground shadows so shadows sit cleanly beneath them).
    for (const b of this.buildings) {
      if (b.x0 + b.w <= tx0 || b.x0 >= tx0 + w || b.y0 + b.h <= ty0 || b.y0 >= ty0 + h) continue;
      ctx.drawImage(this.buildingSprite(b), (b.x0 - tx0) * T, (b.y0 - ty0) * T);
    }
    // 4. Bridges, tufts and props in row order (with the rows around, for overhangs). Beyond an
    // area edge the neighbour across the seam draws its own tufts and props into this chunk.
    for (let y = ty0 - 1; y <= ty0 + h; y++)
      for (let x = tx0 - 1; x <= tx0 + w; x++) {
        const px = (x - tx0) * T;
        const py = (y - ty0) * T;
        if (this.inside(x, y)) {
          const inChunk = x >= tx0 && x < tx0 + w && y >= ty0 && y < ty0 + h;
          this.paintOverlay(ctx, x, y, px, py, inChunk);
        } else {
          const p = this.peer(x, y);
          if (p) p.art.paintOverlay(ctx, p.x, p.y, px, py, false);
        }
      }
    // 5. Darkness on DARK tiles, then the region's light grade.
    for (let y = ty0; y < ty0 + h; y++)
      for (let x = tx0; x < tx0 + w; x++)
        if ((a.flags[this.idx(x, y)] ?? 0) & TILE_FLAGS.DARK) {
          ctx.fillStyle = 'rgba(8,10,28,0.32)';
          ctx.fillRect((x - tx0) * T, (y - ty0) * T, T, T);
        }
    const g = this.style.grade;
    if (g.alpha > 0) {
      ctx.fillStyle = css(g.color, g.alpha);
      ctx.fillRect(0, 0, w * T, h * T);
    }
  }

  /** The bridge, tufts or prop of tile (x, y), drawn with its tile at (px, py). */
  private paintOverlay(ctx: Ctx, x: number, y: number, px: number, py: number, inChunk: boolean): void {
    const i = this.idx(x, y);
    const rid = this.tileRes[i] ?? 0;
    const r = this.res(i);
    if (r.kind === 'special' && r.spec.paint === 'rope-bridge') {
      if (inChunk) ctx.drawImage(this.specialSprite(r, rid, x, y), px, py);
    }
    if (r.tuft && r.kind !== 'prop' && r.kind !== 'mass') {
      ctx.drawImage(this.tuftSprite(r, rid, hash(x, y, 9) % 3), px, py - TUFT_RISE);
    }
    if (r.kind === 'prop') {
      const painter = r.spec.paint as PropPainter;
      // Region props always get their neighbour mask, so they can draw ends on a row.
      const joins = JOINED_PROPS.has(painter) || painter === 'regional';
      const conn = joins ? this.conn(x, y, (o) => o.key === r.key) : 0;
      const v = PLAIN_JOINED.has(painter) ? 0 : hash(x, y, 3) % 3;
      ctx.drawImage(this.propSprite(r, rid, conn, v), px - PROP_OX, py - PROP_OY);
    }
  }

  /** Paints the overhead layer (roofs, canopies) for the given tiles. */
  paintOverheadChunk(ctx: Ctx, tx0: number, ty0: number, w: number, h: number): void {
    for (let y = ty0; y < ty0 + h; y++)
      for (let x = tx0; x < tx0 + w; x++) {
        const v = this.overRes[this.idx(x, y)] ?? 0;
        if (v === 0) continue;
        const rid = v - 1;
        const r = this.resolved[rid] as Resolved;
        const px = (x - tx0) * T;
        const py = (y - ty0) * T;
        if (r.kind === 'special') ctx.drawImage(this.specialSprite(r, rid, x, y, true), px, py);
        else if (r.kind === 'ground' && r.ground >= 0) ctx.drawImage(this.groundSprite(r.ground, 0), px, py);
        else if (r.kind === 'mass') ctx.drawImage(this.massSprite(r, rid, x, y), px, py);
        else {
          const conn = this.overConn(x, y, r.entry);
          ctx.drawImage(this.propSprite(r, rid, conn, hash(x, y, 3) % 3), px - PROP_OX, py - PROP_OY);
        }
      }
    const g = this.style.grade;
    if (g.alpha > 0) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = css(g.color, g.alpha);
      ctx.fillRect(0, 0, w * T, h * T);
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  /** A door set into a wall: the wall on either side continues behind it. */
  private paintDoorWall(ctx: Ctx, x: number, y: number, px: number, py: number): void {
    for (const dx of [-1, 1]) {
      if (!this.inside(x + dx, y)) continue;
      const nr = this.res(this.idx(x + dx, y));
      if (nr.kind !== 'mass') continue;
      const rid = this.tileRes[this.idx(x + dx, y)] ?? 0;
      // Draw the neighbour's facade as if it continued here (bottom row, joined both ways).
      const key = `door-wall:${rid}`;
      const spr = this.sprite(key, T, T, (c) =>
        paintMass(c, nr.spec.paint as MassPainter, {
          color: nr.color,
          rng: new Rng(hash(rid, 1)),
          variant: nr.spec.variant,
          style: this.style,
          conn: N | E | W,
          below: 0,
          x: 0,
          y: 0,
        }),
      );
      ctx.drawImage(spr, px, py);
      return;
    }
  }

  private paintEdges(ctx: Ctx, x: number, y: number, px: number, py: number): void {
    const r = this.res(this.idx(x, y));
    if (r.kind === 'mass') return;
    if (r.kind === 'special' && !SPECIAL_OVER_GROUND.has(r.spec.paint as SpecialPainter)) return;
    const g = this.tileGround[this.idx(x, y)] ?? 0;
    const me = this.grounds[g] as GroundInfo;
    if (HARD_GROUND.has(me.painter)) {
      this.paintHardEdges(ctx, x, y, px, py, g);
      return;
    }
    const myP = GROUND_PRIORITY[me.painter];
    const liquid = LIQUID_GROUND.has(me.painter);
    const dirs: [number, number, number][] = [
      [0, -1, 0],
      [1, 0, 1],
      [0, 1, 2],
      [-1, 0, 3],
    ];
    const higher = (ng: number): boolean => {
      if (ng === g) return false;
      const o = this.grounds[ng] as GroundInfo;
      if (HARD_GROUND.has(o.painter)) return false;
      const p = GROUND_PRIORITY[o.painter];
      return p > myP || (p === myP && ng > g && !LIQUID_GROUND.has(o.painter));
    };
    // The soft ground on each side (−1 for a mass or a hard floor there).
    const side = dirs.map(([dx, dy]) => {
      if (this.resAt(x + dx, y + dy).kind === 'mass') return -1;
      const ng = this.groundAt(x + dx, y + dy);
      return HARD_GROUND.has((this.grounds[ng] as GroundInfo).painter) ? -1 : ng;
    });
    // Diagonal corners: the same higher ground on two perpendicular sides and the corner between,
    // but not on the opposite sides, is drawn as one diagonal instead of two square bands.
    // Corner ids follow the fringe ids (4 NE, 5 SE, 6 SW, 7 NW) with their two sides.
    const diag: { corner: number; ground: number }[] = [];
    const covered = new Set<number>();
    if (me.painter !== 'void')
      for (const [corner, a, b, dx, dy] of [
        [4, 0, 1, 1, -1],
        [5, 1, 2, 1, 1],
        [6, 2, 3, -1, 1],
        [7, 3, 0, -1, -1],
      ] as const) {
        const h = side[a] ?? -1;
        if (h < 0 || side[b] !== h || !higher(h)) continue;
        if (this.groundAt(x + dx, y + dy) !== h) continue;
        if (side[(a + 2) % 4] === h || side[(b + 2) % 4] === h) continue;
        if (covered.has(a) || covered.has(b)) continue;
        diag.push({ corner, ground: h });
        covered.add(a);
        covered.add(b);
      }
    // Shore light and foam on liquids, toward any land (or a mass), plus deep-water tint in the interior.
    if (liquid) {
      let landTouch = 0;
      for (const [dx, dy, d] of dirs) {
        if (covered.has(d)) {
          landTouch++;
          continue;
        }
        const nr = this.resAt(x + dx, y + dy);
        const ng = this.groundAt(x + dx, y + dy);
        const o = this.grounds[ng] as GroundInfo;
        const land = nr.kind === 'mass' || !LIQUID_GROUND.has(o.painter);
        if (land) landTouch++;
        if (land && me.painter === 'void' && d === 0) {
          // Land above a chasm or the open sky: its rock underside hangs into the void.
          ctx.drawImage(this.undersideSprite(ng, x % 3), px, py);
        } else if (land && me.painter !== 'void') {
          const hard = nr.kind === 'mass' || HARD_GROUND.has(o.painter);
          ctx.drawImage(this.shoreSprite(g, d, hard), px, py);
          // Decks and stilt houses stand on posts: show them under the edge, with its shadow.
          const onPosts = o.painter === 'planks' || (nr.kind === 'mass' && nr.spec.paint === 'building');
          if (onPosts && me.painter === 'water') {
            if (d === 0) ctx.drawImage(this.pilingSprite(g), px, py);
            else if (d === 1 || d === 3) {
              ctx.fillStyle = css(INK, 0.22);
              ctx.fillRect(d === 3 ? px : px + T - 3, py, 3, T);
            }
          }
        }
      }
      if (me.painter === 'water' && landTouch === 0) {
        const isWater = (dx: number, dy: number) => {
          const nr = this.resAt(x + dx, y + dy);
          const o = this.grounds[this.groundAt(x + dx, y + dy)] as GroundInfo;
          return nr.kind !== 'mass' && LIQUID_GROUND.has(o.painter);
        };
        const isDeep = (dx: number, dy: number) =>
          isWater(dx, dy) &&
          isWater(dx, dy - 1) &&
          isWater(dx + 1, dy) &&
          isWater(dx, dy + 1) &&
          isWater(dx - 1, dy);
        // Softly feather edges that border shallow water so deep water never shows a hard square rim.
        const gN = isDeep(0, -1) ? 0 : 12;
        const gS = isDeep(0, 1) ? 0 : 12;
        const gW = isDeep(-1, 0) ? 0 : 12;
        const gE = isDeep(1, 0) ? 0 : 12;
        if (!gN && !gS && !gW && !gE) {
          ctx.fillStyle = 'rgba(10,32,70,0.13)';
          ctx.fillRect(px, py, T, T);
        } else {
          const rad = ctx.createRadialGradient(
            px + T / 2 + (gW - gE) * 0.25,
            py + T / 2 + (gN - gS) * 0.25,
            2,
            px + T / 2,
            py + T / 2,
            T * 0.72,
          );
          rad.addColorStop(0, 'rgba(10,32,70,0.13)');
          rad.addColorStop(1, 'rgba(10,32,70,0.03)');
          ctx.fillStyle = rad;
          ctx.fillRect(px, py, T, T);
        }
      }
    }
    for (const { corner, ground } of diag) {
      if (liquid) ctx.drawImage(this.diagShoreSprite(g, corner), px, py);
      ctx.drawImage(this.diagSprite(ground, corner), px, py);
    }
    for (const [dx, dy, d] of dirs) {
      if (covered.has(d)) continue;
      const nr = this.resAt(x + dx, y + dy);
      if (nr.kind === 'mass') continue;
      const ng = this.groundAt(x + dx, y + dy);
      if (higher(ng)) ctx.drawImage(this.fringeSprite(ng, d), px, py);
    }
    const corners: [number, number, number][] = [
      [1, -1, 4],
      [1, 1, 5],
      [-1, 1, 6],
      [-1, -1, 7],
    ];
    for (const [dx, dy, d] of corners) {
      if (diag.some((q) => q.corner === d)) continue;
      const ng = this.groundAt(x + dx, y + dy);
      if (!higher(ng) || this.resAt(x + dx, y + dy).kind === 'mass') continue;
      if (this.groundAt(x + dx, y) === ng || this.groundAt(x, y + dy) === ng) continue;
      ctx.drawImage(this.fringeSprite(ng, d), px, py);
    }
  }

  /** Built floors end with a crisp edge; decks and bridges over water show rails on water-facing sides. */
  private paintHardEdges(ctx: Ctx, x: number, y: number, px: number, py: number, g: number): void {
    const me = this.grounds[g] as GroundInfo;
    const other = (dx: number, dy: number) =>
      this.groundAt(x + dx, y + dy) !== g || !['ground', 'prop'].includes(this.resAt(x + dx, y + dy).kind);
    const isLiquidSide = (dx: number, dy: number) => {
      if (!other(dx, dy)) return false;
      const nb = this.grounds[this.groundAt(x + dx, y + dy)] as GroundInfo;
      return LIQUID_GROUND.has(nb.painter);
    };
    const dark = css(darken(me.color, 0.45));
    const railWood = css(darken(me.color, 0.32));
    const railTop = css(lighten(me.color, 0.16));
    const isBridge = me.painter === 'planks' && me.variant === 'dock';

    if (other(0, 1)) {
      if (me.painter === 'planks' && isLiquidSide(0, 1)) {
        // The deck/bridge fascia board + bottom curb rail where it meets water.
        ctx.fillStyle = dark;
        ctx.fillRect(px, py + T - 5, T, 5);
        ctx.fillStyle = railTop;
        ctx.fillRect(px, py + T - 5, T, 1);
        ctx.fillStyle = css(INK, 0.85);
        ctx.fillRect(px, py + T - 1, T, 1);
        if (isBridge) {
          ctx.fillStyle = css(INK, 0.75);
          ctx.fillRect(px + 2, py + T - 8, 4, 4);
          ctx.fillRect(px + T - 6, py + T - 8, 4, 4);
          ctx.fillStyle = railTop;
          ctx.fillRect(px + 3, py + T - 7, 2, 2);
          ctx.fillRect(px + T - 5, py + T - 7, 2, 2);
        }
      } else {
        ctx.fillStyle = dark;
        ctx.fillRect(px, py + T - 2, T, 2);
      }
    }
    if (other(0, -1)) {
      if (isBridge && isLiquidSide(0, -1)) {
        // North bridge railing facing the water.
        ctx.fillStyle = css(INK, 0.85);
        ctx.fillRect(px, py, T, 5);
        ctx.fillStyle = railWood;
        ctx.fillRect(px, py + 1, T, 3);
        ctx.fillStyle = railTop;
        ctx.fillRect(px, py + 1, T, 1);
        ctx.fillStyle = css(INK, 0.8);
        ctx.fillRect(px + 2, py, 4, 6);
        ctx.fillRect(px + T - 6, py, 4, 6);
        ctx.fillStyle = railTop;
        ctx.fillRect(px + 3, py + 1, 2, 4);
        ctx.fillRect(px + T - 5, py + 1, 2, 4);
      } else {
        ctx.fillStyle = css(lighten(me.color, 0.3), 0.8);
        ctx.fillRect(px, py, T, 1);
      }
    }
    if (other(-1, 0)) {
      if (isBridge && isLiquidSide(-1, 0)) {
        ctx.fillStyle = css(INK, 0.85);
        ctx.fillRect(px, py, 4, T);
        ctx.fillStyle = railWood;
        ctx.fillRect(px + 1, py, 2, T);
      } else {
        ctx.fillStyle = css(INK, 0.45);
        ctx.fillRect(px, py, 1, T);
      }
    }
    if (other(1, 0)) {
      if (isBridge && isLiquidSide(1, 0)) {
        ctx.fillStyle = css(INK, 0.85);
        ctx.fillRect(px + T - 4, py, 4, T);
        ctx.fillStyle = railWood;
        ctx.fillRect(px + T - 3, py, 2, T);
      } else {
        ctx.fillStyle = css(INK, 0.45);
        ctx.fillRect(px + T - 1, py, 1, T);
      }
    }
  }

  private paintRelief(ctx: Ctx, x: number, y: number, px: number, py: number): void {
    const i = this.idx(x, y);
    const r = this.res(i);
    const z = this.zAt(x, y);
    const f = this.flagsAt(x, y);
    const stairsHere = (f & TILE_FLAGS.STAIRS) !== 0;
    if (z > 0) {
      ctx.fillStyle = `rgba(255,255,255,${(0.045 * z).toFixed(3)})`;
      ctx.fillRect(px, py, T, T);
    }
    // A raised tile over lower ground to the south shows its rock face.
    const zS = this.zAt(x, y + 1);
    const stairsS = (this.flagsAt(x, y + 1) & TILE_FLAGS.STAIRS) !== 0;
    if (z > zS && r.kind !== 'mass' && !stairsHere && !stairsS && this.known(x, y + 1)) {
      ctx.drawImage(this.elevationFace(this.tileGround[i] ?? 0), px, py + T - ELEV_FACE);
    }
    // Shadows cast by higher ground or a wall/building (including its door) to the north and west.
    const isSolidStruct = (res: Resolved) =>
      res.kind === 'mass' || (res.kind === 'special' && res.spec.paint === 'door');
    const zN = this.zAt(x, y - 1);
    const nRes = this.resAt(x, y - 1);
    const northWall = this.known(x, y - 1) && isSolidStruct(nRes) && this.inside(x, y) && !isSolidStruct(r);
    if ((zN > z && !stairsHere) || northWall) {
      const sh = northWall ? 10 : 7;
      const grad = ctx.createLinearGradient(0, py, 0, py + sh);
      grad.addColorStop(0, css(INK, northWall ? 0.44 : 0.38));
      grad.addColorStop(1, css(INK, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(px, py, T, sh);
    }
    const zW = this.zAt(x - 1, y);
    const wRes = this.resAt(x - 1, y);
    let westWall = this.known(x - 1, y) && isSolidStruct(wRes) && this.inside(x, y) && !isSolidStruct(r);
    // For whole buildings with tapered hipped roofs, only cast the east shadow from the wall/eave rows.
    if (westWall && this.inside(x - 1, y)) {
      const wb = this.buildingTile[this.idx(x - 1, y)] ?? -1;
      if (wb >= 0) {
        const b = this.buildings[wb];
        if (b && y < b.y0 + b.h - 2) westWall = false;
      }
    }
    if (westWall) {
      const grad = ctx.createLinearGradient(px, 0, px + 8, 0);
      grad.addColorStop(0, css(INK, 0.34));
      grad.addColorStop(1, css(INK, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(px, py, 8, T);
    } else if (zW > z && !stairsHere && !isSolidStruct(r)) {
      ctx.fillStyle = css(INK, 0.22);
      ctx.fillRect(px, py, 4, T);
    }
    const zE = this.zAt(x + 1, y);
    if (z > zE && r.kind !== 'mass' && this.known(x + 1, y)) {
      ctx.fillStyle = css(INK, 0.55);
      ctx.fillRect(px + T - 2, py, 2, T);
    }
    if (zW < z && r.kind !== 'mass' && this.known(x - 1, y)) {
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.fillRect(px, py, 1, T);
    }
    // One-way ledges: a lip on the side you hop off.
    if (f & LEDGE_MASK) this.paintLedge(ctx, f, px, py, this.tileGround[i] ?? 0);
  }

  private paintLedge(ctx: Ctx, f: number, px: number, py: number, g: number): void {
    const info = this.grounds[g] as GroundInfo;
    const earth = mix(this.style.stone, info.color, 0.45);
    const edge = (dir: number) => {
      ctx.save();
      ctx.translate(px + T / 2, py + T / 2);
      ctx.rotate((dir * Math.PI) / 2);
      ctx.translate(-T / 2, -T / 2);
      // Drawn for the south case: a short earth bank with a grassy lip, the drop below it.
      const grad = ctx.createLinearGradient(0, T - 11, 0, T);
      grad.addColorStop(0, css(lighten(earth, 0.05)));
      grad.addColorStop(1, css(darken(earth, 0.4)));
      ctx.fillStyle = grad;
      ctx.fillRect(0, T - 11, T, 11);
      ctx.fillStyle = css(darken(earth, 0.45), 0.8);
      for (let x = 3; x < T; x += 7) ctx.fillRect(x, T - 8, 1, 6);
      ctx.fillStyle = css(INK, 0.85);
      ctx.fillRect(0, T - 12, T, 2);
      ctx.fillStyle = css(lighten(info.color, 0.3));
      for (let x = 0; x < T; x += 4) ctx.fillRect(x, T - 13, 3, 1);
      ctx.restore();
    };
    if (f & TILE_FLAGS.LEDGE_S) edge(0);
    if (f & TILE_FLAGS.LEDGE_W) edge(1);
    if (f & TILE_FLAGS.LEDGE_N) edge(2);
    if (f & TILE_FLAGS.LEDGE_E) edge(3);
  }
}

/** The plain floors of a hall, which take the region's hall floor. */
const HALL_MAIN_FLOORS: ReadonlySet<string> = new Set(['hall-floor', 'hall-stone-floor', 'floor']);

const HALL_FLOOR_PAINT: Readonly<Record<HallFloor, readonly [GroundPainter, string | undefined]>> = {
  lattice: ['tiles', 'lattice'],
  lacquer: ['planks', 'lacquer'],
  mosaic: ['tiles', 'mosaic'],
  timber: ['planks', undefined],
  carved: ['paving', 'carved'],
  riveted: ['metal', undefined],
  earth: ['dirt', 'path'],
  stone: ['paving', 'hall'],
  woven: ['carpet', 'woven'],
};

/**
 * The region's style, plus the cave look in an underground area (its climate's base and the
 * region's flavour) or the hall look in a hall (the region's materials, the type's accent).
 */
function interiorStyle(area: CompiledArea, base: RegionArtStyle): RegionArtStyle {
  const region = area.meta.regionId;
  if (area.meta.kind === 'underground') {
    const c = CLIMATE_CAVES[area.meta.climate ?? 'plains'];
    const r = REGION_CAVES[region];
    const uniq = <V>(xs: readonly V[]) => [...new Set(xs)];
    return {
      ...base,
      cave: {
        rock: mix(c.rock, base.stone, 0.35),
        floor: c.floor,
        face: uniq([...r.face, ...c.face]).slice(0, 3),
        floorDeco: uniq([...c.floorDeco, ...r.floorDeco]).slice(0, 3),
        glow: c.glow,
      },
    };
  }
  if (area.meta.kind === 'hall') {
    const type = HALL_AREA_TYPES[area.meta.id] ?? 'normal';
    const t = HALL_TYPES[type] ?? HALL_TYPES.normal ?? { color: base.accent, motif: 'ring' as const };
    return { ...base, hall: { ...REGION_HALLS[region], type, color: t.color, motif: t.motif } };
  }
  return base;
}

/** True when tile i belongs to a 2 × 2 block of its own tile kind (a rock outcrop, not a stone). */
function inBlock(area: CompiledArea, i: number): boolean {
  const w = area.width;
  const x = i % w;
  const y = Math.floor(i / w);
  const t = area.ground[i];
  // The map edge counts as the same kind, as in the neighbour masks.
  const same = (nx: number, ny: number) =>
    nx < 0 || ny < 0 || nx >= w || ny >= area.height || area.ground[ny * w + nx] === t;
  for (const [dx, dy] of [
    [-1, -1],
    [0, -1],
    [-1, 0],
    [0, 0],
  ] as const) {
    const bx = x + dx;
    const by = y + dy;
    if (same(bx, by) && same(bx + 1, by) && same(bx, by + 1) && same(bx + 1, by + 1)) return true;
  }
  return false;
}

/**
 * The diagonal of a corner (4 NE, 5 SE, 6 SW, 7 NW): with `closed`, the corner triangle bounded by
 * it; otherwise just the line. `out` pushes the line away from the corner, in pixels. The wave is
 * zero at both ends, so diagonals in neighbouring tiles join into one line.
 */
function diagPath(ctx: Ctx, corner: number, out: number, closed: boolean): void {
  // Built for north-west, then turned: NW 0, NE 1, SE 2, SW 3 quarter turns.
  const turns = corner === 7 ? 0 : corner - 3;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const n = out + Math.sin(t * Math.PI * 2) * 1.6;
    pts.push([T * (1 - t) + n * Math.SQRT1_2, T * t + n * Math.SQRT1_2]);
  }
  const turn = ([px, py]: [number, number]): [number, number] => {
    let x = px - T / 2;
    let y = py - T / 2;
    for (let k = 0; k < turns; k++) [x, y] = [-y, x];
    return [x + T / 2, y + T / 2];
  };
  ctx.beginPath();
  if (closed) {
    // Include the outer corner edges (0,0) -> (T,0) and (0,T) -> (0,0) so positive `out` never leaves a hairline gap.
    ctx.moveTo(...turn([0, 0]));
    ctx.lineTo(...turn([T, 0]));
    for (const p of pts) ctx.lineTo(...turn(p));
    ctx.lineTo(...turn([0, T]));
    ctx.closePath();
  } else
    pts.forEach((p, i) => {
      const [qx, qy] = turn(p);
      if (i === 0) ctx.moveTo(qx, qy);
      else ctx.lineTo(qx, qy);
    });
}

/** Rotates the context so that "side 0" (north) maps to side `dir` (0–3). */
function rotateTo(ctx: Ctx, dir: number): void {
  ctx.translate(T / 2, T / 2);
  ctx.rotate((dir * Math.PI) / 2);
  ctx.translate(-T / 2, -T / 2);
}

/** Gentle organic wave for a ground transition edge (continuous across tile seams). */
function fringeWave(x: number): number {
  const a = (x / T) * Math.PI * 2;
  return FRINGE + Math.sin(a) * 1.15 + Math.sin(a * 2) * 0.35;
}

/** The wavy band (or corner blob) a neighbouring ground covers, as the current path. */
function fringeMask(ctx: Ctx, dir: number): void {
  ctx.beginPath();
  if (dir < 4) {
    ctx.save();
    rotateTo(ctx, dir);
    ctx.moveTo(0, 0);
    ctx.lineTo(T, 0);
    for (let x = T; x >= 0; x -= 2) ctx.lineTo(x, fringeWave(x));
    ctx.closePath();
    ctx.restore();
    return;
  }
  const cx = dir === 4 || dir === 5 ? T : 0;
  const cy = dir === 4 || dir === 7 ? 0 : T;
  ctx.arc(cx, cy, FRINGE + 1.5, 0, Math.PI * 2);
}

/** The inner edge of the fringe band, as the current path (for its lip line). */
function fringeEdge(ctx: Ctx, dir: number, off: number): void {
  ctx.beginPath();
  if (dir < 4) {
    ctx.save();
    rotateTo(ctx, dir);
    for (let x = 0; x <= T; x += 2) {
      const y = fringeWave(x) - off;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.restore();
    return;
  }
  const cx = dir === 4 || dir === 5 ? T : 0;
  const cy = dir === 4 || dir === 7 ? 0 : T;
  ctx.arc(cx, cy, FRINGE + 1.5 - off, 0, Math.PI * 2);
}
