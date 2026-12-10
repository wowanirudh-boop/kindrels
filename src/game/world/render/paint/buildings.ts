/**
 * Whole-building 3/4 RPG renderer: paints an entire connected building footprint as one unified
 * architectural structure with a pitched/hipped trapezoid roof, continuous seamless siding,
 * symmetrical warm-lit windows, integrated entrance/awning, and regional character.
 */
import type { RegionArtStyle } from '../../../../../content/art/environment';
import { type Ctx, css, darken, hash, INK, lighten, mix, Rng, T } from './util';

export interface BuildingSpec {
  /** Tile width and height of the solid building rectangle (including its door row). */
  w: number;
  h: number;
  color: number;
  variant: string | undefined;
  isHall: boolean;
  style: RegionArtStyle;
  /** Local tile x-offsets (0..w-1) of doors on the bottom row. */
  doors: readonly number[];
  /** Deterministic seed (from map coordinates). */
  seed: number;
}

const SERVICE_COLOURS: Readonly<Record<string, { roof: number; band: number; wall: number }>> = {
  care: { roof: 0xd0524a, band: 0xd0524a, wall: 0xf6ebd6 },
  store: { roof: 0x3a74c0, band: 0x3a74c0, wall: 0xf0e9da },
};

function serviceOf(v: string | undefined): { roof: number; band: number; wall: number } | undefined {
  return v ? SERVICE_COLOURS[v.split(':')[0] ?? ''] : undefined;
}

function wallStyleOf(v: string | undefined): string | undefined {
  return v?.includes(':') ? v.split(':')[1] : v;
}

function buildingStyle(b: BuildingSpec): RegionArtStyle['building'] {
  const v = wallStyleOf(b.variant);
  if (v === 'stilt' || v === 'adobe' || v === 'brick') return v;
  if (v === 'ruin') return 'carved';
  return b.style.building;
}

function wallTone(b: BuildingSpec): number {
  if (b.isHall) return mix(b.color, b.style.wallColor, 0.25);
  const service = serviceOf(b.variant);
  const v = wallStyleOf(b.variant);
  if (service && v === b.variant) return mix(b.color, service.wall, 0.72);
  if (v === 'stilt') return mix(b.color, 0xa9784c, 0.3);
  if (v === 'adobe') return mix(b.color, 0xd8a872, 0.3);
  if (v === 'brick') return mix(b.color, 0x8a4a3a, 0.3);
  if (v === 'ruin') return mix(b.color, 0x9a948a, 0.4);
  return mix(b.color, b.style.wallColor, 0.55);
}

function roofColorOf(b: BuildingSpec): number {
  const service = serviceOf(b.variant);
  if (service) return service.roof;
  if (b.isHall) return mix(darken(b.style.accent, 0.32), b.color, 0.25);
  return mix(b.style.roofColor, b.color, 0.3);
}

function roofKindOf(b: BuildingSpec): RegionArtStyle['roof'] {
  if (serviceOf(b.variant)) return 'tile';
  if (b.isHall) return 'slate';
  const st = buildingStyle(b);
  if (st === 'adobe') return 'tile';
  if (st === 'brick') return 'iron';
  if (st === 'stilt') return 'thatch';
  return b.style.roof;
}

