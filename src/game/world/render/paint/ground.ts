/**
 * Ground painters (track E1): one 32 px tile of each ground kind, seamless with itself, from the
 * legend's base colour. Detail is soft and low-contrast so that props, tufts and actors stay
 * the strongest shapes on screen; light comes from the upper left as on the creatures.
 */
import type { GroundPainter } from '../../../../../content/art/environment';
import { blobPath, type Ctx, css, darken, glint, INK, lighten, mix, Rng, T, warm, wrapped } from './util';

type GroundFn = (ctx: Ctx, c: number, rng: Rng, variant: string | undefined) => void;

function fill(ctx: Ctx, c: number): void {
  ctx.fillStyle = css(c);
  ctx.fillRect(0, 0, T, T);
}

/** Soft mottling: paired light/dark low-alpha blobs so neighbouring tile variants stay luminance-balanced. */
function mottle(ctx: Ctx, c: number, rng: Rng, n = 6, amount = 0.055, size = 9): void {
  const count = n % 2 === 0 ? n : n + 1;
  for (let i = 0; i < count; i++) {
    const x = rng.range(0, T);
    const y = rng.range(0, T);
    const r = rng.range(size * 0.75, size * 1.15);
    const tone = i % 2 === 0 ? lighten(c, amount) : darken(c, amount);
    const seed = rng.int(1e9);
    wrapped(ctx, () => {
      ctx.fillStyle = css(tone, 0.36);
      const local = new Rng(seed);
      blobPath(ctx, x, y, r, r * 0.8, local, 0.22);
      ctx.fill();
    });
  }
}

function specks(ctx: Ctx, rng: Rng, n: number, colors: readonly string[], w = 1, h = 1): void {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = colors[i % colors.length] ?? '#000';
    ctx.fillRect(Math.floor(rng.range(0, T)), Math.floor(rng.range(0, T)), w, h);
  }
}

/** Short grass blades: a dark stroke with a lit tip. */
function blades(ctx: Ctx, c: number, rng: Rng, n: number, len = 3): void {
  const dark = css(darken(c, 0.22));
  const lit = css(lighten(c, 0.22));
  for (let i = 0; i < n; i++) {
    const x = Math.floor(rng.range(0, T));
    const y = Math.floor(rng.range(0, T));
    const l = Math.max(2, Math.round(len * rng.range(0.6, 1.2)));
    wrapped(ctx, () => {
      ctx.fillStyle = dark;
      ctx.fillRect(x, y - l + 1, 1, l);
      ctx.fillStyle = lit;
      ctx.fillRect(x + (rng.next() < 0.5 ? 1 : -1), y - l, 1, 1);
    });
  }
}

