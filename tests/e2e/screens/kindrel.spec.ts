// UI-3 browser checks (track T20): team, Kindrel tabs, talents, evolution, region accent. They run
// on the shell's fixture (`?scene=shell&screen=…`) at the three viewports of the config. Slot
// counts come from the engine's loadout constant, never from a number written here.
import { expect, type Page, test } from '@playwright/test';
import { TYPE_IDS, type TypeId } from '../../../src/contracts/ids';
import { expertiseBonus } from '../../../src/engine/progression/expertise';
import { LOADOUT_SLOTS } from '../../../src/engine/progression/library';
import { frames } from '../helpers';
import { focusedStop, installPad, KEYS, openShell, PAD, padPress } from './helpers';

const firstMoves = (page: Page) =>
  page.evaluate(() => window.__kindrelsShell?.state().party[0]?.loadout.moves ?? []);

test('team: eight slots with region marks; a hall dims Kindrels from elsewhere', async ({ page }) => {
  const errors = await openShell(page, '&screen=team&hall=tidewater');
  const cards = page.locator('.kr-screen .kr-tcard');
  await expect(cards).toHaveCount(8);
  await expect(page.locator('.kr-screen .kr-tcard .kr-region-mark')).toHaveCount(8);
  // Some fixture Kindrels were caught outside the hall's region and say why they are dimmed.
  expect(await page.locator('.kr-screen .kr-tcard .kr-reason').count()).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  expect(errors).toEqual([]);
});

test('moves and combos: slot counts follow the loadout constant', async ({ page }) => {
  const errors = await openShell(page, '&screen=kindrel&tab=moves');
  const moves = page.locator('ol.kr-slots[data-kind="moves"]');
  await expect(moves).toHaveAttribute('data-count', String(LOADOUT_SLOTS.moves));
  await expect(moves.locator(':scope > .kr-slot')).toHaveCount(LOADOUT_SLOTS.moves);
  await page.locator('.kr-tabs__tab', { hasText: 'Combos' }).click();
  const combos = page.locator('ol.kr-slots[data-kind="combos"]');
  await expect(combos).toHaveAttribute('data-count', String(LOADOUT_SLOTS.combos));
  await expect(combos.locator(':scope > .kr-slot')).toHaveCount(LOADOUT_SLOTS.combos);
  expect(errors).toEqual([]);
});

test('a library move re-equips outside battle', async ({ page }) => {
  const errors = await openShell(page, '&screen=kindrel&tab=moves');
  const before = await firstMoves(page);
  const id = before[0] as string;
  await page.locator('ol.kr-slots[data-kind="moves"] .kr-slot[data-slot="0"] button').click();
  await expect.poll(async () => (await firstMoves(page)).includes(id as never)).toBe(false);
  const lib = page.locator(`.kr-libmove[data-move="${id}"]`);
  await expect(lib).toHaveAttribute('data-equipped', '0');
  await lib.locator(`[data-key="equip-${id}"]`).click();
  await expect.poll(async () => (await firstMoves(page)).includes(id as never)).toBe(true);
  await expect(lib).toHaveAttribute('data-equipped', '1');
  expect(errors).toEqual([]);
});

