/**
 * Interior painters (track E1c): what makes a cave or a battle hall its region's own. Cave
 * features are painted onto the front faces of cave walls; floor details are flat decals that
 * never block; hall walls take their region's material and carry banners with the hall type's
 * motif. Everything is painted once into cached sprites, like the rest of the kit.
 */
import type {
  CaveFeature,
  CaveLook,
  FloorFeature,
  HallMotif,
  RegionArtStyle,
} from '../../../../../content/art/environment';
import { E, N, S, W } from './props';
import { type Ctx, css, darken, glint, INK, lighten, mix, type Rng, T } from './util';

// ---- Motifs ------------------------------------------------------------------------------

/** A hall type's motif, centred at (cx, cy) within radius r. */
export function drawMotif(
  ctx: Ctx,
  motif: HallMotif,
  cx: number,
  cy: number,
  r: number,
  color: number,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = css(color);
  ctx.strokeStyle = css(color);
  ctx.lineWidth = Math.max(1, r * 0.22);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const path = (pts: [number, number][], close = true) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      if (i) ctx.lineTo(x * r, y * r);
      else ctx.moveTo(x * r, y * r);
    });
    if (close) ctx.closePath();
  };
  switch (motif) {
    case 'flame':
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.9, -r * 0.1, r * 0.5, r * 0.8);
      ctx.quadraticCurveTo(0, r * 1.05, -r * 0.5, r * 0.8);
      ctx.quadraticCurveTo(-r * 0.9, -r * 0.1, 0, -r);
      ctx.fill();
      break;
    case 'wave':
      for (const dy of [-0.35, 0.35]) {
        ctx.beginPath();
        ctx.moveTo(-r, dy * r);
        ctx.quadraticCurveTo(-r * 0.5, (dy - 0.5) * r, 0, dy * r);
        ctx.quadraticCurveTo(r * 0.5, (dy + 0.5) * r, r, dy * r);
        ctx.stroke();
      }
      break;
    case 'bolt':
      path([
        [0.2, -1],
        [-0.5, 0.1],
        [0, 0.1],
        [-0.2, 1],
        [0.5, -0.15],
        [0, -0.15],
      ]);
      ctx.fill();
      break;
    case 'flake':
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(-Math.cos(a) * r, -Math.sin(a) * r);
        ctx.stroke();
      }
      break;
    case 'leaf':
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, r * 0.8);
      ctx.quadraticCurveTo(-r, -r, r * 0.8, -r * 0.8);
      ctx.quadraticCurveTo(r, r, -r * 0.8, r * 0.8);
      ctx.fill();
      break;
    case 'drop':
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r, r * 0.2, 0, r);
      ctx.quadraticCurveTo(-r, r * 0.2, 0, -r);
      ctx.fill();
      break;
    case 'hex':
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (k) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      break;
    case 'eye':
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.quadraticCurveTo(0, -r, r, 0);
      ctx.quadraticCurveTo(0, r, -r, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'star':
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
        const rr = k % 2 ? r * 0.42 : r;
        if (k) ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      break;
    case 'crescent':
      ctx.beginPath();
      ctx.arc(0, 0, r, Math.PI * 0.3, Math.PI * 1.7);
      ctx.arc(r * 0.4, 0, r * 0.75, Math.PI * 1.6, Math.PI * 0.4, true);
      ctx.fill();
      break;
    case 'wisp':
      ctx.beginPath();
      ctx.arc(0, -r * 0.2, r * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 0.6, 0);
      ctx.quadraticCurveTo(-r * 0.3, r, r * 0.4, r);
      ctx.stroke();
      break;
    case 'swirl':
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 3.5; a += 0.25) {
        const rr = (a / (Math.PI * 3.5)) * r;
        if (a) ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.moveTo(0, 0);
      }
      ctx.stroke();
      break;
    case 'diamond':
      path([
        [0, -1],
        [0.75, 0],
        [0, 1],
        [-0.75, 0],
      ]);
      ctx.fill();
      break;
    case 'gear':
      ctx.beginPath();
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        const rr = k % 2 ? r * 0.7 : r;
        if (k) ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.moveTo(rr, 0);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = css(INK, 0.6);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'scale':
      for (const [x, y] of [
        [-0.45, -0.3],
        [0.45, -0.3],
        [0, 0.35],
      ] as const) {
        ctx.beginPath();
        ctx.arc(x * r, y * r, r * 0.45, 0, Math.PI);
        ctx.stroke();
      }
      break;
    case 'fist':
      ctx.beginPath();
      ctx.moveTo(-r, -r);
      ctx.lineTo(r, r);
      ctx.moveTo(r, -r);
      ctx.lineTo(-r, r);
      ctx.stroke();
      break;
    case 'ring':
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
      ctx.stroke();
      break;
  }
  ctx.restore();
}