/** Paints continuous wall siding across [x, x+w] × [y, y+h] with zero tile seams. */
function paintSiding(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  c: number,
  st: RegionArtStyle['building'],
  isHall: boolean,
  style: RegionArtStyle,
  rng: Rng,
): void {
  ctx.fillStyle = css(c);
  ctx.fillRect(x, y, w, h);

  if (isHall) {
    // Grand dressed ashlar stone courses.
    const joint = darken(c, 0.32);
    ctx.fillStyle = css(joint);
    ctx.fillRect(x, y, w, h);
    const bh = 8;
    const bw = 16;
    let row = 0;
    for (let yy = y; yy < y + h; yy += bh) {
      const off = row++ % 2 ? bw / 2 : 0;
      for (let xx = x - off; xx < x + w; xx += bw) {
        const bx = Math.max(x, Math.round(xx));
        const br = Math.min(x + w, Math.round(xx + bw - 1));
        if (br <= bx) continue;
        const tone = mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0, 0.06));
        ctx.fillStyle = css(tone);
        ctx.fillRect(bx, yy, br - bx, Math.min(bh - 1, y + h - yy));
        ctx.fillStyle = css(lighten(tone, 0.14));
        ctx.fillRect(bx, yy, br - bx, 1);
      }
    }
    // Gold/accent frieze band under the eaves.
    ctx.fillStyle = css(style.accent);
    ctx.fillRect(x, y + 3, w, 4);
    ctx.fillStyle = css(lighten(style.accent, 0.3));
    ctx.fillRect(x, y + 3, w, 1);
    ctx.fillStyle = css(darken(style.accent, 0.35));
    ctx.fillRect(x, y + 7, w, 1);
    return;
  }

  switch (st) {
    case 'brick': {
      const joint = darken(c, 0.32);
      ctx.fillStyle = css(joint);
      ctx.fillRect(x, y, w, h);
      const bw = 10;
      const bh = 5;
      let row = 0;
      for (let yy = y; yy < y + h; yy += bh) {
        const off = row++ % 2 ? bw / 2 : 0;
        for (let xx = x - off; xx < x + w; xx += bw) {
          const bx = Math.max(x, Math.round(xx));
          const br = Math.min(x + w, Math.round(xx + bw - 1));
          if (br <= bx) continue;
          const tone = mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0, 0.07));
          ctx.fillStyle = css(tone);
          ctx.fillRect(bx, yy, br - bx, Math.min(bh - 1, y + h - yy));
          ctx.fillStyle = css(lighten(tone, 0.12));
          ctx.fillRect(bx, yy, br - bx, 1);
        }
      }
      break;
    }
    case 'stilt':
    case 'timber': {
      const vertical = st === 'timber';
      if (vertical) {
        for (let xx = x; xx < x + w; xx += 5) {
          const tone = mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0.02, 0.08));
          ctx.fillStyle = css(tone);
          ctx.fillRect(xx, y, Math.min(4, x + w - xx), h);
          ctx.fillStyle = css(darken(c, 0.28));
          if (xx + 4 < x + w) ctx.fillRect(xx + 4, y, 1, h);
        }
      } else {
        for (let yy = y; yy < y + h; yy += 5) {
          const tone = mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0.02, 0.07));
          ctx.fillStyle = css(tone);
          ctx.fillRect(x, yy, w, Math.min(4, y + h - yy));
          ctx.fillStyle = css(lighten(tone, 0.12));
          ctx.fillRect(x, yy, w, 1);
          ctx.fillStyle = css(darken(c, 0.26));
          if (yy + 4 < y + h) ctx.fillRect(x, yy + 4, w, 1);
        }
      }
      break;
    }
    case 'carved':
    case 'primal': {
      const joint = darken(c, 0.3);
      ctx.fillStyle = css(joint);
      ctx.fillRect(x, y, w, h);
      const bh = 8;
      const bw = st === 'primal' ? 10 : 14;
      let row = 0;
      for (let yy = y; yy < y + h; yy += bh) {
        const off = row++ % 2 ? bw / 2 : 0;
        for (let xx = x - off; xx < x + w; xx += bw) {
          const tone = mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0, 0.08));
          ctx.fillStyle = css(tone);
          if (st === 'primal') {
            ctx.beginPath();
            ctx.ellipse(xx + bw / 2, yy + bh / 2, bw * 0.48, bh * 0.45, 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const bx = Math.max(x, Math.round(xx));
            const br = Math.min(x + w, Math.round(xx + bw - 1));
            if (br > bx) {
              ctx.fillRect(bx, yy, br - bx, Math.min(bh - 1, y + h - yy));
              ctx.fillStyle = css(lighten(tone, 0.14));
              ctx.fillRect(bx, yy, br - bx, 1);
            }
          }
        }
      }
      if (st === 'carved') {
        ctx.fillStyle = css(0x4a7a32, 0.8);
        for (let xx = x + 12; xx < x + w - 12; xx += 28) {
          ctx.fillRect(xx, y, 7, 3);
          ctx.fillRect(xx + 2, y + 3, 2, 7 + Math.floor(rng.range(0, 6)));
        }
      }
      break;
    }
    case 'lab': {
      ctx.fillStyle = css(darken(c, 0.12));
      ctx.fillRect(x, y + Math.floor(h / 2), w, 1);
      ctx.fillStyle = css(lighten(c, 0.16));
      ctx.fillRect(x, y + Math.floor(h / 2) + 1, w, 1);
      ctx.fillStyle = css(style.trim);
      ctx.fillRect(x, y + 2, w, 2);
      break;
    }
    default: {
      // Smooth warm plaster (monastery, adobe, campus) with subtle organic variation.
      const blobs = Math.max(4, Math.floor(w / 24));
      for (let i = 0; i < blobs; i++) {
        ctx.fillStyle = css(i % 2 ? lighten(c, 0.04) : darken(c, 0.05), 0.55);
        ctx.beginPath();
        ctx.ellipse(
          x + rng.range(8, w - 8),
          y + rng.range(6, h - 6),
          rng.range(6, 12),
          rng.range(4, 7),
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      if (st === 'monastery') {
        ctx.fillStyle = css(style.trim);
        ctx.fillRect(x, y + 1, w, 3);
      }
      if (st === 'adobe') {
        // Vigas (wooden roof beam ends) projecting evenly along the top of the adobe wall.
        for (let xx = x + 8; xx < x + w - 6; xx += 14) {
          ctx.fillStyle = css(INK, 0.85);
          ctx.fillRect(xx - 1, y + 2, 5, 5);
          ctx.fillStyle = css(0x7a5a3a);
          ctx.fillRect(xx, y + 3, 3, 3);
        }
      }
    }
  }
}

