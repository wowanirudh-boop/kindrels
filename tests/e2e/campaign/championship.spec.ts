/**
 * Track CHAMP: the regional championship's GDD rules in the browser.
 *
 * - A whole Canopy championship through the registrar's real dialogue (battle results scripted
 *   by the `championship` test driver): the five story rivals are in the field, a rival meets
 *   the player in the final stage, and a loss on the final stage's last battle restarts only
 *   that battle (§5 v0.51 checkpoints): the champion is fought once. The title goes into the
 *   lifetime record (§23 v0.46).
 * - Team presets (§3 v0.49): the Team screen saves an expedition and a championship preset,
 *   and they are still there when the menu opens again.
 */
import { expect, type Page, type TestInfo, test } from '@playwright/test';
import { frames, talkUntil } from '../helpers';

const SLOW = { timeout: 30_000 };

async function start(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/?test=1&speed=0&seed=5&start=campus,16,16&partner=puffwick');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
  return errors;
}

const phone = (info: TestInfo) => info.project.name !== 'desktop';

async function press(page: Page, info: TestInfo, selector: string): Promise<void> {
  const el = page.locator(selector).first();
  await el.waitFor(SLOW);
  if (phone(info)) await el.tap();
  else await el.click();
}

test('a championship with rivals: a loss to the last final-stage battle keeps the earlier win', async ({
  page,
}) => {
  const errors = await start(page);
  await page.evaluate(() => window.__kindrelsPlay?.championship('canopy', { loseLastFinalOnce: true }));
  await talkUntil(page, async () => page.evaluate(() => window.__kindrelsPlay?.championshipLog() !== null));
  const log = await page.evaluate(() => window.__kindrelsPlay?.championshipLog());
  if (!log) throw new Error('no championship log');
  expect(log.end).toBe('complete');
  expect(log.rivalEntrants).toHaveLength(5);
  const finals = log.battles.filter((b) => b.stage === 'finalStage');
  expect(finals.some((b) => b.role === 'rival')).toBe(true);
  expect(finals.filter((b) => b.role === 'champion' && b.result === 'won')).toHaveLength(1);
  expect(finals.filter((b) => b.role === 'champion')).toHaveLength(1);
  const lost = finals.findIndex((b) => b.result === 'lost');
  expect(lost).toBeGreaterThan(0);
  expect(finals[lost + 1]?.id).toBe(finals[lost]?.id);
  expect(finals).toHaveLength(lost + 2);
  expect(log.titles).toEqual(['canopy']);
  // The rivals met in the final stage speak (track CHAMP v2: championship lines).
  const rivalNames = ['Cassia Reyne', 'Theo Brandt', 'Nadia Solis', 'Kasimir Volk', 'Rafe Mallory'];
  expect(log.speakers.some((s) => rivalNames.includes(s))).toBe(true);
  expect(errors).toEqual([]);
});

test('team presets: an expedition and a championship preset are saved and kept', async ({ page }, info) => {
  const errors = await start(page);
  const openTeam = async () => {
    await page.keyboard.press('KeyM');
    await expect(page.locator('[data-slice="party"]')).toBeVisible();
    await press(page, info, '[data-slice="party"]');
    await expect(page.locator('[data-screen="team"]')).toBeVisible();
  };
  await openTeam();
  const team = page.locator('[data-screen="team"]');
  for (const [i, kind] of [
    [1, 'expedition'],
    [2, 'championship'],
  ] as const) {
    await press(page, info, `[data-screen="team"] [role="tab"]:nth-child(${i + 1})`);
    const panel = team.locator(`.kr-presets[data-kind="${kind}"]`);
    await expect(panel).toBeVisible();
    await press(page, info, `.kr-presets[data-kind="${kind}"] .kr-btn--primary`);
    await expect(panel.locator('.kr-list__row')).toHaveCount(1);
  }
  // Close the screens and the menu, then open the Team again: both presets are kept.
  for (let i = 0; i < 4 && (await page.locator('[data-screen="team"], [data-slice="party"]').count()); i++)
    await page.keyboard.press('Escape');
  await openTeam();
  await press(page, info, '[data-screen="team"] [role="tab"]:nth-child(2)');
  await expect(team.locator('.kr-presets[data-kind="expedition"] .kr-list__row')).toHaveCount(1);
  await press(page, info, '[data-screen="team"] [role="tab"]:nth-child(3)');
  await expect(team.locator('.kr-presets[data-kind="championship"] .kr-list__row')).toHaveCount(1);
  expect(errors).toEqual([]);
});
