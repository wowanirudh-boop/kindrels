/**
 * Eyes, style v2 (planning/creature-design.md §3.2 v2). The house eye follows the MVP: a glossy
 * dark ball, a coloured iris in its lower half, two catchlights and a thin ring. Lids give keen,
 * stern, sleepy and gentle faces; slit, bar, compound and glow eyes give reptiles, grazers, bugs
 * and spirits their own faces. Level of detail: below `EYE_DETAIL_PX` an eye keeps its ball, one
 * catchlight and its lid, and no drawn part is smaller than `MIN_DETAIL_PX`.
 */
import type { EyeSpec, EyeStyle, PaletteSlot } from '../../contracts/art';
import { darken, mixHex } from './colour';
import { SYSTEM_COLOURS } from './style';

/** Smallest drawn stroke or detail shape, in screen px (the 48 px rule). */
export const MIN_DETAIL_PX = 1.5;
/** Eyes at least this tall in px get the full house eye (ring, iris glow, second catchlight). */
export const EYE_DETAIL_PX = 7;

/** Lid defaults per style: closure (0–1 of the eye height) and slope (+ = lower at the front). */
export const EYE_LIDS: Partial<Record<EyeStyle, { lid: number; tilt: number; lower?: boolean }>> = {
  keen: { lid: 0.3, tilt: 0.55 },
  stern: { lid: 0.38, tilt: 0.1 },
  sleepy: { lid: 0.5, tilt: -0.25 },
  gentle: { lid: 0.13, tilt: -0.2, lower: true },
};

/** Width ÷ height of the eye ball per style. */
const ASPECT: Record<EyeStyle, number> = {
  round: 0.84,
  oval: 0.68,
  keen: 0.86,
  sleepy: 0.86,
  bead: 0.9,
  visor: 1,
  mono: 1,
  wide: 0.92,
  stern: 0.86,
  gentle: 0.84,
  slit: 0.86,
  bar: 0.9,
  compound: 0.92,
  glow: 0.9,
};

export interface EyeCtx {
  colour: (s: PaletteSlot) => string;
  outline: string;
  /** Screen px per art unit. */
  k: number;
  /** Id prefix for this SVG. */
  pre: string;
  defs: string[];
}

const r = (v: number) => {
  const s = (Math.round(v * 100) / 100).toString();
  return s === '-0' ? '0' : s;
};

const ell = (x: number, y: number, rx: number, ry: number, attrs: string) =>
  `<ellipse cx="${r(x)}" cy="${r(y)}" rx="${r(rx)}" ry="${r(ry)}" ${attrs}/>`;

/** The half-plane polygon of a lid band, clipped to the eye ellipse by a clipPath. */
function lidSvg(
  e: EyeSpec,
  x: number,
  y: number,
  rx: number,
  ry: number,
  c: EyeCtx,
  idx: number,
  detailed: boolean,
): string {
  const d = EYE_LIDS[e.style];
  const lid = Math.max(0, Math.min(0.75, (d?.lid ?? 0) + (e.lid ?? 0)));
  if (lid <= 0.02) return '';
  const tilt = e.tilt ?? d?.tilt ?? 0;
  const lower = d?.lower === true;
  const skin = darken(c.colour(e.lidFill ?? 'base'), 6);
  const lineW = Math.max(MIN_DETAIL_PX, 2) / c.k;
  if (lid * 2 * ry * c.k < MIN_DETAIL_PX) return '';
  const id = `${c.pre}-lid${idx}`;
  c.defs.push(`<clipPath id="${id}">${ell(x, y, rx + lineW * 0.3, ry + lineW * 0.3, '')}</clipPath>`);
  const xb = x - rx - 2;
  const xf = x + rx + 2;
  let band: string;
  let edge: string;
  if (lower) {
    const yb = y + ry - 2 * ry * lid * (1 + 0.35 * tilt);
    const yf = y + ry - 2 * ry * lid * (1 - 0.35 * tilt);
    const bot = y + ry + 2;
    band = `M${r(xb)} ${r(bot)}L${r(xb)} ${r(yb)}Q${r(x)} ${r((yb + yf) / 2 - ry * 0.22)} ${r(xf)} ${r(yf)}L${r(xf)} ${r(bot)}Z`;
    edge = `M${r(xb)} ${r(yb)}Q${r(x)} ${r((yb + yf) / 2 - ry * 0.22)} ${r(xf)} ${r(yf)}`;
  } else {
    const yb = y - ry + 2 * ry * lid * (1 - 0.35 * tilt);
    const yf = y - ry + 2 * ry * lid * (1 + 0.35 * tilt);
    const top = y - ry - 2;
    const sag = e.style === 'sleepy' ? ry * 0.18 : 0;
    band = `M${r(xb)} ${r(top)}L${r(xf)} ${r(top)}L${r(xf)} ${r(yf)}Q${r(x)} ${r((yb + yf) / 2 + sag)} ${r(xb)} ${r(yb)}Z`;
    edge = `M${r(xb)} ${r(yb)}Q${r(x)} ${r((yb + yf) / 2 + sag)} ${r(xf)} ${r(yf)}`;
  }
  const line = detailed
    ? `<path d="${edge}" fill="none" stroke="${c.outline}" stroke-width="${r(lineW * 1.2)}" stroke-linecap="round"/>`
    : '';
  return `<g clip-path="url(#${id})"><path d="${band}" fill="${skin}"/>${line}</g>`;
}