function pebbles(ctx: Ctx, c: number, rng: Rng, n: number, size = 1.6): void {
  for (let i = 0; i < n; i++) {
    const x = rng.range(2, T - 2);
    const y = rng.range(2, T - 2);
    const r = rng.range(size * 0.6, size * 1.3);
    ctx.fillStyle = css(darken(c, 0.35), 0.5);
    ctx.beginPath();
    ctx.ellipse(x + 0.6, y + 0.8, r, r * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(lighten(c, 0.12));
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(lighten(c, 0.4), 0.7);
    ctx.fillRect(Math.round(x - r * 0.5), Math.round(y - r * 0.5), 1, 1);
  }
}

/** A bevelled slab: lit top-left edges, shaded bottom-right edges, an ink-tinted joint. */
function slab(ctx: Ctx, x: number, y: number, w: number, h: number, c: number, joint: number): void {
  ctx.fillStyle = css(joint);
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = css(c);
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = css(lighten(c, 0.18));
  ctx.fillRect(x + 1, y + 1, w - 2, 1);
  ctx.fillRect(x + 1, y + 1, 1, h - 2);
  ctx.fillStyle = css(darken(c, 0.16));
  ctx.fillRect(x + 1, y + h - 2, w - 2, 1);
  ctx.fillRect(x + w - 2, y + 1, 1, h - 2);
}

const grass: GroundFn = (ctx, c0, rng, v) => {
  const c = v === 'dry' ? warm(c0, 0.15) : c0;
  fill(ctx, c);
  mottle(ctx, c, rng, 6, 0.05, 10);
  blades(ctx, c, rng, v === 'lawn' ? 10 : 18, v === 'lawn' ? 2 : 3);
  if (v === 'flowers' || v === 'coast') {
    const cols = v === 'coast' ? [0xf0a0c0, 0xffffff] : [0xf4e070, 0xffffff, 0xe890c0, 0xa0b8f0];
    for (let i = 0; i < 5; i++) {
      const x = Math.floor(rng.range(2, T - 3));
      const y = Math.floor(rng.range(2, T - 3));
      ctx.fillStyle = css(darken(c, 0.3));
      ctx.fillRect(x, y + 1, 2, 1);
      ctx.fillStyle = css(cols[i % cols.length] ?? 0xffffff);
      ctx.fillRect(x, y, 2, 1);
    }
  }
  if (v === 'heath') specks(ctx, rng, 10, [css(mix(c, 0xa05a9a, 0.5))], 2, 1);
  if (v === 'terrace') {
    // Terrace grass: faint contour lines of the cultivated steps.
    ctx.fillStyle = css(darken(c, 0.12), 0.24);
    ctx.fillRect(0, 10, T, 1);
    ctx.fillRect(0, 26, T, 1);
  }
};

const dirt: GroundFn = (ctx, c0, rng, v) => {
  const c = v === 'red' ? warm(c0, 0.1) : c0;
  fill(ctx, c);
  mottle(ctx, c, rng, 4, 0.045, 13);
  if (v === 'road') {
    ctx.fillStyle = css(darken(c, 0.1), 0.6);
    ctx.fillRect(0, 9, T, 2);
    ctx.fillRect(0, 22, T, 2);
  }
  pebbles(ctx, c, rng, v === 'path' ? 4 : 3);
  specks(ctx, rng, 14, [css(darken(c, 0.18)), css(lighten(c, 0.15))]);
  if (v === 'dry' || v === 'red') {
    ctx.strokeStyle = css(darken(c, 0.2), 0.6);
    ctx.lineWidth = 1;
    ctx.beginPath();
    const x = rng.range(6, 26);
    const y = rng.range(6, 26);
    ctx.moveTo(x, y);
    ctx.lineTo(x + rng.range(-6, 6), y + rng.range(3, 7));
    ctx.lineTo(x + rng.range(-8, 8), y + rng.range(8, 12));
    ctx.stroke();
  }
};

const mud: GroundFn = (ctx, c, rng, v) => {
  const base = v === 'peat' ? darken(c, 0.1) : c;
  fill(ctx, base);
  mottle(ctx, base, rng, 3, 0.045, 14);
  // Wet sheen: small light streaks, as on a tidal flat.
  for (let i = 0; i < 4; i++) {
    const x = rng.range(2, T - 10);
    const y = rng.range(3, T - 3);
    ctx.fillStyle = css(lighten(base, v === 'hot' ? 0.2 : 0.28), 0.55);
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(rng.range(4, 9)), 1);
  }
  if (v === 'paddy') {
    ctx.fillStyle = css(mix(base, 0x7ab0d0, 0.35), 0.5);
    ctx.fillRect(0, 0, T, T);
    ctx.fillStyle = css(darken(base, 0.15), 0.8);
    ctx.fillRect(0, 0, T, 2);
  }
  if (v === 'hot') {
    for (let i = 0; i < 3; i++) {
      const x = rng.range(5, 27);
      const y = rng.range(5, 27);
      ctx.strokeStyle = css(darken(base, 0.35), 0.7);
      ctx.beginPath();
      ctx.arc(x, y, rng.range(1.5, 3), 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  specks(ctx, rng, 10, [css(darken(base, 0.2))]);
};

const sand: GroundFn = (ctx, c0, rng, v) => {
  const c = v === 'black' ? mix(c0, 0x2a2830, 0.15) : c0;
  fill(ctx, c);
  // Large soft patches at low contrast; detail stays sparse (a ripple, a pebble, a shell).
  mottle(ctx, c, rng, 3, 0.035, 15);
  if (v === 'ripples' || v === 'red' || v === undefined || v === 'beach') {
    const rows = v === 'ripples' ? 3 : 2;
    // Fixed phase per row so sand ripples connect seamlessly across adjacent tile borders.
    for (let i = 0; i < rows; i++) {
      const y0 = (i + 0.5) * (T / rows);
      const phase = i * 1.4;
      wrapped(ctx, () => {
        ctx.strokeStyle = css(darken(c, 0.1), 0.24);
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x <= T; x += 2) {
          const y = y0 + Math.sin((x / T) * Math.PI * 2 + phase) * 1.6;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.strokeStyle = css(lighten(c, 0.16), 0.24);
        ctx.beginPath();
        for (let x = 0; x <= T; x += 2) {
          const y = y0 - 1 + Math.sin((x / T) * Math.PI * 2 + phase) * 1.6;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
    }
  }
  if (v === 'shingle') pebbles(ctx, mix(c, 0x8a8a90, 0.4), rng, 10, 2);
  if (v === 'beach') {
    for (let i = 0; i < 2; i++) {
      const x = rng.range(4, 26);
      const y = rng.range(4, 26);
      ctx.fillStyle = css(0xf6eee0);
      ctx.beginPath();
      ctx.ellipse(x, y, 1.6, 1.1, rng.range(0, 3), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  specks(ctx, rng, 5, [css(darken(c, 0.12)), css(lighten(c, 0.2))]);
  if (rng.next() < 0.35) pebbles(ctx, mix(c, 0x9a9488, 0.35), rng, 1, 1.5);
};

const snow: GroundFn = (ctx, c, rng, v) => {
  fill(ctx, c);
  // Blue shadows in the hollows, bright crests.
  for (let i = 0; i < 4; i++) {
    const x = rng.range(0, T);
    const y = rng.range(0, T);
    wrapped(ctx, () => {
      ctx.fillStyle = css(mix(c, 0x7a9ad0, 0.25), 0.45);
      ctx.beginPath();
      ctx.ellipse(x, y, 7, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.ellipse(x - 1, y - 2, 5, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  if (v === 'packed') {
    ctx.fillStyle = css(mix(c, 0x8a9ab0, 0.25), 0.5);
    for (let i = 0; i < 4; i++)
      ctx.fillRect(Math.floor(rng.range(0, 28)), Math.floor(rng.range(0, 30)), 4, 2);
  }
  specks(ctx, rng, 6, ['#ffffff']);
};

const ice: GroundFn = (ctx, c0, rng, v) => {
  const c = v === 'dark' ? darken(c0, 0.1) : v === 'blue' ? mix(c0, 0x4a90d8, 0.2) : c0;
  fill(ctx, c);
  const grad = ctx.createLinearGradient(0, 0, T, T);
  grad.addColorStop(0, 'rgba(255,255,255,0.18)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, T, T);
  // Long light streaks and a fine crack.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  const o = rng.range(0, 16);
  ctx.beginPath();
  ctx.moveTo(o, T);
  ctx.lineTo(o + 12, T - 12);
  ctx.moveTo(o + 10, T);
  ctx.lineTo(o + 16, T - 6);
  ctx.stroke();
  ctx.strokeStyle = css(darken(c, 0.25), 0.6);
  ctx.beginPath();
  const x = rng.range(4, 28);
  ctx.moveTo(x, rng.range(2, 10));
  ctx.lineTo(x + rng.range(-5, 5), rng.range(12, 20));
  ctx.lineTo(x + rng.range(-8, 8), rng.range(22, 30));
  ctx.stroke();
  if (v === 'road') {
    ctx.fillStyle = css(darken(c, 0.12), 0.5);
    ctx.fillRect(0, 9, T, 2);
    ctx.fillRect(0, 22, T, 2);
  }
};

const salt: GroundFn = (ctx, c, rng) => {
  fill(ctx, c);
  mottle(ctx, c, rng, 4, 0.05, 9);
  // Polygonal crust ridges, wrapped so the network tiles.
  const pts: [number, number][] = [];
  for (let i = 0; i < 5; i++) pts.push([rng.range(0, T), rng.range(0, T)]);
  wrapped(ctx, () => {
    ctx.strokeStyle = css(lighten(c, 0.5), 0.9);
    ctx.lineWidth = 1.5;
    for (const [x, y] of pts) {
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + x;
        const px = x + Math.cos(a) * 7;
        const py = y + Math.sin(a) * 6;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.strokeStyle = css(darken(c, 0.12), 0.5);
    ctx.lineWidth = 1;
    for (const [x, y] of pts) {
      ctx.beginPath();
      ctx.moveTo(x - 6, y + 4);
      ctx.lineTo(x + 6, y + 5);
      ctx.stroke();
    }
  });
};

const ash: GroundFn = (ctx, c, rng, v) => {
  fill(ctx, c);
  mottle(ctx, c, rng, 6, 0.1, 8);
  specks(ctx, rng, 18, [css(darken(c, 0.3)), css(lighten(c, 0.15))]);
  if (v !== 'slag') {
    for (let i = 0; i < 3; i++) {
      const x = Math.floor(rng.range(2, 30));
      const y = Math.floor(rng.range(2, 30));
      ctx.fillStyle = css(0xff7a30, 0.8);
      ctx.fillRect(x, y, 1, 1);
      glint(ctx, x + 0.5, y + 0.5, 2, 0.15);
    }
  }
  if (v === 'vent') {
    ctx.fillStyle = css(darken(c, 0.5));
    ctx.beginPath();
    ctx.ellipse(16, 17, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    const grad = ctx.createRadialGradient(16, 17, 0, 16, 17, 6);
    grad.addColorStop(0, 'rgba(255,140,40,0.9)');
    grad.addColorStop(1, 'rgba(255,80,20,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(8, 11, 16, 12);
  }
};

const rockGround: GroundFn = (ctx, c, rng, v) => {
  fill(ctx, c);
  // Angular plates (basalt columns seen from above when `basalt`).
  const n = v === 'basalt' ? 3 : 2;
  const s = T / n;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const tone = mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0.02, 0.1));
      const cx = x * s + s / 2;
      const cy = y * s + s / 2;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
        const px = cx + Math.cos(a) * s * 0.56;
        const py = cy + Math.sin(a) * s * 0.56;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = css(tone);
      ctx.fill();
      ctx.strokeStyle = css(darken(c, 0.3), 0.7);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  if (v === 'warm') specks(ctx, rng, 4, [css(0xff9a50, 0.8)]);
  specks(ctx, rng, 8, [css(lighten(c, 0.2))]);
};

const caveFloor: GroundFn = (ctx, c, rng, v) => {
  fill(ctx, c);
  mottle(ctx, c, rng, 7, 0.1, 7);
  pebbles(ctx, c, rng, 3, 1.4);
  ctx.strokeStyle = css(darken(c, 0.3), 0.6);
  ctx.lineWidth = 1;
  ctx.beginPath();
  const x = rng.range(4, 28);
  ctx.moveTo(x, 0);
  ctx.lineTo(x + rng.range(-4, 4), rng.range(8, 14));
  ctx.lineTo(x + rng.range(-6, 6), rng.range(16, 24));
  ctx.stroke();
  if (v === 'tube') {
    // Lava tube: ropy flow lines.
    ctx.strokeStyle = css(lighten(c, 0.12), 0.6);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(16, 40 + i * 4, 22 + i * 4, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  }
  specks(ctx, rng, 10, [css(darken(c, 0.25)), css(lighten(c, 0.12))]);
};

const forestFloor: GroundFn = (ctx, c, rng, v) => {
  fill(ctx, c);
  mottle(ctx, c, rng, 7, 0.12, 7);
  // Leaf litter or needles.
  for (let i = 0; i < 14; i++) {
    const x = rng.range(0, T);
    const y = rng.range(0, T);
    const tone =
      i % 3 === 0 ? warm(lighten(c, 0.15), 0.3) : i % 3 === 1 ? darken(c, 0.2) : mix(c, 0x6a8a3a, 0.3);
    ctx.fillStyle = css(tone, 0.85);
    if (v === 'needles') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rng.range(0, Math.PI));
      ctx.fillRect(-2, 0, 4, 1);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.ellipse(x, y, 1.6, 1, rng.range(0, Math.PI), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (v === 'nest') {
    ctx.strokeStyle = css(lighten(c, 0.2), 0.6);
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const x = rng.range(0, T);
      const y = rng.range(0, T);
      ctx.moveTo(x, y);
      ctx.lineTo(x + rng.range(-8, 8), y + rng.range(-3, 3));
      ctx.stroke();
    }
  }
  if (v === 'cloud') blades(ctx, mix(c, 0x6aa070, 0.5), rng, 8, 2);
};

const moss: GroundFn = (ctx, c, rng, v) => {
  fill(ctx, c);
  mottle(ctx, c, rng, 8, 0.12, 6);
  for (let i = 0; i < 12; i++) {
    const x = rng.range(1, T - 1);
    const y = rng.range(1, T - 1);
    ctx.fillStyle = css(lighten(c, 0.18), 0.8);
    ctx.beginPath();
    ctx.arc(x, y, rng.range(0.8, 1.8), 0, Math.PI * 2);
    ctx.fill();
  }
  if (v === 'glow') {
    for (let i = 0; i < 4; i++) {
      const x = rng.range(3, 29);
      const y = rng.range(3, 29);
      glint(ctx, x, y, 3.5, 0.5);
      ctx.fillStyle = css(0xd0ffb0);
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  }
};

const paving: GroundFn = (ctx, c0, rng, v) => {
  const c = v === 'astra' ? mix(c0, 0xf4f0ff, 0.2) : c0;
  const joint = darken(c, v === 'plaza' || v === 'sun' ? 0.14 : 0.28);
  fill(ctx, joint);
  if (v === 'cobble' || v === 'road' || v === 'ruin') {
    // Rounded cobbles in loose rows.
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 4; col++) {
        const x = col * 8 + (row % 2 ? 4 : 0) + rng.range(-0.5, 0.5);
        const y = row * 8 + 4;
        const tone = mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0, 0.1));
        wrapped(ctx, () => {
          ctx.beginPath();
          ctx.ellipse(x, y, 3.6, 3.2, 0, 0, Math.PI * 2);
          ctx.fillStyle = css(tone);
          ctx.fill();
          ctx.fillStyle = css(lighten(tone, 0.2));
          ctx.fillRect(Math.round(x - 2), Math.round(y - 2), 2, 1);
        });
      }
    if (v === 'ruin') {
      ctx.fillStyle = css(0x5a8a3a, 0.7);
      for (let i = 0; i < 6; i++)
        ctx.fillRect(Math.floor(rng.range(0, 31)), Math.floor(rng.range(0, 31)), 2, 1);
    }
    return;
  }
  if (v === 'carved') {
    // Canopy halls: big carved slabs with a glyph and creeping moss.
    slab(ctx, 0, 0, T, T, mix(c, 0xffffff, rng.range(0, 0.05)), joint);
    ctx.strokeStyle = css(darken(c, 0.3), 0.7);
    ctx.lineWidth = 1;
    ctx.strokeRect(8.5, 8.5, 15, 15);
    ctx.beginPath();
    ctx.moveTo(16, 10);
    ctx.lineTo(16, 22);
    ctx.moveTo(10, 16);
    ctx.lineTo(22, 16);
    ctx.stroke();
    specks(ctx, rng, 5, [css(0x5a8a3a, 0.8)], 2, 1);
    return;
  }
  if (v === 'plaza' || v === 'sun' || v === 'hall') {
    // Large square flags in a running bond.
    slab(ctx, 0, 0, 16, 16, mix(c, 0xffffff, rng.range(0, 0.06)), joint);
    slab(ctx, 16, 0, 16, 16, mix(c, INK, rng.range(0, 0.06)), joint);
    slab(ctx, 0, 16, 16, 16, mix(c, INK, rng.range(0, 0.06)), joint);
    slab(ctx, 16, 16, 16, 16, mix(c, 0xffffff, rng.range(0, 0.06)), joint);
    if (v === 'sun') {
      ctx.strokeStyle = css(warm(lighten(c, 0.2), 0.4), 0.6);
      ctx.beginPath();
      ctx.arc(16, 16, 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    return;
  }
  // Rectangular blocks in a stretcher bond (paving, quay, block, astra).
  const rows = v === 'quay' || v === 'block' ? 2 : 3;
  const h = T / rows;
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? h : 0;
    for (let x = -off; x < T; x += h * 2) {
      const tone = mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0, 0.08));
      slab(ctx, Math.round(x), Math.round(r * h), Math.round(h * 2), Math.round(h), tone, joint);
    }
  }
  if (v === 'astra') {
    // Subtle brass inlay accents at block intersections instead of a loud full-tile cross grid.
    ctx.fillStyle = css(0xe0be60, 0.35);
    ctx.fillRect(14, 14, 3, 3);
    ctx.fillStyle = css(0xf6e6a8, 0.45);
    ctx.fillRect(15, 15, 1, 1);
  }
};

const tiles: GroundFn = (ctx, c0, rng, v) => {
  const c = c0;
  const joint = darken(c, 0.22);
  fill(ctx, joint);
  const n = v === 'terra' ? 2 : 2;
  const s = T / n;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const checker = (x + y) % 2 === 0;
      const tone = checker ? lighten(c, 0.05) : darken(c, 0.05);
      slab(ctx, x * s, y * s, s, s, mix(tone, 0xffffff, rng.range(0, 0.04)), joint);
    }
  if (v === 'mirror' || v === 'ice' || v === 'wet' || v === 'tide') {
    const grad = ctx.createLinearGradient(0, 0, T, T);
    grad.addColorStop(0, 'rgba(255,255,255,0.28)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.18)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, T, T);
  }
  if (v === 'moss') specks(ctx, rng, 10, [css(0x5a8a3a, 0.8)], 2, 1);
  if (v === 'ember') specks(ctx, rng, 3, [css(0xff8a3a, 0.9)]);
  if (v === 'web') {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(T, T);
    ctx.moveTo(T, 0);
    ctx.lineTo(0, T);
    ctx.stroke();
  }
  if (v === 'night') specks(ctx, rng, 4, ['#ffffff', css(0xd0c0ff)]);
  if (v === 'wind') {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(16, 16, 7, 0.2, Math.PI * 1.4);
    ctx.stroke();
  }
  if (v === 'lattice') {
    // Sky Shelf halls: pale panels under a diagonal lattice of gold.
    fill(ctx, lighten(c, 0.05));
    ctx.strokeStyle = css(0xd8b050, 0.8);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = -T; k < T * 2; k += 16) {
      ctx.moveTo(k, 0);
      ctx.lineTo(k + T, T);
      ctx.moveTo(k + T, 0);
      ctx.lineTo(k, T);
    }
    ctx.stroke();
    glint(ctx, 16, 16, 5, 0.25);
  }
  if (v === 'mosaic') {
    // Starwell halls: small sandstone tesserae with lapis and gold among them.
    fill(ctx, darken(c, 0.25));
    for (let y = 0; y < T; y += 4)
      for (let x = 0; x < T; x += 4) {
        const k = rng.next();
        const tone =
          k < 0.08
            ? 0x3a5aa0
            : k < 0.13
              ? 0xe0b050
              : mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0, 0.1));
        ctx.fillStyle = css(tone);
        ctx.fillRect(x, y, 3, 3);
      }
  }
  if (v === 'lane') {
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillRect(0, 0, 2, T);
    ctx.fillRect(T - 2, 0, 2, T);
  }
};

const planks: GroundFn = (ctx, c, rng, v) => {
  const gap = darken(c, 0.32);
  fill(ctx, gap);
  const n = 4;
  const h = T / n;
  for (let i = 0; i < n; i++) {
    const tone = mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0, 0.05));
    const y = i * h;
    ctx.fillStyle = css(tone);
    ctx.fillRect(0, y, T, h - 1);
    ctx.fillStyle = css(lighten(tone, 0.08));
    ctx.fillRect(0, y, T, 1);
    // Grain.
    ctx.fillStyle = css(darken(tone, 0.08), 0.6);
    ctx.fillRect(Math.floor(rng.range(0, 16)), y + 3, Math.floor(rng.range(6, 14)), 1);
    // A butt joint, staggered by row.
    const j = Math.floor(rng.range(2, T - 2));
    if (rng.next() < 0.4) continue;
    ctx.fillStyle = css(gap);
    ctx.fillRect(j, y, 1, h - 1);
    ctx.fillStyle = css(darken(tone, 0.4));
    ctx.fillRect((j + 3) % T, y + 2, 1, 1);
    ctx.fillRect((j + T - 3) % T, y + 2, 1, 1);
  }
  if (v === 'lacquer') {
    // Terrace halls: lacquered boards with a sheen.
    const g = ctx.createLinearGradient(0, 0, T, T);
    g.addColorStop(0, 'rgba(255,255,255,0.22)');
    g.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(255,255,255,0.1)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, T, T);
  }
  if (v === 'dock') {
    ctx.fillStyle = css(darken(c, 0.35));
    ctx.fillRect(0, 0, 3, T);
    ctx.fillRect(T - 3, 0, 3, T);
  }
};

const carpet: GroundFn = (ctx, c, rng, v) => {
  fill(ctx, c);
  // Woven texture: fine alternating rows.
  for (let y = 0; y < T; y += 2) {
    ctx.fillStyle = css(darken(c, 0.06), 0.6);
    ctx.fillRect(0, y, T, 1);
  }
  if (v === 'woven') {
    // Tidewater halls: woven reed matting.
    for (let y = 0; y < T; y += 4)
      for (let x = 0; x < T; x += 4) {
        ctx.fillStyle = css((x + y) % 8 ? lighten(c, 0.08) : darken(c, 0.1));
        ctx.fillRect(x, y, 4, 4);
      }
    ctx.fillStyle = css(darken(c, 0.3), 0.5);
    ctx.fillRect(0, 15, T, 1);
    return;
  }
  const trim = v === 'mind' ? 0xd8c0f0 : lighten(c, 0.35);
  ctx.fillStyle = css(trim, 0.8);
  if (v === 'aisle') {
    ctx.fillRect(3, 0, 2, T);
    ctx.fillRect(T - 5, 0, 2, T);
  } else {
    ctx.fillRect(4, 15, 24, 2);
    ctx.fillRect(15, 4, 2, 24);
  }
  specks(ctx, rng, 4, [css(darken(c, 0.2))]);
};

const metal: GroundFn = (ctx, c, rng, v) => {
  fill(ctx, darken(c, 0.25));
  slab(ctx, 0, 0, 16, 16, c, darken(c, 0.35));
  slab(ctx, 16, 0, 16, 16, darken(c, 0.04), darken(c, 0.35));
  slab(ctx, 0, 16, 16, 16, darken(c, 0.04), darken(c, 0.35));
  slab(ctx, 16, 16, 16, 16, c, darken(c, 0.35));
  ctx.fillStyle = css(lighten(c, 0.35));
  for (const [x, y] of [
    [3, 3],
    [12, 3],
    [3, 12],
    [12, 12],
  ] as const) {
    ctx.fillRect(x, y, 1, 1);
    ctx.fillRect(x + 16, y + 16, 1, 1);
  }
  if (v === 'grate' || v === 'vent') {
    ctx.fillStyle = css(darken(c, 0.6));
    for (let y = 6; y < 28; y += 4) ctx.fillRect(6, y, 20, 2);
  }
  if (v === 'energy' || v === 'pad' || v === 'core') {
    const glow = v === 'core' ? 0xff9a50 : 0x8ad8ff;
    ctx.strokeStyle = css(glow, 0.8);
    ctx.lineWidth = 1;
    ctx.strokeRect(8.5, 8.5, 15, 15);
    glint(ctx, 16, 16, 6, 0.25);
  }
  if (v === 'track') {
    ctx.fillStyle = css(0xe0c040, 0.85);
    for (let x = 0; x < T; x += 8) ctx.fillRect(x, 14, 4, 4);
  }
  specks(ctx, rng, 3, [css(darken(c, 0.4))]);
};

const rail: GroundFn = (ctx, c, rng) => {
  caveFloor(ctx, c, rng, undefined);
  // Sleepers and two rails running north-south.
  for (let y = 2; y < T; y += 8) {
    ctx.fillStyle = css(0x5a3e28);
    ctx.fillRect(5, y, 22, 4);
    ctx.fillStyle = css(0x7a5a3a);
    ctx.fillRect(5, y, 22, 1);
  }
  for (const x of [9, 21]) {
    ctx.fillStyle = css(0x3a3a40);
    ctx.fillRect(x, 0, 3, T);
    ctx.fillStyle = css(0xb0b0b8);
    ctx.fillRect(x, 0, 1, T);
  }
};

const arena: GroundFn = (ctx, c, rng, v) => {
  if (v === 'sand') sand(ctx, c, rng, 'packed');
  else tiles(ctx, c, rng, undefined);
};

/** Water: a calm base with light bands; the shore and depth come from the composer. */
const water: GroundFn = (ctx, c0, rng, v) => {
  const c =
    v === 'cave'
      ? darken(c0, 0.1)
      : v === 'hot'
        ? lighten(c0, 0.05)
        : v === 'glacier'
          ? mix(c0, 0x8ad8d0, 0.4) // milky glacial turquoise
          : c0;
  fill(ctx, c);
  mottle(ctx, c, rng, 3, 0.04, 10);
  // Gentle organic wavelets: soft light arcs with subtle underside.
  const n = v === 'deep' ? 2 : 3;
  for (let i = 0; i < n; i++) {
    const x = rng.range(0, T);
    const y = rng.range(4, T - 2);
    const w = rng.range(5, 9);
    wrapped(ctx, () => {
      ctx.lineWidth = 1;
      ctx.strokeStyle = css(lighten(c, 0.32), 0.45);
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y);
      ctx.quadraticCurveTo(x, y - 2, x + w / 2, y);
      ctx.stroke();
      ctx.strokeStyle = css(darken(c, 0.2), 0.22);
      ctx.beginPath();
      ctx.moveTo(x - w / 2 + 1, y + 1.5);
      ctx.quadraticCurveTo(x, y - 0.5, x + w / 2 - 1, y + 1.5);
      ctx.stroke();
    });
  }
  if (v === 'whirl') {
    ctx.strokeStyle = css(lighten(c, 0.4), 0.8);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 5; a += 0.2) {
      const r = 1 + a * 0.9;
      const x = 16 + Math.cos(a) * r;
      const y = 16 + Math.sin(a) * r * 0.8;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  if (v === 'hot') {
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.arc(rng.range(6, 26), rng.range(6, 26), rng.range(1, 2.2), 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (v === 'brine') specks(ctx, rng, 6, ['rgba(255,255,255,0.7)']);
  if (v === 'river') {
    ctx.strokeStyle = css(lighten(c, 0.25), 0.4);
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(6, T);
    ctx.moveTo(24, 0);
    ctx.lineTo(23, T);
    ctx.stroke();
  }
};

const lava: GroundFn = (ctx, c, rng) => {
  fill(ctx, mix(c, 0xff6a1a, 0.3));
  // Bright channels between dark crust plates.
  // Glow at a hashed spot, wrapped, so pools have no tile grid.
  const gx = rng.range(0, T);
  const gy = rng.range(0, T);
  wrapped(ctx, () => {
    const glow = ctx.createRadialGradient(gx, gy, 2, gx, gy, 18);
    glow.addColorStop(0, 'rgba(255,230,120,0.55)');
    glow.addColorStop(1, 'rgba(255,120,20,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(gx - 18, gy - 18, 36, 36);
  });
  for (let i = 0; i < 3; i++) {
    const x = rng.range(0, T);
    const y = rng.range(0, T);
    const seed = rng.int(1e9);
    wrapped(ctx, () => {
      const local = new Rng(seed);
      blobPath(ctx, x, y, 6, 4.5, local, 0.3, 7);
      ctx.fillStyle = css(darken(c, 0.55));
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,200,90,0.8)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });
  }
};

const voidFn: GroundFn = (ctx, c, rng, v) => {
  if (v === 'sky') {
    const grad = ctx.createLinearGradient(0, 0, 0, T);
    grad.addColorStop(0, css(lighten(c, 0.08)));
    grad.addColorStop(1, css(c));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, T, T);
    // Zero to two soft cloud puffs, placed and sized per variant, wrapped so they cross tiles.
    const n = rng.int(3);
    for (let i = 0; i < n; i++) {
      const x = rng.range(0, T);
      const y = rng.range(0, T);
      const rx = rng.range(6, 13);
      wrapped(ctx, () => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
        g.addColorStop(0, 'rgba(255,255,255,0.32)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1, 0.45);
        ctx.translate(-x, -y);
        ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
        ctx.restore();
      });
    }
    return;
  }
  fill(ctx, darken(c, 0.55));
};

const PAINTERS: Readonly<Record<GroundPainter, GroundFn>> = {
  grass,
  dirt,
  mud,
  sand,
  snow,
  ice,
  salt,
  ash,
  'rock-ground': rockGround,
  'cave-floor': caveFloor,
  'forest-floor': forestFloor,
  moss,
  paving,
  tiles,
  planks,
  carpet,
  metal,
  rail,
  arena,
  water,
  lava,
  void: voidFn,
};

export function paintGround(
  ctx: Ctx,
  painter: GroundPainter,
  color: number,
  rng: Rng,
  variant: string | undefined,
): void {
  PAINTERS[painter](ctx, color, rng, variant);
}

/** How strongly a ground spreads over its neighbours (higher draws its edge over lower). */
export const GROUND_PRIORITY: Readonly<Record<GroundPainter, number>> = {
  void: 0,
  lava: 1,
  water: 2,
  mud: 3,
  salt: 4,
  sand: 5,
  ice: 5,
  ash: 6,
  'cave-floor': 6,
  dirt: 7,
  'rock-ground': 8,
  'forest-floor': 9,
  snow: 10,
  moss: 10,
  grass: 11,
  // Built floors have hard edges: they neither spread nor take a neighbour's edge.
  paving: 20,
  tiles: 20,
  planks: 20,
  carpet: 20,
  metal: 20,
  rail: 20,
  arena: 20,
};

export const HARD_GROUND: ReadonlySet<GroundPainter> = new Set([
  'paving',
  'tiles',
  'planks',
  'carpet',
  'metal',
  'rail',
  'arena',
]);

export const LIQUID_GROUND: ReadonlySet<GroundPainter> = new Set(['water', 'lava', 'void']);
