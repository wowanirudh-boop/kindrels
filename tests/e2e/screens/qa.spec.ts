// UI-6 visual QA (track T26, ui-ux §3.3, §3.7 and §6): the screenshot matrix and the layout,
// safe-area, touch-target and contrast checks. One test per screen runs at each of the config's
// three viewports; the "text 150%" tests run on phone portrait only (390×844, ui-ux §3.7). Each
// test attaches its screenshot and its measurement to the report; nothing is written to the repo.
import { expect, type Page, type TestInfo, test } from '@playwright/test';
import { TOUCH_MIN_CSS } from '../../../src/game/ui/kit/tokens';
import { frames } from '../helpers';
import { openShell } from './helpers';
import { measure, type QaReport, qaSummary } from './qa-helpers';

interface Case {
  /** The case name (the screen id, with the tab for the Kindrel screen). */
  name: string;
  /** The shell screen to open (`title` and `hud` are special). */
  screen: string;
  tab?: string;
  waitFor?: string;
}

const KINDREL_TABS = ['overview', 'moves', 'combos', 'talents', 'expertise', 'record'];

const CASES: Case[] = [
  { name: 'title', screen: 'title' },
  { name: 'pause', screen: 'pause' },
  { name: 'team', screen: 'team' },
  ...KINDREL_TABS.map((tab) => ({ name: `kindrel-${tab}`, screen: 'kindrel', tab })),
  { name: 'storage', screen: 'storage' },
  { name: 'evolution', screen: 'evolution' },
  { name: 'bag', screen: 'bag' },
  { name: 'options', screen: 'options' },
  { name: 'save', screen: 'save' },
  { name: 'trainer', screen: 'trainer' },
  { name: 'hud', screen: 'hud', waitFor: '.kr-hud' },
  { name: 'talentFixture', screen: 'talentFixture' },
  { name: 'catalog', screen: 'catalog' },
  { name: 'map', screen: 'map' },
  { name: 'championship', screen: 'championship' },
];

/** Pixels of overlap or overhang tolerated (sub-pixel layout and borders). */
const TOL = 1;

/**
 * Checks that fail today on existing screens, by `case@project` (or `case@*`): reported as
 * annotations instead of failures until the owner decides. Each entry names the check it covers.
 */
const KNOWN: Record<string, Partial<Record<keyof ReturnType<typeof qaSummary>, string>>> = {
  'team@*': {
    contrast:
      'T20 team card: the "EP" ready dot (.kr-ready-dot) draws --kr-light #FFFBF4 on --kr-ep #B9711A, 3.74:1 < 4.5',
  },
  'team-text150@*': {
    contrast:
      'T20 team card: the "EP" ready dot (.kr-ready-dot) draws --kr-light #FFFBF4 on --kr-ep #B9711A, 3.74:1 < 4.5',
  },
  'talentFixture@phone-portrait': {
    overlaps:
      'T20 talent graph on portrait: a cell of three nodes (44 CSS px minimum each) is wider than its 150 dp column (108 CSS px at k 0.72), so nodes of neighbouring paths overlap by about 22 px',
  },
  'talentFixture-text150@phone-portrait': {
    overlaps:
      'T20 talent graph on portrait: a cell of three nodes (44 CSS px minimum each) is wider than its 150 dp column (108 CSS px at k 0.72), so nodes of neighbouring paths overlap by about 22 px',
  },
};

/**
 * Phone-like safe-area insets (a notch or camera cut-out and a home indicator), emulated through
 * Chromium's DevTools protocol so that `env(safe-area-inset-*)`, and so the kit's `--kr-safe-*`,
 * are not zero on the phone projects. Desktop has none.
 */
const INSETS: Record<string, { top: number; right: number; bottom: number; left: number }> = {
  'phone-portrait': { top: 47, right: 0, bottom: 34, left: 0 },
  'phone-landscape': { top: 0, right: 47, bottom: 21, left: 47 },
};

async function prepare(page: Page, info: TestInfo): Promise<void> {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const insets = INSETS[info.project.name];
  if (!insets) return;
  try {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setSafeAreaInsetsOverride' as never, { insets } as never);
  } catch (e) {
    info.annotations.push({ type: 'safe insets', description: `not emulated (${String(e)}); checked at 0` });
  }
}

