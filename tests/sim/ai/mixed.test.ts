/**
 * Mixed strategy (TC3 acceptance): in symmetric spots Master's strategy gives no action more
 * than 85%. Symmetric spots: turn 1 of mirror battles (the same Kindrels on both sides, both
 * at full HP and stamina, same Calls and bag).
 */
import { expect, it } from 'vitest';
import type { SideView, TurnCommand, TurnRequest } from '../../../src/contracts/battle';
import { MAX_ACTION_SHARE, masterMixedStrategy } from '../../../src/engine/ai';
import { beliefs, DATA, ITEMS, mirrorSetup, spot, tierAgent } from './fixtures';

function symmetricSpot(seed: number, size: number): { view: SideView; req: TurnRequest } {
  const s = mirrorSetup(seed, { size });
  const { view } = spot(tierAgent(1, 'probe', 1), s.sides[0].roster, s.sides[1].roster, {
    calls: s.sides[0].callIds,
    items: true,
  });
  return { view, req: { side: 0, turn: 1, slots: [0] } };
}

const SPOTS = 40;

it('gives no action more than 85% in symmetric spots', () => {
  let mixed = 0;
  let worst = 0;
  for (let i = 0; i < SPOTS; i++) {
    const { view, req } = symmetricSpot(3000 + i, i % 2 === 0 ? 1 : 3);
    const s = masterMixedStrategy(view, req, { data: DATA, items: ITEMS, beliefs: beliefs() });
    expect(s.probs.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 6);
    if (s.support >= 2) {
      mixed++;
      worst = Math.max(worst, ...s.probs);
      expect(Math.max(...s.probs)).toBeLessThanOrEqual(MAX_ACTION_SHARE + 1e-9);
    }
  }
  console.log(`symmetric spots: ${mixed}/${SPOTS} mixed; largest share ${worst.toFixed(3)}`);
  // Most symmetric spots have more than one action within reach of the best.
  expect(mixed).toBeGreaterThanOrEqual(SPOTS / 2);
}, 120_000);

it('plays that mix: over many agent seeds no action is chosen more than 85% (+ sampling noise)', () => {
  // The first mixed symmetric 3v3 spot.
  let seed = 3001;
  let found = symmetricSpot(seed, 3);
  while (
    masterMixedStrategy(found.view, found.req, { data: DATA, items: ITEMS, beliefs: beliefs() }).support < 2
  )
    found = symmetricSpot(++seed, 3);
  const { view, req } = found;
  const counts = new Map<string, number>();
  const N = 800;
  for (let seed = 0; seed < N; seed++) {
    const cmd: TurnCommand = tierAgent(4, 'm', 10_000 + seed).chooseTurn(
      structuredClone(view),
      req,
      null as never,
    );
    const k = JSON.stringify(cmd);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const top = Math.max(...counts.values()) / N;
  console.log(
    `one symmetric spot: ${counts.size} distinct commands; most frequent ${(top * 100).toFixed(1)}%`,
  );
  expect(counts.size).toBeGreaterThanOrEqual(2);
  // 800 draws: the sampling error of an 85% share is about 1.3 points.
  expect(top).toBeLessThanOrEqual(MAX_ACTION_SHARE + 0.04);
}, 120_000);
