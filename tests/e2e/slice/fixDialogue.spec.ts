/**
 * Dialogue and post-battle fixes from the blind speedruns canopy, iron-capital and starwell
 * (track FIX-DIALOGUE):
 * - Enter pressed about every half second through a conversation does not re-open it;
 * - holding Confirm (or a finger) fast-forwards dialogue, and never answers a choice;
 * - "Skip scene" shows only on boxes read before (a second new game), and passes them;
 * - the dialogue box's Confirm cue does not cover the text, and no hint panel sits on the box;
 * - a catch ends in one summary (Nickname optional; "Always ask" opens the editor), and several
 *   Kindrels that grow share one level-up panel.
 * Save-and-leave's question is in saveQuit.spec.ts.
 */
import { expect, type Page, type TestInfo, test } from '@playwright/test';
import { pageErrors } from '../helpers';

const SLOW = { timeout: 30_000 };

function watch(page: Page): void {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  (page as Page & { kindrelsErrors?: string[] }).kindrelsErrors = errors;
}

async function newGame(page: Page, query: string): Promise<void> {
  watch(page);
  await page.goto(`/?test=1&speed=0${query}`);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(() => window.__kindrelsWorld?.state().drawn === true, null, SLOW);
}

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());
const boxText = async (page: Page) =>
  (await page.locator('.kr-textbox__text').count())
    ? ((await page.locator('.kr-textbox__text').textContent()) ?? '')
    : null;
const isPhone = (info: TestInfo) => info.project.name !== 'desktop';

async function faceUp(page: Page): Promise<void> {
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(120);
  await page.keyboard.up('ArrowUp');
  await page.waitForTimeout(250);
}

// ---- 1. Re-trigger ------------------------------------------------------------------------

test('Enter every half second through a sign does not loop it; a longer pause talks again', async ({
  page,
}) => {
  test.setTimeout(90_000);
  // Below the campus news board (three lines), as fix3b.spec.ts.
  await newGame(page, '&start=campus,23,16&partner=puffwick');
  await page.waitForFunction(() => !!window.__kindrels?.burstClock, null, SLOW);
  await page.evaluate(() => window.__kindrels?.burstClock.manual());
  const advance = (ms: number) => page.evaluate((m) => window.__kindrels?.burstClock.advance(m), ms);
  await faceUp(page);
  let opened = 0;
  let wasOpen = false;
  // The speedruns' rhythm: a press every 500 ms (past the old 350 ms gap) for 12 presses.
  for (let i = 0; i < 12; i++) {
    const open = (await boxText(page)) !== null;
    if (open && !wasOpen) opened++;
    wasOpen = open;
    await advance(500);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  expect(opened).toBe(1);
  await expect(page.locator('.kr-textbox')).toHaveCount(0);
  // A pause longer than the talk gap (900 ms): Enter talks to the board again.
  await advance(1100);
  await page.keyboard.press('Enter');
  await expect(page.locator('.kr-textbox__text')).toContainText('lighthouse');
  expect(pageErrors(page)).toEqual([]);
});

// ---- 2. Hold to fast-forward, skip a read scene -------------------------------------------

/** Holds Confirm (a key, or a finger on the world on phones) until `until` holds or `ms` pass. */
async function hold(page: Page, info: TestInfo, ms: number, until: () => Promise<boolean>): Promise<void> {
  const vp = page.viewportSize() ?? { width: 800, height: 600 };
  if (isPhone(info)) {
    await page.mouse.move(vp.width / 2, vp.height * 0.4);
    await page.mouse.down();
  } else await page.keyboard.down('Enter');
  try {
    const end = Date.now() + ms;
    while (Date.now() < end && !(await until())) await page.waitForTimeout(100);
  } finally {
    if (isPhone(info)) await page.mouse.up();
    else await page.keyboard.up('Enter');
  }
}

/** A new game straight into chapter 0 (as touch/overlap.spec.ts). */
const INTRO = '&seed=1&start=campus,33,11&book=1';

const choicesUp = (page: Page) => async () => (await page.locator('.kr-textbox__choices button').count()) > 0;

test('holding Confirm fast-forwards the intro to its first choice and does not answer it', async ({
  page,
}, info) => {
  test.setTimeout(90_000);
  await newGame(page, INTRO);
  await expect(page.locator('.kr-textbox')).toBeVisible(SLOW);
  // No "Next line" panel over the first box (starwell bug 2); the box has its own cue.
  await expect(page.locator('[data-guide="hints"]')).not.toContainText('Next line');
  // Chapter 0: the caption, the professor (three boxes), five classmates, then a choice.
  await hold(page, info, 20_000, choicesUp(page));
  await expect(page.locator('.kr-textbox__choices button').first()).toBeVisible();
  // The hold answered nothing: the choice still waits.
  await page.waitForTimeout(600);
  await expect(page.locator('.kr-textbox__choices button').first()).toBeVisible();
  expect(pageErrors(page)).toEqual([]);
});

test('a second new game offers "Skip scene" on read boxes only, and the skip stops at the choice', async ({
  page,
}, info) => {
  test.setTimeout(120_000);
  await newGame(page, INTRO);
  await expect(page.locator('.kr-textbox')).toBeVisible(SLOW);
  // First time: nothing was read, so no skip.
  await expect(page.locator('[data-textbox="skip"]')).toHaveCount(0);
  await hold(page, info, 20_000, choicesUp(page));
  await expect(page.locator('.kr-textbox__choices button').first()).toBeVisible();
  // Read boxes are kept per device; a new game in the same browser.
  await page.waitForTimeout(300);
  await page.reload();
  await page.locator('[data-title="new"]').click(SLOW);
  const replace = page.getByRole('dialog').getByRole('button', { name: 'New game' });
  if (await replace.count()) await replace.click();
  const skip = page.locator('[data-textbox="skip"]');
  await expect(skip).toBeVisible(SLOW);
  if (isPhone(info)) await skip.tap();
  else await page.keyboard.press('KeyM');
  // Every box up to the classmates' question was read: the skip lands on the choice.
  await expect(page.locator('.kr-textbox__choices button').first()).toBeVisible(SLOW);
  await expect(page.locator('.kr-textbox__text')).toContainText('Anything to say?');
  expect(pageErrors(page)).toEqual([]);
});

// ---- 3. The Confirm cue does not cover the text -----------------------------------------

test('the dialogue box’s Confirm cue never overlaps its text', async ({ page }) => {
  test.setTimeout(60_000);
  // The campus news board's longest box at the largest text size.
  await page.addInitScript(() => {
    try {
      localStorage.setItem('kindrels.prefs.v1', JSON.stringify({ textScale: 1.5, textSpeed: 3 }));
    } catch {
      /* private mode */
    }
  });
  await newGame(page, '&start=campus,23,16&partner=puffwick');
  await faceUp(page);
  await page.keyboard.press('Enter');
  const text = page.locator('.kr-textbox__text');
  const cue = page.locator('.kr-textbox__more');
  for (let i = 0; i < 4 && (await text.count()); i++) {
    await expect(cue).toBeVisible();
    const a = await text.boundingBox();
    const b = await cue.boundingBox();
    if (!a || !b) throw new Error('no box');
    const overlap = !(
      b.x >= a.x + a.width ||
      b.x + b.width <= a.x ||
      b.y >= a.y + a.height ||
      b.y + b.height <= a.y
    );
    expect(overlap, `cue over the text on box ${i + 1}`).toBe(false);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);
  }
  expect(pageErrors(page)).toEqual([]);
});