/** Paints a warm, inviting 3/4 RPG window with sill, lintel, warm amber glow, and optional shutters. */
function paintWindow(
  ctx: Ctx,
  cx: number,
  cy: number,
  st: RegionArtStyle['building'],
  style: RegionArtStyle,
  wallC: number,
): void {
  if (st === 'lab') {
    const ww = 22;
    const wh = 14;
    const wx = Math.round(cx - ww / 2);
    const wy = Math.round(cy - wh / 2);
    ctx.fillStyle = css(INK, 0.88);
    ctx.fillRect(wx - 1, wy - 1, ww + 2, wh + 2);
    const glass = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    glass.addColorStop(0, css(0xe0f5ff));
    glass.addColorStop(0.6, css(0x6ea6d8));
    glass.addColorStop(1, css(0x3a6494));
    ctx.fillStyle = glass;
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = css(style.trim);
    ctx.fillRect(wx + Math.floor(ww / 2), wy, 2, wh);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillRect(wx + 2, wy + 2, 6, 1);
    return;
  }
  if (st === 'adobe') {
    const ww = 12;
    const wh = 12;
    const wx = Math.round(cx - ww / 2);
    const wy = Math.round(cy - wh / 2);
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(wx - 1, wy - 1, ww + 2, wh + 2);
    ctx.fillStyle = css(darken(wallC, 0.55));
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = css(0xe8be70, 0.55);
    ctx.fillRect(wx + 1, wy + 3, ww - 2, wh - 4);
    ctx.fillStyle = css(style.trim);
    ctx.fillRect(wx - 1, wy + wh, ww + 2, 2);
    return;
  }
  if (st === 'primal') {
    ctx.fillStyle = css(INK, 0.85);
    ctx.beginPath();
    ctx.ellipse(cx, cy, 6, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(0xe8b860, 0.72);
    ctx.beginPath();
    ctx.ellipse(cx, cy + 1, 3.8, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  const ww = 14;
  const wh = 14;
  const wx = Math.round(cx - ww / 2);
  const wy = Math.round(cy - wh / 2);
  const frame = style.trim;
  const arched = st === 'monastery' || st === 'carved';

  // Drop shadow under sill.
  ctx.fillStyle = css(INK, 0.28);
  ctx.fillRect(wx - 2, wy + wh + 2, ww + 4, 2);

  // Shutters for residential timber/stilt/monastery/carved styles.
  if (st !== 'brick' && st !== 'campus') {
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(wx - 5, wy, 4, wh);
    ctx.fillRect(wx + ww + 1, wy, 4, wh);
    ctx.fillStyle = css(frame);
    ctx.fillRect(wx - 4, wy + 1, 2, wh - 2);
    ctx.fillRect(wx + ww + 2, wy + 1, 2, wh - 2);
    ctx.fillStyle = css(darken(frame, 0.3));
    for (let sy = wy + 3; sy < wy + wh - 2; sy += 3) {
      ctx.fillRect(wx - 4, sy, 2, 1);
      ctx.fillRect(wx + ww + 2, sy, 2, 1);
    }
  }

  // Outer ink + frame.
  ctx.fillStyle = css(INK, 0.9);
  if (arched) {
    ctx.beginPath();
    ctx.arc(cx, wy + 3, ww / 2 + 1, Math.PI, 0);
    ctx.lineTo(wx + ww + 1, wy + wh + 1);
    ctx.lineTo(wx - 1, wy + wh + 1);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(wx - 1, wy - 1, ww + 2, wh + 2);
  }
  ctx.fillStyle = css(frame);
  if (arched) {
    ctx.beginPath();
    ctx.arc(cx, wy + 3, ww / 2, Math.PI, 0);
    ctx.lineTo(wx + ww, wy + wh);
    ctx.lineTo(wx, wy + wh);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(wx, wy, ww, wh);
  }

  // Warm interior amber glow + upper-left sky reflection.
  const glass = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
  glass.addColorStop(0, css(0xdaf0ff));
  glass.addColorStop(0.35, css(0x8bb2ca));
  glass.addColorStop(0.7, css(0xebc67a));
  glass.addColorStop(1, css(0xc48b3e));
  ctx.fillStyle = glass;
  ctx.fillRect(wx + 1, wy + 1, ww - 2, wh - 2);
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.fillRect(wx + 2, wy + 2, 2, 3);
  ctx.fillRect(wx + 4, wy + 2, 1, 1);
  // Muntin crossbars.
  ctx.fillStyle = css(frame);
  ctx.fillRect(wx + Math.floor(ww / 2), wy + 1, 1, wh - 2);
  ctx.fillRect(wx + 1, wy + Math.floor(wh / 2), ww - 2, 1);
  // Projecting sill.
  ctx.fillStyle = css(INK, 0.85);
  ctx.fillRect(wx - 2, wy + wh, ww + 4, 3);
  ctx.fillStyle = css(lighten(frame, 0.25));
  ctx.fillRect(wx - 1, wy + wh, ww + 2, 2);
}

/** Paints an integrated doorway (centred at `cx`, resting on `bottomY`) with porch lintel & step. */
function paintDoor(ctx: Ctx, cx: number, bottomY: number, wallTopY: number, b: BuildingSpec): void {
  const serviceKey = b.variant?.split(':')[0];
  const service = serviceOf(b.variant);
  const wood = mix(b.color, 0x6a4028, 0.4);
  const dw = b.isHall ? 24 : 18;
  const maxDh = Math.min(b.isHall ? 30 : 25, bottomY - wallTopY - (service ? 11 : 7));
  const dh = Math.max(18, maxDh);
  const dx = Math.round(cx - dw / 2);
  const top = bottomY - 2 - dh;

  // Recessed frame.
  ctx.fillStyle = css(INK, 0.92);
  ctx.fillRect(dx - 1, top - 1, dw + 2, dh + 2);
  ctx.fillStyle = css(b.style.trim);
  ctx.fillRect(dx, top, dw, dh);

  const ix = dx + 2;
  const iy = top + 2;
  const iw = dw - 4;
  const ih = dh - 2;

  if (serviceKey === 'store') {
    ctx.fillStyle = css(darken(wood, 0.15));
    ctx.fillRect(ix, iy, iw, ih);
    const glass = ctx.createLinearGradient(ix, iy, ix, iy + 12);
    glass.addColorStop(0, css(0xffeab8));
    glass.addColorStop(1, css(0xd29c4c));
    ctx.fillStyle = glass;
    ctx.fillRect(ix + 1, iy + 1, iw - 2, Math.min(11, ih - 5));
    ctx.fillStyle = css(b.style.trim);
    ctx.fillRect(ix + Math.floor(iw / 2), iy + 1, 1, Math.min(11, ih - 5));
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillRect(ix + 2, iy + 2, 2, 3);
  } else if (b.isHall) {
    ctx.fillStyle = css(darken(b.style.accent, 0.45));
    ctx.fillRect(ix, iy, iw, ih);
    ctx.fillStyle = css(b.style.accent);
    ctx.fillRect(ix + 1, iy + 2, iw - 2, 2);
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(Math.round(cx), iy, 1, ih);
    ctx.fillStyle = css(0xf2d06b);
    ctx.fillRect(Math.round(cx) - 3, iy + Math.floor(ih * 0.45), 2, 3);
    ctx.fillRect(Math.round(cx) + 2, iy + Math.floor(ih * 0.45), 2, 3);
  } else {
    ctx.fillStyle = css(wood);
    ctx.fillRect(ix, iy, iw, ih);
    const pH = Math.max(5, Math.floor((ih - 6) / 2));
    ctx.fillStyle = css(darken(wood, 0.25));
    ctx.fillRect(ix + 1, iy + 2, iw - 2, pH);
    ctx.fillRect(ix + 1, iy + 4 + pH, iw - 2, pH);
    ctx.fillStyle = css(lighten(wood, 0.14));
    ctx.fillRect(ix + 2, iy + 3, iw - 4, pH - 2);
    ctx.fillRect(ix + 2, iy + 5 + pH, iw - 4, pH - 2);
    ctx.fillStyle = css(0xf0cc6a);
    ctx.fillRect(ix + iw - 3, iy + Math.floor(ih * 0.5), 2, 2);
  }

  // Projecting wooden/stone lintel header above the door.
  ctx.fillStyle = css(INK, 0.88);
  ctx.fillRect(dx - 3, top - 3, dw + 6, 3);
  ctx.fillStyle = css(lighten(b.style.trim, 0.22));
  ctx.fillRect(dx - 2, top - 2, dw + 4, 1);

  // Stone doorstep & welcome mat.
  ctx.fillStyle = css(INK, 0.85);
  ctx.fillRect(dx - 3, bottomY - 3, dw + 6, 3);
  ctx.fillStyle = css(mix(b.style.stone, 0xffffff, 0.22));
  ctx.fillRect(dx - 2, bottomY - 3, dw + 4, 2);
  if (service) {
    ctx.fillStyle = css(service.band);
    ctx.fillRect(dx + 2, bottomY - 2, dw - 4, 2);
  }

  // Service badge centered cleanly on the awning directly above the doorway.
  if (serviceKey === 'care') {
    const bx = Math.round(cx - 7);
    const by = wallTopY;
    ctx.fillStyle = css(INK, 0.9);
    ctx.fillRect(bx, by, 14, 10);
    ctx.fillStyle = css(0xfaf4e6);
    ctx.fillRect(bx + 1, by + 1, 12, 8);
    ctx.fillStyle = css(0xd0524a);
    ctx.fillRect(bx + 6, by + 2, 2, 6);
    ctx.fillRect(bx + 4, by + 4, 6, 2);
  } else if (serviceKey === 'store') {
    const bx = Math.round(cx - 7);
    const by = wallTopY;
    ctx.fillStyle = css(INK, 0.9);
    ctx.fillRect(bx, by, 14, 10);
    ctx.fillStyle = css(0xfaf4e6);
    ctx.fillRect(bx + 1, by + 1, 12, 8);
    ctx.fillStyle = css(0x3a74c0);
    ctx.fillRect(bx + 4, by + 4, 6, 4);
    ctx.fillStyle = css(0xf2c95c);
    ctx.fillRect(bx + 6, by + 2, 2, 2);
  }
}

/** Paints roof shingle/thatch/slate/iron texture across [x, x+w] × [y, y+h] (clipped by caller). */
function paintRoofTexture(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  c: number,
  roof: RegionArtStyle['roof'],
  style: RegionArtStyle,
  rng: Rng,
): void {
  ctx.fillStyle = css(c);
  ctx.fillRect(x, y, w, h);
  switch (roof) {
    case 'tile': {
      // Curved terracotta/glazed barrel tiles in staggered courses.
      for (let yy = y; yy < y + h; yy += 7) {
        const off = Math.floor((yy - y) / 7) % 2 ? -4 : 0;
        for (let xx = x + off; xx < x + w + 8; xx += 8) {
          ctx.fillStyle = css(darken(c, 0.28));
          ctx.beginPath();
          ctx.arc(xx + 4, yy + 6, 4.2, 0, Math.PI);
          ctx.fill();
          ctx.fillStyle = css(mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0, 0.08)));
          ctx.fillRect(xx, yy, 8, 5);
          ctx.beginPath();
          ctx.arc(xx + 4, yy + 5, 3.8, 0, Math.PI);
          ctx.fill();
          ctx.fillStyle = css(lighten(c, 0.2));
          ctx.fillRect(xx + 1, yy, 1, 5);
        }
      }
      break;
    }
    case 'thatch':
    case 'hide':
    case 'leaf': {
      for (let yy = y; yy < y + h; yy += 6) {
        ctx.fillStyle = css(darken(c, 0.22));
        ctx.fillRect(x, yy + 5, w, 1);
        const off = Math.floor((yy - y) / 6) % 2 ? 0 : 2;
        for (let xx = x + off; xx < x + w; xx += 5) {
          const tone = mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0, 0.12));
          ctx.fillStyle = css(tone);
          if (roof === 'leaf') {
            ctx.beginPath();
            ctx.ellipse(xx + 2, yy + 3, 3.5, 2.5, 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(xx, yy, 2, 5);
          }
        }
      }
      break;
    }
    case 'slate':
    case 'panel': {
      const sh = roof === 'panel' ? 16 : 7;
      const sw = roof === 'panel' ? 18 : 10;
      for (let yy = y; yy < y + h; yy += sh) {
        const off = roof === 'slate' && Math.floor((yy - y) / sh) % 2 ? -5 : 0;
        for (let xx = x + off; xx < x + w + sw; xx += sw) {
          ctx.fillStyle = css(darken(c, 0.28));
          ctx.fillRect(xx, yy, sw, sh);
          ctx.fillStyle = css(mix(c, rng.next() < 0.5 ? 0xffffff : INK, rng.range(0, 0.07)));
          ctx.fillRect(xx + 1, yy, sw - 1, sh - 1);
          ctx.fillStyle = css(lighten(c, 0.16));
          ctx.fillRect(xx + 1, yy, sw - 1, 1);
        }
      }
      if (roof === 'panel') {
        ctx.fillStyle = css(style.trim, 0.45);
        for (let yy = y + sh; yy < y + h; yy += sh) ctx.fillRect(x, yy, w, 1);
      }
      break;
    }
    case 'turf': {
      ctx.fillStyle = css(mix(c, 0x6a8a3a, 0.32));
      ctx.fillRect(x, y, w, h);
      const blades = Math.floor((w * h) / 48);
      for (let i = 0; i < blades; i++) {
        ctx.fillStyle = css(i % 2 ? darken(c, 0.22) : lighten(c, 0.2));
        ctx.fillRect(Math.floor(x + rng.range(0, w)), Math.floor(y + rng.range(0, h)), 1, 3);
      }
      break;
    }
    case 'iron': {
      for (let xx = x; xx < x + w; xx += 5) {
        ctx.fillStyle = css(lighten(c, 0.14));
        ctx.fillRect(xx, y, 2, h);
        ctx.fillStyle = css(darken(c, 0.22));
        ctx.fillRect(xx + 2, y, 3, h);
      }
      break;
    }
  }
}

