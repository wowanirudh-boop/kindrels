/**
 * Integer hashing for seeds, fork labels and save checksums. Every value is an unsigned
 * 32-bit integer; `Math.imul` keeps the products exact.
 */

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

/**
 * FNV-1a (32-bit) over the UTF-16 code units of `text`, from an optional running hash.
 * Code units, not UTF-8 bytes: the hash only has to detect truncation and edits.
 */
export function fnv1a32(text: string, from: number = FNV_OFFSET): number {
  let h = from >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, FNV_PRIME);
  }
  return h >>> 0;
}

/** The hash as eight lower-case hex digits. */
export function hex32(h: number): string {
  return (h >>> 0).toString(16).padStart(8, '0');
}

/** The splitmix32 finaliser: a bijective scramble of a 32-bit word. */
export function mix32(x: number): number {
  let z = x | 0;
  z = Math.imul(z ^ (z >>> 16), 0x85ebca6b);
  z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35);
  return (z ^ (z >>> 16)) >>> 0;
}

/** The splitmix32 increment (the golden-ratio constant). */
export const SPLITMIX_GAMMA = 0x9e3779b9;

/**
 * A splitmix32 sequence: each call advances the state by the gamma and returns its scramble.
 * Used to expand one 32-bit seed into several well-mixed state words.
 */
export function splitmix32(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + SPLITMIX_GAMMA) | 0;
    return mix32(s);
  };
}

/** Combines two 32-bit words into one well-mixed word (order matters). */
export function combine32(a: number, b: number): number {
  return mix32((mix32(a) + SPLITMIX_GAMMA + (b >>> 0)) | 0);
}
