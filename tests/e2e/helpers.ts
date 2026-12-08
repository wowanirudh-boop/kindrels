import type { Page } from '@playwright/test';

/** Opens the game with the test hook on and waits until it is drawing. */
export async function openGame(page: Page, extra = ''): Promise<void> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  (page as Page & { kindrelsErrors?: string[] }).kindrelsErrors = errors;
  await page.goto(`/?test=1${extra}`);
  await page.waitForFunction(() => !!window.__kindrels && window.__kindrels.frames() > 5);
  await page.evaluate(() => document.fonts.ready);
}

export function pageErrors(page: Page): string[] {
  return (page as Page & { kindrelsErrors?: string[] }).kindrelsErrors ?? [];
}

/** Waits for `n` animation frames. */
export function frames(page: Page, n = 2): Promise<void> {
  return page.evaluate(
    (k) =>
      new Promise<void>((resolve) => {
        const step = (i: number) => (i ? requestAnimationFrame(() => step(i - 1)) : resolve());
        step(k);
      }),
    n,
  );
}

/** Longer than the burst gap of src/game/ui/kit/burst.ts (`BURST_GAP_MS`, 350 ms). */
export const CHOICE_PAUSE_MS = 400;

/**
 * Advances dialogue with Enter (a choice takes its first, focused option) until no dialogue box
 * is open, nothing runs (`window.__kindrelsPlay` reports `busy` false) and `done` holds;
 * `onChoice` may answer a choice itself (it returns true when it did).
 *
 * One round trip reads what a step needs (a box, its choices, busy), and Enter is pressed only
 * while a dialogue box is open: between boxes (a fade, a warp, the next scene starting) a press
 * would reach the overworld and talk to whatever the player faces, so the helper waits instead.
 * `done` is asked only between boxes. Steps bound the loop, not the wall clock, so a slow
 * runner takes longer per step but needs no more of them (the earlier loops spent three round
 * trips and a fixed sleep per press, and ran out of test time on slow CI runners).
 */
export async function talkUntil(
  page: Page,
  done: () => Promise<boolean>,
  onChoice: () => Promise<boolean> = async () => false,
): Promise<void> {
  for (let i = 0; i < 600; i++) {
    const v = await page.evaluate(() => ({
      busy: window.__kindrelsPlay?.state().busy ?? false,
      box: document.querySelector('.kr-textbox') !== null,
      choices: document.querySelectorAll('.kr-textbox__choices button').length,
    }));
    if (!v.box) {
      if (!v.busy && (await done())) return;
      if (v.busy && (await dismissMoments(page))) continue;
      await page.waitForTimeout(50);
      continue;
    }
    if (v.choices && (await onChoice())) continue;
    // A lasting choice (the first partner, a booking) holds back Confirm while a burst of presses
    // goes on (FIX3b, src/game/ui/kit/burst.ts): pause before answering, as a reading player does.
    if (v.choices) await page.waitForTimeout(CHOICE_PAUSE_MS);
    await page.keyboard.press('Enter');
  }
  throw new Error('the dialogue did not end');
}

/**
 * Steps past the growth moments (track UX-W2) when one is on screen: the level-up panel in
 * battle, and after it the new catalog entry, the nickname offer (skipped) and the evolution
 * offer ("Not now"). Returns true when it pressed something.
 */
export async function dismissMoments(page: Page): Promise<boolean> {
  const sel = [
    '.kb-grow__panel .kr-btn--primary',
    '[data-moment="entry-continue"]',
    '[data-moment="nickname-skip"]',
    '[data-moment="not-now"]',
    '[data-moment="evolved-continue"]',
  ].join(', ');
  const b = page.locator(sel).first();
  if (!(await b.count())) return false;
  await b.click({ timeout: 5_000 }).catch(() => undefined);
  return true;
}

/**
 * Advances dialogue (Enter; a choice takes its first option) until a battle starts or `done`
 * holds between boxes (track STORY2: rival beats end in a battle).
 */
export async function talkUntilBattle(page: Page, done: () => Promise<boolean>): Promise<'battle' | 'done'> {
  for (let i = 0; i < 600; i++) {
    const v = await page.evaluate(() => ({
      inBattle: window.__kindrelsPlay?.state().inBattle ?? false,
      busy: window.__kindrelsPlay?.state().busy ?? false,
      box: document.querySelector('.kr-textbox') !== null,
      choices: document.querySelectorAll('.kr-textbox__choices button').length,
    }));
    if (v.inBattle) return 'battle';
    if (!v.box) {
      if (await dismissMoments(page)) continue;
      if (!v.busy && (await done())) return 'done';
      await page.waitForTimeout(50);
      continue;
    }
    // As `talkUntil`: a lasting choice holds back a burst of Confirm presses (FIX3b).
    if (v.choices) await page.waitForTimeout(CHOICE_PAUSE_MS);
    await page.keyboard.press('Enter');
  }
  throw new Error('neither a battle nor the end');
}

/**
 * Plays a battle to its end, then continues: each turn takes the move the Fight list focuses
 * (the strongest damaging move by its visible hint, FIX2), a fainted Kindrel is replaced by
 * the first one able to battle, the switch offer is answered "Keep going", and a Kindrel out of
 * stamina rests.
 */
export async function fightToEnd(page: Page): Promise<void> {
  const any = page.locator(
    '.kb-commands [data-opt="fight"], .kb-commands [data-opt="continue"], .kb-commands [data-opt^="bench:"], .kb-commands [data-opt="offer:keep"]',
  );
  for (let t = 0; t < 120; t++) {
    // UX-W2's growth moments (level-up panel, new entry, evolution offer) can stand in the way.
    if (await dismissMoments(page)) continue;
    await any.first().waitFor({ timeout: 30_000 });
    const cont = page.locator('.kb-commands [data-opt="continue"]');
    if (await cont.count()) {
      await cont.click();
      return;
    }
    // The switch offer (v0.64): keep going.
    const keep = page.locator('.kb-commands [data-opt="offer:keep"]');
    if (await keep.count()) {
      await keep.click();
      continue;
    }
    const bench = page.locator('.kb-commands [data-opt^="bench:"]:not([aria-disabled="true"])');
    if (await bench.count()) {
      await bench.first().click();
      continue;
    }
    await page.locator('.kb-commands [data-opt="fight"]').click();
    await page.locator('.kb-commands [data-opt^="move:"]').first().waitFor({ timeout: 30_000 });
    const focused = page.locator('.kb-commands [data-opt^="move:"]:focus');
    const usable = page.locator('.kb-commands [data-opt^="move:"]:not([aria-disabled="true"])');
    if (await focused.count()) await focused.click();
    else if (await usable.count()) await usable.first().click();
    // Out of stamina: every move is greyed out, so rest (or strain when resting is not offered).
    else
      await page.locator('.kb-commands [data-opt="rest"], .kb-commands [data-opt="strain"]').first().click();
    await page.waitForTimeout(100);
  }
  throw new Error('the battle did not end');
}

/**
 * `talkUntil`, fighting any battle the story starts on the way (a region arrival's rival beat,
 * track STORY2) with `fightToEnd`, win or lose.
 */
export async function talkThrough(page: Page, done: () => Promise<boolean>): Promise<void> {
  for (let round = 0; round < 6; round++) {
    if ((await talkUntilBattle(page, done)) === 'done') return;
    await fightToEnd(page);
  }
  throw new Error('too many battles');
}
