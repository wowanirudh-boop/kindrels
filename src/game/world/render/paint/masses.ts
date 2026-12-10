/**
 * Masses and special tiles (track E1). A mass (cliff, wall, building, stand) is joined to its
 * own kind: each tile knows its same-kind neighbours and how many same-kind tiles lie below it,
 * so a block of tiles reads as one solid with a top, a front face where it ends, and an eave
 * where a roof meets a facade. Everything stays inside its own tile.
 */
import type { MassPainter, RegionArtStyle, SpecialPainter } from '../../../../../content/art/environment';
import { drawMotif, paintCaveFace, paintCaveTop, paintHallWall } from './interiors';
import { E, N, S, W } from './props';
import { type Ctx, css, darken, glint, INK, inked, lighten, mix, type Rng, T, volume } from './util';

export interface MassArgs {
  color: number;
  rng: Rng;
  variant: string | undefined;
  style: RegionArtStyle;
  /** Same-kind neighbours (N, E, S, W bits). */
  conn: number;
  /** Same-kind tiles straight below (0 = this is the bottom row), capped at 3. */
  below: number;
  /** In a hall: true on the wall faces that carry a type banner. */
  banner?: boolean;
  /** True on the few roof tiles that carry the region's roof feature (dome, finial, chimney). */
  feature?: boolean;
  /** Tile coordinates, for deterministic per-tile choices (windows). */
  x: number;
  y: number;
}

type MassFn = (ctx: Ctx, a: MassArgs) => void;

/** Height of the front face drawn on the bottom tile of a mass. */
const FACE = 20;

function edgeLines(ctx: Ctx, conn: number, c: number, top: number, bottom: number): void {
  ctx.fillStyle = css(INK, 0.85);
  if (!(conn & W)) ctx.fillRect(0, top, 2, bottom - top);
  if (!(conn & E)) ctx.fillRect(T - 2, top, 2, bottom - top);
  ctx.fillStyle = css(lighten(c, 0.25));
  if (!(conn & W)) ctx.fillRect(2, top, 1, bottom - top);
}

// ---- Natural rock ------------------------------------------------------------------------

function cliffColors(a: MassArgs): { top: number; face: number } {
  const cave = a.style.cave;
  if (cave) {
    // In a cave the rock follows the cave's look: a dark mass, lit faces where passages run.
    const base = mix(mix(a.color, cave.rock, 0.6), a.style.stone, 0.15);
    return { top: darken(base, 0.28), face: lighten(base, 0.08) };
  }
  let base = mix(a.color, a.style.stone, 0.45);
  if (a.variant === 'canyon') base = mix(mix(a.color, a.style.stone, 0.3), 0xb4643e, 0.3);
  if (a.variant === 'ice') base = mix(a.color, 0x9ad0f0, 0.4);
  if (a.variant === 'cave' || a.variant === 'ore') {
    // Cave rock: a dark mass whose lit faces show where the passages run.
    base = mix(a.color, a.style.stone, 0.3);
    return { top: darken(base, 0.35), face: lighten(base, 0.05) };
  }
  if (a.variant === 'nest') base = mix(a.color, 0x7a5a3a, 0.4);
  return { top: lighten(base, 0.08), face: darken(base, 0.12) };
}

function rockTop(ctx: Ctx, c: number, rng: Rng, h: number): void {
  ctx.fillStyle = css(c);
  ctx.fillRect(0, 0, T, h);
  for (let i = 0; i < 5; i++) {
    const x = rng.range(0, T);
    const y = rng.range(0, h);
    ctx.fillStyle = css(i % 2 ? lighten(c, 0.1) : darken(c, 0.1), 0.7);
    ctx.beginPath();
    ctx.ellipse(x, y, rng.range(3, 7), rng.range(2, 4), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = css(darken(c, 0.3), 0.6);
  ctx.lineWidth = 1;
  ctx.beginPath();
  const x0 = rng.range(4, 28);
  ctx.moveTo(x0, rng.range(0, h * 0.4));
  ctx.lineTo(x0 + rng.range(-6, 6), rng.range(h * 0.5, h));
  ctx.stroke();
}

function rockFace(ctx: Ctx, c: number, rng: Rng, top: number, variant: string | undefined): void {
  const h = T - top;
  const grad = ctx.createLinearGradient(0, top, 0, T);
  grad.addColorStop(0, css(lighten(c, 0.05)));
  grad.addColorStop(1, css(darken(c, 0.35)));
  ctx.fillStyle = grad;
  ctx.fillRect(0, top, T, h);
  if (variant === 'canyon') {
    // Horizontal sandstone strata.
    for (let y = top + 3; y < T; y += 5) {
      ctx.fillStyle = css(y % 2 ? lighten(c, 0.15) : darken(c, 0.12), 0.8);
      ctx.fillRect(0, y, T, 2);
    }
  } else {
    // Vertical fractures and a few ledges.
    ctx.strokeStyle = css(darken(c, 0.45), 0.8);
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const x = 4 + i * 10 + rng.range(-2, 2);
      ctx.beginPath();
      ctx.moveTo(x, top + 2);
      ctx.lineTo(x + rng.range(-2, 2), top + h * 0.5);
      ctx.lineTo(x + rng.range(-3, 3), T);
      ctx.stroke();
    }
    ctx.fillStyle = css(lighten(c, 0.18), 0.8);
    for (let i = 0; i < 3; i++)
      ctx.fillRect(Math.round(rng.range(1, 24)), Math.round(top + rng.range(4, h - 3)), 6, 1);
  }
  // The lip: ink line and a lit edge just above it.
  ctx.fillStyle = css(INK, 0.85);
  ctx.fillRect(0, top, T, 2);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(0, top - 1, T, 1);
  if (variant === 'sea') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let x = 0; x < T; x += 4) ctx.fillRect(x, T - 2 - (x % 8 ? 0 : 1), 3, 2);
  }
  if (variant === 'ice') glint(ctx, 10, top + 6, 6, 0.5);
  if (variant === 'ore')
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = css(i % 2 ? 0xe0c050 : 0x8ad0e0);
      ctx.fillRect(Math.round(rng.range(3, 28)), Math.round(rng.range(top + 4, T - 3)), 2, 2);
    }
}

/**
 * Rounds a natural mass's outer corners (where both sides are open), cutting to what lies
 * beneath and inking the curve, so diagonal runs of rock read as rounded steps, not squares.
 */
function roundCorners(ctx: Ctx, conn: number, front: boolean): void {
  const R = 8;
  const corners: [boolean, number, number, number][] = [
    [!(conn & N) && !(conn & W), 0, 0, 0],
    [!(conn & N) && !(conn & E), T, 0, 1],
    [front && !(conn & E), T, T, 2],
    [front && !(conn & W), 0, T, 3],
  ];
  for (const [open, cx, cy, q] of corners) {
    if (!open) continue;
    // The circle's centre sits R inside the corner.
    const ox = cx === 0 ? R : T - R;
    const oy = cy === 0 ? R : T - R;
    const a0 = [Math.PI, Math.PI * 1.5, 0, Math.PI * 0.5][q] ?? 0;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx === 0 ? 0 : T, oy);
    ctx.arc(ox, oy, R, a0, a0 + Math.PI / 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = css(INK, 0.85);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ox, oy, R - 1, a0, a0 + Math.PI / 2);
    ctx.stroke();
  }
}

const cliff: MassFn = (ctx, a) => {
  const { top, face } = cliffColors(a);
  const front = a.below === 0;
  rockTop(ctx, top, a.rng, T);
  if (a.style.cave) paintCaveTop(ctx, a.style.cave, top, a.rng);
  if (!(a.conn & N)) {
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(0, 0, T, 2);
    ctx.fillStyle = css(INK, 0.6);
    ctx.fillRect(0, 0, T, 1);
  }
  edgeLines(ctx, a.conn, top, 0, front ? T - FACE : T);
  if (front) {
    rockFace(ctx, face, a.rng, T - FACE, a.style.cave ? undefined : a.variant);
    if (a.style.cave) paintCaveFace(ctx, a.style.cave, face, a.rng, T - FACE);
    edgeLines(ctx, a.conn, face, T - FACE, T);
  }
  roundCorners(ctx, a.conn, front);
};

// ---- Built walls -------------------------------------------------------------------------

