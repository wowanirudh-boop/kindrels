/**
 * The party of eight (GDD §17, R10; track gap-party8), on all three viewports: a party of seven
 * catches an eighth Kindrel into the party, and the next catch goes to storage; in battle the
 * team pips show eight and the Switch list shows the seven others, every one inside the
 * screen (also at 150 % text); the Team screen shows eight slots, all filled; and a stored
 * Kindrel swaps with one of a full party of eight.
 *
 * Six Kindrels are put into the party through the play hook (`give`, test builds only); the
 * catches are real battles played with the real controls.
 */
import { expect, type Page, type TestInfo, test } from '@playwright/test';

const SLOW = { timeout: 30_000 };
/** A new game on the campus green with Brimbub as partner and orbs in the bag. */
const START = '/?test=1&speed=0&seed=3&partner=brimbub&start=campus,17,16&items=field-orb:40';

async function open(page: Page, textScale?: number): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  if (textScale)
    await page.addInitScript((s) => {
      try {
        localStorage.setItem('kindrels.prefs.v1', JSON.stringify({ textScale: s }));
      } catch {}
    }, textScale);
  await page.goto(START);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await settleWorld(page);
  return errors;
}

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());

/** Presses Enter through dialogue until the world is free; skips catch moments. */
async function settleWorld(page: Page): Promise<void> {
  for (let i = 0; i < 120; i++) {
    const v = await page.evaluate(() => ({
      busy: window.__kindrelsPlay?.state().busy ?? true,
      box: !!document.querySelector('.kr-textbox'),
      caught: !!document.querySelector('[data-moment="catch-continue"]'),
      moment: !!document.querySelector('[data-moment]'),
    }));
    // The catch summary (FIX-DIALOGUE): Continue, no nickname.
    if (v.caught) await page.locator('[data-moment="catch-continue"]').click();
    else if (v.moment) return;
    else if (!v.busy && !v.box) return;
    else if (v.box) await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
  }
}

/** Heals the party (the catches run back to back without a mending house). */
async function healParty(page: Page): Promise<void> {
  await page.evaluate(() => {
    const p = window.__kindrelsPlay;
    for (const [i, k] of (p?.state().party ?? []).entries()) p?.hurt(i, k.maxHp);
  });
}

async function startWild(page: Page, form: string, level: number, heal = true): Promise<void> {
  if (heal) await healParty(page);
  // The hook's promise ends with the battle, so it is not awaited here.
  await page.evaluate(
    ([f, l]) => {
      void window.__kindrelsPlay?.wild(f as string, l as number);
    },
    [form, level],
  );
  await expect.poll(async () => (await play(page))?.inBattle, SLOW).toBe(true);
}

const cmd = (page: Page, sel: string) => page.locator(`.kb-commands [data-opt${sel}]`);

/** Weakens the foe, then throws orbs; returns when the result card or a level-up panel shows. */
async function fightToCatch(page: Page): Promise<void> {
  for (let t = 0; t < 40; t++) {
    await page
      .locator(
        '.kb-commands [data-opt="fight"], .kb-commands [data-opt="continue"], .kb-commands [data-opt^="bench:"], .kb-grow__panel, [data-moment="catch-continue"]',
      )
      .first()
      .waitFor(SLOW);
    if (
      (await page.locator('.kb-grow__panel, [data-moment="catch-continue"]').count()) ||
      (await cmd(page, '="continue"').count())
    )
      return;
    // A faint: send in the first able Kindrel.
    const bench = page.locator('.kb-commands [data-opt^="bench:"]:not([aria-disabled="true"])');
    if (await bench.count()) {
      await bench.first().click();
      continue;
    }
    const foe = await page.evaluate(() => {
      const el = document.querySelector('.kb-plate--foe .kr-bar--hp');
      return el ? Number(el.getAttribute('aria-valuenow')) / Number(el.getAttribute('aria-valuemax')) : 1;
    });
    if (foe <= 0.6) {
      await cmd(page, '="capture"').click();
      await cmd(page, '^="capture:field-orb"').click();
    } else {
      await cmd(page, '="fight"').click();
      const able = '.kb-commands [data-opt^="move:"]:not([aria-disabled="true"])';
      const hits = page.locator(`${able}:has(.kb-opt__power)`);
      await ((await hits.count()) ? hits : page.locator(able)).first().click();
    }
  }
  throw new Error('the battle did not end');
}

