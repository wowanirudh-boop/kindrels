/** Kindrel uids (contracts/ids.ts `KindrelUid`): minted here from a seeded stream, never by hand. */
import type { KindrelUid } from '../../contracts/ids';
import type { Rng } from '../../contracts/rng';

/** 'k' followed by 14 base-36 digits (two 32-bit draws). */
export const KINDREL_UID_PATTERN = /^k[0-9a-z]{14}$/;

function part(rng: Rng): string {
  return rng.int(0, 0xffff_ffff).toString(36).padStart(7, '0');
}

/**
 * A new uid from `rng` (use a dedicated fork, e.g. `fork('uid')`). Redraws while the uid is
 * in `taken`, so a collection never holds a duplicate.
 */
export function mintKindrelUid(rng: Rng, taken?: ReadonlySet<string>): KindrelUid {
  for (;;) {
    const uid = `k${part(rng)}${part(rng)}`;
    if (!taken?.has(uid)) return uid as KindrelUid;
  }
}

export function isKindrelUid(s: unknown): s is KindrelUid {
  return typeof s === 'string' && KINDREL_UID_PATTERN.test(s);
}
