/**
 * World-systems browser checks (track T16), on T6's fixture areas with the fake launcher:
 *  1. Walking into the meadow's tall grass with a fixed seed starts the expected wild battle
 *     request, and the player stops for it.
 *  2. Facing the meadow sign and pressing Confirm shows its text.
 */
import { expect, type Page, test } from '@playwright/test';
import { type AreaId, areaId } from '../../../src/contracts/ids';
import { compileAreaOrThrow } from '../../../src/engine/world/format';
import { AREA as MEADOW } from '../../../src/game/world/fixtures/fx-meadow.area';
import { FIXTURE_ENCOUNTER_SEED, firstEncounterAlong } from '../../../src/game/world/systems/fixtureData';

const CLOCK = { hour: 12, day: 3 };

async function openSystems(page: Page, query: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(
    `/?scene=world-fixture&systems=${FIXTURE_ENCOUNTER_SEED}&hour=${CLOCK.hour}&day=${CLOCK.day}${query}`,
  );
  await page.waitForFunction(
    () => !!window.__kindrelsWorld?.state().areaId && !!window.__kindrelsWorldSystems,
    null,
    {
      timeout: 30_000,
    },
  );
  // Let the shader warm-up frames pass before giving input.
  await page.waitForTimeout(300);
  return errors;
}

test('walking in tall grass starts the expected wild battle request', async ({ page }) => {
  test.setTimeout(60_000);
  const area = compileAreaOrThrow(MEADOW);
  const path = [5, 6, 7, 8].map((x) => ({ x, y: 6 }));
  const expected = firstEncounterAlong(area, path, FIXTURE_ENCOUNTER_SEED, CLOCK);
  expect(expected).not.toBeNull();

  const errors = await openSystems(page, '&x=4&y=6');
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => (window.__kindrelsWorldSystems?.battleRequests().length ?? 0) > 0, null, {
    timeout: 20_000,
  });
  const state = await page.evaluate(() => window.__kindrelsWorld?.state());
  await page.keyboard.up('ArrowRight');
  const requests = await page.evaluate(() => window.__kindrelsWorldSystems?.battleRequests() ?? []);

  expect(requests).toHaveLength(1);
  expect(requests[0]).toEqual({
    kind: 'wild',
    format: 'singles',
    wild: expected?.encounter,
    rulesPreset: 'wild',
    environment: { weather: expected?.encounter.weather },
  });
  // The player stopped on the tile where the encounter started.
  expect(state).toMatchObject({ areaId: 'fx-meadow', x: 5 + (expected?.index ?? 0), y: 6 });
  expect(expected?.encounter.areaId).toBe(areaId('fx-meadow') as AreaId);
  expect(errors).toEqual([]);
});

test('a sign interaction shows its text', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = await openSystems(page, '&x=12&y=7');
  // The sign stands at (12, 6): face it, then confirm.
  // Held until the scene has sampled it (a press can fall between two frames); the sign blocks the step.
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(() => window.__kindrelsWorld?.state().facing === 'up');
  await page.keyboard.up('ArrowUp');
  expect(await page.evaluate(() => window.__kindrelsWorld?.state())).toMatchObject({ x: 12, y: 7 });
  await page.keyboard.press('Enter');
  const box = page.locator('.kr-textbox__text');
  await expect(box).toHaveText('Stream crossing');
  await expect.poll(() => page.evaluate(() => window.__kindrelsWorldSystems?.snapshot().busy)).toBe(true);
  // Confirm closes the box and gives movement back.
  await page.keyboard.press('Enter');
  await expect(box).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.__kindrelsWorldSystems?.snapshot().busy)).toBe(false);
  expect(errors).toEqual([]);
});