const query = (c: Case): string =>
  c.screen === 'title' ? '' : `&screen=${c.screen}${c.tab ? `&tab=${c.tab}` : ''}`;

/** Waits until no finite animation or transition is running (screens settle before measuring). */
async function settle(page: Page): Promise<void> {
  await page.waitForFunction(
    () =>
      document
        .getAnimations()
        .every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().endTime === Infinity),
    null,
    { timeout: 5_000 },
  );
  await frames(page, 2);
}

/** Sets the text size to 150 % through the Options screen, then opens the case's screen. */
async function openAt150(page: Page, c: Case): Promise<string[]> {
  if (c.screen === 'hud') {
    // The HUD fixture has no Options screen under it. Text size only sets the kit root's
    // `--kr-text` (kit `setLook` → `tokenVars`), so set that variable directly.
    const errors = await openShell(page, query(c), c.waitFor);
    await page.evaluate(() =>
      document.querySelector<HTMLElement>('.kr-root')?.style.setProperty('--kr-text', '1.5'),
    );
    return errors;
  }
  const errors = await openShell(page, '&screen=options');
  await page.locator('[data-setting="textScale"] [role="radio"]', { hasText: '150%' }).click();
  await expect.poll(() => page.evaluate(() => window.__kindrelsShell?.state().settings.textScale)).toBe(1.5);
  if (c.screen !== 'options')
    await page.evaluate(
      ({ screen, tab }) => {
        const api = window.__kindrelsShell;
        if (!api) return;
        const uid = api.state().party[0]?.uid;
        const query = { test: '1', scene: 'shell', screen };
        api.open(screen, screen === 'title' ? undefined : { uid, query, ...(tab ? { tab } : {}) });
      },
      { screen: c.screen, tab: c.tab },
    );
  await page
    .locator(`.kr-shell__screen[data-screen="${c.screen}"]:not([hidden]) .kr-screen`)
    .first()
    .waitFor();
  await frames(page, 3);
  return errors;
}

async function runQa(page: Page, info: TestInfo, errors: string[], label: string): Promise<void> {
  await settle(page);
  const phone = info.project.name.startsWith('phone');
  const report: QaReport = await measure(page, { tol: TOL, touchMin: phone ? TOUCH_MIN_CSS : 0 });
  await info.attach(`${label}.png`, {
    body: await page.screenshot({ scale: 'css' }),
    contentType: 'image/png',
  });
  await info.attach(`${label}.json`, {
    body: JSON.stringify({ ...report, boxes: report.boxes.length }, null, 2),
    contentType: 'application/json',
  });

  const sum = qaSummary(report);
  const known = KNOWN[`${label}@${info.project.name}`] ?? KNOWN[`${label}@*`] ?? {};
  for (const [check, list] of Object.entries(sum) as [keyof typeof sum, string[]][]) {
    if (list.length && known[check]) {
      info.annotations.push({ type: `known ${check}`, description: `${known[check]}: ${list.join(' | ')}` });
      continue;
    }
    expect.soft(list, `${label} ${check}`).toEqual([]);
  }
  expect.soft(errors, `${label} console and page errors`).toEqual([]);
  // The check must have looked at something: every screen has at least one control and some text.
  expect(report.boxes.length, `${label}: interactive boxes found`).toBeGreaterThan(0);
  expect(report.textChecked, `${label}: text nodes checked`).toBeGreaterThan(0);
}

for (const c of CASES) {
  test(`qa: ${c.name}`, async ({ page }, info) => {
    await prepare(page, info);
    const errors = await openShell(page, query(c), c.waitFor);
    await runQa(page, info, errors, c.name);
  });
}

test.describe('text 150%', () => {
  for (const c of CASES) {
    test(`qa 150%: ${c.name}`, async ({ page }, info) => {
      test.skip(info.project.name !== 'phone-portrait', 'text size 150% is checked at 390×844 (ui-ux §3.7)');
      await prepare(page, info);
      const errors = await openAt150(page, c);
      await runQa(page, info, errors, `${c.name}-text150`);
    });
  }
});