for (const lock of ['battle', 'stage'] as const) {
  test(`edits are refused with the reason (${lock} lock)`, async ({ page }) => {
    const errors = await openShell(page, `&screen=kindrel&tab=moves&lock=${lock}`);
    const before = await firstMoves(page);
    const unequip = page.locator('ol.kr-slots[data-kind="moves"] .kr-slot[data-slot="0"] button');
    await expect(unequip).toHaveAttribute('aria-disabled', 'true');
    const reasonId = await unequip.getAttribute('aria-describedby');
    expect(reasonId).toBeTruthy();
    const reason = (await page.locator(`[id="${reasonId}"]`).textContent()) ?? '';
    expect(reason.length).toBeGreaterThan(5);
    await expect(page.locator('.kr-screen [data-lock]')).toBeVisible();
    await unequip.click({ force: true });
    await frames(page, 3);
    expect(await firstMoves(page)).toEqual(before);
    // Every edit control on the tab is disabled, each with its reason.
    const live = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.kr-moves [data-key^="equip-"], .kr-moves .kr-slot button')]
        .filter((b) => b.getAttribute('aria-disabled') !== 'true' && b.dataset.equipped !== '1')
        .map((b) => b.textContent),
    );
    expect(live).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('expertise: the calculator shows the mean of a pair', async ({ page }) => {
  const errors = await openShell(page, '&screen=kindrel&tab=expertise');
  await expect(page.locator('.kr-exp-list .kr-exp')).toHaveCount(19);
  const second = page.locator('.kr-calc .kr-typestep').nth(1);
  await second.locator('button').last().click();
  const expertise = await page.evaluate(() => window.__kindrelsShell?.state().party[0]?.expertise ?? {});
  // The first type defaults to fire; the second steps from "none" to the first type in the list.
  const second0 = TYPE_IDS[0] as TypeId;
  const pair: TypeId[] = second0 === 'fire' ? ['fire'] : ['fire', second0];
  const mean = Math.round(expertiseBonus(expertise as never, pair) * 1000) / 10;
  const result = page.locator('.kr-calc__result');
  await expect(result).toHaveAttribute('data-mean', String(mean));
  // The fixture Kindrel has expertise in both, so the mean is not trivially zero.
  expect(mean).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('evolution: branch cards show decreases; the hold (or a second press) confirms', async ({
  page,
}, info) => {
  const errors = await openShell(page, '&screen=evolution');
  await expect(page.locator('article.kr-branch')).toHaveCount(2);
  const lean = page.locator('article.kr-branch[data-to="vaultmanta"]');
  expect(await lean.locator('.kr-delta--down').count()).toBeGreaterThan(0);
  await page.locator('[data-key="choose-raydrake"]').click();
  const hold = page.locator('[data-key="evolve-hold"]');
  await expect(hold).toBeVisible();
  if (info.project.name === 'desktop') {
    // Hold with the pointer for longer than the hold time.
    const box = await hold.boundingBox();
    if (!box) throw new Error('no hold button');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(400);
    // Released early: nothing happens yet.
    expect(await page.evaluate(() => window.__kindrelsShell?.state().party[0]?.formId)).toBe('kiteray');
    await page.waitForTimeout(1100);
    await page.mouse.up();
  } else {
    // Touch: the tap-twice alternative.
    await hold.tap();
    await frames(page, 3);
    expect(await page.evaluate(() => window.__kindrelsShell?.state().party[0]?.formId)).toBe('kiteray');
    await hold.tap();
  }
  await expect
    .poll(() => page.evaluate(() => window.__kindrelsShell?.state().party[0]?.formId))
    .toBe('raydrake');
  expect(errors).toEqual([]);
});

test('evolution: keyboard press twice confirms; Escape on the dialog does nothing permanent', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'keyboard path checked once');
  const errors = await openShell(page, '&screen=evolution');
  await page.locator('[data-key="choose-raydrake"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-key="evolve-hold"]')).toBeFocused();
  await page.keyboard.press('Escape');
  await frames(page, 3);
  expect(await page.evaluate(() => window.__kindrelsShell?.state().party[0]?.formId)).toBe('kiteray');
  await page.locator('[data-key="choose-raydrake"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-key="evolve-hold"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await frames(page, 3);
  await page.keyboard.press('Enter');
  await expect
    .poll(() => page.evaluate(() => window.__kindrelsShell?.state().party[0]?.formId))
    .toBe('raydrake');
  expect(errors).toEqual([]);
});

/**
 * A snake walk over the graph fixture (5 paths of 12 nodes in tiers of 3, 3, 2, 2, 2): across each
 * tier with left and right (siblings, then the next path), and down to the next tier at the end.
 * Every press stays on the graph, so the walk also shows that edges, not screen position, lead.
 */
const TIER_WIDTHS = [15, 15, 10, 10, 10];
async function walkGraph(press: (d: 'up' | 'down' | 'left' | 'right') => Promise<void>) {
  for (const [t, width] of TIER_WIDTHS.entries()) {
    for (let i = 1; i < width; i++) await press(t % 2 ? 'left' : 'right');
    if (t < TIER_WIDTHS.length - 1) await press('down');
  }
}

test('talents: all 60 nodes of the graph fixture are reachable by keyboard', async ({ page }) => {
  test.slow();
  const errors = await openShell(page, '&screen=talentFixture');
  const graph = page.locator('.kr-tgraph');
  await expect(graph).toHaveAttribute('data-nodes', '60');
  await graph.focus();
  const start = await focusedStop(page);
  await walkGraph((d) => page.keyboard.press(KEYS[d]));
  expect(Number(await graph.getAttribute('data-visited'))).toBe(60);
  // Navigation stayed on the graph (one focus stop).
  expect(await focusedStop(page)).toBe(start);
  expect(errors).toEqual([]);
});

test('talents: the gamepad D-pad reaches all 60 nodes', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'the pad is checked once');
  test.slow();
  await installPad(page);
  const errors = await openShell(page, '&screen=talentFixture');
  const graph = page.locator('.kr-tgraph');
  await graph.focus();
  await walkGraph((d) => padPress(page, PAD[d]));
  expect(Number(await graph.getAttribute('data-visited'))).toBe(60);
  expect(errors).toEqual([]);
});

test('talents: touch taps select nodes on the graph', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone-portrait', 'touch checked on the phone');
  const errors = await openShell(page, '&screen=talentFixture');
  const node = page.locator('.kr-tnode').nth(13);
  await node.scrollIntoViewIfNeeded();
  await node.tap();
  const id = await node.getAttribute('data-node');
  await expect(page.locator('.kr-tgraph')).toHaveAttribute('data-selected', id as string);
  expect(errors).toEqual([]);
});

test('region accent follows the region id', async ({ page }) => {
  const errors = await openShell(page, '&screen=team&region=tidewater');
  const accent = () => page.evaluate(() => window.__kindrelsShell?.accent().toLowerCase());
  const tide = await accent();
  expect(tide).toBe('#1d6a72');
  await page.evaluate(() => window.__kindrelsShell?.setRegion('starwell'));
  expect(await accent()).not.toBe(tide);
  await page.evaluate(() => window.__kindrelsShell?.setRegion('hub'));
  const hub = await accent();
  expect(hub).not.toBe(tide);
  const region = await page.evaluate(() =>
    document.querySelector('.kr-shell')?.getAttribute('data-kr-region'),
  );
  expect(region).toBe('hub');
  expect(errors).toEqual([]);
});
