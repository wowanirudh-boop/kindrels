/**
 * Growth moments (track UX-W2): a won battle fills the labelled XP bar and shows the level-up
 * panel before the result card; a Kindrel that newly meets its evolution requirements is
 * offered evolution after the battle ("Not now" keeps it, "Evolve" opens the evolution screen
 * and changes the form); a first catch shows the new catalog entry and then offers a nickname.
 *
 * Battles start where the player stands through the play hook (`wild`), and the partner is
 * tuned through `tune` (test builds only); the battle itself is played with the real controls.
 */
import { expect, type Page, type TestInfo, test } from '@playwright/test';

const SLOW = { timeout: 30_000 };
/** A new game on the campus green with Brimbub as partner and orbs in the bag. */
const START = '/?test=1&speed=0&seed=3&partner=brimbub&start=campus,17,16&items=field-orb:30';

async function open(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(START);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  // Any arrival text first.
  await settleWorld(page);
  return errors;
}

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());
const partner = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.kindrel(0));

/** Presses Enter through dialogue until the world is free. */
async function settleWorld(page: Page): Promise<void> {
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

/**
 * Fights until the battle ends: weakens the foe, and with `capture` throws orbs once it is low.
 * Returns when the level-up panel or the result card shows.
 */
async function fight(page: Page, capture = false): Promise<void> {
  const cmd = (sel: string) => page.locator(`.kb-commands [data-opt${sel}]`);
  for (let t = 0; t < 40; t++) {
    // Owner decision v0.81: live battles return straight to the overworld on win (no Continue panel).
    if (!(await play(page))?.inBattle) return;
    await Promise.race([
      page
        .locator(
          '.kb-commands [data-opt="fight"], .kb-commands [data-opt="continue"], .kb-grow__panel, [data-moment="catch-continue"]',
        )
        .first()
        .waitFor(SLOW),
      page.waitForFunction(() => !window.__kindrelsPlay?.state().inBattle, undefined, SLOW),
    ]);
    if (
      (await page.locator('.kb-grow__panel, [data-moment="catch-continue"]').count()) ||
      (await cmd('="continue"').count()) ||
      !(await play(page))?.inBattle
    )
      return;
    const foe = await page.evaluate(() => {
      const el = document.querySelector('.kb-plate--foe .kr-bar--hp');
      return el ? Number(el.getAttribute('aria-valuenow')) / Number(el.getAttribute('aria-valuemax')) : 1;
    });
    if (capture && foe <= 0.6) {
      await cmd('="capture"').click();
      await cmd('^="capture:field-orb"').click();
    } else {
      await cmd('="fight"').click();
      await page.locator('.kb-commands [data-opt^="move:"]:not([aria-disabled="true"])').first().click();
    }
  }
  throw new Error('the battle did not end');
}

/**
 * Dismisses the level-up panel, then the result card. A catch has neither (FIX-DIALOGUE): the
 * battle ends into the catch summary, which is left for the test.
 */
async function finishBattle(page: Page): Promise<void> {
  const caught = page.locator('[data-moment="catch-continue"]');
  for (let i = 0; i < 6; i++) {
    const panel = page.locator('.kb-grow__panel');
    if (await panel.count()) {
      await panel.locator('.kr-btn--primary').click();
      continue;
    }
    break;
  }
  // Owner decision v0.81: won battles return straight to the overworld once growth closes.
  if (!(await caught.count()) && (await page.locator('.kb-commands [data-opt="continue"]').count())) {
    await page.locator('.kb-commands [data-opt="continue"]').click(SLOW);
  }
  await expect.poll(async () => (await play(page))?.inBattle, SLOW).toBe(false);
}

async function startWild(page: Page, form: string, level: number): Promise<void> {
  // Starts the battle; the hook's promise ends with the battle, so it is not awaited here.
  await page.evaluate(
    ([f, l]) => {
      void window.__kindrelsPlay?.wild(f as string, l as number);
    },
    [form, level],
  );
  await expect.poll(async () => (await play(page))?.inBattle, SLOW).toBe(true);
}

/** Attaches a screenshot; with `UXW2_SHOTS=1` also keeps it in planning/ux-w2/shots for review. */
async function shot(page: Page, info: TestInfo, name: string): Promise<void> {
  const file = `${name}-${info.project.name}.png`;
  const body = await page.screenshot(
    process.env.UXW2_SHOTS === '1' ? { path: `planning/ux-w2/shots/${file}` } : {},
  );
  await info.attach(file, { body, contentType: 'image/png' });
}

test('a won battle fills the XP bar and shows the level-up panel before the result card', async ({
  page,
}, info) => {
  test.setTimeout(120_000);
  const errors = await open(page);
  const before = await partner(page);
  await page.evaluate(() => window.__kindrelsPlay?.tune(0, { xpFill: 0.99 }));
  // The plate's XP bar is labelled.
  await startWild(page, 'dripseed', 2);
  await expect(page.locator('.kb-plate__xplabel').first()).toHaveText('XP', SLOW);
  await fight(page);
  const panel = page.locator('.kb-grow__panel');
  await expect(panel).toBeVisible(SLOW);
  await expect(panel).toContainText(`grew to level ${(before?.level ?? 0) + 1}`);
  await expect(panel.locator('.kb-grow__stat')).toHaveCount(6);
  // The card with the labelled XP bar stays under the panel until it is dismissed.
  await expect(page.locator('.kb-grow .kb-grow__label')).toHaveText('XP');
  await shot(page, info, 'level-up');
  // Confirm dismisses it (keyboard on desktop, a tap on phones).
  if (info.project.name === 'desktop') await page.keyboard.press('Enter');
  else await panel.locator('.kr-btn--primary').tap();
  await expect(panel).toHaveCount(0);
  // Owner decision v0.81: won battles return straight to the overworld after the level-up panel closes.
  await settleWorld(page);
  expect((await partner(page))?.level).toBe((before?.level ?? 0) + 1);
  expect(errors).toEqual([]);
});

test('an eligible Kindrel is offered evolution: Not now keeps it; Evolve changes the form', async ({
  page,
}, info) => {
  test.setTimeout(150_000);
  const errors = await open(page);
  const form0 = (await partner(page))?.formId;
  await page.evaluate(() => window.__kindrelsPlay?.tune(0, { epToEvolve: 0.01 }));
  await startWild(page, 'dripseed', 2);
  await fight(page);
  await finishBattle(page);
  await settleWorld(page);
  const offer = page.locator('[data-moment="not-now"]');
  await expect(offer).toBeVisible(SLOW);
  await shot(page, info, 'evolve-offer');
  await offer.click();
  await expect(offer).toHaveCount(0);
  expect((await partner(page))?.formId).toBe(form0);

  // Postponed: still eligible, and the next battle does not ask again.
  await startWild(page, 'dripseed', 2);
  await fight(page);
  await finishBattle(page);
  await settleWorld(page);
  await expect.poll(async () => (await play(page))?.busy, SLOW).toBe(false);
  await expect(page.locator('[data-moment="evolve"]')).toHaveCount(0);

  // Eligible anew (EP just short again): Evolve opens the evolution screen.
  await page.evaluate(() => window.__kindrelsPlay?.tune(0, { epToEvolve: 0.01 }));
  await startWild(page, 'dripseed', 2);
  await fight(page);
  await finishBattle(page);
  await settleWorld(page);
  await page.locator('[data-moment="evolve"]').click(SLOW);
  const choose = page.locator('.kr-branch .kr-btn--primary').first();
  await expect(choose).toBeVisible(SLOW);
  await shot(page, info, 'evolve-screen');
  await choose.click();
  const hold = page.locator('[data-key="evolve-hold"]');
  await expect(hold).toBeVisible();
  // The tap-twice alternative to holding.
  if (info.project.name === 'desktop') {
    await hold.click();
    await hold.click();
  } else {
    await hold.tap();
    await hold.tap();
  }
  const done = page.locator('[data-moment="evolved-continue"]');
  await expect(done).toBeVisible(SLOW);
  await shot(page, info, 'evolved');
  await done.click();
  await expect.poll(async () => (await partner(page))?.formId, SLOW).not.toBe(form0);
  expect(errors).toEqual([]);
});

test('a first catch shows one summary: the entry, the types, Continue skips the nickname', async ({
  page,
}, info) => {
  test.setTimeout(150_000);
  const errors = await open(page);
  const summary = page.locator('[data-moment="catch-continue"]');
  for (let n = 0; n < 6 && (await play(page))?.party.length === 1; n++) {
    await page.evaluate(() => window.__kindrelsPlay?.tune(0, { xpFill: 0 }));
    await startWild(page, 'puffwick', 2);
    await fight(page, true);
    await finishBattle(page);
    if (await summary.count()) break;
    await settleWorld(page);
  }
  // FIX-DIALOGUE: one panel instead of the result card, the catalog card and the nickname offer.
  await expect(summary).toBeVisible(SLOW);
  const panel = page.locator('.kr-catch__panel');
  await expect(panel).toContainText('Caught Puffwick!');
  await expect(panel.locator('[data-ribbon="entry"]')).toHaveText('New catalog entry');
  await expect(panel.locator('.kr-entry__types .kr-chip, .kr-entry__types > *').first()).toBeVisible();
  await expect(page.locator('[data-moment="nickname-skip"], [data-moment="entry-continue"]')).toHaveCount(0);
  await shot(page, info, 'catch-summary');
  // Continue is focused: Enter (or a tap) goes on with no nickname.
  if (info.project.name === 'desktop') {
    await expect(summary).toBeFocused();
    await page.keyboard.press('Enter');
  } else await summary.tap();
  await expect(summary).toHaveCount(0);
  await expect.poll(async () => (await play(page))?.busy, SLOW).toBe(false);
  const caught = await page.evaluate(() => window.__kindrelsPlay?.kindrel(1));
  expect(caught?.formId).toBe('puffwick');
  expect(caught?.nickname).toBeUndefined();
  expect(errors).toEqual([]);
});

test('the growth card shows the EP gained beside the XP, and fits at 150% text', async ({ page }, info) => {
  test.setTimeout(120_000);
  // The largest text size (Options: Text size 150%), stored before the game boots.
  await page.addInitScript(() => {
    try {
      localStorage.setItem('kindrels.prefs.v1', JSON.stringify({ textScale: 1.5 }));
    } catch {
      /* private mode: the default size */
    }
  });
  const errors = await open(page);
  const before = await partner(page);
  const level = before?.level ?? 5;
  await page.evaluate(() => window.__kindrelsPlay?.tune(0, { xpFill: 0.99 }));
  // A foe close to the partner's level, so the battle gives EP (below 0.6× it gives none).
  await startWild(page, 'dripseed', Math.max(2, Math.round(level * 0.8)));
  await fight(page);
  const card = page.locator('.kb-grow').first();
  await expect(card).toBeVisible(SLOW);
  const ep = card.locator('.kb-grow__ep');
  await expect(ep).toBeVisible();
  await expect(ep).toHaveText(/^\+[\d.]+ EP toward evolution$/);
  // It fits: inside the viewport, and the card does not scroll sideways.
  const fit = await card.evaluate((el) => {
    const r = el.querySelector('.kb-grow__ep')?.getBoundingClientRect();
    return {
      inside:
        !!r && r.left >= 0 && r.right <= window.innerWidth + 0.5 && r.bottom <= window.innerHeight + 0.5,
      overflow: el.scrollWidth - el.clientWidth,
    };
  });
  expect(fit.inside).toBe(true);
  expect(fit.overflow).toBeLessThanOrEqual(1);
  await shot(page, info, 'growth-ep-150');
  await finishBattle(page);
  await settleWorld(page);
  expect(((await partner(page))?.ep ?? 0) > (before?.ep ?? 0)).toBe(true);
  expect(errors).toEqual([]);
});
