// The switch offer (owner direction v0.64, track SWITCH-K), on `?scene=battle-fixture` with the
// foe's lead at 1 HP: the first hit knocks it out, the foe trainer is about to send in its next
// Kindrel and the player is offered a free switch.
// - "Switch" opens the party picker, Back returns to the two choices, a pick puts the new Kindrel
//   in with no foe action before the next turn;
// - "Keep going" (the keyboard default) goes on without a switch;
// - a burst of Enter presses never opens the picker.
import { expect, type Page, test } from '@playwright/test';
import { openGame, pageErrors } from '../helpers';

const battle = (o: Record<string, string> = {}) =>
  `&${new URLSearchParams({ scene: 'battle-fixture', motion: 'minimal', foehp: '1', ...o })}`;
const mode = (page: Page) => page.evaluate(() => window.__battle?.mode() ?? 'none');
const focusedOpt = (page: Page) =>
  page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.opt ?? null);
const opt = (page: Page, id: string) => page.locator(`.kb-commands [data-opt="${id}"]`);

async function waitMode(page: Page, modes: string[]): Promise<void> {
  await page.waitForFunction((m) => m.includes(window.__battle?.mode() ?? 'none'), modes, {
    timeout: 30_000,
  });
}

/** Plays the first turn with the first usable Move and waits for the offer. */
async function toOffer(page: Page): Promise<void> {
  await waitMode(page, ['root']);
  await opt(page, 'fight').click();
  await waitMode(page, ['list']);
  await page.locator('.kb-commands [data-opt^="move:"]:not([aria-disabled="true"])').first().click();
  await waitMode(page, ['offer']);
}

/** Event kinds (switch-ins with their reason) played so far. */
const kinds = (page: Page) =>
  page.evaluate(() =>
    (window.__battle?.view()?.events ?? []).map((e) =>
      e.kind === 'switchIn'
        ? `in:${(e as unknown as { reason: string }).reason}:${(e as unknown as { who: { side: number } }).who.side}`
        : e.kind,
    ),
  );

test('Switch → pick → the new Kindrel is in, with no foe attack in between', async ({ page }, info) => {
  await openGame(page, battle({ speed: '0' }));
  await toOffer(page);
  await expect(page.locator('body')).toContainText('is about to send in');
  await expect(page.locator('body')).toContainText('Switch Kindrels?');
  expect(await focusedOpt(page)).toBe('offer:keep');
  await page.screenshot({ path: `planning/switch-k/offer-${info.project.name}.png` });
  // Switch opens the picker; Back returns to the two choices.
  await opt(page, 'offer:switch').click();
  await expect(page.locator('.kb-commands [data-opt^="bench:"]').first()).toBeVisible();
  await page.screenshot({ path: `planning/switch-k/offer-picker-${info.project.name}.png` });
  await opt(page, 'back').click();
  await expect(opt(page, 'offer:keep')).toBeVisible();
  await opt(page, 'offer:switch').click();
  const before = await kinds(page);
  await page.locator('.kb-commands [data-opt^="bench:"]:not([aria-disabled="true"])').first().click();
  await waitMode(page, ['root', 'end']);
  const after = (await kinds(page)).slice(before.length);
  // The player's switch and the foe's send-in, then the next turn's commands: nothing in between.
  expect(after).toEqual(['switchOut', 'in:offer:0', 'in:replacement:1']);
  expect(await mode(page)).toBe('root');
  expect(pageErrors(page)).toEqual([]);
});

test('"Keep going" goes on without a switch', async ({ page }) => {
  await openGame(page, battle({ speed: '0' }));
  await toOffer(page);
  await opt(page, 'offer:keep').click();
  await waitMode(page, ['root', 'end']);
  const all = await kinds(page);
  expect(all.some((k) => k.startsWith('in:offer'))).toBe(false);
  expect(all).toContain('in:replacement:1');
  expect(pageErrors(page)).toEqual([]);
});

test('a burst of Enter presses never opens the party picker', async ({ page }) => {
  await openGame(page, battle({ speed: '1' }));
  await waitMode(page, ['root']);
  await opt(page, 'fight').click();
  await waitMode(page, ['list']);
  await page.locator('.kb-commands [data-opt^="move:"]:not([aria-disabled="true"])').first().click();
  // Enter every 40 ms from inside the page while the text plays and for 1.5 s after the offer
  // appears; note whether the picker ever showed.
  const burst = await page.evaluate(
    () =>
      new Promise<{ picker: boolean; offered: boolean }>((resolve) => {
        const api = window.__battle;
        if (!api) throw new Error('no battle');
        const key = (type: string) =>
          window.dispatchEvent(new KeyboardEvent(type, { code: 'Enter', key: 'Enter', bubbles: true }));
        let picker = false;
        let offeredAt = 0;
        const timer = window.setInterval(() => {
          key('keydown');
          key('keyup');
          if (api.mode() === 'offer') {
            offeredAt ||= performance.now();
            if (document.querySelector('.kb-commands [data-opt^="bench:"]')) picker = true;
          }
          if ((offeredAt && performance.now() - offeredAt > 1500) || api.ended()) {
            window.clearInterval(timer);
            resolve({ picker, offered: offeredAt > 0 });
          }
        }, 40);
      }),
  );
  expect(burst.offered).toBe(true);
  expect(burst.picker).toBe(false);
  // Either the burst answered "Keep going" (the default) or the offer still waits on it.
  const m = await mode(page);
  if (m === 'offer') {
    expect(await page.locator('.kb-commands [data-opt^="bench:"]').count()).toBe(0);
    expect(await focusedOpt(page)).toBe('offer:keep');
  }
  expect((await kinds(page)).some((k) => k.startsWith('in:offer'))).toBe(false);
  expect(pageErrors(page)).toEqual([]);
});
