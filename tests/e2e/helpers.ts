import type { Page } from '@playwright/test';

/** Opens the game with the test hook on and waits until it is drawing. */
export async function openGame(page: Page, extra = ''): Promise<void> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  (page as Page & { kindrelsErrors?: string[] }).kindrelsErrors = errors;
  await page.goto(`/?test=1${extra}`);
  await page.waitForFunction(() => !!window.__kindrels && window.__kindrels.frames() > 5);
  await page.evaluate(() => document.fonts.ready);
}

export function pageErrors(page: Page): string[] {
  return (page as Page & { kindrelsErrors?: string[] }).kindrelsErrors ?? [];
}

/** Waits for `n` animation frames. */
export function frames(page: Page, n = 2): Promise<void> {
  return page.evaluate(
    (k) =>
      new Promise<void>((resolve) => {
        const step = (i: number) => (i ? requestAnimationFrame(() => step(i - 1)) : resolve());
        step(k);
      }),
    n,
  );
}