async function finishBattle(page: Page): Promise<void> {
  for (let i = 0; i < 10; i++) {
    const panel = page.locator('.kb-grow__panel');
    if (!(await panel.count())) break;
    await panel.locator('.kr-btn--primary').click();
  }
  // A catch ends into its summary, with no result card (FIX-DIALOGUE); `settleWorld` closes it.
  await page
    .locator('.kb-commands [data-opt="continue"], [data-moment="catch-continue"]')
    .first()
    .waitFor(SLOW);
  if (await cmd(page, '="continue"').count()) await cmd(page, '="continue"').click(SLOW);
  await expect.poll(async () => (await play(page))?.inBattle, SLOW).toBe(false);
}

/** Wild battles until the party or storage grows by one (a catch). */
async function catchOne(page: Page): Promise<void> {
  const before = await play(page);
  const total = (before?.party.length ?? 0) + (before?.stored ?? 0);
  for (let n = 0; n < 8; n++) {
    await page.evaluate(() => window.__kindrelsPlay?.tune(0, { xpFill: 0 }));
    await startWild(page, 'puffwick', 2);
    await fightToCatch(page);
    await finishBattle(page);
    await settleWorld(page);
    const s = await play(page);
    if ((s?.party.length ?? 0) + (s?.stored ?? 0) > total) return;
  }
  throw new Error('no catch in 8 battles');
}

/** Every element matched lies wholly inside the viewport. */
async function allInView(page: Page, selector: string): Promise<void> {
  const vp = page.viewportSize();
  if (!vp) throw new Error('no viewport');
  const boxes = await page.locator(selector).evaluateAll((els) =>
    els.map((e) => {
      const r = e.getBoundingClientRect();
      return { l: r.left, t: r.top, r: r.right, b: r.bottom };
    }),
  );
  for (const [i, b] of boxes.entries()) {
    expect(b.l, `${selector} #${i} left`).toBeGreaterThanOrEqual(-0.5);
    expect(b.t, `${selector} #${i} top`).toBeGreaterThanOrEqual(-0.5);
    expect(b.r, `${selector} #${i} right`).toBeLessThanOrEqual(vp.width + 0.5);
    expect(b.b, `${selector} #${i} bottom`).toBeLessThanOrEqual(vp.height + 0.5);
  }
}

/** In a battle with a party of eight: the pips and the Switch list. */
async function checkSwitchList(page: Page): Promise<void> {
  // The lead settles in for two of its turns before a switch by choice (v0.64): rest twice.
  for (let t = 0; t < 2; t++) {
    await cmd(page, '="fight"').click(SLOW);
    await cmd(page, '="rest"').click();
  }
  await cmd(page, '="fight"').waitFor(SLOW);
  await expect(cmd(page, '="switch"')).not.toHaveAttribute('aria-disabled', 'true');
  const pips = page.locator('.kb-strip--player .kb-party');
  await expect(pips).toHaveAttribute('aria-label', 'Team 8/8');
  await expect(pips.locator('.kb-party__pip')).toHaveCount(8);
  await cmd(page, '="switch"').click();
  await expect(cmd(page, '^="switch:"')).toHaveCount(7);
  await allInView(page, '.kb-commands [data-opt^="switch:"]');
  await allInView(page, '.kb-commands [data-opt="back"]');
}