function wallColors(a: MassArgs): { cap: number; face: number } {
  const v = a.variant;
  let face = mix(a.color, a.style.stone, 0.3);
  if (v === 'monastery') face = mix(a.color, 0xeae2d2, 0.5);
  if (v === 'campus') face = mix(a.color, 0xe2dccc, 0.4);
  if (v === 'core') face = mix(a.color, 0x5a6070, 0.4);
  if (v === 'hall' || v === 'inner') face = mix(a.color, a.style.wallColor, 0.2);
  return { cap: lighten(face, 0.15), face };
}

function bricks(ctx: Ctx, c: number, rng: Rng, top: number, bottom: number, bw = 10, bh = 5): void {
  const joint = darken(c, 0.3);
  ctx.fillStyle = css(joint);
  ctx.fillRect(0, top, T, bottom - top);
  let row = 0;
  for (let y = top; y < bottom; y += bh) {
    const off = row++ % 2 ? bw / 2 : 0;
    for (let x = -off; x < T; x += bw) {
      const tone = mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0, 0.08));
      ctx.fillStyle = css(tone);
      ctx.fillRect(Math.round(x), y, bw - 1, Math.min(bh - 1, bottom - y));
      ctx.fillStyle = css(lighten(tone, 0.12));
      ctx.fillRect(Math.round(x), y, bw - 1, 1);
    }
  }
}

const wall: MassFn = (ctx, a) => {
  if (a.style.hall && (a.variant === 'hall' || a.variant === 'inner')) {
    paintHallWall(ctx, a.style, a.conn, a.below === 0, a.banner === true, a.rng);
    return;
  }
  const { cap, face } = wallColors(a);
  const front = a.below === 0;
  // The top of the wall: a capstone walk.
  ctx.fillStyle = css(cap);
  ctx.fillRect(0, 0, T, T);
  ctx.fillStyle = css(darken(cap, 0.12));
  for (let x = 0; x < T; x += 8) ctx.fillRect(x, 0, 1, T);
  if (!(a.conn & N)) {
    ctx.fillStyle = css(INK, 0.7);
    ctx.fillRect(0, 0, T, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(0, 1, T, 1);
  }
  edgeLines(ctx, a.conn, cap, 0, front ? T - FACE : T);
  if (!front) return;
  const top = T - FACE;
  if (a.variant === 'monastery' || a.variant === 'campus') {
    ctx.fillStyle = css(face);
    ctx.fillRect(0, top, T, FACE);
    ctx.fillStyle = css(a.variant === 'campus' ? a.style.trim : 0x8a2e22);
    ctx.fillRect(0, top + 2, T, 3);
    ctx.fillStyle = css(darken(face, 0.12));
    ctx.fillRect(0, T - 4, T, 4);
  } else if (a.variant === 'core') {
    ctx.fillStyle = css(face);
    ctx.fillRect(0, top, T, FACE);
    ctx.fillStyle = css(darken(face, 0.3));
    ctx.fillRect(0, top + 9, T, 1);
    ctx.fillStyle = css(0xff9a50, 0.8);
    ctx.fillRect(4, top + 5, 24, 1);
  } else {
    bricks(ctx, face, a.rng, top, T, a.variant === 'ruin' ? 12 : 10, a.variant === 'arena' ? 4 : 5);
    if (a.variant === 'ruin') {
      ctx.fillStyle = css(0x4a7a32, 0.9);
      ctx.fillRect(Math.round(a.rng.range(0, 20)), top + 2, 8, 3);
      ctx.fillRect(Math.round(a.rng.range(0, 26)), top + 8, 2, 9);
    }
  }
  const grad = ctx.createLinearGradient(0, top, 0, T);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(1, css(INK, 0.28));
  ctx.fillStyle = grad;
  ctx.fillRect(0, top, T, FACE);
  ctx.fillStyle = css(INK, 0.85);
  ctx.fillRect(0, top, T, 2);
  edgeLines(ctx, a.conn, face, top, T);
};

// ---- Buildings ---------------------------------------------------------------------------

/**
 * Town service buildings (track WD-CORE): the mending house and the store wear a bright roof
 * and a striped awning band over the facade, so a player spots them from across the town.
 */
const SERVICE_COLOURS: Readonly<Record<string, { roof: number; band: number; wall: number }>> = {
  care: { roof: 0xd0524a, band: 0xd0524a, wall: 0xf3e6cc },
  store: { roof: 0x3a74c0, band: 0x3a74c0, wall: 0xeee6d6 },
};

/**
 * A service building's colours: variant `care` or `store`, or `care:adobe`, `store:brick`… (track
 * TOWNLIFE-CORE: the town's own walls under the service's roof and awning, which stay as they are
 * so the building is still spotted from across the town).
 */
function serviceOf(v: string | undefined): { roof: number; band: number; wall: number } | undefined {
  return v ? SERVICE_COLOURS[v.split(':')[0] ?? ''] : undefined;
}

/** The wall style part of a variant (`care:adobe` → `adobe`); a plain variant is its own. */
function wallStyleOf(v: string | undefined): string | undefined {
  return v?.includes(':') ? v.split(':')[1] : v;
}

function wallTone(a: MassArgs): number {
  const service = serviceOf(a.variant);
  const v = wallStyleOf(a.variant);
  if (service && v === a.variant) return mix(a.color, service.wall, 0.7);
  if (v === 'stilt') return mix(a.color, 0xa9784c, 0.3);
  if (v === 'adobe') return mix(a.color, 0xd8a872, 0.3);
  if (v === 'brick') return mix(a.color, 0x8a4a3a, 0.3);
  if (v === 'ruin') return mix(a.color, 0x9a948a, 0.4);
  return mix(a.color, a.style.wallColor, 0.55);
}

function buildingStyle(a: MassArgs): RegionArtStyle['building'] {
  const v = wallStyleOf(a.variant);
  if (v === 'stilt' || v === 'adobe' || v === 'brick') return v;
  if (v === 'ruin') return 'carved';
  return a.style.building;
}

function windowAt(ctx: Ctx, x: number, y: number, w: number, h: number, a: MassArgs, arched = false): void {
  const frame = a.style.trim;
  // Subtle drop shadow under the window and projecting sill.
  ctx.fillStyle = css(INK, 0.28);
  ctx.fillRect(x - 1, y + h + 2, w + 2, 2);
  // Outer ink border + frame.
  ctx.fillStyle = css(INK, 0.9);
  if (arched) {
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 2, w / 2 + 1, Math.PI, 0);
    ctx.lineTo(x + w + 1, y + h + 1);
    ctx.lineTo(x - 1, y + h + 1);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  }
  ctx.fillStyle = css(frame);
  if (arched) {
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(x, y, w, h);
  }
  // Warm sunlit/amber-lit glass pane with cool sky glint at upper left.
  const glass = ctx.createLinearGradient(x, y, x + w, y + h);
  glass.addColorStop(0, css(0xdaf0ff));
  glass.addColorStop(0.35, css(0x88b0c8));
  glass.addColorStop(0.7, css(0xe8c47a));
  glass.addColorStop(1, css(0xc48b3e));
  ctx.fillStyle = glass;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  // Crisp glass reflection streak.
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillRect(x + 2, y + 2, 2, 3);
  ctx.fillRect(x + 4, y + 2, 1, 1);
  // Muntin crossbars (vertical + horizontal).
  ctx.fillStyle = css(frame);
  ctx.fillRect(x + Math.floor(w / 2), y, 1, h);
  ctx.fillRect(x + 1, y + Math.floor(h / 2), w - 2, 1);
  // Header lintel + projecting stone/wood sill.
  ctx.fillStyle = css(darken(frame, 0.25));
  ctx.fillRect(x - 1, y - 2, w + 2, 1);
  ctx.fillStyle = css(INK, 0.85);
  ctx.fillRect(x - 2, y + h, w + 4, 3);
  ctx.fillStyle = css(lighten(frame, 0.25));
  ctx.fillRect(x - 1, y + h, w + 2, 2);
}

