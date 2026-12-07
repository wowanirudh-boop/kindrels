/**
 * Props of first-wilds's own (track E1), named by `{ paint: 'regional', variant: '<name>' }` in
 * `content/art/environment/regional/first-wilds.ts`. Names start with the region id so they never
 * collide. Each draws one tile at (0, 0) with room to overhang (see `../props.ts`).
 *
 * The First Wilds is primordial: ancient trees far larger than elsewhere, standing stones grown
 * over with lichen, fossils weathering out of the rock and banded red sandstone. Every prop keeps
 * the creature style's finish (ink outline under the fill, volume overlay, soft ground shadow).
 */
import { crown, type PropFn } from '../props';
import {
  type Ctx,
  css,
  darken,
  glint,
  groundShadow,
  INK,
  inked,
  lighten,
  mix,
  type Rng,
  volume,
} from '../util';

/** Lichen on old stone: pale yellow and grey-green flecks. */
const LICHEN = [0xc8c070, 0x9ab060, 0xd8d0a0] as const;

function lichen(ctx: Ctx, rng: Rng, x0: number, y0: number, x1: number, y1: number, n: number): void {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = css(LICHEN[i % LICHEN.length] ?? 0xc8c070, 0.75);
    ctx.beginPath();
    ctx.ellipse(
      rng.range(x0, x1),
      rng.range(y0, y1),
      rng.range(1, 2.6),
      rng.range(0.8, 1.8),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
}

/** A stroke drawn twice: ink underneath, then the colour on top (bones, roots, moss strands). */
function inkStroke(ctx: Ctx, path: () => void, color: number, width: number): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = css(INK, 0.88);
  ctx.lineWidth = width + 2;
  ctx.beginPath();
  path();
  ctx.stroke();
  ctx.strokeStyle = css(color);
  ctx.lineWidth = width;
  ctx.beginPath();
  path();
  ctx.stroke();
}

// ---- Ancient trees -----------------------------------------------------------------------

const BARK = 0x5e4a3a;

/**
 * A primeval giant: a trunk as wide as its tile, buttress roots spreading over the ground and a
 * broad crown with hanging moss. Neighbouring giants overlap crown over trunk, so a stand reads
 * as one old-growth canopy.
 */
