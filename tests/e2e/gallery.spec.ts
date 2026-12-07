// Browser checks for the UI kit gallery (T5 acceptance), moved here from
// src/game/ui/kit/gallery/gallery.e2e.mjs. At desktop, tablet and phone sizes: no page errors;
// every interactive element is at least 44×44 CSS px; keyboard arrows and the gamepad D-pad reach
// every focus stop; confirm and cancel work on both; no horizontal overflow at 150 % text on a
// phone. Screenshots are attached to the report. The gallery drives its own sizes, so it runs in
// the desktop project only.
import { expect, type Page, test } from '@playwright/test';
import { frames } from './helpers';

const MIN_TARGET = 44;

interface Size {
  name: string;
  width: number;
  height: number;
  dpr: number;
  touch?: boolean;
  reach?: boolean;
}
const SIZES: Size[] = [
  { name: 'desktop-1280x720', width: 1280, height: 720, dpr: 1, reach: true },
  { name: 'desktop-1920x1080', width: 1920, height: 1080, dpr: 1 },
  { name: 'phone-landscape-844x390', width: 844, height: 390, dpr: 3, touch: true },
  { name: 'phone-portrait-390x844', width: 390, height: 844, dpr: 3, touch: true, reach: true },
  { name: 'tablet-portrait-820x1180', width: 820, height: 1180, dpr: 2, touch: true },
];
const PHONE = SIZES[3] as Size;

declare global {
  interface Window {
    __pad: { buttons: { pressed: boolean }[] };
  }
}

// A controllable standard gamepad, installed before the page loads.
const FAKE_PAD = () => {
  const pad = {
    index: 0,
    id: 'test pad',
    connected: true,
    mapping: 'standard',
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
  };
  window.__pad = pad;
  navigator.getGamepads = () => [pad] as unknown as (Gamepad | null)[];
};

const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;
const PAD = { up: 12, down: 13, left: 14, right: 15, a: 0, b: 1 } as const;
type Dir = keyof typeof KEYS;

const focusedId = (page: Page) =>
  page.evaluate(() => document.activeElement?.closest('[data-kr-f]')?.getAttribute('data-kr-f') ?? null);
const allIds = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.kr-gallery .kr-screen [data-kr-f]')]
      .filter((e) => e.getClientRects().length)
      .map((e) => e.getAttribute('data-kr-f') as string),
  );

const padPress = async (page: Page, button: number) => {
  await page.evaluate((b) => {
    (window.__pad.buttons[b] as { pressed: boolean }).pressed = true;
  }, button);
  await frames(page, 2);
  await page.evaluate((b) => {
    (window.__pad.buttons[b] as { pressed: boolean }).pressed = false;
  }, button);
  await frames(page, 2);
};

async function open(page: Page, s: Size, errors: string[]): Promise<void> {
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.setViewportSize({ width: s.width, height: s.height });
  await page.goto('/?scene=gallery');
  await page.waitForSelector('.kr-gallery .kr-screen');
  await page.evaluate(() => document.fonts.ready);
  await frames(page, 3);
}

async function targets(page: Page, where: string, failures: string[]): Promise<void> {
  const small = await page.evaluate((min) => {
    const sel = '[data-kr-f], button, .kr-seg__opt, .kr-tabs__tab, .kr-stepper__btn, .kr-vlist__row';
    return [...document.querySelectorAll(sel)]
      .filter((e) => e.getClientRects().length && !e.closest('[hidden]'))
      .map((e) => ({ e, r: e.getBoundingClientRect() }))
      .filter(({ r }) => r.width < min - 0.5 || r.height < min - 0.5)
      .map(({ e, r }) => `${e.className || e.tagName} ${r.width.toFixed(1)}×${r.height.toFixed(1)}`);
  }, MIN_TARGET);
  for (const s of small) failures.push(`${where}: touch target too small: ${s}`);
}

