/**
 * Colour helpers for the character painter. They follow the environment art kit's shared
 * conventions (track E1: the creature style's ink, mixes towards white and ink); once that kit
 * is on main these can import from it instead (planning/decisions/C1.md).
 */

/** The creature style's ink: outlines and the dark end of volume overlays. */
export const INK = 0x0b1020;

const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));

export function rgbOf(c: number): [number, number, number] {
  return [(c >> 16) & 0xff, (c >> 8) & 0xff, c & 0xff];
}

export function css(c: number, a = 1): string {
  const [r, g, b] = rgbOf(c);
  return a >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${a.toFixed(3)})`;
}

/** Linear mix from a (t = 0) to b (t = 1). */
export function mix(a: number, b: number, t: number): number {
  const [ar, ag, ab] = rgbOf(a);
  const [br, bg, bb] = rgbOf(b);
  return (clamp(ar + (br - ar) * t) << 16) | (clamp(ag + (bg - ag) * t) << 8) | clamp(ab + (bb - ab) * t);
}

export const lighten = (c: number, t: number): number => mix(c, 0xffffff, t);
export const darken = (c: number, t: number): number => mix(c, INK, t);

/** Hash of a string (FNV-1a), for deterministic per-NPC choices. */
export function hashStr(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  return (h ^ (h >>> 15)) >>> 0;
}
