// Track NO-GRIND (owner decision v0.70): a won hall is graded by the hall team's top level against
// the master's ace. The grade shows after the crest is given, and the pause menu's player card
// keeps it as the crest record, on every project.
import { expect, type Page, test } from '@playwright/test';
import { TIDEWATER_HALLS } from '../../../content/regions/tidewater/trainers/halls';
import { CHOICE_PAUSE_MS, fightToEnd, frames } from '../helpers';

const SLOW = { timeout: 30_000 };
const GRADES = /Masterful|Solid|Overpowered/;

function watch(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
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

/** Advances dialogue boxes (fighting any battle on the way) until `text` shows. */
async function readUntil(page: Page, text: string): Promise<string> {
  const box = page.locator('.kr-textbox__text');
  for (let i = 0; i < 80; i++) {
    const now = (await box.count()) ? ((await box.textContent()) ?? '') : '';
    if (now.includes(text)) return now;
    if (await page.locator('.kb-commands [data-opt="fight"]').count()) {
      await fightToEnd(page);
      continue;
    }
    if (await page.locator('.kr-textbox__choices button').count()) await page.waitForTimeout(CHOICE_PAUSE_MS);
    if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  await expect(box).toContainText(text);
  return (await box.textContent()) ?? '';
}

/** Reads dialogue away until the world stays free. */
async function readAway(page: Page): Promise<void> {
  const box = page.locator('.kr-textbox');
  let quiet = 0;
  for (let i = 0; i < 240 && quiet < 6; i++) {
    const busy = await page.evaluate(() => window.__kindrelsPlay?.state().busy);
    if (await page.locator('.kb-commands [data-opt="fight"]').count()) {
      await fightToEnd(page);
      quiet = 0;
      continue;
    }
    const open = (await box.count()) > 0;
    if (open && (await page.locator('.kr-textbox__choices button').count()))
      await page.waitForTimeout(CHOICE_PAUSE_MS);
    if (open) await page.keyboard.press('Enter');
    quiet = !busy && !open ? quiet + 1 : 0;
    await page.waitForTimeout(150);
  }
  expect(quiet, 'the world is free').toBeGreaterThanOrEqual(6);
}

test('a won hall shows its crest grade, and the player card keeps the crest record', async ({
  page,
}, info) => {
  test.setTimeout(150_000);
  const errors = watch(page);
  await boot(page, '&region=tidewater&k=0');
  await readAway(page);
  const hall = TIDEWATER_HALLS[0] as (typeof TIDEWATER_HALLS)[number];
  const master = String(hall.hallMasterId);
  const spawn = (await import('../../../content/regions/tidewater/world/stiltmoor-hall.area')).AREA.spawn;
  await page.evaluate(([a, x, y]) => window.__kindrelsPlay?.place(a as string, x as number, y as number), [
    hall.areaId as string,
    spawn?.x ?? 0,
    spawn?.y ?? 0,
  ] as const);
  await expect
    .poll(async () => (await page.evaluate(() => window.__kindrelsWorld?.state().areaId)) as string, SLOW)
    .toBe(String(hall.areaId));
  await readAway(page);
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
  // The hall result: the grade, with the two levels it compares.
  const line = await readUntil(page, 'Crest grade:');
  const grade = line.match(GRADES)?.[0];
  expect(grade, line).toBeTruthy();
  expect(line).toMatch(/Your strongest Kindrel was level \d+; the master's ace was level \d+\./);
  await info.attach(`nogrind-result-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  await readAway(page);

  // The crest record on the player card.
  await page.keyboard.press('KeyM');
  const record = page.locator('[data-slice="crest-grades"]');
  await expect(record).toHaveText(`1 ${grade}`, SLOW);
  await expect(page.locator('[data-slice="player-card"]')).toContainText('Crest grades');
  await info.attach(`nogrind-card-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  expect(errors).toEqual([]);
});
