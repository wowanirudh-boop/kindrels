/** Colour maths for the art renderer and lint: sRGB ↔ CIELAB (D65), shade and outline colours. */

export type Lab = [number, number, number];

const HEX = /^#[0-9a-fA-F]{6}$/;

export function isHex(s: string): boolean {
  return HEX.test(s);
}

export function hexToRgb(hex: string): [number, number, number] {
  if (!isHex(hex)) throw new Error(`not a #rrggbb colour: ${hex}`);
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]: [number, number, number]): string {
  const c = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`.toUpperCase();
}

const toLinear = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (v: number) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

const WHITE = [0.95047, 1, 1.08883] as const;
const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (t * 24389) / 27 / 116 + 16 / 116);
const fInv = (t: number) => (t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27));

export function hexToLab(hex: string): Lab {
  const [r, g, b] = hexToRgb(hex).map(toLinear) as [number, number, number];
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / WHITE[0];
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / WHITE[2];
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function labToLinearRgb([l, a, b]: Lab): [number, number, number] {
  const fy = (l + 16) / 116;
  const x = fInv(fy + a / 500) * WHITE[0];
  const y = fInv(fy);
  const z = fInv(fy - b / 200) * WHITE[2];
  return [
    3.2406 * x - 1.5372 * y - 0.4986 * z,
    -0.9689 * x + 1.8758 * y + 0.0415 * z,
    0.0557 * x - 0.204 * y + 1.057 * z,
  ];
}

const inGamut = (rgb: [number, number, number]) => rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);

/** Lab to hex; out-of-gamut colours keep L* and hue and lose chroma until they fit. */
export function labToHex(lab: Lab): string {
  let [l, a, b] = lab;
  l = Math.max(0, Math.min(100, l));
  let rgb = labToLinearRgb([l, a, b]);
  for (let i = 0; i < 40 && !inGamut(rgb); i++) {
    a *= 0.92;
    b *= 0.92;
    rgb = labToLinearRgb([l, a, b]);
  }
  return rgbToHex(rgb.map((v) => fromLinear(Math.max(0, Math.min(1, v)))) as [number, number, number]);
}

/** The colour with L* lowered by `by`. */
export function darken(hex: string, by: number): string {
  const [l, a, b] = hexToLab(hex);
  return labToHex([l - by, a, b]);
}

/** Outline colour: the base hue at a fixed L*, never pure black. */
export function outlineColour(baseHex: string, l: number): string {
  const [, a, b] = hexToLab(baseHex);
  return labToHex([l, a * 0.6, b * 0.6]);
}

/** CIE76 colour difference. */
export function deltaE(h1: string, h2: string): number {
  const p = hexToLab(h1);
  const q = hexToLab(h2);
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

/** CIELAB hue angle in degrees, 0–360 (meaningless for near-greys). */
export function hueDeg(hex: string): number {
  const [, a, b] = hexToLab(hex);
  const h = (Math.atan2(b, a) * 180) / Math.PI;
  return h < 0 ? h + 360 : h;
}

export function chroma(hex: string): number {
  const [, a, b] = hexToLab(hex);
  return Math.hypot(a, b);
}

/** Smallest angle between two hues, 0–180. */
export function hueDistance(h1: number, h2: number): number {
  const d = Math.abs(h1 - h2) % 360;
  return d > 180 ? 360 - d : d;
}

/** sRGB mix of two colours (t = 0 gives `a`); the MVP's lighten and darken are mixes. */
export function mixHex(a: string, b: string, t: number): string {
  const p = hexToRgb(a);
  const q = hexToRgb(b);
  return rgbToHex([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]);
}
