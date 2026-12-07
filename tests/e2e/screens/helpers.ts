// Helpers for the shell screen checks (track T20): open the shell with its test hook, collect
// page errors, drive the keyboard and a fake standard gamepad.
import type { Page } from '@playwright/test';
import { frames } from '../helpers';

declare global {
  interface Window {
    __pad: { buttons: { pressed: boolean }[] };
  }
}

/** Installs a controllable standard gamepad before the page loads. */
export async function installPad(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const pad = {
      index: 0,
      id: 'test pad',
      connected: true,
      mapping: 'standard',
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
    };
    (window as unknown as { __pad: typeof pad }).__pad = pad;
    navigator.getGamepads = () => [pad] as unknown as (Gamepad | null)[];
  });
}

export const PAD = { a: 0, b: 1, start: 9, up: 12, down: 13, left: 14, right: 15 } as const;

/** Presses and releases one gamepad button. */
export async function padPress(page: Page, button: number): Promise<void> {
  await page.evaluate((b) => {
    const p = window.__pad.buttons[b];
    if (p) p.pressed = true;
  }, button);
  await frames(page, 3);
  await page.evaluate((b) => {
    const p = window.__pad.buttons[b];
    if (p) p.pressed = false;
  }, button);
  await frames(page, 3);
}

/** Opens the shell (`?scene=shell`) with the given query and waits for its test hook. */
export async function openShell(page: Page, query = '', waitFor = '.kr-shell .kr-screen'): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto(`/?test=1&scene=shell${query}`);
  await page.waitForFunction(() => !!window.__kindrelsShell);
  await page.locator(waitFor).last().waitFor();
  await page.evaluate(() => document.fonts.ready);
  await frames(page, 3);
  return errors;
}

/** The `data-key` of the focused control (or of its nearest keyed ancestor). */
export const focusedKey = (page: Page): Promise<string | null> =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    return el?.dataset.key ?? el?.closest<HTMLElement>('[data-key]')?.dataset.key ?? null;
  });

/** The kit's id of the focused stop. */
export const focusedStop = (page: Page): Promise<string | null> =>
  page.evaluate(() => document.activeElement?.closest('[data-kr-f]')?.getAttribute('data-kr-f') ?? null);

/** Whether the focused control matches `sel` (itself or an ancestor). */
export const focusMatches = (page: Page, sel: string): Promise<boolean> =>
  page.evaluate((q) => !!document.activeElement?.closest(q), sel);

/**
 * Moves focus with `press` until the focused control matches `sel`: tries each direction in
 * turn, up to `limit` presses per direction, going back the other way when one runs out.
 */
export async function navTo(
  page: Page,
  sel: string,
  press: (d: 'up' | 'down' | 'left' | 'right') => Promise<void>,
  limit = 16,
): Promise<boolean> {
  if (await focusMatches(page, sel)) return true;
  for (const d of ['down', 'right', 'up', 'left', 'down'] as const) {
    for (let i = 0; i < limit; i++) {
      const before = await focusedStop(page);
      await press(d);
      if (await focusMatches(page, sel)) return true;
      if ((await focusedStop(page)) === before) break;
    }
  }
  return focusMatches(page, sel);
}

export const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;
