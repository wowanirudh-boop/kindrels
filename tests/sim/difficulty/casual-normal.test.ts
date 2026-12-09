/**
 * Owner decision v0.76 (GDD §20): Hard and Master change; Casual and Normal do not. Every content
 * trainer is built on Casual and Normal (k 0, its region's k, k 8) and compared with the digests
 * recorded on the base before v0.76 (`tests/fixtures/difficulty/casual-normal.json`, integ-w38 @
 * fe824db7). A trainer whose definition changed since (a region track's edit) is not comparable and
 * is only counted; every unchanged one must build exactly as it did.
 *
 * Re-record only when a deliberate Casual or Normal change is approved:
 * `UPDATE_DIFFICULTY_SNAPSHOT=1 npx vitest run tests/sim/difficulty/casual-normal.test.ts`.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allDigests, type TrainerDigest } from './digest';

const FIXTURE = 'tests/fixtures/difficulty/casual-normal.json';

describe('Casual and Normal build every trainer as before v0.76', () => {
  it('matches the recorded digests', () => {
    const now = allDigests();
    if (process.env.UPDATE_DIFFICULTY_SNAPSHOT === '1' || !existsSync(FIXTURE)) {
      writeFileSync(FIXTURE, `${JSON.stringify(now, null, 1)}\n`);
      if (process.env.UPDATE_DIFFICULTY_SNAPSHOT !== '1') throw new Error(`${FIXTURE} was missing; recorded`);
    }
    const was = JSON.parse(readFileSync(FIXTURE, 'utf8')) as Record<string, TrainerDigest>;
    const changed: string[] = [];
    let compared = 0;
    let skipped = 0;
    for (const [id, d] of Object.entries(was)) {
      const n = now[id];
      if (!n || n.def !== d.def) {
        skipped++;
        continue;
      }
      compared++;
      for (const [key, hash] of Object.entries(d.teams))
        if (n.teams[key] !== hash) changed.push(`${id} ${key}`);
    }
    console.info(`casual/normal digests: ${compared} trainers compared, ${skipped} changed or removed since`);
    expect(changed).toEqual([]);
    expect(compared).toBeGreaterThan(0);
  }, 600_000);
});