/** Corner structural trim (timber posts or dressed stone quoins) on outer facade edges. */
function cornerPilasters(ctx: Ctx, a: MassArgs, c: number, st: RegionArtStyle['building']): void {
  const left = !(a.conn & W);
  const right = !(a.conn & E);
  if (!left && !right) return;
  const isStone = st === 'brick' || st === 'carved' || st === 'campus' || st === 'primal';
  const post = isStone
    ? lighten(mix(c, a.style.stone, 0.5), 0.14)
    : darken(mix(a.style.trim, 0x5c3e26, 0.5), 0.08);
  const drawSide = (sx: number, isLeft: boolean) => {
    ctx.fillStyle = css(post);
    ctx.fillRect(sx, 0, 4, T);
    if (isStone) {
      // Alternating dressed stone quoins.
      for (let y = 0; y < T; y += 6) {
        const w = (y / 6) % 2 === 0 ? 5 : 3;
        const qx = isLeft ? 1 : T - 1 - w;
        ctx.fillStyle = css(lighten(post, 0.12));
        ctx.fillRect(qx, y + 1, w, 4);
        ctx.fillStyle = css(darken(post, 0.3));
        ctx.fillRect(qx, y + 5, w, 1);
      }
    } else {
      ctx.fillStyle = css(lighten(post, 0.22));
      ctx.fillRect(isLeft ? sx + 1 : sx, 0, 1, T);
      ctx.fillStyle = css(darken(post, 0.35));
      ctx.fillRect(isLeft ? sx + 3 : sx + 2, 0, 1, T);
    }
  };
  if (left) drawSide(1, true);
  if (right) drawSide(T - 5, false);
}

/** Scalloped striped fabric awning for service buildings (Mending House / Store). */
function serviceAwning(ctx: Ctx, band: number): void {
  // Drop shadow cast by the scalloped awning onto the wall below.
  ctx.fillStyle = css(INK, 0.32);
  ctx.fillRect(0, 7, T, 3);
  for (let x = 0; x < T; x += 8) {
    const stripe = (x / 8) % 2 ? 0xfaf4e6 : band;
    ctx.fillStyle = css(stripe);
    ctx.fillRect(x, 0, 8, 6);
    // Bright top fold highlight + shaded lower scallop.
    ctx.fillStyle = css(lighten(stripe, 0.22));
    ctx.fillRect(x, 1, 8, 1);
    ctx.fillStyle = css(darken(stripe, 0.18));
    ctx.fillRect(x, 5, 8, 2);
    // Scalloped rounded bottom edge.
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(x, 7, 8, 1);
    ctx.fillStyle = css(darken(stripe, 0.28));
    ctx.fillRect(x + 1, 6, 6, 1);
  }
  ctx.fillStyle = css(INK, 0.85);
  ctx.fillRect(0, 0, T, 1);
}

