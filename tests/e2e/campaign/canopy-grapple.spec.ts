/**
 * Canopy Ruins from crest 2 to standing in Highbough Hall (track FIX-PROGRESS; blind playtest
 * speedrun-canopy, bug A): a first-time player got hard-stuck because the Grapple Line could not
 * be taken where the ranger said, and the Highbough vine ladder blocked without a word.
 *
 * The campaign test start (`&region=canopy`) skips earlier progress: crests 1 and 2 are set as
 * won, and the route trainers in the player's way count as beaten (the walkthrough is about the
 * way, not those battles). Then, with the keyboard only, at every viewport:
 * the ladder says why it is shut; the goal line names the Grapple Line and Rootfall; the ranger
 * hands the line over; the ladder climbs; the player walks to the hall door and stands in
 * Highbough Hall. Calla Brook, the ranger trainer, starts a real battle (playtest bug 4).
 */
import { expect, type Page, test } from '@playwright/test';
import { CANOPY_PLACEMENTS } from '../../../content/regions/canopy/trainers/placements';
import { trainerDefeatedFlag } from '../../../src/engine/world/travel/regions';
import { dismissMoments, frames, talkUntil } from '../helpers';

const SLOW = { timeout: 30_000 };
type Dir = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight';

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());
const here = (page: Page) =>
  page.evaluate(() => {
    const s = window.__kindrelsWorld?.state() as { areaId: string; x: number; y: number; moving: boolean };
    return { areaId: s.areaId, x: s.x, y: s.y, moving: s.moving };
  });
const goalWay = (page: Page) =>
  page.evaluate(() => document.querySelector('.kr-guide__goal-way')?.textContent ?? '');
const textbox = (page: Page) => page.evaluate(() => document.querySelector('.kr-textbox')?.textContent ?? '');

async function start(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/?test=1&speed=0&seed=7&region=canopy');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
  await talkUntil(page, async () => true);
  return errors;
}

/** Holds `dir` until the player faces that way (into a person it only turns), then lets go. */
async function face(page: Page, dir: Dir, facing: string): Promise<void> {
  await page.keyboard.down(dir);
  try {
    await page.waitForFunction(
      (f) => (window.__kindrelsWorld?.state() as { facing?: string } | undefined)?.facing === f,
      facing,
      SLOW,
    );
  } finally {
    await page.keyboard.up(dir);
  }
  await frames(page, 3);
}

/** Puts the player on a tile (as a door would) and lets any arrival talk play out. */
async function placeAt(page: Page, areaId: string, x: number, y: number): Promise<void> {
  await page.evaluate(
    ([a, px, py]) => window.__kindrelsPlay?.place(a as string, px as number, py as number),
    [areaId, x, y],
  );
  await page.waitForFunction(
    ([a, px, py]) => {
      const s = window.__kindrelsWorld?.state() as { areaId: string; x: number; y: number };
      return s.areaId === a && s.x === px && s.y === py;
    },
    [areaId, x, y] as const,
    SLOW,
  );
  await frames(page, 5);
  await talkUntil(page, async () => true);
}

/**
 * Holds `dir` until the player has taken `n` steps or `until` holds; a dialogue box that opens
 * (a ladder's line) releases the key. Returns the steps taken.
 */
async function walk(page: Page, dir: Dir, n: number, until?: () => Promise<boolean>): Promise<number> {
  const before = await here(page);
  let taken = 0;
  let last = before;
  await page.keyboard.down(dir);
  try {
    for (let i = 0; i < n * 40 && taken < n; i++) {
      await page.waitForTimeout(40);
      if (await page.locator('.kr-textbox').count()) break;
      if (until && (await until())) break;
      const now = await here(page);
      if (now.areaId !== last.areaId || now.x !== last.x || now.y !== last.y) {
        taken++;
        last = now;
      }
    }
  } finally {
    await page.keyboard.up(dir);
  }
  await page.waitForFunction(
    () => (window.__kindrelsWorld?.state() as { moving?: boolean } | undefined)?.moving === false,
    null,
    SLOW,
  );
  return taken;
}

/**
 * Walks to a tile by single taps, rows first, then columns, and corrects an overshoot: on a slow
 * runner one short tap can carry the player two tiles (seen in CI: 14 to 12).
 */
async function goTo(page: Page, x: number, y: number): Promise<void> {
  for (let i = 0; i < 24; i++) {
    const at = await here(page);
    if (at.x === x && at.y === y) return;
    const dir: Dir = at.y > y ? 'ArrowUp' : at.y < y ? 'ArrowDown' : at.x > x ? 'ArrowLeft' : 'ArrowRight';
    await tapUntil(page, dir, async () => {
      const now = await here(page);
      return now.x !== at.x || now.y !== at.y;
    });
  }
}

/**
 * Steps one tile at a time (the key held just long enough to start one step, as in
 * world/characters.spec.ts) until `done` holds.
 */