/**
 * How far an eye's drawing can reach from its centre, in art units: half its size plus room for
 * its outline ring and lid edge (a visor's band reaches further sideways). The frame
 * (`artBounds`) and the rig's eye layer both use it, so an eye never sits outside its frame.
 */
export function eyeReach(e: EyeSpec): number {
  return e.size * (e.style === 'visor' ? 0.85 : 0.6);
}

/** The glossy dark ball's gradient (shared by every eye of a form). */
function ballGradient(c: EyeCtx): string {
  const id = `${c.pre}-eyeball`;
  if (!c.defs.some((d) => d.includes(`id="${id}"`)))
    c.defs.push(
      `<radialGradient id="${id}" cx="0.4" cy="0.32" r="0.78"><stop offset="0" stop-color="#3A4560"/><stop offset="0.55" stop-color="#1B2233"/><stop offset="1" stop-color="#0C111C"/></radialGradient>`,
    );
  return `url(#${id})`;
}

function houseEye(e: EyeSpec, x: number, y: number, rx: number, ry: number, c: EyeCtx, idx: number): string {
  const detailed = 2 * ry * c.k >= EYE_DETAIL_PX;
  const parts: string[] = [];
  const minR = MIN_DETAIL_PX / 2 / c.k;
  parts.push(ell(x, y, rx, ry, `fill="${detailed ? ballGradient(c) : SYSTEM_COLOURS.eyeInk}"`));
  if (e.iris && 2 * ry * 0.5 * c.k >= MIN_DETAIL_PX)
    parts.push(ell(x + rx * 0.06, y + ry * 0.36, rx * 0.74, ry * 0.48, `fill="${c.colour(e.iris)}"`));
  if (e.iris && detailed)
    parts.push(
      ell(
        x + rx * 0.1,
        y + ry * 0.5,
        rx * 0.4,
        ry * 0.24,
        `fill="${mixHex(c.colour(e.iris), '#FFFFFF', 0.35)}"`,
      ),
    );
  parts.push(lidSvg(e, x, y, rx, ry, c, idx, detailed));
  const big = Math.max(rx * 0.36, minR);
  if (2 * ry * c.k >= 3)
    parts.push(
      `<circle cx="${r(x + rx * 0.3)}" cy="${r(y - ry * (EYE_LIDS[e.style] && !EYE_LIDS[e.style]?.lower ? 0.05 : 0.36))}" r="${r(big)}" fill="${SYSTEM_COLOURS.catchlight}"/>`,
    );
  if (detailed && rx * 0.15 >= minR)
    parts.push(
      `<circle cx="${r(x - rx * 0.34)}" cy="${r(y + ry * 0.44)}" r="${r(rx * 0.15)}" fill="${SYSTEM_COLOURS.catchlight}"/>`,
    );
  if (detailed)
    parts.push(
      ell(x, y, rx, ry, `fill="none" stroke="${c.outline}" stroke-width="${r(MIN_DETAIL_PX / c.k)}"`),
    );
  return parts.join('');
}

