/**
 * Track FIX-GUIDANCE in the browser (speedrun playtests), on every project:
 * - the hall lobby says the master's type, the recommended level, the local-capture rule with the
 *   player's count (a warning when short-handed) and the juniors' rule; the master's challenge
 *   says the rule again; "Next:" carries a readiness line;
 * - a wild battle shows capture odds as a band and a percentage, the Run chance, and first-use
 *   notes for battle terms;
 * - the party screen marks the lead; Menu → Glossary lists every term.
 */
import { expect, type Page, type TestInfo, test } from '@playwright/test';
import { TIDEWATER_HALLS } from '../../../content/regions/tidewater/trainers/halls';
import { CHOICE_PAUSE_MS, fightToEnd, frames } from '../helpers';

const SLOW = { timeout: 30_000 };

function watch(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

/** Attaches a screenshot; with `GUIDANCE_SHOTS=<dir>` also writes it there for review. */
async function shot(page: Page, info: TestInfo, name: string): Promise<void> {
  const file = `${name}-${info.project.name}.png`;
  const dir = process.env.GUIDANCE_SHOTS;
  const body = await page.screenshot(dir ? { path: `${dir}/${file}` } : {});
  await info.attach(file, { body, contentType: 'image/png' });
}

async function boot(page: Page, query: string): Promise<void> {
  await page.goto(`/?test=1&speed=0${query}`);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
}

/** Collects every dialogue page's text until the world stays free (fighting any battle). */
async function readAway(page: Page): Promise<string[]> {
  const box = page.locator('.kr-textbox');
  const seen: string[] = [];
  let quiet = 0;
  for (let i = 0; i < 240 && quiet < 6; i++) {
    const busy = await page.evaluate(() => window.__kindrelsPlay?.state().busy);
    if (await page.locator('.kb-commands [data-opt="fight"]').count()) {
      await fightToEnd(page);
      quiet = 0;
      continue;
    }
    const open = (await box.count()) > 0;
    if (open) {
      const t = (await page.locator('.kr-textbox__text').textContent()) ?? '';
      if (t && seen.at(-1) !== t) seen.push(t);
      if (await page.locator('.kr-textbox__choices button').count())
        await page.waitForTimeout(CHOICE_PAUSE_MS);
      await page.keyboard.press('Enter');
    }
    quiet = !busy && !open ? quiet + 1 : 0;
    await page.waitForTimeout(150);
  }
  expect(quiet, 'the world is free').toBeGreaterThanOrEqual(6);
  return seen;
}

/** Reads pages until one includes `text`, collecting them all. */
async function readUntil(page: Page, text: string): Promise<string[]> {
  const box = page.locator('.kr-textbox__text');
  const seen: string[] = [];
  for (let i = 0; i < 80; i++) {
    const now = (await box.count()) ? ((await box.textContent()) ?? '') : '';
    if (now && seen.at(-1) !== now) seen.push(now);
    if (now.includes(text)) return seen;
    if (await page.locator('.kb-commands [data-opt="fight"]').count()) {
      await fightToEnd(page);
      continue;
    }
    if (await page.locator('.kr-textbox__choices button').count()) await page.waitForTimeout(CHOICE_PAUSE_MS);
    if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  await expect(box).toContainText(text);
  return seen;
}

test('the hall lobby and the master say the local-capture rule with the count; Next shows readiness', async ({
  page,
}, info) => {
  test.setTimeout(150_000);
  const errors = watch(page);
  await boot(page, '&region=tidewater&k=0');
  await readAway(page);
  // "Next:" names the master's type and the recommended level for the first hall.
  const detail = page.locator('.kr-guide__goal-detail');
  await expect(detail).toContainText(
    /Ready\? \w+ master; recommended level \d+\. Eligible: \d+ of \d+/,
    SLOW,
  );
  await shot(page, info, 'guidance-next');

  const hall = TIDEWATER_HALLS[0] as (typeof TIDEWATER_HALLS)[number];
  const spawn = (await import('../../../content/regions/tidewater/world/stiltmoor-hall.area')).AREA.spawn;
  await page.evaluate(([a, x, y]) => window.__kindrelsPlay?.place(a as string, x as number, y as number), [
    String(hall.areaId),
    spawn?.x ?? 0,
    spawn?.y ?? 0,
  ] as const);
  await expect
    .poll(async () => (await page.evaluate(() => window.__kindrelsWorld?.state().areaId)) as string, SLOW)
    .toBe(String(hall.areaId));
  // The lobby card.
  const lobby = await readUntil(page, 'other trainers will battle any of your Kindrels');
  const all = lobby.join(' | ');
  expect(all).toMatch(/Hall\. \w+ master; recommended level \d+\./);
  expect(all).toMatch(/Only Kindrels caught in the Tidewater( \w+)* may battle the master: you have \d+\./);
  await shot(page, info, 'guidance-lobby');
  await readAway(page);

  // The master's challenge says the rule again.
  const master = String(hall.hallMasterId);
  const at = await page.evaluate((id) => window.__kindrelsWorld?.npcPosition(id), master);
  expect(at, 'the hall master is placed').toBeTruthy();
  await page.evaluate(([a, x, y]) => window.__kindrelsPlay?.place(a as string, x as number, y as number), [
    String(hall.areaId),
    at?.x ?? 0,
    (at?.y ?? 0) + 1,
  ] as const);
  await frames(page, 5);
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(150);
  await page.keyboard.up('ArrowUp');
  await page.waitForTimeout(250);
  await page.keyboard.press('Enter');
  const pre = await readUntil(page, 'may battle the master: you have');
  expect(pre.join(' | ')).toContain('Hall record:');
  await shot(page, info, 'guidance-prebattle');
  expect(errors).toEqual([]);
});

test('a wild battle shows honest capture and run odds and first-use notes; Party marks the lead; Glossary', async ({
  page,
}, info) => {
  test.setTimeout(120_000);
  const errors = watch(page);
  await boot(page, '&region=tidewater&k=0');
  await readAway(page);
  void page.evaluate(() => window.__kindrelsPlay?.wild('nutgrub', 3)).catch(() => undefined);
  await page.locator('.kb-commands [data-opt="fight"]').waitFor(SLOW);
  // Capture: a band and the per-throw chance from the capture formula.
  const odds = page.locator('.kb-commands [data-opt="capture"] [data-catch]');
  await expect(odds).toHaveText(/^(Low|Fair|Good) chance \(\d+%\)/);
  const p = Number(await odds.getAttribute('data-catch-pct'));
  const band = await odds.getAttribute('data-catch');
  expect(p).toBeGreaterThan(0);
  expect(band).toBe(p >= 55 ? 'good' : p >= 25 ? 'fair' : 'low');
  // Run: the chance (or a sure escape when faster).
  await expect(page.locator('.kb-commands [data-opt="run"] [data-run]')).toHaveText(
    /^(\d+% to get away|Sure to get away: you look faster)$/,
  );
  // First-use notes: at most two show, and they explain a term.
  const notes = page.locator('[data-guide="battle-term"]');
  await expect(notes.first()).toBeVisible();
  expect(await notes.count()).toBeLessThanOrEqual(2);
  await expect(notes.first()).toHaveText(/(Lead|ST is stamina|Calls are|CP are|Capture chance|Run:)/);
  await shot(page, info, 'guidance-battle');
  await fightToEnd(page);
  await readAway(page);
  await expect(notes).toHaveCount(0);

  // Party: the lead is marked.
  await page.keyboard.press('KeyM');
  await page.locator('[data-slice="party"]').click(SLOW);
  await expect(page.locator('[data-lead="1"]')).toHaveCount(1, SLOW);
  await expect(page.locator('.kr-tcard').first().locator('[data-lead="1"]')).toHaveText('Lead');
  await shot(page, info, 'guidance-lead');
  for (let i = 0; i < 4 && (await page.evaluate(() => window.__kindrelsPlay?.menuOpen())); i++) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(150);
  }

  // Menu → Glossary.
  await page.keyboard.press('KeyM');
  await page.locator('[data-slice="glossary"]').click(SLOW);
  const list = page.locator('[data-slice="glossary-list"]');
  await expect(list).toBeVisible(SLOW);
  for (const t of ['lead', 'stamina', 'calls', 'cp', 'settling', 'capture', 'run', 'ep'])
    await expect(list.locator(`[data-term="${t}"]`)).toHaveCount(1);
  await shot(page, info, 'guidance-glossary');
  expect(errors).toEqual([]);
});

// Owner decision v0.71: a beaten player wakes at the last mending house; roadside healers are
// signposted. While the team is hurt, "Next:" names the nearest heal; after a loss near a roadside
// healer, the wake-up text names the mending house and the nearer heal.
test('a hurt team sees the nearest heal; after a loss the wake-up text names a nearer roadside healer', async ({
  page,
}, info) => {
  test.setTimeout(150_000);
  const errors = watch(page);
  await boot(page, '&region=starwell&k=0');
  await readAway(page);
  const dunes = (await import('../../../content/regions/starwell/world/glass-dunes.area')).AREA;
  await page.evaluate(([a, x, y]) => window.__kindrelsPlay?.place(a as string, x as number, y as number), [
    dunes.id,
    dunes.spawn?.x ?? 0,
    dunes.spawn?.y ?? 0,
  ] as const);
  await expect
    .poll(async () => (await page.evaluate(() => window.__kindrelsWorld?.state().areaId)) as string, SLOW)
    .toBe(dunes.id);
  await readAway(page);
  const size = (await page.evaluate(() => window.__kindrelsPlay?.state().party.length)) ?? 0;
  await page.evaluate((n) => {
    for (let i = 0; i < n; i++) window.__kindrelsPlay?.hurt(i, 1);
  }, size);
  // Step once so the HUD reads the hurt team.
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(300);
  await page.keyboard.up('ArrowLeft');
  await expect(page.locator('.kr-guide__goal-detail')).toContainText(
    'Team hurt? Nearest heal: Caravan medic Idris',
    SLOW,
  );
  await shot(page, info, 'guidance-heal-hint');

  // A loss on the dunes: the team at 1 HP against a strong wild Kindrel.
  void page.evaluate(() => window.__kindrelsPlay?.wild('nutgrub', 60)).catch(() => undefined);
  await page.locator('.kb-commands [data-opt="fight"]').waitFor(SLOW);
  const seen = await readUntil(page, 'Nearer heal for next time: Caravan medic Idris');
  expect(seen.join(' | ')).toMatch(/You woke in .+, the last mending house you used\./);
  await shot(page, info, 'guidance-wake');
  expect(errors).toEqual([]);
});