// ---- 4, 5. The catch summary and the batched level-up panel --------------------------------

/** A new game on the campus green with Brimbub, orbs in the bag (as growth.spec.ts). */
const GROW_START = '&seed=3&partner=brimbub&start=campus,17,16&items=field-orb:30';

async function settle(page: Page): Promise<void> {
  for (let i = 0; i < 80; i++) {
    const v = await page.evaluate(() => ({
      busy: window.__kindrelsPlay?.state().busy ?? true,
      box: !!document.querySelector('.kr-textbox'),
      moment: !!document.querySelector('[data-moment]'),
    }));
    if (v.moment) return;
    if (!v.busy && !v.box) return;
    if (v.box) await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
  }
}

async function startWild(page: Page, form: string, level: number): Promise<void> {
  await page.evaluate(
    ([f, l]) => {
      void window.__kindrelsPlay?.wild(f as string, l as number);
    },
    [form, level],
  );
  await expect.poll(async () => (await play(page))?.inBattle, SLOW).toBe(true);
}

const cmd = (page: Page, sel: string) => page.locator(`.kb-commands [data-opt${sel}]`);
const ENDED = '.kb-commands [data-opt="continue"], .kb-grow__panel, [data-moment="catch-continue"]';

/** Fights (and with `capture`, throws orbs once the foe is low) until the battle's end shows. */
async function fight(page: Page, capture: boolean): Promise<void> {
  for (let t = 0; t < 40; t++) {
    // Owner decision v0.81: live battles return straight to the overworld on win (no Continue panel).
    if (!(await page.evaluate(() => window.__kindrelsPlay?.state().inBattle ?? true))) return;
    await Promise.race([
      page.locator(`.kb-commands [data-opt="fight"], ${ENDED}`).first().waitFor(SLOW),
      page.waitForFunction(() => !window.__kindrelsPlay?.state().inBattle, undefined, SLOW),
    ]);
    if (await page.locator(ENDED).count()) return;
    if (!(await page.evaluate(() => window.__kindrelsPlay?.state().inBattle ?? true))) return;
    const foe = await page.evaluate(() => {
      const el = document.querySelector('.kb-plate--foe .kr-bar--hp');
      return el ? Number(el.getAttribute('aria-valuenow')) / Number(el.getAttribute('aria-valuemax')) : 1;
    });
    if (capture && foe <= 0.6) {
      await cmd(page, '="capture"').click();
      await cmd(page, '^="capture:field-orb"').click();
    } else {
      await cmd(page, '="fight"').click();
      await page.locator('.kb-commands [data-opt^="move:"]:not([aria-disabled="true"])').first().click();
    }
  }
  throw new Error('the battle did not end');
}