function facade(ctx: Ctx, a: MassArgs): void {
  const c = wallTone(a);
  const st = buildingStyle(a);
  const r = a.rng;
  ctx.fillStyle = css(c);
  ctx.fillRect(0, 0, T, T);
  switch (st) {
    case 'stilt':
    case 'timber': {
      // Boards (horizontal clapboard on stilts, vertical tarred boards in the fjords).
      const vertical = st === 'timber';
      for (let i = 0; i < T; i += 4) {
        const tone = mix(c, r.next() < 0.5 ? 0xffffff : INK, r.range(0.02, 0.09));
        ctx.fillStyle = css(tone);
        if (vertical) {
          ctx.fillRect(i, 0, 3, T);
          ctx.fillStyle = css(darken(c, 0.28));
          ctx.fillRect(i + 3, 0, 1, T);
        } else {
          ctx.fillRect(0, i, T, 3);
          ctx.fillStyle = css(darken(c, 0.25));
          ctx.fillRect(0, i + 3, T, 1);
          ctx.fillStyle = css(lighten(tone, 0.12));
          ctx.fillRect(0, i, T, 1);
        }
      }
      break;
    }
    case 'brick':
      bricks(ctx, c, r, 0, T, 8, 4);
      break;
    case 'carved':
    case 'primal': {
      const joint = darken(c, 0.3);
      ctx.fillStyle = css(joint);
      ctx.fillRect(0, 0, T, T);
      for (let y = 0; y < T; y += 8)
        for (let x = (y / 8) % 2 ? -6 : 0; x < T; x += st === 'primal' ? 9 : 12) {
          const tone = mix(c, r.next() < 0.5 ? 0xffffff : INK, r.range(0, 0.1));
          ctx.fillStyle = css(tone);
          if (st === 'primal') {
            ctx.beginPath();
            ctx.ellipse(x + 4, y + 4, 4.5, 3.6, 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(x, y, 11, 7);
            ctx.fillStyle = css(lighten(tone, 0.14));
            ctx.fillRect(x, y, 11, 1);
          }
        }
      if (st === 'carved') {
        ctx.fillStyle = css(0x4a7a32, 0.85);
        ctx.fillRect(Math.round(r.range(0, 24)), 0, 6, 3);
        ctx.fillRect(Math.round(r.range(0, 28)), 0, 2, Math.round(r.range(6, 14)));
      }
      break;
    }
    case 'lab': {
      ctx.fillStyle = css(darken(c, 0.14));
      ctx.fillRect(0, 15, T, 1);
      ctx.fillStyle = css(lighten(c, 0.16));
      ctx.fillRect(0, 16, T, 1);
      ctx.fillStyle = css(a.style.trim);
      ctx.fillRect(0, 2, T, 2);
      break;
    }
    default: {
      // Plaster (monastery, adobe, campus): warm mottle + subtle horizontal cornice trim.
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = css(i % 2 ? lighten(c, 0.05) : darken(c, 0.06), 0.75);
        ctx.beginPath();
        ctx.ellipse(r.range(0, T), r.range(0, T), r.range(4, 8), r.range(3, 5), 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = css(darken(c, 0.14), 0.6);
      ctx.fillRect(0, 6, T, 1);
    }
  }
  // Structural corner pilasters/quoins on outer wall edges.
  cornerPilasters(ctx, a, c, st);
  // A window on most interior/edge facade tiles (never on a single-tile isolated post).
  const showWindow = (a.x * 7 + a.y * 3) % 5 !== 0 && (a.conn & (E | W)) !== 0;
  if (showWindow) {
    if (st === 'lab') {
      const glass = ctx.createLinearGradient(0, 7, 0, 23);
      glass.addColorStop(0, css(0xe0f5ff));
      glass.addColorStop(0.6, css(0x6ea6d8));
      glass.addColorStop(1, css(0x3a6494));
      ctx.fillStyle = css(INK, 0.9);
      ctx.fillRect(4, 7, 24, 16);
      ctx.fillStyle = glass;
      ctx.fillRect(5, 8, 22, 14);
      ctx.fillStyle = css(a.style.trim);
      ctx.fillRect(15, 8, 2, 14);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(7, 10, 6, 1);
    } else if (st === 'adobe') {
      ctx.fillStyle = css(INK, 0.85);
      ctx.fillRect(9, 9, 14, 12);
      ctx.fillStyle = css(darken(c, 0.55));
      ctx.fillRect(10, 10, 12, 10);
      ctx.fillStyle = css(0xe8be70, 0.45);
      ctx.fillRect(11, 13, 10, 6);
      ctx.fillStyle = css(a.style.trim);
      ctx.fillRect(9, 20, 14, 2);
    } else if (st === 'primal') {
      ctx.fillStyle = css(INK, 0.85);
      ctx.beginPath();
      ctx.ellipse(16, 15, 5.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = css(0xe8b860, 0.65);
      ctx.beginPath();
      ctx.ellipse(16, 16, 3.5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      windowAt(ctx, 10, 10, 12, 11, a, st === 'monastery' || st === 'carved');
      if (st !== 'brick' && st !== 'campus') {
        // Louvered wooden shutters framing the window.
        ctx.fillStyle = css(INK, 0.85);
        ctx.fillRect(5, 9, 4, 13);
        ctx.fillRect(23, 9, 4, 13);
        ctx.fillStyle = css(a.style.trim);
        ctx.fillRect(6, 10, 2, 11);
        ctx.fillRect(24, 10, 2, 11);
        ctx.fillStyle = css(darken(a.style.trim, 0.3));
        for (const sy of [12, 15, 18]) {
          ctx.fillRect(6, sy, 2, 1);
          ctx.fillRect(24, sy, 2, 1);
        }
      }
    }
  }
  if (st === 'adobe') {
    // Roof beam ends (vigas) along the top.
    for (let x = 4; x < T; x += 10) {
      ctx.fillStyle = css(INK, 0.85);
      ctx.fillRect(x - 1, 1, 5, 5);
      ctx.fillStyle = css(0x7a5a3a);
      ctx.fillRect(x, 2, 3, 3);
    }
  }
  if (st === 'monastery') {
    // Whitewash between timber posts, bound with rope bands under a red beam.
    ctx.fillStyle = css(a.style.trim);
    ctx.fillRect(0, 0, T, 3);
    ctx.fillStyle = css(0xc8b07a);
    for (const y of [9, 21]) {
      if (!(a.conn & W)) ctx.fillRect(1, y, 4, 2);
      if (!(a.conn & E)) ctx.fillRect(T - 5, y, 4, 2);
    }
  }
  const service = serviceOf(a.variant);
  if (service) {
    serviceAwning(ctx, service.band);
  } else {
    // Deep eave overhang shadow cast by the roof above onto the top of the facade.
    const eaveShadow = ctx.createLinearGradient(0, 0, 0, 7);
    eaveShadow.addColorStop(0, css(INK, 0.44));
    eaveShadow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = eaveShadow;
    ctx.fillRect(0, 0, T, 7);
  }
  // Subtle vertical ambient shading toward the base.
  const grad = ctx.createLinearGradient(0, 12, 0, T);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, css(INK, 0.2));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 12, T, T - 12);
  if (st === 'stilt') {
    // Sturdy cross-braced stilt subfloor standing above the water/sand.
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(0, T - 7, T, 1);
    ctx.fillStyle = css(darken(c, 0.58));
    ctx.fillRect(0, T - 6, T, 6);
    ctx.fillStyle = css(0x6a492e);
    for (const x of [3, 14, 25]) {
      ctx.fillRect(x, T - 6, 4, 6);
      ctx.fillStyle = css(0x886240);
      ctx.fillRect(x, T - 6, 1, 6);
      ctx.fillStyle = css(0x6a492e);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (const x of [2, 13, 24]) ctx.fillRect(x, T - 1, 6, 1);
  } else {
    // Dressed stone foundation plinth with mortar joints and top bevel.
    const plinth = mix(darken(c, 0.22), a.style.stone, 0.55);
    ctx.fillStyle = css(INK, 0.8);
    ctx.fillRect(0, T - 6, T, 1);
    ctx.fillStyle = css(plinth);
    ctx.fillRect(0, T - 5, T, 5);
    ctx.fillStyle = css(lighten(plinth, 0.18));
    ctx.fillRect(0, T - 5, T, 1);
    ctx.fillStyle = css(darken(plinth, 0.35));
    for (let x = 7; x < T; x += 8) ctx.fillRect(x, T - 5, 1, 5);
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(0, T - 1, T, 1);
  }
  edgeLines(ctx, a.conn, c, 0, T);
}

export function roofTone(color: number, style: RegionArtStyle): number {
  return mix(style.roofColor, color, 0.3);
}

/** A roof tile, joined to its neighbours: ridge on top, eave at the bottom, verges at the ends. */
export function paintRoof(
  ctx: Ctx,
  color: number,
  style: RegionArtStyle,
  rng: Rng,
  conn: number,
  roof: RegionArtStyle['roof'] = style.roof,
  feature = false,
): void {
  const c = color;
  ctx.fillStyle = css(c);
  ctx.fillRect(0, 0, T, T);
  switch (roof) {
    case 'thatch':
    case 'hide':
    case 'leaf': {
      // Layered courses of straw (or hide, or broad leaves).
      for (let y = 0; y < T; y += 5) {
        ctx.fillStyle = css(darken(c, 0.22));
        ctx.fillRect(0, y + 4, T, 1);
        for (let x = (y / 5) % 2 ? 0 : 2; x < T; x += 4) {
          const tone = mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0, 0.15));
          ctx.fillStyle = css(tone);
          if (roof === 'leaf') {
            ctx.beginPath();
            ctx.ellipse(x + 2, y + 2.5, 3, 2.4, 0, 0, Math.PI * 2);
            ctx.fill();
          } else ctx.fillRect(x, y, 1, 4);
        }
      }
      if (roof === 'hide') {
        ctx.strokeStyle = css(darken(c, 0.4), 0.8);
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(16, 0);
        ctx.lineTo(16, T);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      break;
    }
    case 'tile': {
      // Curved clay tiles: scalloped rows.
      for (let y = 0; y < T; y += 6) {
        for (let x = (y / 6) % 2 ? -3 : 0; x < T; x += 6) {
          ctx.fillStyle = css(darken(c, 0.3));
          ctx.beginPath();
          ctx.arc(x + 3, y + 5, 3.4, 0, Math.PI);
          ctx.fill();
          ctx.fillStyle = css(mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0, 0.1)));
          ctx.beginPath();
          ctx.arc(x + 3, y + 4, 3, 0, Math.PI);
          ctx.fill();
          ctx.fillRect(x, y, 6, 4);
          ctx.fillStyle = css(lighten(c, 0.2));
          ctx.fillRect(x + 1, y, 1, 4);
        }
      }
      break;
    }
    case 'slate':
    case 'panel': {
      const h = roof === 'panel' ? 16 : 6;
      const w = roof === 'panel' ? 16 : 8;
      for (let y = 0; y < T; y += h)
        for (let x = (y / h) % 2 && roof === 'slate' ? -4 : 0; x < T; x += w) {
          ctx.fillStyle = css(darken(c, 0.3));
          ctx.fillRect(x, y, w, h);
          ctx.fillStyle = css(mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0, 0.08)));
          ctx.fillRect(x + 1, y, w - 1, h - 1);
          ctx.fillStyle = css(lighten(c, 0.18));
          ctx.fillRect(x + 1, y, w - 1, 1);
        }
      if (roof === 'panel') {
        ctx.fillStyle = css(style.trim);
        ctx.fillRect(0, 15, T, 1);
        ctx.fillRect(15, 0, 1, T);
      }
      break;
    }
    case 'turf': {
      ctx.fillStyle = css(mix(c, 0x6a8a3a, 0.3));
      ctx.fillRect(0, 0, T, T);
      for (let i = 0; i < 26; i++) {
        const x = Math.floor(rng.range(0, T));
        const y = Math.floor(rng.range(0, T));
        ctx.fillStyle = css(i % 2 ? darken(c, 0.25) : lighten(c, 0.2));
        ctx.fillRect(x, y, 1, 3);
      }
      break;
    }
    case 'iron': {
      for (let x = 0; x < T; x += 4) {
        ctx.fillStyle = css(lighten(c, 0.15));
        ctx.fillRect(x, 0, 2, T);
        ctx.fillStyle = css(darken(c, 0.2));
        ctx.fillRect(x + 2, 0, 2, T);
      }
      ctx.fillStyle = css(0x8a5a3a, 0.35);
      ctx.fillRect(Math.round(rng.range(0, 24)), Math.round(rng.range(0, 24)), 6, 5);
      break;
    }
  }
  // Continuous 3/4 pitched roof slope shading (sunlit ridge → smooth mid-pitch → shaded eave).
  const isRidge = !(conn & N);
  const isEave = !(conn & S);
  const grad = ctx.createLinearGradient(0, 0, 0, T);
  if (isRidge && isEave) {
    grad.addColorStop(0, 'rgba(255,255,255,0.22)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.03)');
    grad.addColorStop(1, css(INK, 0.24));
  } else if (isRidge) {
    grad.addColorStop(0, 'rgba(255,255,255,0.24)');
    grad.addColorStop(0.45, 'rgba(255,255,255,0.08)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
  } else if (isEave) {
    grad.addColorStop(0, 'rgba(0,0,0,0.04)');
    grad.addColorStop(1, css(INK, 0.28));
  } else {
    grad.addColorStop(0, 'rgba(255,255,255,0.04)');
    grad.addColorStop(1, css(INK, 0.06));
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, T, T);
  if (isRidge) {
    // Sculpted pitched ridge beam with bright sunlit top edge and drop shadow below.
    ctx.fillStyle = css(INK, 0.88);
    ctx.fillRect(0, 0, T, 2);
    ctx.fillStyle = css(lighten(c, 0.34));
    ctx.fillRect(0, 2, T, 2);
    ctx.fillStyle = css(darken(c, 0.26));
    ctx.fillRect(0, 4, T, 2);
    ctx.fillStyle = css(INK, 0.22);
    ctx.fillRect(0, 6, T, 2);
  }
  if (isEave) {
    // Sculpted overhanging eave: lit roof lip, recessed fascia board, bold ink underside.
    ctx.fillStyle = css(lighten(c, 0.28));
    ctx.fillRect(0, T - 7, T, 1);
    ctx.fillStyle = css(darken(c, 0.26));
    ctx.fillRect(0, T - 6, T, 4);
    ctx.fillStyle = css(darken(c, 0.42));
    ctx.fillRect(0, T - 3, T, 1);
    ctx.fillStyle = css(INK, 0.92);
    ctx.fillRect(0, T - 2, T, 2);
    if (roof === 'thatch') {
      ctx.fillStyle = css(darken(c, 0.22));
      for (let x = 0; x < T; x += 3) ctx.fillRect(x, T - 2, 2, 2 + (x % 2));
    }
  }
  if (!(conn & W)) {
    // Sunlit gable/hipped bargeboard on the West edge.
    const wGrad = ctx.createLinearGradient(0, 0, 8, 0);
    wGrad.addColorStop(0, 'rgba(255,255,255,0.22)');
    wGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = wGrad;
    ctx.fillRect(2, 0, 6, T);
    ctx.fillStyle = css(INK, 0.88);
    ctx.fillRect(0, 0, 2, T);
    ctx.fillStyle = css(lighten(c, 0.34));
    ctx.fillRect(2, 0, 2, T);
    ctx.fillStyle = css(darken(c, 0.24));
    ctx.fillRect(4, 0, 1, T);
  }
  if (!(conn & E)) {
    // Shaded gable/hipped slope on the East edge.
    const eGrad = ctx.createLinearGradient(T - 9, 0, T, 0);
    eGrad.addColorStop(0, 'rgba(0,0,0,0)');
    eGrad.addColorStop(1, css(INK, 0.28));
    ctx.fillStyle = eGrad;
    ctx.fillRect(T - 9, 0, 7, T);
    ctx.fillStyle = css(darken(c, 0.34));
    ctx.fillRect(T - 5, 0, 3, T);
    ctx.fillStyle = css(INK, 0.88);
    ctx.fillRect(T - 2, 0, 2, T);
  }
  roofCharacter(ctx, c, style, conn, feature);
}

