/**
 * Overworld characters (track C1): NPCs are drawn as characters facing their authored
 * direction, and one turns to face the player who talks to it. Desktop only.
 */
import { expect, type Page, test } from '@playwright/test';

test('an NPC turns to face the player who talks to it', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'runs once, on desktop');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // The Stiltmoor boatwright stands at (8, 18) facing up; the player starts beside it, to its left.
  await page.goto('/?scene=slice&quiet=1&area=stiltmoor&x=7&y=18');
  await page.waitForFunction(
    () => !!window.__kindrelsWorld?.state().areaId && !!window.__kindrelsSlice,
    null,
    {
      timeout: 30_000,
    },
  );
  await page.waitForFunction(() => window.__kindrelsWorld?.npcFacing('boatwright') === 'up', null, {
    timeout: 10_000,
  });
  // Face right (blocked by the boatwright, so the player only turns), then talk.
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(80);
  await page.keyboard.up('ArrowRight');
  await page.waitForFunction(() => window.__kindrelsWorld?.state().facing === 'right');
  expect(await page.evaluate(() => window.__kindrelsWorld?.state().x)).toBe(7);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__kindrelsWorld?.npcFacing('boatwright') === 'left', null, {
    timeout: 5_000,
  });
  expect(errors).toEqual([]);
});

/** Holds an arrow key long enough to start one step, then waits for the player to stand still. */
async function stepOnce(page: Page, key: string) {
  await page.keyboard.down(key);
  await page.waitForTimeout(80);
  await page.keyboard.up(key);
  await page.waitForTimeout(300);
  await page.waitForFunction(() => window.__kindrelsWorld?.state().moving === false);
}

const playerAt = (page: Page) =>
  page.evaluate(() => {
    const s = window.__kindrelsWorld?.state();
    return [s?.x, s?.y, s?.facing];
  });

/** Walks the boatwright through the script engine (`moveActor`); returns how long it took (ms). */
async function walkBoatwright(page: Page, path: string[]): Promise<number> {
  const t0 = await page.evaluate(() => performance.now());
  const outcome = await page.evaluate(
    (p) => window.__kindrelsWorldSystems?.runScript([{ cmd: 'moveActor', actor: 'boatwright', path: p }]),
    path,
  );
  expect(outcome).toBe('done');
  return (await page.evaluate(() => performance.now())) - t0;
}

test('a script walks an NPC, who then blocks the player and talks from its new tile', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'runs once, on desktop');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // The boatwright stands behind its counter at (8, 18); the player starts at (7, 18), with the
  // boardwalk (row 17) above them both.
  await page.goto('/?scene=slice&quiet=1&area=stiltmoor&x=7&y=18');
  await page.waitForFunction(
    () =>
      !!window.__kindrelsWorld?.state().areaId &&
      !!window.__kindrelsWorldSystems &&
      window.__kindrelsWorld.npcFacing('boatwright') === 'up',
    null,
    { timeout: 30_000 },
  );
  // One step up onto the boardwalk, at walk speed (250 ms a tile).
  expect(await walkBoatwright(page, ['up'])).toBeGreaterThan(200);
  expect(await page.evaluate(() => window.__kindrelsWorld?.npcPosition('boatwright'))).toEqual({
    x: 8,
    y: 17,
  });
  expect(await page.evaluate(() => window.__kindrelsWorld?.npcFacing('boatwright'))).toBe('up');

  // The player steps up beside it, and cannot walk into it.
  await stepOnce(page, 'ArrowUp');
  expect(await playerAt(page)).toEqual([7, 17, 'up']);
  await stepOnce(page, 'ArrowRight');
  expect(await playerAt(page)).toEqual([7, 17, 'right']);

  // It walks on; the player may now take its old tile, and is stopped by its new one.
  expect(await walkBoatwright(page, ['right'])).toBeGreaterThan(200);
  expect(await page.evaluate(() => window.__kindrelsWorld?.npcPosition('boatwright'))).toEqual({
    x: 9,
    y: 17,
  });
  expect(await page.evaluate(() => window.__kindrelsWorld?.npcFacing('boatwright'))).toBe('right');
  await stepOnce(page, 'ArrowRight');
  expect(await playerAt(page)).toEqual([8, 17, 'right']);
  await stepOnce(page, 'ArrowRight');
  expect(await playerAt(page)).toEqual([8, 17, 'right']);

  // Talking finds it at its new tile: it turns to face the player.
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__kindrelsWorld?.npcFacing('boatwright') === 'left', null, {
    timeout: 5_000,
  });
  expect(errors).toEqual([]);
});