/** A coloured eye ball with a shaped pupil (slit, bar) or a glowing core (glow). */
function pupilEye(e: EyeSpec, x: number, y: number, rx: number, ry: number, c: EyeCtx, idx: number): string {
  const detailed = 2 * ry * c.k >= EYE_DETAIL_PX;
  const iris = c.colour(e.iris ?? 'accent');
  const minR = MIN_DETAIL_PX / 2 / c.k;
  const ink = SYSTEM_COLOURS.eyeInk;
  const parts: string[] = [];
  if (e.style === 'glow') {
    parts.push(ell(x, y, rx, ry, `fill="${ink}"`));
    parts.push(ell(x + rx * 0.06, y + ry * 0.08, rx * 0.7, ry * 0.62, `fill="${iris}"`));
    if (detailed)
      parts.push(
        ell(x + rx * 0.1, y + ry * 0.06, rx * 0.34, ry * 0.3, `fill="${mixHex(iris, '#FFFFFF', 0.7)}"`),
      );
  } else {
    parts.push(ell(x, y, rx, ry, `fill="${iris}"`));
    if (detailed)
      parts.push(
        ell(x + rx * 0.05, y + ry * 0.12, rx * 0.66, ry * 0.6, `fill="${mixHex(iris, '#FFFFFF', 0.28)}"`),
      );
    const pw = Math.max(e.style === 'slit' ? rx * 0.36 : ry * 0.34, 2 * minR);
    if (e.style === 'slit')
      parts.push(
        `<path d="M${r(x + rx * 0.1)} ${r(y - ry * 0.86)}Q${r(x + rx * 0.1 + pw)} ${r(y)} ${r(x + rx * 0.1)} ${r(y + ry * 0.86)}Q${r(x + rx * 0.1 - pw)} ${r(y)} ${r(x + rx * 0.1)} ${r(y - ry * 0.86)}Z" fill="${ink}"/>`,
      );
    else
      parts.push(
        `<rect x="${r(x - rx * 0.62)}" y="${r(y - pw / 2)}" width="${r(rx * 1.36)}" height="${r(pw)}" rx="${r(pw / 2)}" fill="${ink}"/>`,
      );
  }
  parts.push(lidSvg(e, x, y, rx, ry, c, idx, detailed));
  if (2 * ry * c.k >= 3)
    parts.push(
      `<circle cx="${r(x + rx * 0.34)}" cy="${r(y - ry * 0.34)}" r="${r(Math.max(rx * 0.24, minR))}" fill="${SYSTEM_COLOURS.catchlight}"/>`,
    );
  if (detailed)
    parts.push(
      ell(x, y, rx, ry, `fill="none" stroke="${c.outline}" stroke-width="${r(MIN_DETAIL_PX / c.k)}"`),
    );
  return parts.join('');
}

function compoundEye(e: EyeSpec, x: number, y: number, rx: number, ry: number, c: EyeCtx): string {
  const detailed = 2 * ry * c.k >= EYE_DETAIL_PX;
  const iris = c.colour(e.iris ?? 'accent');
  const minR = MIN_DETAIL_PX / 2 / c.k;
  const parts = [ell(x, y, rx, ry, `fill="${darken(iris, 22)}"`)];
  if (detailed) {
    parts.push(ell(x + rx * 0.08, y + ry * 0.1, rx * 0.78, ry * 0.76, `fill="${iris}"`));
    for (const [dx, dy] of [
      [-0.3, 0.3],
      [0.3, 0.32],
      [0, 0.56],
    ] as const)
      if (rx * 0.1 >= minR)
        parts.push(
          `<circle cx="${r(x + rx * dx)}" cy="${r(y + ry * dy)}" r="${r(rx * 0.1)}" fill="${darken(iris, 16)}"/>`,
        );
  }
  if (2 * ry * c.k >= 3)
    parts.push(
      ell(
        x + rx * 0.22,
        y - ry * 0.4,
        Math.max(rx * 0.34, minR),
        Math.max(ry * 0.16, minR),
        `fill="${SYSTEM_COLOURS.catchlight}"`,
      ),
    );
  if (detailed)
    parts.push(
      ell(x, y, rx, ry, `fill="none" stroke="${c.outline}" stroke-width="${r(MIN_DETAIL_PX / c.k)}"`),
    );
  return parts.join('');
}