// ---- Caves -------------------------------------------------------------------------------

/**
 * Features on a cave wall's front face, which spans [top, T) of the tile. `x` varies the
 * placement per tile so a long wall does not repeat.
 */
export function paintCaveFace(ctx: Ctx, look: CaveLook, face: number, rng: Rng, top: number): void {
  const h = T - top;
  for (const f of look.face.slice(0, 3)) caveFeature(ctx, f, look, face, rng, top, h);
}

function caveFeature(
  ctx: Ctx,
  f: CaveFeature,
  look: CaveLook,
  face: number,
  rng: Rng,
  top: number,
  h: number,
): void {
  switch (f) {
    case 'icicles':
      for (let x = 2; x < T - 2; x += 5 + rng.int(3)) {
        const len = 4 + rng.int(7);
        ctx.fillStyle = css(0xe8f6ff, 0.95);
        ctx.beginPath();
        ctx.moveTo(x, top + 1);
        ctx.lineTo(x + 3, top + 1);
        ctx.lineTo(x + 1.5, top + 1 + len);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = css(0x8ac0e0, 0.8);
        ctx.fillRect(x + 2, top + 2, 1, Math.max(1, len - 3));
      }
      break;
    case 'crystals':
      if (rng.next() < 0.6) {
        const x = 5 + rng.int(20);
        const c = mix(look.glow, 0xffffff, 0.3);
        glint(ctx, x + 3, top + h - 6, 7, 0.35);
        for (const [dx, hh] of [
          [0, 9],
          [4, 6],
          [-3, 5],
        ] as const) {
          ctx.fillStyle = css(INK, 0.8);
          ctx.beginPath();
          ctx.moveTo(x + dx - 2, T - 2);
          ctx.lineTo(x + dx, T - 2 - hh - 1);
          ctx.lineTo(x + dx + 2, T - 2);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = css(c);
          ctx.beginPath();
          ctx.moveTo(x + dx - 1, T - 2);
          ctx.lineTo(x + dx, T - 2 - hh);
          ctx.lineTo(x + dx + 1, T - 2);
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    case 'roots':
      ctx.strokeStyle = css(0x6a4a2e, 0.95);
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        const x = 3 + rng.int(26);
        const len = h * (0.4 + rng.next() * 0.6);
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.quadraticCurveTo(x + rng.range(-4, 4), top + len * 0.5, x + rng.range(-3, 3), top + len);
        ctx.stroke();
      }
      break;
    case 'glow-fungi':
      for (let i = 0; i < 3; i++) {
        if (rng.next() < 0.35) continue;
        const x = 3 + rng.int(26);
        const y = T - 3 - rng.int(5);
        glint(ctx, x, y, 4, 0.45);
        ctx.fillStyle = css(look.glow);
        ctx.beginPath();
        ctx.ellipse(x, y, 2, 1.2, 0, Math.PI, 0);
        ctx.fill();
      }
      break;
    case 'lava-veins': {
      ctx.strokeStyle = css(look.glow, 0.9);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      let x = rng.range(2, 12);
      let y = top + 3;
      ctx.moveTo(x, y);
      while (y < T - 2) {
        x += rng.range(-3, 6);
        y += rng.range(3, 6);
        ctx.lineTo(Math.min(T - 2, x), Math.min(T - 2, y));
      }
      ctx.stroke();
      glint(ctx, x, top + h * 0.6, 6, 0.25);
      break;
    }
    case 'ore-veins':
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = css(i % 2 ? 0xe0c050 : 0x8ad0e0);
        ctx.fillRect(2 + rng.int(28), top + 3 + rng.int(Math.max(1, h - 6)), 2, 2);
      }
      break;
    case 'timber':
      if (rng.next() < 0.45) {
        // A mine prop: two posts and a cap beam.
        ctx.fillStyle = css(INK, 0.85);
        ctx.fillRect(4, top - 1, 24, 5);
        ctx.fillRect(4, top, 5, h);
        ctx.fillRect(23, top, 5, h);
        ctx.fillStyle = css(0x8a6440);
        ctx.fillRect(5, top, 22, 3);
        ctx.fillRect(5, top + 3, 3, h - 3);
        ctx.fillRect(24, top + 3, 3, h - 3);
      }
      break;
    case 'fossils':
      if (rng.next() < 0.4) {
        const x = 8 + rng.int(16);
        const y = top + h / 2;
        ctx.strokeStyle = css(0xe8dcc0, 0.9);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 3; a += 0.3) {
          const rr = 0.6 + a * 0.8;
          const px = x + Math.cos(a) * rr;
          const py = y + Math.sin(a) * rr * 0.8;
          if (a) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        }
        ctx.stroke();
      }
      break;
    case 'barnacles':
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = css(0xe8e4d8, 0.9);
        ctx.beginPath();
        ctx.arc(2 + rng.int(28), T - 2 - rng.int(6), 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = css(0x3a6a3a, 0.85);
      for (let x = 0; x < T; x += 3) ctx.fillRect(x, T - 2 - (x % 2), 2, 2 + (x % 2));
      break;
    case 'brickwork':
      for (let y = top + 3; y < T; y += 5) {
        ctx.fillStyle = css(darken(face, 0.35), 0.7);
        ctx.fillRect(0, y, T, 1);
        for (let x = (y / 5) % 2 ? 4 : 0; x < T; x += 9) ctx.fillRect(x, y - 4, 1, 4);
      }
      break;
    case 'astra-veins':
      ctx.strokeStyle = css(0xb8a0ff, 0.9);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rng.range(0, 10), T - 2);
      ctx.lineTo(rng.range(10, 20), top + h * 0.4);
      ctx.lineTo(rng.range(20, 32), top + 2);
      ctx.stroke();
      glint(ctx, 16, top + h * 0.5, 7, 0.3);
      break;
    case 'drip':
      for (let i = 0; i < 2; i++) {
        const x = 3 + rng.int(26);
        const g = ctx.createLinearGradient(0, top, 0, T);
        g.addColorStop(0, css(INK, 0.35));
        g.addColorStop(1, css(INK, 0));
        ctx.fillStyle = g;
        ctx.fillRect(x, top, 2, h);
        ctx.fillStyle = 'rgba(200,230,240,0.8)';
        ctx.fillRect(x, top + h * 0.6, 1, 2);
      }
      break;
    case 'strata':
      for (let y = top + 4; y < T - 1; y += 4) {
        ctx.fillStyle = css(y % 8 ? lighten(face, 0.1) : darken(face, 0.15), 0.6);
        ctx.fillRect(0, y, T, 1);
      }
      break;
  }
}

