/**
 * Owner decision v0.76 (GDD §20): Hard and Master change; Casual and Normal do not. Every content
 * trainer is built on Casual and Normal (k 0, its region's k, k 8) and compared with the digests
 * recorded on the base before v0.76 (`tests/fixtures/difficulty/casual-normal.json`, integ-w38 @
 * fe824db7). Each trainer is compared on each difficulty whose view of its definition (`defView`:
 * the members fielded there, without the v0.76 `difficulties` fields) is unchanged, so Hard and
 * Master content staged on a trainer does not stop the comparison; a trainer a region track edited
 * for Casual or Normal is not comparable and is only counted.
 *
 * Re-recorded on integ-w39 for owner decision v0.77 (every non-legendary final form totals
 * 500–549; GDD §12), which changes Casual and Normal teams' base stats on purpose.
 *
 * Re-recorded on claude/thematic-learnsets (2026-12-10, owner-approved) after replacing
 * nonsensical off-type coverage moves across all 392 families and updating trainer kits to match.
 *
 * v0.83 (GDD §12) changes every difficulty's trainer builds through the approved three-stage
 * families, first-form caps, attack specialisation and matching move changes.
 *
 * Re-recorded for v0.85 (§12). The owner approved new stat distributions for every form on
 * all difficulties, including the teams built for Casual and Normal.
 *
 * v0.88 (§12) applies approved Dragon move restrictions to all difficulties, including Casual and Normal.
 * Re-record only when a deliberate Casual or Normal change is approved:
 * `UPDATE_DIFFICULTY_SNAPSHOT=1 npx vitest run tests/sim/difficulty/casual-normal.test.ts`.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Difficulty } from '../../../src/contracts/trainer';
import { allDigests, type TrainerDigest } from './digest';

const FIXTURE = 'tests/fixtures/difficulty/casual-normal.json';

describe('Casual and Normal build every trainer as before v0.76', () => {
  it('matches the recorded digests', () => {
    const now = allDigests();
    if (process.env.UPDATE_DIFFICULTY_SNAPSHOT === '1' || !existsSync(FIXTURE)) {
      writeFileSync(
        FIXTURE,
        `${JSON.stringify(Object.fromEntries(Object.entries(now).map(([id, x]) => [id, { def: x.views?.normal ?? x.def, teams: x.teams }])), null, 2)}\n`,
      );
      if (process.env.UPDATE_DIFFICULTY_SNAPSHOT !== '1') throw new Error(`${FIXTURE} was missing; recorded`);
    }
    const was = JSON.parse(readFileSync(FIXTURE, 'utf8')) as Record<string, TrainerDigest>;
    const changed: string[] = [];
    let compared = 0;
    let skipped = 0;
    for (const [id, d] of Object.entries(was)) {
      const n = now[id];
      let any = false;
      for (const [key, hash] of Object.entries(d.teams)) {
        // Compared where the difficulty's view of the definition is unchanged (`defView`).
        const difficulty = key.split('@')[0] as Difficulty;
        if (!n || n.views?.[difficulty] !== d.def) continue;
        any = true;
        if (n.teams[key] !== hash) changed.push(`${id} ${key}`);
      }
      if (any) compared++;
      else skipped++;
    }
    console.info(`casual/normal digests: ${compared} trainers compared, ${skipped} changed or removed since`);
    expect(changed).toEqual([]);
    expect(compared).toBeGreaterThan(0);
  }, 600_000);
});