async function tapUntil(page: Page, dir: Dir, done: () => Promise<boolean>): Promise<void> {
  for (let i = 0; i < 12 && !(await done()); i++) {
    await page.keyboard.down(dir);
    // Release after a frame so a slow runner cannot keep bouncing across the plaza row.
    await frames(page, 1);
    await page.keyboard.up(dir);
    await page.waitForTimeout(300);
    await page.waitForFunction(
      () => (window.__kindrelsWorld?.state() as { moving?: boolean } | undefined)?.moving === false,
      null,
      SLOW,
    );
    await frames(page, 2);
  }
}

test('Canopy, crest 2 to Highbough Hall: the Grapple Line, the ladder, the hall', async ({ page }) => {
  test.setTimeout(180_000);
  const errors = await start(page);
  // Earlier progress: the first two crests, and the route trainers on this walk.
  await page.evaluate(
    (flags) => {
      for (const f of flags) window.__kindrelsPlay?.setFlag(f, true);
    },
    [
      'hall-canopy-rootfall-won',
      'hall-canopy-pyramid-won',
      ...CANOPY_PLACEMENTS.filter((p) => p.areaId === 'rootfall' || p.areaId === 'highbough').map((p) =>
        String(trainerDefeatedFlag(p.trainerId)),
      ),
    ],
  );

  // 1. At the foot of the Highbough vine ladder without the line: it says why.
  await placeAt(page, 'highbough', 22, 18);
  expect((await play(page))?.items['grapple-line'] ?? 0).toBe(0);
  await walk(page, 'ArrowUp', 3);
  await expect(page.locator('.kr-textbox')).toContainText('You need a Grapple Line to climb this.');
  expect((await here(page)).y).toBe(17);
  await talkUntil(page, async () => true);
  // The goal line says what to fetch and where.
  await expect.poll(() => goalWay(page), SLOW).toMatch(/^First take the Grapple Line in Rootfall: /);

  // 2. The Rootfall ranger post: talk to the ranger (west gate), who hands the line over.
  await placeAt(page, 'rootfall', 4, 12);
  await face(page, 'ArrowLeft', 'left');
  expect(await here(page)).toMatchObject({ areaId: 'rootfall', x: 4, y: 12 });
  await page.keyboard.press('Enter');
  await expect.poll(() => textbox(page), SLOW).toContain('grapple line from the rack');
  await talkUntil(page, async () => true);
  await expect.poll(async () => (await play(page))?.items['grapple-line'] ?? 0, SLOW).toBe(1);

  // 3. Back at the ladder with the line: climb, cross the plaza, enter the hall.
  await placeAt(page, 'highbough', 22, 18);
  await expect.poll(() => goalWay(page), SLOW).toMatch(/to the door of Highbough Hall$/);
  const first = Number(/(\d+) steps/.exec(await goalWay(page))?.[1]);
  // One tile at a time to the ladder head: a held key can carry the player past it on a slow
  // runner (two steps between reads), which moved the route's start and broke the count check.
  await goTo(page, 22, 14);
  expect(await here(page)).toMatchObject({ areaId: 'highbough', x: 22, y: 14 });
  expect(await page.locator('.kr-textbox').count()).toBe(0);
  // The count fell as the player climbed. The goal line refreshes on its own tick after a step,
  // so read it until it has caught up with the climb.
  await expect
    .poll(async () => Number(/(\d+) steps/.exec(await goalWay(page))?.[1] ?? Number.NaN), SLOW)
    .toBeLessThan(first);
  // The hall stands west of the ladder head since the town redraw (door at 18,12): up onto the
  // plaza's front row, west along it to the door, then in.
  await goTo(page, 18, 13);
  expect(await here(page)).toMatchObject({ areaId: 'highbough', x: 18, y: 13 });
  await walk(page, 'ArrowUp', 3, async () => (await here(page)).areaId === 'highbough-hall');
  await expect.poll(async () => (await here(page)).areaId, SLOW).toBe('highbough-hall');
  await dismissMoments(page);
  expect(errors).toEqual([]);
});

test('Calla Brook, the Rootfall ranger trainer, starts a real battle', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one viewport is enough for the battle start');
  test.setTimeout(120_000);
  const errors = await start(page);
  const calla = CANOPY_PLACEMENTS.find((p) => p.trainerId === 'canopy-rootfall-ranger');
  if (!calla || calla.x === undefined || calla.y === undefined) throw new Error('no Calla Brook placement');
  // Stand below her (out of her sight line) and talk.
  await placeAt(page, 'rootfall', calla.x, calla.y + 1);
  await face(page, 'ArrowUp', 'up');
  const battles = (await play(page))?.battles ?? 0;
  await page.keyboard.press('Enter');
  await expect.poll(() => textbox(page), SLOW).toContain('Rangers test every newcomer');
  for (let i = 0; i < 20 && !(await play(page))?.inBattle; i++) {
    if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  expect((await play(page))?.inBattle).toBe(true);
  await expect(page.locator('.kb-commands')).toBeVisible(SLOW);
  expect((await play(page))?.battles ?? 0).toBeGreaterThanOrEqual(battles);
  expect(errors).toEqual([]);
});