/** The top of a cave wall mass (the rock seen from above), textured by the cave's climate. */
export function paintCaveTop(ctx: Ctx, look: CaveLook, top: number, rng: Rng): void {
  const f = look.face;
  if (f.includes('icicles')) {
    // Ice: pale glaze and fine cracks.
    ctx.fillStyle = 'rgba(220,240,255,0.22)';
    ctx.fillRect(0, 0, T, T);
    ctx.strokeStyle = 'rgba(240,250,255,0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const x = rng.range(4, 28);
    ctx.moveTo(x, 0);
    ctx.lineTo(x + rng.range(-8, 8), 16);
    ctx.lineTo(x + rng.range(-10, 10), T);
    ctx.stroke();
  }
  if (f.includes('lava-veins') && rng.next() < 0.5) {
    ctx.strokeStyle = css(look.glow, 0.45);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rng.range(0, 10), rng.range(0, T));
    ctx.lineTo(rng.range(10, 22), rng.range(0, T));
    ctx.lineTo(rng.range(22, 32), rng.range(0, T));
    ctx.stroke();
  }
  if (f.includes('brickwork')) {
    // Tombs and cellars: the mass is masonry.
    ctx.fillStyle = css(darken(top, 0.3), 0.7);
    for (let y = 0; y < T; y += 8) {
      ctx.fillRect(0, y, T, 1);
      for (let x = (y / 8) % 2 ? 6 : 0; x < T; x += 12) ctx.fillRect(x, y, 1, 8);
    }
  }
  if (f.includes('roots')) {
    ctx.strokeStyle = css(0x5a3e26, 0.7);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, rng.range(4, 28));
    ctx.quadraticCurveTo(16, rng.range(0, T), T, rng.range(4, 28));
    ctx.stroke();
    ctx.fillStyle = css(0x4a6a32, 0.6);
    ctx.fillRect(Math.round(rng.range(0, 24)), Math.round(rng.range(0, 24)), 6, 3);
  }
  if (f.includes('drip') || f.includes('barnacles')) {
    // Wet rock: a cool sheen.
    const g = ctx.createLinearGradient(0, 0, T, T);
    g.addColorStop(0, 'rgba(160,210,230,0.18)');
    g.addColorStop(1, 'rgba(160,210,230,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, T, T);
  }
  if (f.includes('astra-veins') || f.includes('crystals')) {
    if (rng.next() < 0.3) glint(ctx, rng.range(6, 26), rng.range(6, 26), 4, 0.35);
  }
  if (f.includes('timber') || f.includes('ore-veins')) {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = css(lighten(top, 0.18), 0.8);
      ctx.fillRect(Math.round(rng.range(0, 30)), Math.round(rng.range(0, 30)), 2, 2);
    }
  }
}

