/**
 * The playable slice (tracks I4, I5, STORY1, STARTERS-CORE): the default entry's title, a new
 * game, chapter 0 on the campus with no Kindrel, the travel desk's gate, the region's arrival and
 * its welcome (owner direction v0.63): the region's own ten starter cards, the practice catch,
 * five orbs; a real wild battle from the overworld and a catch; then save, reload and continue.
 */
import { expect, type Page, test } from '@playwright/test';
import { AREA as STILTMOOR } from '../../../content/regions/tidewater/world/stiltmoor.area';
import { compileAreaOrThrow, DIRECTIONS, type Direction, tryStep } from '../../../src/engine/world/format';
import {
  dismissMoments,
  frames,
  pickRegionStarter,
  talkThrough,
  talkUntil,
  toRegionStarterCards,
} from '../helpers';

const SLOW = { timeout: 30_000 };

/**
 * Stiltmoor is plank islands joined by a crooked pier (track TOWNLIFE-tidewater), so the walk east
 * through it is planned: a shortest path on the compiled map (fixed people, signs and items are
 * walls; wanderers swap places), one step at a time, planned again after every step.
 */
const STILT = compileAreaOrThrow(STILTMOOR);
const KEYS: Record<Direction, string> = {
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight',
};

/** The first step of a shortest walk across Stiltmoor from `from` to `to`, or null when there. */
function stiltmoorStep(from: { x: number; y: number }, to: { x: number; y: number }): Direction | null {
  const a = STILT;
  const blocked = new Set<number>();
  for (const o of a.objects) if (!(o.kind === 'npc' && o.wander)) blocked.add(o.y * a.width + o.x);
  for (const w of a.warps) blocked.add(w.y * a.width + w.x);
  const start = from.y * a.width + from.x;
  const goal = to.y * a.width + to.x;
  if (start === goal) return null;
  const first = new Map<number, Direction>();
  const queue = [start];
  const seen = new Set([start]);
  while (queue.length > 0) {
    const i = queue.shift() as number;
    if (i === goal) return first.get(i) ?? null;
    for (const dir of DIRECTIONS) {
      const r = tryStep(a, i % a.width, Math.floor(i / a.width), 0, dir, {
        caps: new Set(),
        occupied: (ox, oy) => blocked.has(oy * a.width + ox),
      });
      if (!r.ok) continue;
      const j = r.y * a.width + r.x;
      if (seen.has(j)) continue;
      seen.add(j);
      first.set(j, first.get(i) ?? dir);
      queue.push(j);
    }
  }
  throw new Error(`no walk across Stiltmoor from ${from.x},${from.y}`);
}

/** Walks from where the player stands in Stiltmoor to its east exit, and on into Glasswater Flats. */
async function crossStiltmoor(page: Page): Promise<void> {
  const exit = { x: STILT.width - 1, y: 15 };
  for (let i = 0; i < 300; i++) {
    const s = (await world(page)) as { areaId: string; x: number; y: number; moving: boolean } | undefined;
    if (s?.areaId !== 'stiltmoor') return;
    if (s.moving) {
      await page.waitForTimeout(40);
      continue;
    }
    const dir = stiltmoorStep(s, exit) ?? 'right';
    await page.keyboard.down(KEYS[dir]);
    await page.waitForTimeout(90);
    await page.keyboard.up(KEYS[dir]);
  }
  expect((await world(page))?.areaId).toBe('glasswater-flats');
}

async function open(page: Page, query: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`/?test=1&speed=0${query}`);
  await page.locator('[data-title="new"]').waitFor(SLOW);
  return errors;
}

/** Starts a new game from the title (no starter pick there: chapter 0 comes first). */
async function newGame(page: Page): Promise<void> {
  await page.locator('[data-title="new"]').click();
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
}

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());
const world = (page: Page) => page.evaluate(() => window.__kindrelsWorld?.state());

