import { expect, test } from '@playwright/test';
import { openGame } from '../helpers';

// Track A1: renders pieces offline through the real voices and checks level and timing.
test.describe('offline render', () => {
  test.skip(
    () => test.info().project.name !== 'desktop',
    'desktop only: the result does not depend on the viewport',
  );

  for (const id of ['town-tidewater', 'route-tidewater', 'battle-wild', 'stinger-battle', 'heal']) {
    test(`${id} renders loud enough, without clipping, on time`, async ({ page }) => {
      await openGame(page);
      const r = await page.evaluate((x) => window.__kindrelsAudio?.render(x, 4), id);
      expect(r).toBeTruthy();
      if (!r) return;
      expect(r.notes).toBeGreaterThan(3);
      expect(r.peak).toBeLessThanOrEqual(1);
      expect(r.rms).toBeGreaterThan(0.005);
      // The first note sounds at its scheduled time (within one 10 ms analysis window and attack).
      expect(r.onsets[0]).toBeDefined();
      expect(Math.abs((r.onsets[0] as number) - (r.starts[0] as number))).toBeLessThan(0.03);
      // Most heard onsets fall on a scheduled note start.
      const near = r.onsets.filter((o) => r.starts.some((s) => Math.abs(o - s) < 0.04));
      expect(near.length / r.onsets.length).toBeGreaterThan(0.6);
    });
  }

  test('every effect renders', async ({ page }) => {
    await openGame(page);
    const ids = [
      'menuMove',
      'confirm',
      'cancel',
      'hitSuper',
      'faint',
      'captureCharge',
      'levelUp',
      'evolution',
      'lowHp',
    ];
    for (const id of ids) {
      const r = await page.evaluate((x) => window.__kindrelsAudio?.render(`sfx:${x}`, 3), id);
      expect(r?.peak, id).toBeGreaterThan(0.01);
      expect(r?.peak, id).toBeLessThanOrEqual(1);
    }
  });
});