/** Renders a form's eyes. */
export function eyesSvg(e: EyeSpec, c: EyeCtx): string {
  const s = e.size;
  const parts: string[] = [];
  const minR = MIN_DETAIL_PX / 2 / c.k;
  if (e.style === 'visor') {
    const xs = e.at.map((p) => p[0]);
    const y = e.at.reduce((t, p) => t + p[1], 0) / Math.max(1, e.at.length);
    const x0 = Math.min(...xs) - s * 0.3;
    const x1 = Math.max(...xs) + s * 0.3;
    const fill = e.iris ? c.colour(e.iris) : SYSTEM_COLOURS.eyeInk;
    const detailed = s * c.k >= EYE_DETAIL_PX;
    parts.push(
      `<rect x="${r(x0)}" y="${r(y - s / 2)}" width="${r(x1 - x0)}" height="${r(s)}" rx="${r(s / 2)}" fill="${fill}"${detailed ? ` stroke="${c.outline}" stroke-width="${r(MIN_DETAIL_PX / c.k)}"` : ''}/>`,
    );
    if (detailed)
      parts.push(
        `<rect x="${r(x0 + s * 0.3)}" y="${r(y - s * 0.3)}" width="${r(Math.max(0, x1 - x0 - s * 0.6))}" height="${r(s * 0.16)}" rx="${r(s * 0.08)}" fill="${mixHex(fill, '#FFFFFF', 0.5)}"/>`,
      );
    parts.push(
      `<circle cx="${r(x1 - s * 0.5)}" cy="${r(y - s * 0.12)}" r="${r(Math.max(s * 0.14, minR))}" fill="${SYSTEM_COLOURS.catchlight}"/>`,
    );
    return parts.join('');
  }
  e.at.forEach(([x, y], idx) => {
    const ry = s / 2;
    const rx = ry * ASPECT[e.style];
    switch (e.style) {
      case 'bead': {
        parts.push(ell(x, y, rx, ry, `fill="${SYSTEM_COLOURS.eyeInk}"`));
        if (s * c.k >= 3)
          parts.push(
            `<circle cx="${r(x + rx * 0.28)}" cy="${r(y - ry * 0.32)}" r="${r(Math.max(rx * 0.32, minR))}" fill="${SYSTEM_COLOURS.catchlight}"/>`,
          );
        break;
      }
      case 'mono':
      case 'wide': {
        const detailed = s * c.k >= EYE_DETAIL_PX;
        const ring = detailed ? MIN_DETAIL_PX / c.k : 0;
        parts.push(
          ell(
            x,
            y,
            rx,
            ry,
            `fill="${SYSTEM_COLOURS.eyeWhite}"${ring ? ` stroke="${c.outline}" stroke-width="${r(ring)}"` : ''}`,
          ),
        );
        const k = e.style === 'mono' ? 0.62 : 0.66;
        parts.push(
          houseEye({ ...e, style: 'round' }, x + rx * 0.14, y + ry * 0.06, rx * k * 0.92, ry * k, c, idx),
        );
        break;
      }
      case 'slit':
      case 'bar':
      case 'glow':
        parts.push(pupilEye(e, x, y, rx, ry, c, idx));
        break;
      case 'compound':
        parts.push(compoundEye(e, x, y, rx, ry, c));
        break;
      default:
        parts.push(houseEye(e, x, y, rx, ry, c, idx));
    }
  });
  return parts.join('');
}