/** Holds a key until `done` holds (or `steps` presses pass). */
async function walk(page: Page, key: string, done: () => Promise<boolean>, steps = 80): Promise<void> {
  for (let i = 0; i < steps && !(await done()); i++) {
    await page.keyboard.down(key);
    await page.waitForTimeout(250);
    await page.keyboard.up(key);
  }
  expect(await done()).toBe(true);
}

/**
 * Advances dialogue with Enter until a choice offers `answer`, then picks it; or until `stop`
 * holds (checked between steps).
 */
async function answerWhenAsked(page: Page, answer: RegExp, stop: () => Promise<boolean>): Promise<boolean> {
  for (let i = 0; i < 400; i++) {
    if (await stop()) return false;
    const option = page.locator('.kr-textbox__choices button', { hasText: answer });
    if (await option.count()) {
      await option.click();
      return true;
    }
    if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
  }
  throw new Error(`no choice ${answer}`);
}

/** Walks back and forth across the flats' saltgrass until a battle starts. */
async function walkToBattle(page: Page): Promise<void> {
  let dir = 'ArrowRight';
  for (let i = 0; i < 120; i++) {
    await page.keyboard.down(dir);
    await page.waitForTimeout(400);
    await page.keyboard.up(dir);
    if ((await play(page))?.inBattle) return;
    const x = await page.evaluate(() => Number(window.__kindrelsWorld?.state().x ?? 0));
    if (x >= 40) dir = 'ArrowLeft';
    if (x <= 30) dir = 'ArrowRight';
  }
  throw new Error('no encounter');
}

/**
 * Plays one battle: weaken the foe, then throw orbs. Resolves when back in the world; with
 * `settle`, also once the lines after it are dismissed and the world is free.
 */
async function battle(page: Page, settle = true): Promise<void> {
  const cmd = (opt: string) => page.locator(`.kb-commands [data-opt${opt}]`);
  for (let t = 0; t < 60; t++) {
    // Owner decision v0.81: live battles return straight to the overworld on win (no Continue panel).
    if (!(await play(page))?.inBattle) break;
    await Promise.race([
      page
        .locator(
          '.kb-commands [data-opt="fight"], .kb-commands [data-opt="continue"], .kb-grow__panel, [data-moment="catch-continue"]',
        )
        .first()
        .waitFor(SLOW),
      page.waitForFunction(() => !window.__kindrelsPlay?.state().inBattle, undefined, SLOW),
    ]);
    // A catch ends the battle straight into its summary (FIX-DIALOGUE): no result card.
    if (await page.locator('[data-moment="catch-continue"]').count()) break;
    if (await dismissMoments(page)) continue;
    if (await cmd('="continue"').count()) break;
    if (!(await play(page))?.inBattle) break;
    const foe = await page.evaluate(() => {
      const el = document.querySelector('.kb-plate--foe .kr-bar--hp');
      return el ? Number(el.getAttribute('aria-valuenow')) / Number(el.getAttribute('aria-valuemax')) : 1;
    });
    // Weaken it well first: a throw at 60% often misses while the foe hits back.
    if (foe <= 0.35) {
      await cmd('="capture"').click();
      await cmd('^="capture:field-orb"').click();
    } else {
      await cmd('="fight"').click();
      // The strongest damaging move (its power and, when shown, its matchup hint), else any move:
      // a status move never weakens the foe, and the first listed attack may be a weak one.
      const moves = '.kb-commands [data-opt^="move:"]:not([aria-disabled="true"])';
      const best = await page.evaluate((sel) => {
        let pick = -1;
        let top = -1;
        document.querySelectorAll(sel).forEach((el, i) => {
          const power = Number(/\d+/.exec(el.querySelector('.kb-opt__power')?.textContent ?? '')?.[0] ?? -1);
          // The matchup hint, when shown: strong ×2, weak ×½, no effect ×0.
          const hint = el.querySelector('.kb-opt__hint')?.className ?? '';
          const mult = /--strong/.test(hint) ? 2 : /--weak/.test(hint) ? 0.5 : /--none/.test(hint) ? 0 : 1;
          const p = power < 0 ? -1 : power * mult;
          if (p > top) {
            top = p;
            pick = i;
          }
        });
        return pick;
      }, moves);
      await page.locator(moves).nth(Math.max(0, best)).click();
    }
  }
  if (await cmd('="continue"').count()) await cmd('="continue"').click();
  if (!settle) return;
  // Dismiss the lines after the battle (levels, the catch).
  for (let i = 0; i < 20 && (await play(page))?.busy; i++) {
    if (await dismissMoments(page)) continue;
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
  }
  await expect.poll(async () => (await play(page))?.busy, SLOW).toBe(false);
}