/**
 * What makes each region's roofs its own: a feature on some ridge tiles (domes, finials,
 * chimneys, vents, crossed poles) and a profile along the eave (turf fringe, upturned corners,
 * a parapet, drooping leaves, laced hide). Everything stays inside the tile.
 */
function roofCharacter(ctx: Ctx, c: number, style: RegionArtStyle, conn: number, marked: boolean): void {
  const ridge = !(conn & N);
  const eave = !(conn & S);
  const inner = (conn & (E | W)) === (E | W);
  const feature = ridge && inner && marked;
  switch (style.building) {
    case 'stilt':
      // Lean-to thatch: rope bindings across the slope, a smoke hole on the ridge.
      ctx.fillStyle = css(darken(c, 0.35), 0.8);
      for (const y of [9, 19]) ctx.fillRect(0, y, T, 1);
      if (feature) {
        ctx.fillStyle = css(INK, 0.85);
        ctx.fillRect(12, 3, 8, 5);
        ctx.fillStyle = 'rgba(220,220,220,0.5)';
        ctx.beginPath();
        ctx.arc(16, 2, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'monastery':
      // Upturned eave corners and a gilded finial.
      if (eave && !(conn & W)) {
        ctx.fillStyle = css(INK, 0.85);
        ctx.beginPath();
        ctx.moveTo(0, T - 2);
        ctx.quadraticCurveTo(0, T - 10, 6, T - 12);
        ctx.lineTo(4, T - 6);
        ctx.closePath();
        ctx.fill();
      }
      if (eave && !(conn & E)) {
        ctx.fillStyle = css(INK, 0.85);
        ctx.beginPath();
        ctx.moveTo(T, T - 2);
        ctx.quadraticCurveTo(T, T - 10, T - 6, T - 12);
        ctx.lineTo(T - 4, T - 6);
        ctx.closePath();
        ctx.fill();
      }
      if (feature) {
        ctx.fillStyle = css(INK, 0.85);
        ctx.fillRect(14, 0, 4, 9);
        ctx.fillStyle = css(style.accent);
        ctx.beginPath();
        ctx.arc(16, 3, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fillRect(15, 1, 1, 1);
      }
      break;
    case 'adobe':
      // A flat roof behind a stepped parapet; a small dome on some.
      if (ridge) {
        ctx.fillStyle = css(lighten(c, 0.15));
        for (let x = 0; x < T; x += 8) ctx.fillRect(x, 0, 5, 3);
      }
      if (feature) {
        ctx.beginPath();
        ctx.arc(16, 20, 9, Math.PI, 0);
        ctx.closePath();
        inked(ctx, css(lighten(style.wallColor, 0.15)), 1.6);
        ctx.beginPath();
        ctx.arc(16, 20, 9, Math.PI, 0);
        ctx.closePath();
        volume(ctx, 7, 11, 18, 9, 1.1);
        ctx.fillStyle = css(style.trim);
        ctx.fillRect(15, 8, 2, 4);
      }
      break;
    case 'timber':
      // Turf roof: grass hanging over the eave, a stone chimney.
      if (eave) {
        ctx.fillStyle = css(mix(c, 0x7aa04a, 0.5));
        for (let x = 0; x < T; x += 3) ctx.fillRect(x, T - 4, 2, 3 + ((x * 7) % 3));
      }
      if (feature) {
        ctx.beginPath();
        ctx.rect(20, 2, 7, 12);
        inked(ctx, css(style.stone), 1.6);
        ctx.fillStyle = 'rgba(200,200,205,0.45)';
        ctx.beginPath();
        ctx.arc(23, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'carved':
      // Leaf thatch with drooping tips and a carved horn finial.
      if (eave) {
        ctx.fillStyle = css(darken(c, 0.15));
        for (let x = 2; x < T; x += 6) {
          ctx.beginPath();
          ctx.moveTo(x - 3, T - 4);
          ctx.lineTo(x + 3, T - 4);
          ctx.lineTo(x, T + 1);
          ctx.closePath();
          ctx.fill();
        }
      }
      if (feature) {
        ctx.strokeStyle = css(INK, 0.85);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(10, 10);
        ctx.quadraticCurveTo(16, -2, 22, 10);
        ctx.stroke();
        ctx.strokeStyle = css(style.accent);
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      break;
    case 'lab':
      // Panel roof with a gold edge; a dish or a mast on some.
      if (eave) {
        ctx.fillStyle = css(style.trim);
        ctx.fillRect(0, T - 7, T, 1);
      }
      if (feature) {
        ctx.beginPath();
        ctx.ellipse(16, 12, 8, 4, -0.3, 0, Math.PI * 2);
        inked(ctx, css(0xe8ecf4), 1.5);
        ctx.fillStyle = css(style.accent);
        ctx.fillRect(15, 10, 2, 2);
      }
      break;
    case 'brick':
      // Iron roof with a gutter and a chimney pot.
      if (eave) {
        ctx.fillStyle = css(0x3a3e44);
        ctx.fillRect(0, T - 8, T, 2);
      }
      if (feature) {
        ctx.beginPath();
        ctx.rect(18, 0, 8, 13);
        inked(ctx, css(0x8a4a3a), 1.6);
        ctx.fillStyle = css(INK, 0.9);
        ctx.fillRect(19, 0, 6, 2);
        ctx.fillStyle = 'rgba(90,90,96,0.5)';
        ctx.beginPath();
        ctx.arc(22, -1, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'primal':
      // Hide stretched over crossed poles, laced along the eave.
      if (eave) {
        ctx.fillStyle = css(darken(c, 0.45));
        for (let x = 2; x < T; x += 5) ctx.fillRect(x, T - 7, 1, 3);
      }
      if (feature) {
        ctx.strokeStyle = css(INK, 0.85);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(8, 14);
        ctx.lineTo(18, 0);
        ctx.moveTo(24, 14);
        ctx.lineTo(14, 0);
        ctx.stroke();
        ctx.strokeStyle = css(0xe8dcc0);
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      break;
    case 'campus':
      // Slate with a small dormer window on some.
      if (feature) {
        ctx.beginPath();
        ctx.moveTo(9, 22);
        ctx.lineTo(9, 13);
        ctx.lineTo(16, 7);
        ctx.lineTo(23, 13);
        ctx.lineTo(23, 22);
        ctx.closePath();
        inked(ctx, css(style.wallColor), 1.6);
        ctx.fillStyle = css(0x3a5a7a);
        ctx.fillRect(13, 14, 6, 6);
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillRect(14, 15, 1, 2);
      }
      break;
  }
}

const building: MassFn = (ctx, a) => {
  if (a.below === 0) {
    facade(ctx, a);
    return;
  }
  // Rows above the facade are roof (usually hidden under the overhead roof layer).
  const roofConn = (a.conn & (N | E | W)) | S;
  const service = serviceOf(a.variant);
  if (service) {
    paintRoof(ctx, service.roof, a.style, a.rng, roofConn, 'tile', a.feature);
    if (a.below === 1) paintRoofEave(ctx, service.roof);
    return;
  }
  const st = buildingStyle(a);
  const roof: RegionArtStyle['roof'] =
    st === 'adobe' ? 'tile' : st === 'brick' ? 'iron' : st === 'stilt' ? 'thatch' : a.style.roof;
  paintRoof(ctx, roofTone(a.color, a.style), a.style, a.rng, roofConn, roof, a.feature);
  if (a.below === 1) {
    // The eave over the facade.
    paintRoofEave(ctx, roofTone(a.color, a.style));
  }
};

function paintRoofEave(ctx: Ctx, c: number): void {
  ctx.fillStyle = css(lighten(c, 0.28));
  ctx.fillRect(0, T - 7, T, 1);
  ctx.fillStyle = css(darken(c, 0.26));
  ctx.fillRect(0, T - 6, T, 4);
  ctx.fillStyle = css(darken(c, 0.42));
  ctx.fillRect(0, T - 3, T, 1);
  ctx.fillStyle = css(INK, 0.92);
  ctx.fillRect(0, T - 2, T, 2);
}

const hallWall: MassFn = (ctx, a) => {
  if (a.style.hall) {
    paintHallWall(ctx, a.style, a.conn, a.below === 0, a.banner === true, a.rng);
    return;
  }
  // A battle hall: the region's stone with its accent as banners and a band.
  const c = mix(a.color, a.style.wallColor, 0.25);
  if (a.below > 0) {
    paintRoof(
      ctx,
      mix(a.color, darken(a.style.accent, 0.35), 0.5),
      a.style,
      a.rng,
      (a.conn & (N | E | W)) | S,
      'slate',
    );
    if (a.below === 1) paintRoofEave(ctx, darken(a.style.accent, 0.3));
    return;
  }
  ctx.fillStyle = css(c);
  ctx.fillRect(0, 0, T, T);
  bricks(ctx, c, a.rng, 0, T, 16, 8);
  ctx.fillStyle = css(a.style.accent);
  ctx.fillRect(0, 2, T, 3);
  ctx.fillStyle = css(darken(a.style.accent, 0.3));
  ctx.fillRect(0, 5, T, 1);
  if ((a.x + a.y) % 2 === 0) {
    // A hanging banner.
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(9, 6, 14, 20);
    ctx.fillStyle = css(a.style.accent);
    ctx.fillRect(10, 6, 12, 18);
    ctx.beginPath();
    ctx.moveTo(10, 24);
    ctx.lineTo(16, 28);
    ctx.lineTo(22, 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = css(lighten(a.style.accent, 0.5));
    ctx.beginPath();
    ctx.arc(16, 14, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  const grad = ctx.createLinearGradient(0, 0, 0, T);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, css(INK, 0.25));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, T, T);
  ctx.fillStyle = css(darken(c, 0.35));
  ctx.fillRect(0, T - 3, T, 3);
  edgeLines(ctx, a.conn, c, 0, T);
};

const stand: MassFn = (ctx, a) => {
  // Tiered seating: benches in rows, the accent on the seats.
  const stone = mix(a.color, a.style.stone, 0.4);
  ctx.fillStyle = css(stone);
  ctx.fillRect(0, 0, T, T);
  for (let y = 0; y < T; y += 8) {
    ctx.fillStyle = css(darken(stone, 0.3));
    ctx.fillRect(0, y + 6, T, 2);
    ctx.fillStyle = css(mix(a.color, a.style.accent, 0.4));
    ctx.fillRect(0, y + 2, T, 4);
    ctx.fillStyle = css(lighten(mix(a.color, a.style.accent, 0.4), 0.25));
    ctx.fillRect(0, y + 2, T, 1);
  }
  if (a.below === 0) {
    ctx.fillStyle = css(darken(stone, 0.2));
    ctx.fillRect(0, T - 10, T, 10);
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(0, T - 10, T, 2);
  }
  edgeLines(ctx, a.conn, stone, 0, T);
};

const MASS_FNS: Readonly<Record<MassPainter, MassFn>> = {
  cliff,
  wall,
  building,
  stand,
  'hall-wall': hallWall,
};

export function paintMass(ctx: Ctx, painter: MassPainter, a: MassArgs): void {
  MASS_FNS[painter](ctx, a);
}

// ---- Special tiles -----------------------------------------------------------------------

export interface SpecialArgs extends MassArgs {
  /** Stairs: true when the elevation changes east–west (steps run north–south). */
  sideways: boolean;
  /** Gates: the side the way out lies on (0 up, 1 right, 2 down, 3 left). */
  toward: number;
}

/** Steps up a slope: lit treads, dark risers, curbs only on the outer sides of a staircase. */
function stairs(ctx: Ctx, a: SpecialArgs): void {
  const c = mix(a.color, a.style.stone, 0.35);
  const leftCurb = a.sideways ? (a.conn & N) === 0 : (a.conn & W) === 0;
  const rightCurb = a.sideways ? (a.conn & S) === 0 : (a.conn & E) === 0;
  const x0 = leftCurb ? 3 : 0;
  const x1 = rightCurb ? T - 3 : T;
  const w = x1 - x0;
  ctx.save();
  if (a.sideways) {
    ctx.translate(T, 0);
    ctx.rotate(Math.PI / 2);
  }
  ctx.fillStyle = css(darken(c, 0.32));
  ctx.fillRect(0, 0, T, T);
  for (let i = 0; i < 4; i++) {
    const y = i * 8;
    ctx.fillStyle = css(lighten(c, 0.14 - i * 0.02));
    ctx.fillRect(x0, y, w, 5);
    ctx.fillStyle = css(lighten(c, 0.34));
    ctx.fillRect(x0, y, w, 1);
    ctx.fillStyle = css(darken(c, 0.32));
    ctx.fillRect(x0, y + 5, w, 3);
    ctx.fillStyle = css(INK, 0.35);
    ctx.fillRect(x0, y + 7, w, 1);
  }
  if (leftCurb) {
    ctx.fillStyle = css(darken(c, 0.12));
    ctx.fillRect(0, 0, 3, T);
    ctx.fillStyle = css(INK, 0.78);
    ctx.fillRect(0, 0, 1, T);
    ctx.fillRect(2, 0, 1, T);
  }
  if (rightCurb) {
    ctx.fillStyle = css(darken(c, 0.12));
    ctx.fillRect(T - 3, 0, 3, T);
    ctx.fillStyle = css(INK, 0.78);
    ctx.fillRect(T - 3, 0, 1, T);
    ctx.fillRect(T - 1, 0, 1, T);
  }
  ctx.restore();
}

/** A stair down (into a cellar, cave or hold): a dark opening with steps sinking into it. */
function stairsDown(ctx: Ctx, a: SpecialArgs): void {
  const stone = mix(a.color, a.style.stone, 0.4);
  ctx.fillStyle = css(stone);
  ctx.fillRect(0, 0, T, T);
  ctx.fillStyle = css(INK, 0.9);
  ctx.fillRect(3, 3, 26, 26);
  for (let i = 0; i < 4; i++) {
    const y = 5 + i * 6;
    const inset = 5 + i * 1.5;
    ctx.fillStyle = css(darken(stone, 0.1 + i * 0.18));
    ctx.fillRect(inset, y, T - inset * 2, 4);
    ctx.fillStyle = css(lighten(stone, 0.2 - i * 0.08), 0.9);
    ctx.fillRect(inset, y, T - inset * 2, 1);
  }
  ctx.fillStyle = css(lighten(stone, 0.25));
  ctx.fillRect(3, 2, 26, 1);
}

function door(ctx: Ctx, a: SpecialArgs): void {
  const serviceKey = a.variant?.split(':')[0];
  const service = serviceOf(a.variant);
  const isHall = a.variant === 'hall';
  const wood = mix(a.color, 0x6a4028, 0.35);
  // Start below any service awning (y=8) or regular eave shadow (y=7) so the roofline stays intact.
  const top = service ? 8 : isHall ? 5 : 7;
  const dw = isHall ? 20 : 16;
  const dx = Math.floor((T - dw) / 2);
  const dh = T - top - 2;

  // Frame shadow + dark recessed doorway frame.
  ctx.fillStyle = css(INK, 0.92);
  ctx.fillRect(dx - 1, top - 1, dw + 2, dh + 2);
  ctx.fillStyle = css(a.style.trim);
  ctx.fillRect(dx, top, dw, dh);
  // Recessed inner door leaf.
  const innerX = dx + 2;
  const innerY = top + 2;
  const innerW = dw - 4;
  const innerH = dh - 2;
  if (serviceKey === 'store') {
    // Welcoming glass-paned shop door with warm interior glow.
    ctx.fillStyle = css(darken(wood, 0.15));
    ctx.fillRect(innerX, innerY, innerW, innerH);
    const glass = ctx.createLinearGradient(innerX, innerY, innerX, innerY + 11);
    glass.addColorStop(0, css(0xffeab8));
    glass.addColorStop(1, css(0xd29c4c));
    ctx.fillStyle = glass;
    ctx.fillRect(innerX + 1, innerY + 1, innerW - 2, 10);
    ctx.fillStyle = css(a.style.trim);
    ctx.fillRect(innerX + Math.floor(innerW / 2), innerY + 1, 1, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillRect(innerX + 2, innerY + 2, 2, 3);
  } else if (isHall) {
    // Grand double Battle Hall doors with gold crest trim.
    ctx.fillStyle = css(darken(a.style.accent, 0.45));
    ctx.fillRect(innerX, innerY, innerW, innerH);
    ctx.fillStyle = css(a.style.accent);
    ctx.fillRect(innerX + 1, innerY + 2, innerW - 2, 2);
    ctx.fillStyle = css(INK, 0.8);
    ctx.fillRect(dx + Math.floor(dw / 2), innerY, 1, innerH);
    ctx.fillStyle = css(0xf2d06b);
    ctx.fillRect(dx + Math.floor(dw / 2) - 3, innerY + 10, 2, 3);
    ctx.fillRect(dx + Math.floor(dw / 2) + 2, innerY + 10, 2, 3);
  } else {
    // Panelled wood door with recessed upper/lower panels and subtle top shadow.
    ctx.fillStyle = css(wood);
    ctx.fillRect(innerX, innerY, innerW, innerH);
    ctx.fillStyle = css(darken(wood, 0.25));
    ctx.fillRect(innerX + 1, innerY + 2, innerW - 2, 7);
    ctx.fillRect(innerX + 1, innerY + 11, innerW - 2, 7);
    ctx.fillStyle = css(lighten(wood, 0.14));
    ctx.fillRect(innerX + 2, innerY + 3, innerW - 4, 5);
    ctx.fillRect(innerX + 2, innerY + 12, innerW - 4, 5);
    // Warm transom light or brass handle.
    ctx.fillStyle = css(0xf0cc6a);
    ctx.fillRect(innerX + innerW - 3, innerY + 10, 2, 2);
  }
  // Projecting lintel header above regular doors, or crisp service emblem badge on the awning.
  if (serviceKey === 'care') {
    // Mending House emblem (cream badge with coral healing cross) centered on awning.
    ctx.fillStyle = css(INK, 0.9);
    ctx.fillRect(10, 0, 12, 9);
    ctx.fillStyle = css(0xfaf4e6);
    ctx.fillRect(11, 1, 10, 7);
    ctx.fillStyle = css(0xd0524a);
    ctx.fillRect(15, 2, 2, 5);
    ctx.fillRect(13, 4, 6, 1);
  } else if (serviceKey === 'store') {
    // Store emblem (cream badge with cobalt tag/coin mark) centered on awning.
    ctx.fillStyle = css(INK, 0.9);
    ctx.fillRect(10, 0, 12, 9);
    ctx.fillStyle = css(0xfaf4e6);
    ctx.fillRect(11, 1, 10, 7);
    ctx.fillStyle = css(0x3a74c0);
    ctx.fillRect(13, 3, 6, 4);
    ctx.fillStyle = css(0xf2c95c);
    ctx.fillRect(15, 2, 2, 2);
  } else if (!isHall) {
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(dx - 2, top - 2, dw + 4, 3);
    ctx.fillStyle = css(lighten(a.style.trim, 0.25));
    ctx.fillRect(dx - 1, top - 1, dw + 2, 1);
  }
  // Worn stone doorstep + welcoming threshold mat.
  ctx.fillStyle = css(INK, 0.8);
  ctx.fillRect(dx - 2, T - 3, dw + 4, 3);
  ctx.fillStyle = css(mix(a.style.stone, 0xffffff, 0.22));
  ctx.fillRect(dx - 1, T - 3, dw + 2, 2);
  if (service) {
    ctx.fillStyle = css(service.band);
    ctx.fillRect(dx + 2, T - 2, dw - 4, 2);
  }
}

function gate(ctx: Ctx, a: SpecialArgs): void {
  // A region gate: paving marked with the accent, chevrons pointing the way.
  const c = mix(a.color, 0xd8d0b8, 0.5);
  ctx.fillStyle = css(darken(c, 0.2));
  ctx.fillRect(0, 0, T, T);
  ctx.fillStyle = css(c);
  ctx.fillRect(1, 1, T - 2, T - 2);
  const glow = ctx.createRadialGradient(16, 16, 2, 16, 16, 18);
  glow.addColorStop(0, css(lighten(a.style.accent, 0.4), 0.55));
  glow.addColorStop(1, css(a.style.accent, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, T, T);
  ctx.strokeStyle = css(a.style.accent);
  ctx.lineWidth = 2;
  ctx.translate(T / 2, T / 2);
  ctx.rotate((a.toward * Math.PI) / 2);
  ctx.translate(-T / 2, -T / 2);
  for (const y of [11, 19]) {
    ctx.beginPath();
    ctx.moveTo(9, y + 4);
    ctx.lineTo(16, y - 2);
    ctx.lineTo(23, y + 4);
    ctx.stroke();
  }
}

function dig(ctx: Ctx, a: SpecialArgs): void {
  const c = mix(a.color, 0x6a5030, 0.4);
  ctx.fillStyle = css(darken(c, 0.2));
  ctx.beginPath();
  ctx.ellipse(16, 18, 11, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = css(c);
  ctx.beginPath();
  ctx.ellipse(16, 16, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = css(darken(c, 0.5));
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(10, 15);
  ctx.lineTo(14, 18);
  ctx.lineTo(18, 14);
  ctx.lineTo(22, 17);
  ctx.stroke();
  glint(ctx, 20, 12, 3, 0.7);
  ctx.fillStyle = '#fff';
  ctx.fillRect(20, 12, 1, 1);
}

function climbFace(ctx: Ctx, a: SpecialArgs): void {
  const face = darken(mix(a.color, a.style.stone, 0.4), 0.05);
  rockFace(ctx, face, a.rng, 0, undefined);
  // Hand and foot holds.
  for (let i = 0; i < 5; i++) {
    const x = 6 + ((i * 11) % 22);
    const y = 4 + i * 6;
    ctx.fillStyle = css(INK, 0.7);
    ctx.fillRect(x, y + 1, 5, 2);
    ctx.fillStyle = css(lighten(face, 0.3));
    ctx.fillRect(x, y, 5, 1);
  }
}

function ladder(ctx: Ctx, a: SpecialArgs): void {
  climbFace(ctx, a);
  const vine = a.variant === 'vine';
  const rail = vine ? 0x4a7a2a : 0x9a7a52;
  for (const x of [9, 22]) {
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(x - 1, 0, 4, T);
    ctx.fillStyle = css(rail);
    ctx.fillRect(x, 0, 2, T);
  }
  for (let y = 3; y < T; y += 7) {
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(9, y - 1, 15, 4);
    ctx.fillStyle = css(vine ? 0x6a9a3a : 0xb08a5a);
    ctx.fillRect(10, y, 13, 2);
  }
  if (vine)
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = css(i % 2 ? 0x6aaa4a : 0x4a8a3a);
      ctx.beginPath();
      ctx.ellipse(a.rng.range(6, 26), a.rng.range(2, 30), 2.4, 1.4, a.rng.range(0, 3), 0, Math.PI * 2);
      ctx.fill();
    }
}

function ropeBridge(ctx: Ctx, a: SpecialArgs): void {
  // Planks across the span with rope rails; drawn over whatever lies beneath.
  const plank = a.variant === 'plank' ? mix(a.color, 0x9a7a52, 0.4) : 0x9a7a52;
  const vertical = (a.conn & (N | S)) !== 0 && (a.conn & (E | W)) === 0;
  ctx.save();
  if (vertical) {
    ctx.translate(T, 0);
    ctx.rotate(Math.PI / 2);
  }
  ctx.fillStyle = css(INK, 0.35);
  ctx.fillRect(0, 22, T, 6);
  for (let x = 0; x < T; x += 5) {
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(x, 6, 5, 18);
    ctx.fillStyle = css(mix(plank, a.rng.next() < 0.5 ? 0xffffff : INK, a.rng.range(0, 0.12)));
    ctx.fillRect(x + 0.5, 7, 3.5, 16);
  }
  // Rails only on the open sides, so a wide span reads as one bridge.
  const railN = vertical ? !(a.conn & E) : !(a.conn & N);
  const railS = vertical ? !(a.conn & W) : !(a.conn & S);
  for (const y of [...(railN ? [5] : []), ...(railS ? [23] : [])]) {
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(0, y - 1, T, 3);
    ctx.fillStyle = css(0xc8a870);
    ctx.fillRect(0, y, T, 1);
  }
  ctx.restore();
}

function dais(ctx: Ctx, a: SpecialArgs): void {
  // A raised platform; its rim shows where it ends.
  const c = mix(a.color, 0xd8ccb0, 0.25);
  ctx.fillStyle = css(c);
  ctx.fillRect(0, 0, T, T);
  ctx.fillStyle = css(lighten(c, 0.1));
  ctx.fillRect(2, 2, T - 4, T - 4);
  const hall = a.style.hall;
  ctx.strokeStyle = css(hall ? hall.color : a.style.accent, 0.7);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc((a.conn & W ? 0 : 16) + (a.conn & E ? 16 : 0), 16, 10, 0, Math.PI * 2);
  ctx.stroke();
  // In a hall the dais carries the hall type's motif, once per dais (on its north-west tile).
  if (hall && !(a.conn & N) && !(a.conn & W)) {
    ctx.fillStyle = css(darken(hall.color, 0.2), 0.35);
    ctx.beginPath();
    ctx.arc(16, 16, 11, 0, Math.PI * 2);
    ctx.fill();
    drawMotif(ctx, hall.motif, 16, 16, 7, hall.color);
  }
  if (!(a.conn & N)) {
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(0, 0, T, 2);
  }
  if (!(a.conn & S)) {
    ctx.fillStyle = css(darken(c, 0.35));
    ctx.fillRect(0, T - 5, T, 5);
    ctx.fillStyle = css(INK, 0.8);
    ctx.fillRect(0, T - 1, T, 1);
  }
  if (!(a.conn & W)) {
    ctx.fillStyle = css(INK, 0.6);
    ctx.fillRect(0, 0, 1, T);
  }
  if (!(a.conn & E)) {
    ctx.fillStyle = css(darken(c, 0.3));
    ctx.fillRect(T - 2, 0, 2, T);
  }
}

/** Overhead foliage: a dense leaf mass, lobed and outlined where it ends, shaded like a crown. */
function canopyTile(ctx: Ctx, a: SpecialArgs): void {
  const c = mix(a.color, a.style.foliage.color, a.style.foliage.mix);
  const r = a.rng;
  const open = (bit: number) => !(a.conn & bit);
  const inset = (bit: number) => (open(bit) ? 7 : 0);
  const l = inset(W);
  const t = inset(N);
  const rr = T - inset(E);
  const b = T - inset(S);
  const lobes: [number, number][] = [];
  if (open(N)) for (let x = l + 3; x < rr; x += 9) lobes.push([x + r.range(0, 2), t]);
  if (open(S)) for (let x = l + 3; x < rr; x += 9) lobes.push([x + r.range(0, 2), b]);
  if (open(W)) for (let y = t + 3; y < b; y += 9) lobes.push([l, y + r.range(0, 2)]);
  if (open(E)) for (let y = t + 3; y < b; y += 9) lobes.push([rr, y + r.range(0, 2)]);
  const path = () => {
    ctx.beginPath();
    ctx.rect(l, t, rr - l, b - t);
    for (const [x, y] of lobes) {
      ctx.moveTo(x + 6.5, y);
      ctx.arc(x, y, 6.5, 0, Math.PI * 2);
    }
  };
  // Ink only shows where the canopy ends: stroke first, then the fill covers inner strokes.
  path();
  ctx.lineWidth = 2;
  ctx.strokeStyle = css(INK, 0.85);
  ctx.stroke();
  path();
  ctx.fillStyle = css(c);
  ctx.fill('nonzero');
  ctx.save();
  path();
  ctx.clip('nonzero');
  for (let i = 0; i < 10; i++) {
    const x = r.range(0, T);
    const y = r.range(0, T);
    const rad = r.range(4, 7);
    ctx.fillStyle = css(darken(c, 0.28), 0.7);
    ctx.beginPath();
    ctx.arc(x + 1.5, y + 2, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(lighten(c, 0.14), 0.85);
    ctx.beginPath();
    ctx.arc(x, y, rad * 0.75, 0, Math.PI * 2);
    ctx.fill();
  }
  // Volume across the tile, and the dark underside where the canopy ends to the south.
  ctx.beginPath();
  ctx.rect(0, 0, T, T);
  volume(ctx, 0, 0, T, T, 0.7);
  if (open(S)) {
    const g = ctx.createLinearGradient(0, b - 8, 0, b + 6);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, css(INK, 0.4));
    ctx.fillStyle = g;
    ctx.fillRect(0, b - 8, T, 14);
  }
  ctx.restore();
}

/** Paints a special tile (32 × 32). `roof` and `canopy` are joined over the overhead layer. */
export function paintSpecial(ctx: Ctx, painter: SpecialPainter, a: SpecialArgs): void {
  switch (painter) {
    case 'stairs':
      stairs(ctx, a);
      return;
    case 'stairs-down':
      stairsDown(ctx, a);
      return;
    case 'door':
      door(ctx, a);
      return;
    case 'gate':
      gate(ctx, a);
      return;
    case 'dig':
      dig(ctx, a);
      return;
    case 'ladder':
      ladder(ctx, a);
      return;
    case 'rope-bridge':
      ropeBridge(ctx, a);
      return;
    case 'climb-face':
      climbFace(ctx, a);
      return;
    case 'roof':
      if (serviceOf(a.variant))
        paintRoof(ctx, serviceOf(a.variant)?.roof ?? a.color, a.style, a.rng, a.conn, 'tile', a.feature);
      else if (a.variant === 'hall')
        paintRoof(
          ctx,
          mix(darken(a.style.accent, 0.35), a.color, 0.25),
          a.style,
          a.rng,
          a.conn,
          'slate',
          a.feature,
        );
      else paintRoof(ctx, roofTone(a.color, a.style), a.style, a.rng, a.conn, a.style.roof, a.feature);
      return;
    case 'canopy':
      canopyTile(ctx, a);
      return;
    case 'dais':
      dais(ctx, a);
      return;
  }
}

/** Specials drawn over a ground (their own tile does not fill). */
export const SPECIAL_OVER_GROUND: ReadonlySet<SpecialPainter> = new Set(['door', 'dig', 'rope-bridge']);