/** Paints a whole building footprint onto a `(w * T) × (h * T)` canvas. */
export function paintWholeBuilding(ctx: Ctx, b: BuildingSpec): void {
  const W = b.w * T;
  const H = b.h * T;
  const rng = new Rng(hash(b.seed, b.w, b.h, 97));
  const st = buildingStyle(b);
  const wallC = wallTone(b);
  const roofC = roofColorOf(b);
  const roofKind = roofKindOf(b);
  const service = serviceOf(b.variant);

  // Balanced 3/4 RPG proportions:
  // - 2-tile tall sheds: 32px wall + 30px pitched roof
  // - 3-tile tall houses: 42px wall + 50px pitched roof
  // - 4+ tile tall buildings: 48px wall + sloped hipped roof (capped at 72px pitch so tall footprints
  //   read as crisp pitched roofs rather than giant flat rectangular carpets!)
  const wallH = b.h <= 1 ? H : b.h === 2 ? 32 : b.h === 3 ? 42 : 48;
  const wallTop = H - wallH;
  const wallInset = b.w >= 3 ? 3 : 1; // Roof eaves overhang 3px past the left/right walls!
  const wallX = wallInset;
  const wallW = W - wallInset * 2;

  // ---- 1. Continuous Wall Facade -----------------------------------------------------------
  paintSiding(ctx, wallX, wallTop, wallW, wallH, wallC, st, b.isHall, b.style, rng);

  // Structural corner pilasters / stone quoins at left & right edges.
  const isStone = b.isHall || st === 'brick' || st === 'carved' || st === 'campus' || st === 'primal';
  const post = isStone
    ? lighten(mix(wallC, b.style.stone, 0.5), 0.14)
    : darken(mix(b.style.trim, 0x5c3e26, 0.5), 0.08);
  for (const [px, isLeft] of [
    [wallX + 1, true],
    [wallX + wallW - 5, false],
  ] as const) {
    ctx.fillStyle = css(post);
    ctx.fillRect(px, wallTop, 4, wallH);
    if (isStone) {
      for (let yy = wallTop; yy < H - 6; yy += 6) {
        const qw = Math.floor((yy - wallTop) / 6) % 2 === 0 ? 5 : 3;
        const qx = isLeft ? wallX + 1 : wallX + wallW - 1 - qw;
        ctx.fillStyle = css(lighten(post, 0.12));
        ctx.fillRect(qx, yy + 1, qw, 4);
        ctx.fillStyle = css(darken(post, 0.3));
        ctx.fillRect(qx, yy + 5, qw, 1);
      }
    } else {
      ctx.fillStyle = css(lighten(post, 0.22));
      ctx.fillRect(isLeft ? px + 1 : px, wallTop, 1, wallH);
      ctx.fillStyle = css(darken(post, 0.35));
      ctx.fillRect(isLeft ? px + 3 : px + 2, wallTop, 1, wallH);
    }
  }

  // Service scalloped striped awning OR deep eave overhang shadow along top of wall.
  if (service) {
    ctx.fillStyle = css(INK, 0.32);
    ctx.fillRect(wallX, wallTop + 7, wallW, 4);
    for (let xx = wallX; xx < wallX + wallW; xx += 8) {
      const sw = Math.min(8, wallX + wallW - xx);
      const stripe = Math.floor((xx - wallX) / 8) % 2 ? 0xfaf4e6 : service.band;
      ctx.fillStyle = css(stripe);
      ctx.fillRect(xx, wallTop, sw, 6);
      ctx.fillStyle = css(lighten(stripe, 0.22));
      ctx.fillRect(xx, wallTop + 1, sw, 1);
      ctx.fillStyle = css(darken(stripe, 0.2));
      ctx.fillRect(xx, wallTop + 5, sw, 2);
      ctx.fillStyle = css(INK, 0.85);
      ctx.fillRect(xx, wallTop + 7, sw, 1);
    }
  } else {
    const eaveShadow = ctx.createLinearGradient(0, wallTop, 0, wallTop + 9);
    eaveShadow.addColorStop(0, css(INK, 0.45));
    eaveShadow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = eaveShadow;
    ctx.fillRect(wallX, wallTop, wallW, 9);
  }

  // Subtle ambient grounding gradient toward the base.
  const wallGrad = ctx.createLinearGradient(0, wallTop + 14, 0, H);
  wallGrad.addColorStop(0, 'rgba(0,0,0,0)');
  wallGrad.addColorStop(1, css(INK, 0.18));
  ctx.fillStyle = wallGrad;
  ctx.fillRect(wallX, wallTop + 14, wallW, wallH - 14);

  // Foundation plinth or Tidewater stilt pilings.
  if (st === 'stilt' && !b.isHall) {
    ctx.fillStyle = css(INK, 0.85);
    ctx.fillRect(wallX, H - 7, wallW, 1);
    ctx.fillStyle = css(darken(wallC, 0.58));
    ctx.fillRect(wallX, H - 6, wallW, 6);
    for (let xx = wallX + 6; xx < wallX + wallW - 6; xx += 18) {
      ctx.fillStyle = css(0x6a492e);
      ctx.fillRect(xx, H - 6, 4, 6);
      ctx.fillStyle = css(0x886240);
      ctx.fillRect(xx, H - 6, 1, 6);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(xx - 1, H - 1, 6, 1);
    }
  } else {
    const plinth = mix(darken(wallC, 0.2), b.style.stone, 0.55);
    ctx.fillStyle = css(INK, 0.82);
    ctx.fillRect(wallX, H - 6, wallW, 1);
    ctx.fillStyle = css(plinth);
    ctx.fillRect(wallX, H - 5, wallW, 5);
    ctx.fillStyle = css(lighten(plinth, 0.18));
    ctx.fillRect(wallX, H - 5, wallW, 1);
    ctx.fillStyle = css(darken(plinth, 0.35));
    for (let xx = wallX + 10; xx < wallX + wallW - 4; xx += 12) ctx.fillRect(xx, H - 5, 1, 5);
    ctx.fillStyle = css(INK, 0.88);
    ctx.fillRect(wallX, H - 1, wallW, 1);
  }

  // Outer wall ink outlines.
  ctx.fillStyle = css(INK, 0.88);
  ctx.fillRect(wallX, wallTop, 2, wallH);
  ctx.fillRect(wallX + wallW - 2, wallTop, 2, wallH);

  // ---- 2. Symmetrical Windows, Hall Banners, and Integrated Doors --------------------------
  const doorSet = new Set(b.doors);
  const winY = wallTop + (service ? 10 : 6) + Math.floor((wallH - (service ? 16 : 12)) / 2);

  for (let tx = 0; tx < b.w; tx++) {
    const cx = tx * T + T / 2;
    if (doorSet.has(tx)) continue;
    if (b.isHall) {
      // Battle hall hanging banners flanking the doorway (every other tile).
      if (tx % 2 === 1 || b.w <= 3) {
        const bx = Math.round(cx - 7);
        const by = wallTop + 8;
        ctx.fillStyle = css(INK, 0.85);
        ctx.fillRect(bx, by, 14, 22);
        ctx.fillStyle = css(b.style.accent);
        ctx.fillRect(bx + 1, by, 12, 20);
        ctx.beginPath();
        ctx.moveTo(bx + 1, by + 20);
        ctx.lineTo(cx, by + 25);
        ctx.lineTo(bx + 13, by + 20);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = css(lighten(b.style.accent, 0.45));
        ctx.beginPath();
        ctx.arc(cx, by + 9, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      continue;
    }
    // Skip crowding right against an adjacent door on narrow 3-tile buildings only if needed;
    // on standard buildings, one clean window per non-door tile gives balanced RPG symmetry.
    paintWindow(ctx, cx, winY, st, b.style, wallC);
  }

  for (const dtx of b.doors) {
    paintDoor(ctx, dtx * T + T / 2, H, wallTop, b);
  }

  if (b.h <= 1) return;

  // ---- 3. Pitched / Hipped 3/4 Trapezoid Roof ----------------------------------------------
  // Cap roof pitch height so tall footprints stay gracefully proportioned instead of bloated rectangles.
  const maxPitch = Math.min(wallTop + 2, b.h >= 4 ? 72 : wallTop);
  const roofBottom = wallTop + 3; // Eaves overhang 3px down over the top of the wall.
  const roofTop = Math.max(3, roofBottom - maxPitch);
  const roofH = roofBottom - roofTop;
  // Taper the ridge inward on both left and right sides to form a true 3/4 hipped/pitched trapezoid!
  const taper = Math.min(Math.round(roofH * 0.34), Math.floor(W * 0.22));
  const ridgeL = taper;
  const ridgeR = W - taper;

  const roofPath = () => {
    ctx.beginPath();
    ctx.moveTo(ridgeL, roofTop);
    ctx.lineTo(ridgeR, roofTop);
    ctx.lineTo(W - 1, roofBottom - 2);
    ctx.lineTo(1, roofBottom - 2);
    ctx.closePath();
  };

  // Soft cast shadow behind/under the roof eave.
  ctx.fillStyle = css(INK, 0.28);
  ctx.fillRect(1, roofBottom - 1, W - 2, 3);

  ctx.save();
  roofPath();
  ctx.clip();

  // Base roof shingle/thatch/slate/iron texture across the full trapezoid.
  paintRoofTexture(ctx, 0, roofTop, W, roofH, roofC, roofKind, b.style, rng);

  // Continuous sunlit-ridge → shaded-eave vertical slope gradient.
  const slopeGrad = ctx.createLinearGradient(0, roofTop, 0, roofBottom);
  slopeGrad.addColorStop(0, 'rgba(255,255,255,0.24)');
  slopeGrad.addColorStop(0.35, 'rgba(255,255,255,0.06)');
  slopeGrad.addColorStop(0.75, 'rgba(0,0,0,0.06)');
  slopeGrad.addColorStop(1, css(INK, 0.28));
  ctx.fillStyle = slopeGrad;
  ctx.fillRect(0, roofTop, W, roofH);

  // Sunlit West hip slope triangle & shaded East hip slope triangle (true 3D hipped roof volume!).
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.moveTo(ridgeL, roofTop);
  ctx.lineTo(ridgeL + Math.round(taper * 0.35), roofBottom);
  ctx.lineTo(0, roofBottom);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = css(INK, 0.24);
  ctx.beginPath();
  ctx.moveTo(ridgeR, roofTop);
  ctx.lineTo(W, roofBottom);
  ctx.lineTo(ridgeR - Math.round(taper * 0.35), roofBottom);
  ctx.closePath();
  ctx.fill();

  // Sculpted eave fascia along the bottom edge of the roof.
  ctx.fillStyle = css(lighten(roofC, 0.26));
  ctx.fillRect(0, roofBottom - 7, W, 1);
  ctx.fillStyle = css(darken(roofC, 0.28));
  ctx.fillRect(0, roofBottom - 6, W, 4);
  ctx.fillStyle = css(INK, 0.92);
  ctx.fillRect(0, roofBottom - 2, W, 2);

  ctx.restore();

  // Crisp hipped roof outline & angled bargeboard highlights.
  roofPath();
  ctx.strokeStyle = css(INK, 0.92);
  ctx.lineWidth = 2;
  ctx.stroke();

  // Sunlit ridge beam along the top peak.
  ctx.fillStyle = css(INK, 0.9);
  ctx.fillRect(ridgeL - 1, roofTop - 1, ridgeR - ridgeL + 2, 6);
  ctx.fillStyle = css(lighten(roofC, 0.32));
  ctx.fillRect(ridgeL, roofTop, ridgeR - ridgeL, 2);
  ctx.fillStyle = css(darken(roofC, 0.24));
  ctx.fillRect(ridgeL, roofTop + 2, ridgeR - ridgeL, 2);

  // Subtle warm chimney on non-service, non-hall residential roofs (width >= 4 tiles).
  if (
    !service &&
    !b.isHall &&
    b.w >= 4 &&
    (st === 'timber' || st === 'brick' || st === 'monastery' || st === 'campus')
  ) {
    const chX = Math.round(ridgeR - 18);
    const chY = Math.max(1, roofTop - 4);
    ctx.fillStyle = css(INK, 0.9);
    ctx.fillRect(chX - 1, chY, 10, 13);
    ctx.fillStyle = css(mix(b.style.stone, 0x8a5444, 0.4));
    ctx.fillRect(chX, chY + 1, 8, 11);
    ctx.fillStyle = css(lighten(b.style.stone, 0.2));
    ctx.fillRect(chX - 2, chY, 12, 3);
    ctx.strokeStyle = css(INK, 0.88);
    ctx.lineWidth = 1;
    ctx.strokeRect(chX - 1.5, chY + 0.5, 11, 2.5);
  }
}