test('new game → chapter 0 on campus gives no Kindrel and ends at the travel desk', async ({
  page,
}, info) => {
  test.setTimeout(120_000);
  const errors = await open(page, '&seed=1&start=campus,17,16');
  await newGame(page);
  expect((await play(page))?.party).toEqual([]);
  await talkUntil(page, async () => !!(await play(page))?.chapter0Done);
  const s = await play(page);
  expect(s?.party).toEqual([]);
  expect(s?.story.chaptersSeen).toEqual([0]);
  // No Kindrel was offered on campus.
  expect(await page.locator('.kr-textbox--cards').count()).toBe(0);
  // The goal line points to the desk.
  await expect(page.locator('body')).toContainText(/travel desk/i, SLOW);
  await info.attach(`campus-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  expect(errors).toEqual([]);
});

test('the region’s welcome: its own ten cards, a confirmed pick caught there, practice, orbs', async ({
  page,
}, info) => {
  test.setTimeout(240_000);
  const errors = await open(page, '&seed=2&start=campus,33,11&book=1');
  await newGame(page);
  await toRegionStarterCards(page);
  await info.attach(`welcome-cards-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  expect((await world(page))?.areaId).toBe('cradlewater');
  const orbs = (await play(page))?.items['field-orb'] ?? 0;
  const label = await pickRegionStarter(page, info.project.name === 'desktop' ? 1 : 9);
  await expect.poll(async () => (await play(page))?.party.length, SLOW).toBe(1);
  const p0 = (await play(page))?.party[0];
  expect(label.toLowerCase()).toContain(String(p0?.formId).toLowerCase());
  expect(p0?.level).toBe(5);
  expect(p0?.region).toBe('tidewater');
  if (info.project.name === 'desktop') {
    // The practice catch: the guide's orbs, refilled on every try, until a catch.
    await answerWhenAsked(page, /^Let/, async () => false);
    for (let n = 0; n < 6 && (await play(page))?.party.length === 1; n++) {
      await answerWhenAsked(page, /^Try again/, async () => !!(await play(page))?.inBattle);
      await page.locator('.kb-commands').waitFor(SLOW);
      if (n === 0) {
        await expect(page.locator('[data-guide="battle-tip"]')).toBeVisible();
        await info.attach('practice-battle.png', { body: await page.screenshot(), contentType: 'image/png' });
      }
      await battle(page, false);
      await expect.poll(async () => (await play(page))?.inBattle, SLOW).toBe(false);
    }
    expect((await play(page))?.party).toHaveLength(2);
    expect((await play(page))?.party[1]?.region).toBe('tidewater');
  } else {
    await answerWhenAsked(page, /^I know how/, async () => false);
  }
  // The gift: five orbs on top of the player's own (the practice used the guide's).
  await talkUntil(page, async () => true);
  expect((await play(page))?.items['field-orb']).toBe(orbs + 5);
  expect(errors).toEqual([]);
});

test('a reload right after the pick keeps the partner, and the welcome resumes at the practice', async ({
  page,
}) => {
  test.setTimeout(240_000);
  const errors = await open(page, '&seed=3&start=campus,33,11&book=1');
  await newGame(page);
  await toRegionStarterCards(page);
  await pickRegionStarter(page, 2);
  await expect.poll(async () => (await play(page))?.party.length, SLOW).toBe(1);
  const before = (await play(page))?.party;
  // The save is written at the pick, before the welcome goes on.
  await page.waitForTimeout(500);
  await page.reload();
  await page.locator('[data-title="continue"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  const after = await play(page);
  expect(after?.party.map((k) => [k.formId, k.region])).toEqual(before?.map((k) => [k.formId, k.region]));
  expect(after?.chapter0Done).toBe(true);
  // No second offer: the welcome picks up at the practice.
  await answerWhenAsked(page, /^I know how/, async () => false);
  expect(await page.locator('.kr-textbox--cards').count()).toBe(0);
  await talkUntil(page, async () => true);
  expect((await play(page))?.party).toHaveLength(1);
  expect(errors).toEqual([]);
});

test('new game → the region’s partner → a real wild battle in the flats → a catch', async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== 'desktop',
    'a long walk; the phone layouts are checked above and by the save spec',
  );
  test.setTimeout(240_000);
  const errors = await open(page, '&seed=1&start=campus,33,11&book=1&items=field-orb:30');
  await newGame(page);
  await toRegionStarterCards(page);
  await pickRegionStarter(page, 0);
  await answerWhenAsked(page, /^I know how/, async () => false);
  await talkThrough(page, async () => true);
  expect((await play(page))?.party).toHaveLength(1);
  expect((await world(page))?.areaId).toBe('cradlewater');
  // East into Stiltmoor, across it by its crooked pier into Glasswater Flats, then up into the saltgrass.
  await walk(page, 'ArrowRight', async () => (await world(page))?.areaId === 'stiltmoor');
  await talkThrough(page, async () => true);
  await crossStiltmoor(page);
  // The arrival's rival battle (track STORY2) may have paid a prize; wild battles pay nothing.
  const marks = (await play(page))?.marks;
  await walk(page, 'ArrowRight', async () => Number((await world(page))?.x ?? 0) >= 33, 60);
  await walk(
    page,
    'ArrowUp',
    async () => Number((await world(page))?.y ?? 99) <= 19 || !!(await play(page))?.inBattle,
    10,
  );
  for (let n = 0; n < 8 && (await play(page))?.party.length === 1; n++) {
    if (!(await play(page))?.inBattle) await walkToBattle(page);
    await page.locator('.kb-commands').waitFor(SLOW);
    if (n === 0)
      await info.attach('wild-battle.png', { body: await page.screenshot(), contentType: 'image/png' });
    await battle(page);
  }
  const s = await play(page);
  expect(s?.party.length).toBe(2);
  expect(s?.items['field-orb']).toBeLessThan(35); // 30 + the welcome's 5, less the orbs thrown
  expect(s?.marks).toBe(marks); // wild battles never pay (M6)
  expect(errors).toEqual([]);
});