/** A flat floor detail for a cave tile (transparent around it). */
export function paintFloorDecal(ctx: Ctx, f: FloorFeature, look: CaveLook, rng: Rng): void {
  const cx = rng.range(8, 24);
  const cy = rng.range(8, 24);
  switch (f) {
    case 'frost':
      ctx.fillStyle = 'rgba(235,248,255,0.55)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, rng.range(6, 10), rng.range(3, 6), rng.range(0, 3), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy);
      ctx.lineTo(cx + 4, cy);
      ctx.moveTo(cx, cy - 3);
      ctx.lineTo(cx, cy + 3);
      ctx.stroke();
      break;
    case 'puddles': {
      ctx.fillStyle = css(darken(look.floor, 0.35), 0.75);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rng.range(5, 9), rng.range(2.5, 4), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(200,230,240,0.55)';
      ctx.fillRect(Math.round(cx - 3), Math.round(cy - 1), 4, 1);
      break;
    }
    case 'embers':
      ctx.strokeStyle = css(look.glow, 0.85);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy - 2);
      ctx.lineTo(cx - 1, cy + 1);
      ctx.lineTo(cx + 5, cy - 1);
      ctx.stroke();
      glint(ctx, cx, cy, 5, 0.25);
      break;
    case 'moss':
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = css(i % 2 ? 0x5a8a3a : 0x6aa04a, 0.8);
        ctx.beginPath();
        ctx.arc(cx + rng.range(-5, 5), cy + rng.range(-3, 3), rng.range(1.5, 3), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'sand':
      ctx.fillStyle = css(0xd8c08a, 0.5);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rng.range(7, 11), rng.range(3, 5), rng.range(-0.4, 0.4), 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'pebbles':
      for (let i = 0; i < 4; i++) {
        const x = cx + rng.range(-6, 6);
        const y = cy + rng.range(-4, 4);
        ctx.fillStyle = css(darken(look.floor, 0.4), 0.6);
        ctx.beginPath();
        ctx.ellipse(x + 0.5, y + 0.7, 1.8, 1.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = css(lighten(look.floor, 0.25));
        ctx.beginPath();
        ctx.ellipse(x, y, 1.6, 1.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'bones':
      ctx.strokeStyle = css(0xe8dcc0, 0.9);
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy + 2);
      ctx.lineTo(cx + 4, cy - 2);
      ctx.moveTo(cx - 2, cy - 3);
      ctx.lineTo(cx + 1, cy + 3);
      ctx.stroke();
      break;
    case 'shards':
      for (let i = 0; i < 3; i++) {
        const x = cx + rng.range(-6, 6);
        const y = cy + rng.range(-4, 4);
        ctx.fillStyle = css(mix(look.glow, 0xffffff, 0.35), 0.9);
        ctx.beginPath();
        ctx.moveTo(x, y - 2);
        ctx.lineTo(x + 1.5, y);
        ctx.lineTo(x, y + 2);
        ctx.lineTo(x - 1.5, y);
        ctx.closePath();
        ctx.fill();
      }
      glint(ctx, cx, cy, 4, 0.3);
      break;
    case 'roots':
      ctx.strokeStyle = css(0x6a4a2e, 0.8);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 9, cy - 3);
      ctx.quadraticCurveTo(cx, cy + 4, cx + 9, cy - 1);
      ctx.stroke();
      break;
    case 'glow':
      for (let i = 0; i < 3; i++) {
        const x = cx + rng.range(-6, 6);
        const y = cy + rng.range(-4, 4);
        glint(ctx, x, y, 3.5, 0.5);
        ctx.fillStyle = css(look.glow);
        ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
      break;
  }
}

// ---- Halls -------------------------------------------------------------------------------

function capPattern(ctx: Ctx, wall: string, cap: number, trim: number): void {
  ctx.fillStyle = css(lighten(cap, 0.12), 0.8);
  switch (wall) {
    case 'screens':
      ctx.fillStyle = css(trim, 0.8);
      for (let y = 4; y < T; y += 8) ctx.fillRect(0, y, T, 1);
      break;
    case 'lattice':
    case 'glass':
      ctx.strokeStyle = css(lighten(cap, 0.3), 0.7);
      ctx.beginPath();
      for (let k = -T; k < T; k += 8) {
        ctx.moveTo(k, T);
        ctx.lineTo(k + T, 0);
      }
      ctx.stroke();
      break;
    case 'timber':
    case 'reed':
      for (let x = 2; x < T; x += 4) ctx.fillRect(x, 0, 1, T);
      break;
    case 'brick':
    case 'sandstone':
    case 'stone':
      for (let y = 0; y < T; y += 6) ctx.fillRect(0, y, T, 1);
      break;
    case 'carved':
      ctx.fillRect(10, 10, 12, 1);
      ctx.fillRect(10, 21, 12, 1);
      break;
    case 'bone':
      ctx.beginPath();
      ctx.ellipse(16, 16, 6, 2, 0.6, 0, Math.PI * 2);
      ctx.fill();
      break;
  }
}

/** A small inlay of the hall type's motif, set into the main floor on a sparse grid. */
export function paintHallInlay(ctx: Ctx, style: RegionArtStyle): void {
  const hall = style.hall;
  if (!hall) return;
  ctx.fillStyle = css(darken(hall.color, 0.3), 0.25);
  ctx.beginPath();
  ctx.arc(16, 16, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.75;
  drawMotif(ctx, hall.motif, 16, 16, 6, hall.color);
  ctx.globalAlpha = 1;
}

/**
 * A hall's inner wall in its region's material: the top cap, and the front face where the wall
 * ends to the south, with a type banner on some faces.
 */
export function paintHallWall(
  ctx: Ctx,
  style: RegionArtStyle,
  conn: number,
  front: boolean,
  banner: boolean,
  rng: Rng,
): void {
  const hall = style.hall;
  if (!hall) return;
  const wall = hall.wallColor;
  const cap = darken(wall, 0.25);
  // The top: a cap in a darker tone of the wall, with a lit rim where the wall ends.
  ctx.fillStyle = css(cap);
  ctx.fillRect(0, 0, T, T);
  ctx.fillStyle = css(darken(cap, 0.15));
  for (let x = 0; x < T; x += 8) ctx.fillRect(x, 0, 1, T);
  if (!(conn & N)) {
    ctx.fillStyle = css(INK, 0.7);
    ctx.fillRect(0, 0, T, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(0, 1, T, 1);
  }
  // The cap shows the region's material in small, and a trim in the hall type's colour on the
  // sides that face the floor.
  capPattern(ctx, hall.wall, cap, style.trim);
  ctx.fillStyle = css(hall.color);
  if (!(conn & W)) ctx.fillRect(2, 0, 3, T);
  if (!(conn & E)) ctx.fillRect(T - 5, 0, 3, T);
  if (!(conn & S) && !front) ctx.fillRect(0, T - 5, T, 3);
  const FACE = 20;
  const top = front ? T - FACE : T;
  ctx.fillStyle = css(INK, 0.85);
  if (!(conn & W)) ctx.fillRect(0, 0, 2, top);
  if (!(conn & E)) ctx.fillRect(T - 2, 0, 2, top);
  if (!front) return;
  // The face in the region's material.
  ctx.fillStyle = css(wall);
  ctx.fillRect(0, top, T, FACE);
  switch (hall.wall) {
    case 'screens':
      // Paper screens in a lacquered frame.
      ctx.fillStyle = css(0xf4ecdc);
      ctx.fillRect(2, top + 3, T - 4, FACE - 6);
      ctx.fillStyle = css(style.trim);
      ctx.fillRect(0, top, T, 3);
      ctx.fillRect(0, T - 3, T, 3);
      for (let x = 2; x < T; x += 7) ctx.fillRect(x, top + 3, 1, FACE - 6);
      ctx.fillRect(2, top + FACE / 2, T - 4, 1);
      break;
    case 'lattice':
    case 'glass': {
      const g = ctx.createLinearGradient(0, top, 0, T);
      g.addColorStop(0, css(lighten(wall, 0.45)));
      g.addColorStop(1, css(darken(wall, 0.15)));
      ctx.fillStyle = g;
      ctx.fillRect(0, top, T, FACE);
      ctx.strokeStyle = css(style.trim, 0.9);
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = -FACE; x < T; x += 8) {
        ctx.moveTo(x, T);
        ctx.lineTo(x + FACE, top);
        ctx.moveTo(x, top);
        ctx.lineTo(x + FACE, T);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(3, top + 2, 6, 1);
      break;
    }
    case 'sandstone':
      for (let y = top; y < T; y += 7) {
        ctx.fillStyle = css(darken(wall, 0.3));
        ctx.fillRect(0, y, T, 1);
        for (let x = (y - top) % 14 ? 8 : 0; x < T; x += 16) ctx.fillRect(x, y, 1, 7);
      }
      ctx.fillStyle = css(style.accent);
      ctx.fillRect(0, top + 2, T, 2);
      break;
    case 'timber':
      for (let x = 0; x < T; x += 4) {
        ctx.fillStyle = css(mix(wall, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0.03, 0.12)));
        ctx.fillRect(x, top, 3, FACE);
      }
      ctx.fillStyle = css(darken(wall, 0.4));
      ctx.fillRect(0, top + 4, T, 2);
      break;
    case 'carved':
      for (let y = top; y < T; y += 10) {
        ctx.fillStyle = css(darken(wall, 0.3));
        ctx.fillRect(0, y, T, 1);
      }
      ctx.strokeStyle = css(lighten(wall, 0.25), 0.8);
      ctx.beginPath();
      for (let x = 2; x < T; x += 8) ctx.rect(x, top + 3, 5, 5);
      ctx.stroke();
      ctx.fillStyle = css(0x4a7a32, 0.85);
      ctx.fillRect(rng.int(24), top, 6, 2);
      break;
    case 'brick':
      for (let y = top; y < T; y += 4) {
        ctx.fillStyle = css(darken(wall, 0.35));
        ctx.fillRect(0, y, T, 1);
        for (let x = (y - top) % 8 ? 4 : 0; x < T; x += 8) ctx.fillRect(x, y, 1, 4);
      }
      ctx.fillStyle = css(0x3a3e44);
      ctx.fillRect(0, top, T, 2);
      break;
    case 'bone':
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = css(mix(wall, rng.next() < 0.5 ? 0xffffff : INK, 0.12));
        ctx.beginPath();
        ctx.ellipse(rng.range(3, 29), top + rng.range(4, FACE - 3), 4, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = css(0xe8dcc0);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(4, T - 2);
      ctx.quadraticCurveTo(16, top - 2, 28, T - 2);
      ctx.stroke();
      break;
    case 'reed':
      for (let x = 0; x < T; x += 3) {
        ctx.fillStyle = css(mix(wall, x % 6 ? 0xffffff : INK, 0.12));
        ctx.fillRect(x, top, 2, FACE);
      }
      ctx.fillStyle = css(0xb89a5a);
      for (const y of [top + 5, top + 13]) ctx.fillRect(0, y, T, 2);
      break;
    case 'stone':
      for (let y = top; y < T; y += 6) {
        ctx.fillStyle = css(darken(wall, 0.25));
        ctx.fillRect(0, y, T, 1);
        for (let x = (y - top) % 12 ? 6 : 0; x < T; x += 12) ctx.fillRect(x, y, 1, 6);
      }
      break;
  }
  if (banner) {
    // A banner in the hall type's colour with its motif.
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(9, top - 1, 14, FACE - 1);
    ctx.fillStyle = css(hall.color);
    ctx.fillRect(10, top, 12, FACE - 4);
    ctx.beginPath();
    ctx.moveTo(10, T - 4);
    ctx.lineTo(16, T - 1);
    ctx.lineTo(22, T - 4);
    ctx.closePath();
    ctx.fill();
    drawMotif(ctx, hall.motif, 16, top + 8, 4, lighten(hall.color, 0.65));
  }
  const g = ctx.createLinearGradient(0, top, 0, T);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, css(INK, 0.25));
  ctx.fillStyle = g;
  ctx.fillRect(0, top, T, FACE);
  ctx.fillStyle = css(INK, 0.85);
  ctx.fillRect(0, top, T, 2);
  if (!(conn & W)) ctx.fillRect(0, top, 2, FACE);
  if (!(conn & E)) ctx.fillRect(T - 2, top, 2, FACE);
}
