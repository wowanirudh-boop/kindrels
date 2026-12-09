/** Evolution EP text (track FIX-PROGRESS; speedrun-canopy bug C: "1.7000000000000028 EP"). */
import { expect, it } from 'vitest';
import { epText } from '../../../src/game/ui/screens/kindrel/common';
import { st } from '../../../src/game/ui/screens/strings';

it('shows EP with at most one decimal and no float noise', () => {
  const have = 101.7;
  const left = have - 100;
  expect(String(left)).not.toBe('1.7');
  expect(st('evo.surplus', { have: epText(have), cost: epText(100), left: epText(left) })).toBe(
    '101.7 − 100 = 1.7 EP carries over',
  );
  expect(epText(12)).toBe(12);
  expect(epText(0.1 + 0.2)).toBe(0.3);
});