async function shot(page: Page, info: TestInfo, name: string): Promise<void> {
  await info.attach(`${name}-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
}

test('a party of seven catches an eighth, the next catch goes to storage, and the Team shows eight', async ({
  page,
}, info) => {
  test.setTimeout(240_000);
  const errors = await open(page);
  // A stronger partner keeps the catches short.
  await page.evaluate(() => {
    window.__kindrelsPlay?.tune(0, { level: 15 });
    for (let i = 0; i < 6; i++) window.__kindrelsPlay?.give('dripseed', 5, 'party');
  });
  expect((await play(page))?.party).toHaveLength(7);

  // The eighth joins the party.
  await catchOne(page);
  let s = await play(page);
  expect(s?.party).toHaveLength(8);
  expect(s?.party[7]?.formId).toBe('puffwick');
  expect(s?.stored).toBe(0);

  // With eight: the pips and the Switch list, then the ninth goes to storage.
  await page.evaluate(() => window.__kindrelsPlay?.tune(0, { xpFill: 0 }));
  await startWild(page, 'puffwick', 2);
  await checkSwitchList(page);
  await shot(page, info, 'party8-switch');
  await cmd(page, '="back"').click();
  await fightToCatch(page);
  await finishBattle(page);
  await settleWorld(page);
  s = await play(page);
  if ((s?.stored ?? 0) === 0) await catchOne(page);
  s = await play(page);
  expect(s?.party).toHaveLength(8);
  expect(s?.stored).toBe(1);
  expect(await page.evaluate(() => window.__kindrelsPlay?.lastBattle()?.caught?.to)).toBe('storage');

  // The Team: eight slots, all filled.
  await page.keyboard.press('KeyM');
  await expect(page.locator('[data-slice="party"]')).toBeVisible();
  const party = page.locator('[data-slice="party"]').first();
  if (info.project.name === 'desktop') await party.click();
  else await party.tap();
  const team = page.locator('[data-screen="team"]');
  await expect(team).toBeVisible();
  await expect(team.locator('.kr-team > *')).toHaveCount(8);
  await expect(team.locator('.kr-tcard')).toHaveCount(8);
  await shot(page, info, 'party8-team');
  expect(errors).toEqual([]);
});

test('a stored Kindrel swaps with one of a full party of eight', async ({ page }, info) => {
  const errors = await open(page);
  await page.evaluate(() => {
    for (let i = 0; i < 7; i++) window.__kindrelsPlay?.give('dripseed', 5, 'party');
    window.__kindrelsPlay?.give('puffwick', 6, 'storage');
  });
  expect((await play(page))?.party).toHaveLength(8);
  const tap = async (sel: string) => {
    const el = page.locator(sel).first();
    await el.waitFor(SLOW);
    if (info.project.name === 'desktop') await el.click();
    else await el.tap();
  };
  await page.keyboard.press('KeyM');
  await tap('[data-slice="storage"]');
  const storage = page.locator('[data-screen="storage"]');
  await expect(storage).toBeVisible();
  await tap('[data-screen="storage"] [data-key^="swap-"]');
  // The picker offers all eight; the last one goes to storage.
  await expect(page.locator('.kr-picker .kr-kcard')).toHaveCount(8);
  await tap('.kr-picker .kr-kcard >> nth=7');
  await expect(page.locator('.kr-toasts', { hasText: 'joined the team' })).toBeVisible();
  const s = await play(page);
  expect(s?.party).toHaveLength(8);
  expect(s?.party[7]?.formId).toBe('puffwick');
  expect(s?.stored).toBe(1);
  expect(errors).toEqual([]);
});

test('at 150 % text the Switch list of a party of eight still fits the screen', async ({ page }, info) => {
  const errors = await open(page, 1.5);
  await page.evaluate(() => {
    for (let i = 0; i < 7; i++) window.__kindrelsPlay?.give('dripseed', 5, 'party');
  });
  await startWild(page, 'puffwick', 2);
  await checkSwitchList(page);
  await shot(page, info, 'party8-switch-text150');
  expect(errors).toEqual([]);
});

test('after a faint, the replacement picker of a party of eight fits the screen', async ({ page }, info) => {
  const errors = await open(page);
  await page.evaluate(() => {
    for (let i = 0; i < 7; i++) window.__kindrelsPlay?.give('dripseed', 5, 'party');
  });
  await healParty(page);
  await page.evaluate(() => window.__kindrelsPlay?.hurt(0, 1));
  await startWild(page, 'puffwick', 4, false);
  for (let t = 0; t < 6 && !(await cmd(page, '^="bench:"').count()); t++) {
    await cmd(page, '="fight"').click(SLOW);
    await cmd(page, '="rest"').click();
    await page
      .locator('.kb-commands [data-opt="fight"], .kb-commands [data-opt^="bench:"]')
      .first()
      .waitFor(SLOW);
  }
  // The fainted lead and the seven others.
  await expect(cmd(page, '^="bench:"')).toHaveCount(8);
  await allInView(page, '.kb-commands [data-opt^="bench:"]');
  await shot(page, info, 'party8-replace');
  await cmd(page, '^="bench:"').nth(7).click();
  await cmd(page, '="fight"').waitFor(SLOW);
  expect(errors).toEqual([]);
});