const giantTree: PropFn = (ctx, a) => {
  const r = a.rng;
  const bark = mix(BARK, a.color, 0.15);
  const leaf = mix(mix(a.color, 0x2f6a34, 0.35), a.style.foliage.color, a.style.foliage.mix);
  groundShadow(ctx, 16, 30, 22, 6, 0.42);
  // Buttress roots fanning out over the ground.
  for (const [x0, x1, y1] of [
    [9, -5, 31],
    [13, 4, 33],
    [19, 28, 33],
    [23, 37, 31],
  ] as const)
    inkStroke(
      ctx,
      () => {
        ctx.moveTo(x0, 20);
        ctx.quadraticCurveTo(x0 + (x1 - x0) * 0.2, y1 - 2, x1, y1);
      },
      darken(bark, 0.05),
      4,
    );
  // The trunk: wide, slightly twisted, flaring at the foot.
  const lean = r.range(-1.5, 1.5);
  const trunkPath = () => {
    ctx.beginPath();
    ctx.moveTo(0, 31);
    ctx.quadraticCurveTo(6, 26, 5 + lean, 10);
    ctx.lineTo(6 + lean, -8);
    ctx.lineTo(26 + lean, -8);
    ctx.lineTo(27 + lean, 10);
    ctx.quadraticCurveTo(26, 26, 32, 31);
    ctx.closePath();
  };
  trunkPath();
  inked(ctx, css(bark), 2.2);
  trunkPath();
  volume(ctx, 0, -8, 32, 39, 1.25, 0.3, 0.5);
  // Deep bark furrows.
  ctx.strokeStyle = css(darken(bark, 0.45), 0.9);
  ctx.lineWidth = 1.2;
  for (const x of [9, 13, 17, 21, 24]) {
    ctx.beginPath();
    ctx.moveTo(x + lean, -6);
    ctx.bezierCurveTo(x + r.range(-3, 3), 6, x + r.range(-3, 3), 18, x + (x - 16) * 0.7, 30);
    ctx.stroke();
  }
  ctx.strokeStyle = css(lighten(bark, 0.22), 0.7);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(7 + lean, -4);
  ctx.quadraticCurveTo(6, 12, 4, 28);
  ctx.stroke();
  // A hollow on some trunks.
  if (r.chance(0.5)) {
    const hx = 16 + r.range(-3, 3);
    ctx.beginPath();
    ctx.ellipse(hx, 18, 3, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = css(INK, 0.85);
    ctx.fill();
    ctx.strokeStyle = css(lighten(bark, 0.25), 0.8);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(hx, 18, 3.6, 5.1, 0, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();
  }
  // Moss climbing the trunk.
  ctx.fillStyle = css(mix(leaf, 0x8ab84a, 0.45), 0.85);
  for (let i = 0; i < 5; i++)
    ctx.fillRect(Math.round(r.range(6, 23)), Math.round(r.range(4, 26)), Math.round(r.range(2, 4)), 2);
  // The crown: broad, layered, overhanging the neighbours.
  // Kept inside the sprite's overhang (the top lobe reaches y = -24 with its outline). Lobes
  // shift per tile so a stand of giants reads as one uneven canopy, not rows of the same crown.
  const cy = -9 + r.range(-0.5, 0.5);
  const jx = () => r.range(-3, 3);
  const jy = () => r.range(-2, 2);
  const lobes: [number, number, number][] = [
    [16 + jx(), cy - 2, 12.5],
    [2 + jx(), cy + 4 + jy(), r.range(9.5, 12)],
    [30 + jx(), cy + 4 + jy(), r.range(9.5, 12)],
    [7 + jx(), cy - 5, 9],
    [25 + jx(), cy - 5, 9],
    [-8 + jx() * 0.5, cy + 8 + jy(), r.range(5, 8)],
    [40 + jx() * 0.5, cy + 8 + jy(), r.range(5, 8)],
    [16 + jx(), cy + 9 + jy(), r.range(8, 10)],
  ];
  crown(ctx, lobes, leaf, r, [-14, cy - 17, 60, 34]);
  // Moss hanging from the crown's underside.
  const moss = mix(leaf, 0xb8c878, 0.5);
  for (const x of [-5, 2, 29, 37]) {
    const len = r.range(5, 10);
    inkStroke(
      ctx,
      () => {
        ctx.moveTo(x, cy + 10);
        ctx.quadraticCurveTo(x + 1, cy + 10 + len * 0.6, x - 0.5, cy + 10 + len);
      },
      moss,
      1.6,
    );
  }
};

/** A hall's root column: a knot of old roots rising into the roof, mossed at the foot. */
const rootPillar: PropFn = (ctx, a) => {
  const r = a.rng;
  const bark = mix(0x6a5a40, a.color, 0.4);
  groundShadow(ctx, 16, 30, 18, 5, 0.4);
  // Feet spreading over the floor.
  for (const [x0, x1] of [
    [10, -2],
    [14, 6],
    [18, 26],
    [22, 34],
  ] as const)
    inkStroke(
      ctx,
      () => {
        ctx.moveTo(x0, 18);
        ctx.quadraticCurveTo(x0 + (x1 - x0) * 0.3, 30, x1, 31);
      },
      bark,
      4,
    );
  // Three twisted strands braided into one column.
  for (let k = 0; k < 3; k++) {
    const x = 9 + k * 7;
    const tone = k === 1 ? lighten(bark, 0.08) : bark;
    inkStroke(
      ctx,
      () => {
        ctx.moveTo(x, 28);
        ctx.bezierCurveTo(x + 6, 14, x - 6, 0, x + (k - 1) * 6, -22);
      },
      tone,
      7,
    );
  }
  ctx.beginPath();
  ctx.rect(4, -22, 24, 52);
  volume(ctx, 4, -22, 24, 52, 0.6);
  ctx.fillStyle = css(0x6a9a3a, 0.85);
  for (let i = 0; i < 5; i++) ctx.fillRect(Math.round(r.range(4, 26)), Math.round(r.range(16, 28)), 3, 2);
};

// ---- Stone ---------------------------------------------------------------------------------

/** A standing stone: tall, leaning, grown over with lichen; an old carved spiral glows faintly. */
const menhir: PropFn = (ctx, a) => {
  const r = a.rng;
  const c = mix(a.color, a.style.stone, 0.35);
  const lean = r.range(-2, 2);
  const top = -22 + r.range(-2, 2);
  groundShadow(ctx, 18, 29, 13, 4.5, 0.42);
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(5, 30);
    ctx.lineTo(7 + lean * 0.5, 4);
    ctx.quadraticCurveTo(7 + lean, top + 2, 15 + lean, top);
    ctx.quadraticCurveTo(25 + lean, top + 1, 25 + lean * 0.6, 2);
    ctx.lineTo(27, 30);
    ctx.quadraticCurveTo(16, 32, 5, 30);
    ctx.closePath();
  };
  path();
  inked(ctx, css(c), 2.4);
  // The shaded east face.
  ctx.save();
  path();
  ctx.clip();
  ctx.fillStyle = css(darken(c, 0.22));
  ctx.beginPath();
  ctx.moveTo(20 + lean, top);
  ctx.lineTo(28 + lean, top);
  ctx.lineTo(28, 31);
  ctx.lineTo(21, 31);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  path();
  volume(ctx, 5, top, 22, 52, 1.1);
  // A carved spiral on the lit face, its groove holding a faint glow of the region's accent.
  const sx = 13.5 + lean * 0.5;
  const sy = 2;
  ctx.strokeStyle = css(darken(c, 0.45), 0.9);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let t = 0; t <= 1; t += 0.05) {
    const ang = t * Math.PI * 4.2;
    const rad = 0.6 + t * 4.5;
    const x = sx + Math.cos(ang) * rad;
    const y = sy + Math.sin(ang) * rad;
    if (t === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = css(a.style.accent, 0.6);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  // Tally notches below.
  ctx.fillStyle = css(darken(c, 0.4));
  for (let i = 0; i < 3; i++) ctx.fillRect(Math.round(10 + i * 3 + lean * 0.3), 13, 1, 5);
  lichen(ctx, r, 8, top + 4, 22, 27, 9);
  // Moss creeping up the foot.
  ctx.fillStyle = css(0x5a8a3a, 0.85);
  ctx.beginPath();
  ctx.ellipse(12, 28, 6, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  glint(ctx, 11 + lean, top + 6, 3.5, 0.45);
};

/** An irregular rock silhouette: a closed polygon through jittered points along a hump. */
function rockPath(ctx: Ctx, pts: readonly (readonly [number, number])[]): void {
  ctx.beginPath();
  const first = pts[0] ?? [0, 30];
  ctx.moveTo(first[0], first[1]);
  for (const [x, y] of pts.slice(1)) ctx.lineTo(x, y);
  ctx.quadraticCurveTo(16, 33, first[0], first[1]);
  ctx.closePath();
}

/**
 * A fossil bed: a sandstone block with bones weathering out of it. Each tile shows ribs, a long
 * skull or a great tusk arching out of the rock (the choice is per tile, so a bed mixes them).
 */
const fossil: PropFn = (ctx, a) => {
  const r = a.rng;
  const bone = mix(a.color, 0xf2e8d0, 0.4);
  const rock = mix(a.style.stone, 0xc89464, 0.4);
  const j = () => r.range(-1.5, 1.5);
  const pts: [number, number][] = [
    [1, 30],
    [0, 18 + j()],
    [5, 10 + j()],
    [13, 7 + j()],
    [22, 8 + j()],
    [29, 13 + j()],
    [32, 22 + j()],
    [31, 30],
  ];
  groundShadow(ctx, 17, 29, 17, 5, 0.4);
  const kind = r.int(3);
  if (kind === 2) {
    // A great tusk curving up out of the rock, drawn behind the block.
    inkStroke(
      ctx,
      () => {
        ctx.moveTo(8, 16);
        ctx.bezierCurveTo(4, -2, 18, -14, 28, -8);
      },
      bone,
      4.5,
    );
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(7, 10);
    ctx.bezierCurveTo(5, -1, 16, -11, 25, -9);
    ctx.stroke();
  }
  rockPath(ctx, pts);
  inked(ctx, css(rock), 2.2);
  ctx.save();
  rockPath(ctx, pts);
  ctx.clip();
  // Sediment courses and a lit top plane.
  for (let y = 12; y < 32; y += 5) {
    ctx.fillStyle = css(((y - 12) / 5) % 2 ? darken(rock, 0.1) : lighten(rock, 0.06), 0.8);
    ctx.fillRect(-2, y, 36, 3);
  }
  ctx.fillStyle = css(lighten(rock, 0.2));
  ctx.beginPath();
  ctx.moveTo(4, 12);
  ctx.lineTo(13, 8);
  ctx.lineTo(22, 9);
  ctx.lineTo(28, 14);
  ctx.lineTo(16, 15);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = css(INK, 0.2);
  ctx.fillRect(23, 0, 12, 34);
  ctx.restore();
  rockPath(ctx, pts);
  volume(ctx, 0, 7, 32, 25, 0.9);
  // Bones set into the face: a dark groove under each so they read as embedded.
  const embed = (path: () => void, w: number) => {
    ctx.lineCap = 'round';
    ctx.strokeStyle = css(darken(rock, 0.45), 0.9);
    ctx.lineWidth = w + 1.6;
    ctx.beginPath();
    path();
    ctx.stroke();
    ctx.strokeStyle = css(bone);
    ctx.lineWidth = w;
    ctx.beginPath();
    path();
    ctx.stroke();
  };
  if (kind === 0) {
    // A rib cage lying in the rock: a spine and four curved ribs.
    embed(() => {
      ctx.moveTo(4, 16);
      ctx.lineTo(28, 17);
    }, 2.2);
    for (let i = 0; i < 4; i++) {
      const x = 7 + i * 6;
      embed(() => {
        ctx.moveTo(x, 17);
        ctx.quadraticCurveTo(x - 4, 22, x + 1, 27);
      }, 1.6);
    }
  } else if (kind === 1) {
    // A long skull in profile, its jaw full of teeth.
    ctx.beginPath();
    ctx.moveTo(5, 21);
    ctx.quadraticCurveTo(6, 13, 14, 13);
    ctx.quadraticCurveTo(24, 13, 28, 19);
    ctx.lineTo(27, 22);
    ctx.lineTo(9, 25);
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = css(darken(rock, 0.45), 0.9);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = css(bone);
    ctx.fill();
    ctx.fillStyle = css(darken(rock, 0.5));
    ctx.beginPath();
    ctx.ellipse(12, 17.5, 2.4, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(16, 16, 5, 2);
    ctx.fillRect(10, 22, 16, 1);
    ctx.fillStyle = css(lighten(bone, 0.2));
    for (let x = 11; x < 25; x += 3) ctx.fillRect(x, 21, 1, 2);
  } else {
    // Vertebrae of the tusk's owner along the face.
    for (let i = 0; i < 4; i++) {
      const x = 8 + i * 5.5;
      const y = 21 + Math.sin(i) * 1.5;
      ctx.fillStyle = css(darken(rock, 0.45), 0.9);
      ctx.beginPath();
      ctx.ellipse(x, y, 2.8, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = css(bone);
      ctx.beginPath();
      ctx.ellipse(x, y, 2, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  glint(ctx, 10, 10, 3.5, 0.35);
};

/**
 * Red sandstone weathered into a crag: an uneven top, banded strata and a shaded east side.
 * Clusters of these become canyon cliffs (the material's `cluster`).
 */
const hoodoo: PropFn = (ctx, a) => {
  const r = a.rng;
  const c = mix(a.color, 0xc0603a, 0.3);
  const j = () => r.range(-2, 2);
  const tall = r.chance(0.5);
  const peak = tall ? -8 + j() : 2 + j();
  const pts: [number, number][] = [
    [1, 30],
    [0, 20 + j()],
    [3, 12 + j()],
    [7, peak + 6],
    [10, peak],
    [16, peak + 2 + j()],
    [19, peak + 8],
    [24, 6 + j()],
    [29, 9 + j()],
    [32, 20 + j()],
    [31, 30],
  ];
  groundShadow(ctx, 17, 29, 17, 5, 0.42);
  rockPath(ctx, pts);
  inked(ctx, css(c), 2.2);
  ctx.save();
  rockPath(ctx, pts);
  ctx.clip();
  // Strata: alternating courses with a lit upper edge, slightly tilted.
  const tilt = r.range(-0.06, 0.06);
  ctx.save();
  ctx.translate(16, 16);
  ctx.rotate(tilt);
  ctx.translate(-16, -16);
  for (let y = peak + 2, k = 0; y < 34; y += 4 + (k % 3), k++) {
    ctx.fillStyle = css(k % 2 ? darken(c, 0.16) : lighten(c, 0.1), 0.85);
    ctx.fillRect(-4, y, 40, 2.5);
    ctx.fillStyle = css(lighten(c, 0.28), 0.45);
    ctx.fillRect(-4, y, 40, 1);
  }
  ctx.restore();
  // The shaded east side and a crack.
  ctx.fillStyle = css(INK, 0.24);
  ctx.beginPath();
  ctx.moveTo(19, peak + 8);
  ctx.quadraticCurveTo(23, 18, 22, 32);
  ctx.lineTo(34, 32);
  ctx.lineTo(34, peak);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = css(darken(c, 0.5), 0.8);
  ctx.lineWidth = 1;
  ctx.beginPath();
  const cx = r.range(8, 14);
  ctx.moveTo(cx, peak + 6);
  ctx.lineTo(cx + 2, 16);
  ctx.lineTo(cx - 1, 26);
  ctx.stroke();
  ctx.restore();
  rockPath(ctx, pts);
  volume(ctx, 0, peak, 32, 32 - peak, 0.9);
  glint(ctx, 8, peak + 5, 3.5, 0.4);
};

/** A fire bowl of the halls: a stone basin on three bone legs, its flame in the region's accent. */
const fireBowl: PropFn = (ctx, a) => {
  const bone = 0xe4d8b8;
  const stone = mix(a.style.stone, 0x4a4040, 0.4);
  groundShadow(ctx, 16, 29, 10, 3, 0.4);
  for (const [x0, x1] of [
    [11, 7],
    [16, 16],
    [21, 25],
  ] as const)
    inkStroke(
      ctx,
      () => {
        ctx.moveTo(x0, 13);
        ctx.lineTo(x1, 29);
      },
      bone,
      2,
    );
  ctx.beginPath();
  ctx.moveTo(5, 7);
  ctx.lineTo(27, 7);
  ctx.quadraticCurveTo(25, 16, 16, 16);
  ctx.quadraticCurveTo(7, 16, 5, 7);
  ctx.closePath();
  inked(ctx, css(stone), 1.8);
  ctx.fillStyle = css(lighten(stone, 0.2));
  ctx.fillRect(6, 7, 20, 1);
  flame(ctx, 16, 5, a.style.accent);
};

function flame(ctx: Ctx, fx: number, fy: number, accent: number): void {
  const glow = ctx.createRadialGradient(fx, fy, 1, fx, fy, 16);
  glow.addColorStop(0, css(lighten(accent, 0.5), 0.6));
  glow.addColorStop(1, css(accent, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(fx - 16, fy - 16, 32, 32);
  ctx.fillStyle = css(accent);
  ctx.beginPath();
  ctx.moveTo(fx - 5, fy + 2);
  ctx.quadraticCurveTo(fx - 4, fy - 6, fx, fy - 11);
  ctx.quadraticCurveTo(fx + 4, fy - 6, fx + 5, fy + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = css(0xfff0b0);
  ctx.beginPath();
  ctx.ellipse(fx, fy - 1, 1.8, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
}

export const PROPS: Readonly<Record<string, PropFn>> = {
  'first-wilds-giant-tree': giantTree,
  'first-wilds-root-pillar': rootPillar,
  'first-wilds-menhir': menhir,
  'first-wilds-fossil': fossil,
  'first-wilds-hoodoo': hoodoo,
  'first-wilds-fire-bowl': fireBowl,
};