test('save, reload and continue keep the same state', async ({ page }, info) => {
  const errors = await open(page, '&seed=5&start=campus,16,16&partner=puffwick');
  await expect(page.locator('[data-title="continue"]')).toBeHidden();
  await newGame(page);
  // Walk a few steps so the position differs from the start, then save from the menu.
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(300);
  await page.keyboard.up('ArrowDown');
  await expect.poll(() => page.evaluate(() => window.__kindrelsWorld?.state().moving), SLOW).toBe(false);
  const pos = await page.evaluate(() => window.__kindrelsWorld?.state());
  await page.keyboard.press('KeyM');
  await page.locator('[data-slice="save"]').click();
  await expect(page.locator('.kr-toasts', { hasText: 'Saved' })).toBeVisible(SLOW);
  const before = await play(page);
  await info.attach(`menu-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  await page.reload();
  await page.locator('[data-title="continue"]').click();
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  const after = await play(page);
  expect(after?.party).toEqual(before?.party);
  expect(after?.items).toEqual(before?.items);
  expect(after?.marks).toBe(before?.marks);
  const pos2 = await page.evaluate(() => window.__kindrelsWorld?.state());
  expect({ a: pos2?.areaId, x: pos2?.x, y: pos2?.y }).toEqual({ a: pos?.areaId, x: pos?.x, y: pos?.y });
  await info.attach(`world-${info.project.name}.png`, {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  expect(errors).toEqual([]);
});
