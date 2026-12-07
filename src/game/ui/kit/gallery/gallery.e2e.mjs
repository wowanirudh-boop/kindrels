// Browser checks for the kit gallery (T5 acceptance). Run after `npm run build`:
//   node src/game/ui/kit/gallery/gallery.e2e.mjs
// Checks, at desktop and phone sizes: no page errors; every interactive element is at least
// 44×44 CSS px; keyboard arrows and the gamepad D-pad reach every focus stop; confirm and
// cancel work on both; no horizontal overflow at 150 % text on a phone. Writes screenshots
// to ./shots. Needs Playwright with Chromium (not a project dependency).
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT = join(import.meta.dirname, '..', '..', '..', '..', '..');
const DIST = join(ROOT, 'dist');
const SHOTS = join(import.meta.dirname, 'shots');
const MIN_TARGET = 44;
const SIZES = [
  { name: 'desktop-1280x720', width: 1280, height: 720, dpr: 1, reach: true },
  { name: 'desktop-1920x1080', width: 1920, height: 1080, dpr: 1 },
  { name: 'phone-landscape-844x390', width: 844, height: 390, dpr: 3, touch: true },
  { name: 'phone-portrait-390x844', width: 390, height: 844, dpr: 3, touch: true, reach: true },
  { name: 'tablet-portrait-820x1180', width: 820, height: 1180, dpr: 2, touch: true },
];
const TYPES = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(
    /^(\.\.[/\\])+/,
    '',
  );
  try {
    const file = join(DIST, path === '/' || path === '\\' ? 'index.html' : path);
    const body = readFileSync(file);
    res.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream');
    res.end(body);
  } catch {
    res.statusCode = 404;
    res.end();
  }
}).listen(0);
const base = `http://localhost:${server.address().port}/?scene=gallery`;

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
  navigator.getGamepads = () => [pad];
};

const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);
const frames = (page, n = 2) =>
  page.evaluate(
    (k) =>
      new Promise((r) => {
        const step = (i) => (i ? requestAnimationFrame(() => step(i - 1)) : r());
        step(k);
      }),
    n,
  );

async function open(browser, s) {
  const context = await browser.newContext({
    viewport: { width: s.width, height: s.height },
    deviceScaleFactor: s.dpr,
    hasTouch: !!s.touch,
  });
  await context.addInitScript(FAKE_PAD);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(base);
  await page.waitForSelector('.kr-gallery .kr-screen');
  await page.evaluate(() => document.fonts.ready);
  await frames(page, 3);
  return { context, page, errors };
}

const focusedId = (page) =>
  page.evaluate(() => document.activeElement?.closest('[data-kr-f]')?.getAttribute('data-kr-f') ?? null);
const allIds = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('.kr-gallery .kr-screen [data-kr-f]')]
      .filter((e) => e.getClientRects().length)
      .map((e) => e.getAttribute('data-kr-f')),
  );

async function targets(page, where) {
  const small = await page.evaluate((min) => {
    const sel = '[data-kr-f], button, .kr-seg__opt, .kr-tabs__tab, .kr-stepper__btn, .kr-vlist__row';
    return [...document.querySelectorAll(sel)]
      .filter((e) => e.getClientRects().length && !e.closest('[hidden]'))
      .map((e) => ({ e, r: e.getBoundingClientRect() }))
      .filter(({ r }) => r.width < min - 0.5 || r.height < min - 0.5)
      .map(({ e, r }) => `${e.className || e.tagName} ${r.width.toFixed(1)}×${r.height.toFixed(1)}`);
  }, MIN_TARGET);
  for (const s of small) fail(where, `touch target too small: ${s}`);
}

