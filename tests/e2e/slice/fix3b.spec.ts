/**
 * Input and UI fixes from the blind playtests speedrun-e…h (track FIX3b):
 * - a burst of Enter presses cannot pick the first partner (the region's welcome since v0.63): the cards and "Bring … along?" hold
 *   keyboard Confirm back until the player pauses (`ConfirmBurst`);
 * - Enter on a look in the look picker starts the game (covered in look.spec.ts);
 * - the Enter that closes an NPC's last line does not open the NPC again while the burst goes on;
 * - after a sheet over the battle (a plate's details, the Log) closes, the focus is back on the
 *   commands, so Enter on the result panel continues and does not open the details again;
 * - a purchase has no acknowledgement box: the list comes back at once, focused on the item;
 * - Menu → Party → Esc, Esc leaves the world walkable.
 */
import { expect, type Page, test } from '@playwright/test';
import { openGame, pageErrors } from '../helpers';

const SLOW = { timeout: 30_000 };
/** The kit's burst gap (src/game/ui/kit/burst.ts `BURST_GAP_MS`). */
const GAP_MS = 350;
/** Presses in a burst come this far apart: well inside the gap. */
const BURST_EVERY_MS = 90;

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());
const boxText = async (page: Page) =>
  (await page.locator('.kr-textbox__text').count())
    ? ((await page.locator('.kr-textbox__text').textContent()) ?? '')
    : null;

/** Records page errors where `pageErrors` reads them (as `openGame` does). */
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

/**
 * The burst guard's clock is driven by the test (`window.__kindrels.burstClock`): a slow runner
 * may take longer than the gap between two of Playwright's presses, which would end the burst
 * for real (CI, PR #120). On the test's clock a press is exactly `BURST_EVERY_MS` after the last,
 * and a pause is exactly a pause, however long the runner takes.
 */
async function manualClock(page: Page): Promise<void> {
  await page.waitForFunction(() => !!window.__kindrels?.burstClock, null, SLOW);
  await page.evaluate(() => window.__kindrels?.burstClock.manual());
}
const advance = (page: Page, ms: number) =>
  page.evaluate((m) => window.__kindrels?.burstClock.advance(m), ms);

/** One press of a burst: `BURST_EVERY_MS` after the last on the guard's clock. */
async function burstPress(page: Page): Promise<void> {
  await advance(page, BURST_EVERY_MS);
  await page.keyboard.press('Enter');
  // Real time too, so the dialogue's typing moves on between presses as it would.
  await page.waitForTimeout(BURST_EVERY_MS);
}

/** A pause longer than the gap, on the guard's clock. */
const pause = (page: Page) => advance(page, GAP_MS + 150);
/** The talk re-open guard's gap (src/game/ui/kit/burst.ts `TALK_REOPEN_GAP_MS`, FIX-DIALOGUE). */
const TALK_GAP_MS = 900;
/** A pause longer than the talk gap, on the guard's clock. */
const talkPause = (page: Page) => advance(page, TALK_GAP_MS + 150);

async function faceUp(page: Page): Promise<void> {
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(120);
  await page.keyboard.up('ArrowUp');
  await page.waitForTimeout(250);
}

test('a burst of Enter presses stops at the starter cards and never picks a partner', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'a keyboard check');
  test.setTimeout(90_000);
  watch(page);
  // The partner is the region's now (owner direction v0.63): the game starts in Cradlewater on
  // the booked trip, so the burst runs through the region's intro and welcome to the cards
  // (chapter 0's campus lines are left out: they kept this check near its time limit on CI).
  await page.goto('/?test=1&speed=0&look=0&start=cradlewater,5,7');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(() => !!window.__kindrelsWorld?.state().areaId, null, SLOW);
  await manualClock(page);
  // One unbroken burst through chapter 0's lines and the region intro, on past the cards for 3
  // more seconds; on campus between boxes the player steps east towards the gate (walking does
  // not move the guard's clock, so the burst stays unbroken).
  let cardsAt = -1;
  for (let i = 0; i < 1200; i++) {
    if (cardsAt < 0 && (await page.locator('.kr-textbox--cards').count())) cardsAt = i;
    if (cardsAt >= 0 && i - cardsAt > 3000 / BURST_EVERY_MS) break;
    const walkOn = await page.evaluate(
      () =>
        window.__kindrelsWorld?.state().areaId === 'campus' &&
        !!window.__kindrelsPlay?.state().chapter0Done &&
        !window.__kindrelsPlay?.state().busy &&
        document.querySelector('.kr-textbox') === null,
    );
    if (walkOn) {
      await page.keyboard.down('ArrowRight');
      await page.waitForTimeout(200);
      await page.keyboard.up('ArrowRight');
      continue;
    }
    await burstPress(page);
  }
  expect(cardsAt).toBeGreaterThan(0);
  expect((await play(page))?.party.length).toBe(0);
  await expect(page.locator('.kr-textbox--cards .kr-textbox__choices .kr-btn')).toHaveCount(3);
  await info.attach('starter-burst-held.png', { body: await page.screenshot(), contentType: 'image/png' });
  // A pause, then Enter picks the focused card and asks again; the same burst does not answer.
  await pause(page);
  await page.keyboard.press('Enter');
  await expect(page.locator('.kr-textbox__text')).toContainText(/Bring \w+ along/);
  for (let i = 0; i < 10; i++) await burstPress(page);
  expect((await play(page))?.party.length).toBe(0);
  await expect(page.locator('.kr-textbox__text')).toContainText(/Bring \w+ along/);
  // After a pause, Yes works from the keyboard.
  await pause(page);
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await play(page))?.party.length, SLOW).toBe(1);
  expect(pageErrors(page)).toEqual([]);
});