/** Catches a Puffwick (several tries), the lead's XP bar at `fill`; leaves the summary open. */
async function catchOne(page: Page, fill = 0): Promise<void> {
  const summary = page.locator('[data-moment="catch-continue"]');
  for (let n = 0; n < 8; n++) {
    await page.evaluate((f) => window.__kindrelsPlay?.tune(0, { xpFill: f }), fill);
    await startWild(page, 'puffwick', 2);
    await fight(page, true);
    if (await summary.count()) return;
    const panel = page.locator('.kb-grow__panel');
    if (await panel.count()) await panel.locator('.kr-btn--primary').click();
    if (await summary.count()) return;
    if (await cmd(page, '="continue"').count()) await cmd(page, '="continue"').click(SLOW);
    await settle(page);
  }
  throw new Error('no catch in 8 battles');
}

test('a catch is one summary; Nickname names it; two Kindrels growing share one panel', async ({
  page,
}, info) => {
  test.setTimeout(180_000);
  await newGame(page, GROW_START);
  await settle(page);
  // The partner levels during the catch: its growth is in the summary, not a panel of its own.
  await catchOne(page, 0.99);
  const panel = page.locator('.kr-catch__panel');
  await expect(panel).toContainText('Caught Puffwick!');
  await expect(page.locator('.kb-grow__panel')).toHaveCount(0);
  // Nickname: the name editor, and the name sticks.
  await page.locator('[data-moment="nickname"]').click();
  const field = page.getByRole('dialog').locator('input').first();
  await field.waitFor(SLOW);
  await field.fill('Puff');
  await page.keyboard.press('Enter');
  await expect
    .poll(async () => (await page.evaluate(() => window.__kindrelsPlay?.kindrel(1)))?.nickname, SLOW)
    .toBe('Puff');
  await settle(page);
  // Both Kindrels a step from their next level: one panel lists both, with one Continue.
  await page.evaluate(() => {
    window.__kindrelsPlay?.tune(0, { xpFill: 0.99 });
    window.__kindrelsPlay?.tune(1, { xpFill: 0.99 });
  });
  await startWild(page, 'dripseed', 2);
  await fight(page, false);
  const grow = page.locator('.kb-grow__panel');
  await expect(grow).toBeVisible(SLOW);
  await expect(grow).toContainText('2 Kindrels grew!');
  await expect(grow.locator('.kb-grow__entry')).toHaveCount(2);
  if (isPhone(info)) await grow.locator('.kr-btn--primary').tap();
  else await page.keyboard.press('Enter');
  await expect(grow).toHaveCount(0);
  // Owner decision v0.81: won battles return straight to the overworld after growth closes.
  await expect
    .poll(async () => await page.evaluate(() => window.__kindrelsPlay?.state().inBattle), SLOW)
    .toBe(false);
  expect(pageErrors(page)).toEqual([]);
});

test('with "Always ask" on, the name editor opens after the catch summary', async ({ page }) => {
  test.setTimeout(150_000);
  await page.addInitScript(() => {
    try {
      localStorage.setItem('kindrels.prefs.v1', JSON.stringify({ nicknameAsk: true }));
    } catch {
      /* private mode */
    }
  });
  await newGame(page, GROW_START);
  await settle(page);
  await catchOne(page);
  await page.locator('[data-moment="catch-continue"]').click();
  // The editor asks; leaving it empty keeps the species name.
  const field = page.getByRole('dialog').locator('input').first();
  await expect(field).toBeVisible(SLOW);
  await page.keyboard.press('Escape');
  await expect.poll(async () => (await play(page))?.busy, SLOW).toBe(false);
  expect((await page.evaluate(() => window.__kindrelsPlay?.kindrel(1)))?.nickname).toBeUndefined();
  expect(pageErrors(page)).toEqual([]);
});
