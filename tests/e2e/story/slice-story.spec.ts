/**
 * One story scene in the slice (track T22): `&story=tidewater-arrival` in Cradlewater opens the
 * Tidewater arrival scene, whose first dialogue box is Wren Alder's, with no page errors.
 * Desktop only: the dialogue box itself is the UI kit's, checked at every viewport elsewhere.
 */
import { expect, test } from '@playwright/test';

test('a Tidewater story scene opens a dialogue box in the slice', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop only');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/?scene=slice&area=cradlewater&quiet=1&story=tidewater-arrival');
  await expect(page.locator('.kr-textbox__speaker')).toHaveText('Wren Alder', { timeout: 30_000 });
  await expect(page.locator('.kr-textbox__text')).not.toBeEmpty();
  expect(errors).toEqual([]);
});
