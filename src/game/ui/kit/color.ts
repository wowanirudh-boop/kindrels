/**
 * Colour maths for accessibility checks: WCAG 2.2 contrast, CIELAB lightness and
 * colour-vision-deficiency simulation (Machado, Oliveira and Fernandes 2009, severity 1).
 */

export type Rgb = readonly [number, number, number];

export function parseHex(hex: string): Rgb {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) throw new Error(`not a #rrggbb colour: ${hex}`);
  const n = Number.parseInt(m[1] as string, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const toLinear = (c: number): number => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

function linearRgb(hex: string): Rgb {
  const [r, g, b] = parseHex(hex);
  return [toLinear(r), toLinear(g), toLinear(b)];
}

const yOf = ([r, g, b]: Rgb): number => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** WCAG relative luminance. */
export const luminance = (hex: string): number => yOf(linearRgb(hex));

/** WCAG contrast ratio, 1 to 21. */
export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Of the candidates, the colour with the highest contrast against `bg`. */
export function bestTextOn(bg: string, candidates: readonly string[]): string {
  let best = candidates[0] as string;
  for (const c of candidates) if (contrast(c, bg) > contrast(best, bg)) best = c;
  return best;
}

export const VISION_MODES = ['normal', 'protanopia', 'deuteranopia', 'tritanopia'] as const;
export type VisionMode = (typeof VISION_MODES)[number];

type Matrix = readonly [Rgb, Rgb, Rgb];
const CVD: Record<Exclude<VisionMode, 'normal'>, Matrix> = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.1476],
    [0.004733, 0.691367, 0.3039],
  ],
};

/** CIELAB L* (0–100) of a colour as seen under the given vision mode. */
export function lightness(hex: string, mode: VisionMode = 'normal'): number {
  let rgb = linearRgb(hex);
  if (mode !== 'normal') {
    const m = CVD[mode];
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    rgb = m.map((row) => clamp(row[0] * rgb[0] + row[1] * rgb[1] + row[2] * rgb[2])) as unknown as Rgb;
  }
  const y = yOf(rgb);
  const f = y > 0.008856 ? Math.cbrt(y) : 7.787 * y + 16 / 116;
  return 116 * f - 16;
}

/**
 * Text colour for a chip: the better of the theme's dark and light inks, falling back to
 * pure black or white when neither reaches `min` (mid-tone backgrounds).
 */
export function inkOn(bg: string, dark: string, light: string, min = 4.5): string {
  const themed = bestTextOn(bg, [dark, light]);
  return contrast(themed, bg) >= min ? themed : bestTextOn(bg, ['#000000', '#FFFFFF']);
}