/** Explores the focus graph: from every reached stop, press each direction. */
async function explore(
  page: Page,
  press: (d: Dir) => Promise<void>,
  where: string,
  failures: string[],
): Promise<void> {
  const ids = new Set(await allIds(page));
  const first = [...ids][0];
  const seen = new Set<string>();
  const queue: string[] = first ? [first] : [];
  while (queue.length) {
    const id = queue.shift() as string;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const dir of ['up', 'down', 'left', 'right'] as const) {
      await page.evaluate(
        (i) => (document.querySelector(`[data-kr-f="${i}"]`) as HTMLElement | null)?.focus(),
        id,
      );
      await press(dir);
      const now = await focusedId(page);
      if (now && ids.has(now) && !seen.has(now)) queue.push(now);
    }
  }
  const missed = [...ids].filter((i) => !seen.has(i));
  if (missed.length) {
    const names = await page.evaluate(
      (m) => m.map((i) => document.querySelector(`[data-kr-f="${i}"]`)?.textContent?.slice(0, 30)),
      missed,
    );
    failures.push(`${where}: unreachable: ${names.join(' | ')}`);
  }
}

async function activation(
  page: Page,
  where: string,
  kind: 'keyboard' | 'gamepad',
  failures: string[],
): Promise<void> {
  const confirm = () => (kind === 'keyboard' ? page.keyboard.press('Enter') : padPress(page, PAD.a));
  const cancel = () => (kind === 'keyboard' ? page.keyboard.press('Escape') : padPress(page, PAD.b));
  // Confirm on the "Dialog" button opens a dialog that owns focus; cancel closes it and focus
  // returns to the button.
  const id = await page.evaluate(() => {
    const b = [...document.querySelectorAll<HTMLElement>('.kr-btn')].find((e) => e.textContent === 'Dialog');
    b?.focus();
    return b?.getAttribute('data-kr-f');
  });
  await confirm();
  await frames(page);
  if (!(await page.evaluate(() => !!document.activeElement?.closest('.kr-dialog'))))
    failures.push(`${where}: ${kind}: confirm did not open the dialog with focus inside`);
  await cancel();
  await frames(page);
  if (await page.evaluate(() => !!document.querySelector('.kr-dialog')))
    failures.push(`${where}: ${kind}: cancel did not close the dialog`);
  if ((await focusedId(page)) !== id) failures.push(`${where}: ${kind}: focus did not return to the opener`);
  // One press, one activation.
  await page.evaluate(() => {
    for (const t of document.querySelectorAll('.kr-toast')) t.remove();
  });
  await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.kr-btn')].find((e) => e.textContent === 'Primary')?.focus(),
  );
  await confirm();
  await frames(page);
  const toasts = await page.evaluate(() => document.querySelectorAll('.kr-toast').length);
  if (toasts !== 1) failures.push(`${where}: ${kind}: one confirm gave ${toasts} activations`);
}

/** Full-page screenshot of the gallery (it scrolls inside its own container). */
async function shot(page: Page, name: string, info: typeof test.info extends () => infer T ? T : never) {
  await page.evaluate(() => {
    for (const el of [document.documentElement, document.body]) {
      el.style.overflow = 'visible';
      el.style.height = 'auto';
    }
    const g = document.querySelector<HTMLElement>('.kr-gallery');
    if (g) {
      g.style.position = 'absolute';
      g.style.overflow = 'visible';
      g.style.bottom = 'auto';
    }
    document.querySelector('#game')?.remove();
  });
  await frames(page, 3);
  const body = await page.screenshot({ fullPage: true, scale: 'css' });
  await info.attach(`${name}.png`, { body, contentType: 'image/png' });
}