test('Enter on the last line does not open the same NPC again while the burst goes on', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'a keyboard check');
  test.setTimeout(60_000);
  // Below the campus news board, which stands at (23, 15) and says three lines.
  await newGame(page, '&start=campus,23,16&partner=puffwick');
  await manualClock(page);
  await faceUp(page);
  let opened = 0;
  let wasOpen = false;
  for (let i = 0; i < 30; i++) {
    const open = (await boxText(page)) !== null;
    if (open && !wasOpen) opened++;
    wasOpen = open;
    await burstPress(page);
  }
  // Opened once; 30 presses through three lines left the board closed, not looping.
  expect(opened).toBe(1);
  await expect(page.locator('.kr-textbox')).toHaveCount(0);
  // After a pause, Enter talks to the board again.
  await talkPause(page);
  await page.keyboard.press('Enter');
  await expect(page.locator('.kr-textbox__text')).toContainText('lighthouse');
  expect(pageErrors(page)).toEqual([]);
});

const battle = (o: Record<string, string> = {}) =>
  `&${new URLSearchParams({ scene: 'battle-fixture', motion: 'minimal', kind: 'wild', ...o })}`;
const mode = (page: Page) => page.evaluate(() => window.__battle?.mode() ?? 'none');
const focusedOpt = (page: Page) =>
  page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.opt ?? null);

test('after a plate’s details or the Log close, the focus is back on the commands', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'a keyboard check');
  await openGame(page, battle({ speed: '0' }));
  await page.waitForFunction(() => window.__battle?.mode() === 'root', null, SLOW);
  // The Log, during the turn's commands.
  await page.locator('.kb-ticker__log').click();
  await expect(page.locator('.kb-log')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('.kb-log')).toHaveCount(0);
  expect(await focusedOpt(page)).toBe('fight');
  // Play to the result panel with Enter.
  for (let i = 0; i < 400 && (await mode(page)) !== 'end'; i++) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(40);
  }
  expect(await mode(page)).toBe('end');
  await page.waitForTimeout(GAP_MS);
  // The foe's details over the result panel, then Esc: Enter now acts on the panel's first
  // button, not on the foe's card.
  await page.locator('.kb-plate--foe').first().click();
  await expect(page.locator('.kr-scrim')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('.kr-scrim')).toHaveCount(0);
  expect(await focusedOpt(page)).toBe('again');
  await page.keyboard.press('Enter');
  await expect(page.locator('.kr-scrim')).toHaveCount(0);
  await expect.poll(() => mode(page), SLOW).not.toBe('end');
  expect(pageErrors(page)).toEqual([]);
});

test('a purchase needs no acknowledgement: the list comes back on the item', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'a keyboard check');
  // Below the campus shop clerk, who stands at (31, 6).
  await newGame(page, '&start=campus,31,7&partner=puffwick');
  for (let i = 0; i < 10 && !(await page.locator('.kr-textbox__choices').count()); i++) {
    if (!(await page.locator('.kr-textbox').count())) await faceUp(page);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
  }
  for (let i = 0; i < 40; i++) {
    if ((await boxText(page))?.includes('What would you like?')) break;
    const choices = page.locator('.kr-textbox__choices button');
    if (await choices.count()) await choices.first().click();
    else await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  await expect(page.locator('.kr-textbox__text')).toContainText('What would you like?');
  const items = page.locator('.kr-textbox__choices button');
  const first = ((await items.first().textContent()) ?? '').split(' · ')[0] as string;
  const marks = (await play(page))?.marks ?? 0;
  // Two purchases of the first item: Enter (item), Enter (1), twice. Four presses in all.
  for (let n = 1; n <= 2; n++) {
    await page.keyboard.press('Enter');
    await expect(page.locator('.kr-textbox__text')).toContainText('How many?');
    await page.keyboard.press('Enter');
    await expect(page.locator('.kr-textbox__text')).toContainText(`You bought 1 ${first}.`);
    await expect(page.locator('.kr-textbox__text')).toContainText('What would you like?');
    await expect(items.first()).toBeFocused();
  }
  await expect(page.locator('.kr-toast').first()).toContainText(`You bought 1 ${first}.`);
  expect((await play(page))?.marks).toBeLessThan(marks);
  await info.attach('shop-after-purchase.png', { body: await page.screenshot(), contentType: 'image/png' });
  await page.keyboard.press('Escape');
  await expect(page.locator('.kr-textbox__text')).toContainText('Come back any time', SLOW);
  expect(pageErrors(page)).toEqual([]);
});

test('Menu, Party, Esc, Esc: the world walks again', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'a keyboard check');
  await newGame(page, '&start=campus,20,16&partner=puffwick');
  await page.waitForTimeout(500);
  await page.keyboard.press('Escape');
  await expect(page.locator('.kr-dialog__title')).toHaveText('Menu');
  await page.keyboard.press('Enter');
  // Party opens the Team screen (UX-W1); Esc goes back to the menu.
  await expect(page.getByRole('region', { name: 'Team' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('region', { name: 'Team' })).toHaveCount(0);
  await expect(page.locator('.kr-dialog__title')).toHaveText('Menu');
  await page.keyboard.press('Escape');
  await expect(page.locator('.kr-dialog__title')).toHaveCount(0);
  const y = (await page.evaluate(() => window.__kindrelsWorld?.state().y)) as number;
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(400);
  await page.keyboard.up('ArrowDown');
  await expect
    .poll(async () => (await page.evaluate(() => window.__kindrelsWorld?.state().y)) as number)
    .toBeGreaterThan(y);
  expect(pageErrors(page)).toEqual([]);
});
