// Captures the battle view screenshots in src/game/battle/shots/ (T17). Not a test: run
// `npm run build`, `npx vite preview --port 4199`, then `node tests/e2e/battle/capture-shots.mjs`.
import { chromium } from '@playwright/test';

const BASE = process.env.BASE ?? 'http://localhost:4199';
const OUT = new URL('../../../src/game/battle/shots/', import.meta.url);
const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 720, dpr: 1 },
  { name: 'phone-portrait', width: 390, height: 844, dpr: 3 },
  { name: 'phone-landscape', width: 844, height: 390, dpr: 3 },
];
const SHOTS = [
  { name: 'singles', format: 'singles' },
  { name: 'singles-fight', format: 'singles', open: 'fight' },
  { name: 'singles-colossal-vs-xl', format: 'singles', stage: [['stub-colossal'], ['spirewhal']] },
  { name: 'doubles', format: 'doubles' },
  { name: 'doubles-target', format: 'doubles', open: 'fight', target: true },
  {
    name: 'doubles-extremes',
    format: 'doubles',
    stage: [
      ['stub-colossal', 'stub-xl-big'],
      ['stub-wide', 'stub-tall'],
    ],
    badges: 7,
  },
];

const browser = await chromium.launch();
for (const v of VIEWPORTS)
  for (const s of SHOTS) {
    const page = await browser.newPage({
      viewport: { width: v.width, height: v.height },
      deviceScaleFactor: v.dpr,
    });
    await page.goto(`${BASE}/?test=1&scene=battle-fixture&motion=minimal&speed=0&format=${s.format}`);
    await page.waitForFunction(() => window.__battle?.mode() === 'root');
    await page.evaluate(() => document.fonts.ready);
    if (s.stage) await page.evaluate(([f, p]) => window.__battle.stage(f, p), s.stage);
    if (s.badges) await page.evaluate((n) => window.__battle.badges(n), s.badges);
    if (s.open) {
      await page.locator(`.kb-commands [data-opt="${s.open}"]`).click();
      if (s.target) {
        await page.locator('.kb-commands [data-opt^="move:"]:not([aria-disabled="true"])').first().click();
      }
    }
    await page.waitForTimeout(150);
    await page.screenshot({ path: new URL(`${v.name}-${s.name}.png`, OUT).pathname });
    await page.close();
  }
await browser.close();