/** Explores the focus graph: from every reached stop, press each direction. */
async function explore(page, press, where) {
  const ids = new Set(await allIds(page));
  const first = [...ids][0];
  const seen = new Set();
  const queue = [first];
  while (queue.length) {
    const id = queue.shift();
    if (seen.has(id)) continue;
    seen.add(id);
    for (const dir of ['up', 'down', 'left', 'right']) {
      await page.evaluate((i) => document.querySelector(`[data-kr-f="${i}"]`)?.focus(), id);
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
    fail(where, `unreachable: ${names.join(' | ')}`);
  }
  return { total: ids.size, reached: [...ids].filter((i) => seen.has(i)).length };
}

const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
const PAD = { up: 12, down: 13, left: 14, right: 15, a: 0, b: 1 };
const padPress = async (page, button) => {
  await page.evaluate((b) => (window.__pad.buttons[b].pressed = true), button);
  await frames(page, 2);
  await page.evaluate((b) => (window.__pad.buttons[b].pressed = false), button);
  await frames(page, 2);
};

async function activation(page, where, kind) {
  // Confirm on the "Dialog" button opens a dialog that owns focus; cancel closes it and
  // focus returns to the button.
  const id = await page.evaluate(() => {
    const b = [...document.querySelectorAll('.kr-btn')].find((e) => e.textContent === 'Dialog');
    b?.focus();
    return b?.getAttribute('data-kr-f');
  });
  if (kind === 'keyboard') await page.keyboard.press('Enter');
  else await padPress(page, PAD.a);
  await frames(page);
  const inDialog = await page.evaluate(() => !!document.activeElement?.closest('.kr-dialog'));
  if (!inDialog) fail(where, `${kind}: confirm did not open the dialog with focus inside`);
  if (kind === 'keyboard') await page.keyboard.press('Escape');
  else await padPress(page, PAD.b);
  await frames(page);
  const open = await page.evaluate(() => !!document.querySelector('.kr-dialog'));
  if (open) fail(where, `${kind}: cancel did not close the dialog`);
  if ((await focusedId(page)) !== id) fail(where, `${kind}: focus did not return to the opener`);
  // One press, one activation.
  await page.evaluate(() => {
    for (const t of document.querySelectorAll('.kr-toast')) t.remove();
  });
  await page.evaluate(() =>
    [...document.querySelectorAll('.kr-btn')].find((e) => e.textContent === 'Primary')?.focus(),
  );
  if (kind === 'keyboard') await page.keyboard.press('Enter');
  else await padPress(page, PAD.a);
  await frames(page);
  const toasts = await page.evaluate(() => document.querySelectorAll('.kr-toast').length);
  if (toasts !== 1) fail(where, `${kind}: one confirm gave ${toasts} activations`);
}

async function screenshot(page, file) {
  await page.evaluate(() => {
    for (const el of [document.documentElement, document.body]) {
      el.style.overflow = 'visible';
      el.style.height = 'auto';
    }
    const g = document.querySelector('.kr-gallery');
    g.style.position = 'absolute';
    g.style.overflow = 'visible';
    g.style.bottom = 'auto';
    document.querySelector('#game')?.remove();
  });
  await frames(page, 3);
  await page.screenshot({ path: join(SHOTS, file), fullPage: true, scale: 'css' });
}

mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch();
const report = {};
try {
  for (const s of SIZES) {
    const { context, page, errors } = await open(browser, s);
    const entry = {};
    report[s.name] = entry;
    const layout = await page.evaluate(() => document.querySelector('.kr-root')?.dataset.krLayout);
    entry.layout = layout;
    await targets(page, s.name);
    if (s.reach) {
      entry.keyboard = await explore(page, (d) => page.keyboard.press(KEYS[d]), `${s.name} keyboard`);
      entry.gamepad = await explore(page, (d) => padPress(page, PAD[d]), `${s.name} gamepad`);
      await activation(page, s.name, 'keyboard');
      await activation(page, s.name, 'gamepad');
    }
    await context.close();
    // A fresh page for the screenshot, so exploring has not changed any setting.
    const fresh = await open(browser, s);
    await screenshot(fresh.page, `${s.name}.png`);
    errors.push(...fresh.errors);
    if (errors.length) fail(s.name, `page errors: ${errors.join(' | ')}`);
    await fresh.context.close();
  }

  // Phone portrait at 150 % text: nothing wider than the screen, targets still ≥ 44 px.
  const phone = SIZES[3];
  const { context, page } = await open(browser, phone);
  await page.evaluate(() =>
    [...document.querySelectorAll('.kr-seg__opt')].find((e) => e.textContent === '150%')?.click(),
  );
  await frames(page, 3);
  const overflow = await page.evaluate(() => {
    const g = document.querySelector('.kr-gallery');
    return g.scrollWidth - g.clientWidth;
  });
  if (overflow > 1) fail('phone 150%', `horizontal overflow of ${overflow}px`);
  await targets(page, 'phone 150%');
  await screenshot(page, 'phone-portrait-390x844-text150.png');
  await context.close();

  // The on-screen keyboard, opened from the gamepad, and the dialogue box on a phone.
  const osk = await open(browser, phone);
  await osk.page.evaluate(() => document.querySelector('.kr-text')?.focus());
  await padPress(osk.page, PAD.a);
  await frames(osk.page, 3);
  if (!(await osk.page.evaluate(() => !!document.querySelector('.kr-osk'))))
    fail('osk', 'gamepad confirm on a text field did not show the on-screen keyboard');
  await padPress(osk.page, PAD.a);
  await padPress(osk.page, PAD.right);
  await padPress(osk.page, PAD.a);
  const typed = await osk.page.evaluate(() => document.querySelector('.kr-input')?.value);
  if (typed !== 'ReedlingAB') fail('osk', `typed "${typed}" with the D-pad, expected "ReedlingAB"`);
  await targets(osk.page, 'osk');
  const outside = await osk.page.evaluate(() => {
    const d = document.querySelector('.kr-dialog').getBoundingClientRect();
    return [...document.querySelectorAll('.kr-osk__key')].filter((k) => {
      const r = k.getBoundingClientRect();
      return r.left < d.left - 0.5 || r.right > d.right + 0.5;
    }).length;
  });
  if (outside) fail('osk', `${outside} keys stick out of the dialog`);
  await osk.page.screenshot({ path: join(SHOTS, 'phone-portrait-390x844-keyboard.png'), scale: 'css' });
  await osk.context.close();

  console.log(JSON.stringify(report, null, 1));
} finally {
  await browser.close();
  server.close();
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log('gallery e2e: ok');