test.describe('ui kit gallery', () => {
  test.describe.configure({ timeout: 180_000 });
  test.skip(({ isMobile }) => isMobile, 'the gallery sets its own sizes; desktop project only');

  for (const s of SIZES) {
    test(`controls at ${s.name}`, async ({ browser }, info) => {
      const context = await browser.newContext({
        baseURL: info.project.use.baseURL,
        viewport: { width: s.width, height: s.height },
        deviceScaleFactor: s.dpr,
        hasTouch: !!s.touch,
      });
      await context.addInitScript(FAKE_PAD);
      const page = await context.newPage();
      const failures: string[] = [];
      const errors: string[] = [];
      await open(page, s, errors);
      await targets(page, s.name, failures);
      if (s.reach) {
        await explore(page, (d) => page.keyboard.press(KEYS[d]), `${s.name} keyboard`, failures);
        await explore(page, (d) => padPress(page, PAD[d]), `${s.name} gamepad`, failures);
        await activation(page, s.name, 'keyboard', failures);
        await activation(page, s.name, 'gamepad', failures);
      }
      await context.close();

      // A fresh page for the screenshot, so exploring has not changed any setting.
      const fresh = await browser.newContext({
        baseURL: info.project.use.baseURL,
        viewport: { width: s.width, height: s.height },
        deviceScaleFactor: s.dpr,
        hasTouch: !!s.touch,
      });
      await fresh.addInitScript(FAKE_PAD);
      const page2 = await fresh.newPage();
      await open(page2, s, errors);
      await shot(page2, s.name, info);
      await fresh.close();
      if (errors.length) failures.push(`${s.name}: page errors: ${errors.join(' | ')}`);
      expect(failures).toEqual([]);
    });
  }

  test('phone portrait at 150 % text, and the on-screen keyboard', async ({ browser }, info) => {
    const mk = async () => {
      const context = await browser.newContext({
        baseURL: info.project.use.baseURL,
        viewport: { width: PHONE.width, height: PHONE.height },
        deviceScaleFactor: PHONE.dpr,
        hasTouch: true,
      });
      await context.addInitScript(FAKE_PAD);
      const page = await context.newPage();
      await open(page, PHONE, []);
      return { context, page };
    };
    const failures: string[] = [];

    // Nothing wider than the screen, targets still ≥ 44 px.
    const big = await mk();
    await big.page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.kr-seg__opt')]
        .find((e) => e.textContent === '150%')
        ?.click(),
    );
    await frames(big.page, 3);
    const overflow = await big.page.evaluate(() => {
      const g = document.querySelector('.kr-gallery') as HTMLElement;
      return g.scrollWidth - g.clientWidth;
    });
    if (overflow > 1) failures.push(`phone 150%: horizontal overflow of ${overflow}px`);
    await targets(big.page, 'phone 150%', failures);
    await shot(big.page, 'phone-portrait-390x844-text150', info);
    await big.context.close();

    // The on-screen keyboard, opened from the gamepad.
    const { context, page } = await mk();
    await page.evaluate(() => document.querySelector<HTMLElement>('.kr-text')?.focus());
    await padPress(page, PAD.a);
    await frames(page, 3);
    if (!(await page.evaluate(() => !!document.querySelector('.kr-osk'))))
      failures.push('osk: gamepad confirm on a text field did not show the on-screen keyboard');
    await padPress(page, PAD.a);
    await padPress(page, PAD.right);
    await padPress(page, PAD.a);
    const typed = await page.evaluate(() => document.querySelector<HTMLInputElement>('.kr-input')?.value);
    if (typed !== 'ReedlingAB') failures.push(`osk: typed "${typed}" with the D-pad, expected "ReedlingAB"`);
    await targets(page, 'osk', failures);
    const outside = await page.evaluate(() => {
      const d = (document.querySelector('.kr-dialog') as HTMLElement).getBoundingClientRect();
      return [...document.querySelectorAll('.kr-osk__key')].filter((k) => {
        const r = k.getBoundingClientRect();
        return r.left < d.left - 0.5 || r.right > d.right + 0.5;
      }).length;
    });
    if (outside) failures.push(`osk: ${outside} keys stick out of the dialog`);
    await info.attach('phone-portrait-390x844-keyboard.png', {
      body: await page.screenshot({ scale: 'css' }),
      contentType: 'image/png',
    });
    await context.close();
    expect(failures).toEqual([]);
  });
});
