/**
 * Speedrun-g's map findings (track PERFBAL, integrator follow-up), checked against the data.
 * - "Ricegrass Floodplain can trap a player in a meadow": every walkable tile reaches both of
 *   the area's exits on foot (no capability, ledges included), so no pocket traps a player.
 * - "Wild grass so sparse it cannot be used to grind": ricegrass verges now line the road.
 */
import { describe, expect, it } from 'vitest';
import { TILE_FLAGS } from '../../../src/contracts/area';
import type { AreaId } from '../../../src/contracts/ids';
import { type CompiledArea, elevationAt, tryStep } from '../../../src/engine/world/format';
import { allAreas } from './allAreas';

const DIRS = ['up', 'down', 'left', 'right'] as const;
const NONE = new Set<never>();

/** Tiles reachable from `start` on foot inside the area. */
function reach(a: CompiledArea, start: { x: number; y: number }): Set<number> {
  const seen = new Set<number>([start.y * a.width + start.x]);
  const q = [start];
  while (q.length) {
    const p = q.pop() as { x: number; y: number };
    for (const d of DIRS) {
      const r = tryStep(a, p.x, p.y, elevationAt(a, p.x, p.y), d, { caps: NONE, occupied: () => false });
      if (!r.ok) continue;
      const k = r.y * a.width + r.x;
      if (seen.has(k)) continue;
      seen.add(k);
      q.push({ x: r.x, y: r.y });
    }
  }
  return seen;
}

/** The tiles on a seam's edge that a player can stand on to leave the area. */
function seamTiles(a: CompiledArea): number[][] {
  return a.seams.map((sm) => {
    const out: number[] = [];
    for (let i = sm.range[0]; i <= sm.range[1]; i++) {
      const [x, y] =
        sm.edge === 'left'
          ? [0, i]
          : sm.edge === 'right'
            ? [a.width - 1, i]
            : sm.edge === 'up'
              ? [i, 0]
              : [i, a.height - 1];
      out.push(y * a.width + x);
    }
    return out;
  });
}

const area = (id: string) => {
  const a = allAreas().get(id as AreaId);
  if (!a) throw new Error(id);
  return a;
};

describe('speedrun-g map findings (PERFBAL)', () => {
  it('Ricegrass Floodplain: every walkable tile reaches both exits on foot (no pocket)', () => {
    const a = area('ricegrass-floodplain');
    const exits = seamTiles(a);
    expect(exits).toHaveLength(2);
    let checked = 0;
    for (let y = 0; y < a.height; y++)
      for (let x = 0; x < a.width; x++) {
        const f = a.flags[y * a.width + x] ?? 0;
        if (f & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER)) continue;
        // Only tiles a player can stand on: some step out of them works.
        if (
          !DIRS.some(
            (d) => tryStep(a, x, y, elevationAt(a, x, y), d, { caps: NONE, occupied: () => false }).ok,
          )
        )
          continue;
        const r = reach(a, { x, y });
        for (const e of exits)
          expect(
            e.some((t) => r.has(t)),
            `(${x}, ${y})`,
          ).toBe(true);
        checked++;
      }
    expect(checked).toBeGreaterThan(800);
  });

  it('Ricegrass Floodplain: encounter grass lines the road on both sides', () => {
    const a = area('ricegrass-floodplain');
    let verge = 0;
    // The road runs along rows 14–16; its verges are rows 13 and 17.
    for (const y of [13, 17])
      for (let x = 0; x < a.width; x++) {
        const f = a.flags[y * a.width + x] ?? 0;
        const inHabitat = a.habitats.some(
          (h) => x >= h.rect[0] && x < h.rect[0] + h.rect[2] && y >= h.rect[1] && y < h.rect[1] + h.rect[3],
        );
        if (f & TILE_FLAGS.ENCOUNTER && inHabitat) verge++;
      }
    expect(verge).toBeGreaterThanOrEqual(40);
  });
});
