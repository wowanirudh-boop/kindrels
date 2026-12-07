// UI-5 browser checks for the Championship screen (track T26): the 64- and 32-entrant brackets
// with the third-place card on wide, "My path" on phones, the four-checkpoint stage tracker,
// keyboard reach and no page errors. Runs at the three viewports of the config.
import { expect, type Page, test } from '@playwright/test';
import { focusMatches, KEYS, navTo, openShell } from './helpers';

const isWide = (page: Page): boolean => (page.viewportSize()?.width ?? 0) >= 1000;
const isPortrait = (page: Page): boolean => {
  const v = page.viewportSize();
  return !!v && v.height > v.width;
};
const press = (page: Page) => (d: keyof typeof KEYS) => page.keyboard.press(KEYS[d]);

test('64 bracket: 6 round columns and the third-place card on wide', async ({ page }) => {
  test.skip(!isWide(page), 'the full bracket is the wide layout');
  const errors = await openShell(page, '&screen=championship&size=64', '.kr-champ');
  await expect(page.locator('[data-layout-view="bracket"]')).toBeVisible();
  await expect(page.locator('.kr-champ-col')).toHaveCount(6);
  await expect(page.locator('.kr-champ-col__body .kr-champ-card[data-match^="r"]')).toHaveCount(63);
  await expect(page.locator('[data-match="third"]')).toHaveCount(1);
  await expect(page.locator('[data-match="r0m0"]')).toHaveAttribute('data-status', 'done');
  // The player's open match is shown.
  await expect(page.locator('.kr-champ-card[data-player="1"][data-status="open"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('32 bracket: 5 round columns on wide', async ({ page }) => {
  test.skip(!isWide(page), 'the full bracket is the wide layout');
  const errors = await openShell(page, '&screen=championship&size=32', '.kr-champ');
  await expect(page.locator('.kr-champ-col')).toHaveCount(5);
  await expect(page.locator('.kr-champ-card[data-match^="r"]')).toHaveCount(31);
  await expect(page.locator('[data-match="third"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('"My path" and round tabs on phones', async ({ page }) => {
  test.skip(isWide(page), 'phones show my path');
  const errors = await openShell(page, '&screen=championship&size=64', '.kr-champ');
  await expect(page.locator('[data-layout-view="path"]')).toBeVisible();
  const steps = page.locator('.kr-champ-mypath [data-path-step]');
  await expect(steps).toHaveCount(3);
  await expect(steps.nth(0)).toHaveAttribute('data-result', 'won');
  await expect(steps.nth(2)).toHaveAttribute('data-result', 'open');
  await expect(page.locator('.kr-tabs__tab')).toHaveCount(6);
  // Round tabs list the pairs; the Final tab holds the third-place match as its own card.
  await page.locator('.kr-tabs__tab', { hasText: 'Final' }).click();
  await expect(page.locator('[data-match="third"]')).toHaveCount(1);
  await page.locator('.kr-tabs__tab', { hasText: 'Last 64' }).click();
  await expect(page.locator('.kr-champ-pairs [data-match]')).toHaveCount(32);
  expect(errors).toEqual([]);
});

test('the stage tracker shows 4 checkpoints', async ({ page }) => {
  const errors = await openShell(page, '&screen=championship&size=64&stage=council', '.kr-champ');
  const ticks = page.locator('.kr-champ-tracker [data-checkpoint]');
  await expect(ticks).toHaveCount(4);
  await expect(page.locator('.kr-champ-tracker [data-checkpoint="bracket"]')).toHaveAttribute(
    'data-state',
    'done',
  );
  await expect(page.locator('.kr-champ-tracker [data-checkpoint="council"]')).toHaveAttribute(
    'data-state',
    'current',
  );
  await expect(page.locator('.kr-champ-tracker')).toContainText('High Council 2/4');
  await expect(page.locator('.kr-champ-tracker')).toContainText('Attempt 1');
  expect(errors).toEqual([]);
});

test('keyboard reaches Back and the tabs or the bracket', async ({ page }) => {
  const errors = await openShell(page, '&screen=championship&size=64', '.kr-champ');
  const p = press(page);
  expect(await navTo(page, '.kr-screen__head .kr-icon-btn', p), 'Back reachable').toBe(true);
  if (isWide(page)) {
    expect(await navTo(page, '.kr-champ-scroll', p), 'bracket reachable').toBe(true);
    // Confirm turns on panning: arrows then scroll the bracket; cancel turns it off again.
    const region = page.locator('.kr-champ-scroll');
    await page.keyboard.press('Enter');
    await expect(region).toHaveAttribute('data-panning', '1');
    const before = await region.evaluate((el) => el.scrollLeft);
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => region.evaluate((el) => el.scrollLeft)).not.toBe(before);
    await page.keyboard.press('Escape');
    await expect(region).toHaveAttribute('data-panning', '0');
    await expect(page.locator('.kr-champ')).toBeVisible();
    expect(await navTo(page, '[data-key="zoom-in"]', p), 'zoom reachable').toBe(true);
  } else {
    expect(await navTo(page, '.kr-tabs__bar', p), 'tabs reachable').toBe(true);
    const selected = page.locator('.kr-tabs__tab[aria-selected="true"]');
    const first = await selected.textContent();
    await page.keyboard.press('ArrowLeft');
    await expect(selected).not.toHaveText(first ?? '');
  }
  expect(await focusMatches(page, '.kr-champ')).toBe(true);
  expect(errors).toEqual([]);
});

test('no overlaps, nothing outside the viewport, readable text', async ({ page }) => {
  const errors = await openShell(page, '&screen=championship&size=64&stage=final', '.kr-champ');
  const r = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out: string[] = [];
    const stops = [...document.querySelectorAll<HTMLElement>('.kr-shell [data-kr-f]')].filter(
      (e) => e.getClientRects().length > 0,
    );
    const rects = stops.map((e) => e.getBoundingClientRect());
    rects.forEach((a, i) => {
      if (a.width < 44 || a.height < 44) out.push(`small target ${stops[i]?.className}`);
      if (a.left < 0 || a.right > vw + 0.5) out.push(`outside ${stops[i]?.className}`);
      rects.forEach((b, j) => {
        if (j <= i) return;
        const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 1 && oy > 1) out.push(`overlap ${stops[i]?.className} / ${stops[j]?.className}`);
      });
    });
    for (const el of document.querySelectorAll<HTMLElement>('.kr-champ *')) {
      if (!el.childNodes.length || el.getClientRects().length === 0 || el.closest('.kr-sr')) continue;
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim());
      if (own && Number.parseFloat(getComputedStyle(el).fontSize) < 13)
        out.push(`small text ${el.className}`);
    }
    return { out, pageScroll: document.documentElement.scrollWidth > vw };
  });
  expect(r.out).toEqual([]);
  expect(r.pageScroll).toBe(false);
  expect(errors).toEqual([]);
});

test('a phone in portrait shows my path, not the bracket', async ({ page }) => {
  test.skip(!isPortrait(page), 'portrait only');
  await openShell(page, '&screen=championship&size=32', '.kr-champ');
  await expect(page.locator('[data-layout-view="bracket"]')).toHaveCount(0);
  await expect(page.locator('.kr-champ-mypath')).toBeVisible();
});
