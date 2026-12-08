/**
 * Every region in the browser (track I6), through the `&region=<id>&k=<n>` test start: a new
 * game inside the region with a party of three caught there, then
 * - a real wild battle from walking in encounter grass (`&spot=grass`; ended by running), and
 * - a real trainer battle with a trainer placed in the region (`&spot=trainer`; fought to the
 *   end with the first usable Move, won or lost).
 * A region whose data has no placed trainer yet, or whose grass rolls only forms the game's
 * catalog does not hold yet, skips that half with the reason; nothing is faked.
 * Desktop only: the phone layouts of the same screens are covered by the slice checks.
 */
import { expect, type Page, test } from '@playwright/test';
import { dismissMoments, frames } from '../helpers';

const SLOW = { timeout: 30_000 };

const REGIONS = [
  'tidewater',
  'terrace',
  'starwell',
  'fjord',
  'canopy',
  'sky-shelf',
  'iron-capital',
  'first-wilds',
] as const;
/** The smallest k each region can be booked at (five standard regions, then in order). */
const MIN_K: Record<string, number> = { 'sky-shelf': 5, 'iron-capital': 6, 'first-wilds': 7 };

const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());
const info = (page: Page) => page.evaluate(() => window.__kindrelsTestStart);
const world = (page: Page) => page.evaluate(() => window.__kindrelsWorld?.state());

/** Opens the title with the region start and presses New game; returns the page errors. */
async function start(page: Page, region: string, spot: string, extra = ''): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`/?test=1&speed=0&seed=7&region=${region}&spot=${spot}${extra}`);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await frames(page, 10);
  return errors;
}

/** Presses Enter through any dialogue until nothing runs (or `done` holds). */
async function settle(page: Page, done: () => Promise<boolean> = async () => false): Promise<void> {
  for (let i = 0; i < 60; i++) {
    const s = await play(page);
    if (s?.inBattle || (await done()) || !s?.busy) return;
    if (await dismissMoments(page)) continue;
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
}

type Opt = { id: string; off: boolean; text: string };
const options = (page: Page): Promise<Opt[]> =>
  page.$$eval('.kb-commands [data-opt]', (els) =>
    els.map((e) => ({
      id: (e as HTMLElement).dataset.opt ?? '',
      off: e.getAttribute('aria-disabled') === 'true',
      text: e.textContent ?? '',
    })),
  );

/**
 * Plays the battle on screen to its end: `prefer` names the option tried first each turn
 * (`run` for wild battles); otherwise replacements, targets and Moves, rotating through the
 * usable Moves (a "Strong" one first, never one marked "No effect"), and switching out when
 * every Move of the lead has no effect (attacking anyway when the switch limits block it, and
 * keeping going at the switch offer); with no Move affordable it Rests (or Strains).
 */
async function finishBattle(page: Page, prefer: string | null): Promise<void> {
  let turn = 0;
  let wantSwitch = false;
  // Switching was blocked (settle lock or cap, v0.64): attack with what there is.
  let cannotSwitch = false;
  const usable = (o: Opt[], p: string) => o.filter((x) => x.id.startsWith(p) && !x.off);
  const order = (o: Opt[]): Opt | undefined => {
    const simple =
      o.find((x) => x.id === 'continue') ??
      o.find((x) => x.id === 'commit') ??
      // The switch offer (v0.64): keep going.
      o.find((x) => x.id === 'offer:keep') ??
      (prefer ? o.find((x) => x.id === prefer && !x.off) : undefined) ??
      usable(o, 'bench:')[0] ??
      usable(o, 'target:')[0];
    if (simple) return simple;
    const moves = usable(o, 'move:');
    if (moves.length) {
      const live = moves.filter((m) => !m.text.includes('No effect'));
      if (!live.length && !cannotSwitch) {
        wantSwitch = true;
        return o.find((x) => x.id === 'back');
      }
      if (!live.length) {
        cannotSwitch = false;
        return moves[0];
      }
      turn++;
      return live.find((m) => m.text.includes('Strong')) ?? live[turn % live.length];
    }
    // No Move has the stamina it needs (long, high-level battles): Rest to recover it, else Strain.
    const recover = usable(o, 'rest')[0] ?? usable(o, 'strain')[0];
    if (recover && o.some((x) => x.id.startsWith('move:'))) return recover;
    const sw = o.find((x) => x.id === 'switch' && !x.off);
    if (wantSwitch && sw) {
      wantSwitch = false;
      return sw;
    }
    if (wantSwitch && !sw) {
      wantSwitch = false;
      cannotSwitch = true;
    }
    // A switch list with no usable bench: back to the root.
    if (
      usable(o, 'switch:').length === 0 &&
      o.some((x) => x.id === 'back') &&
      !o.some((x) => x.id === 'fight')
    )
      return o.find((x) => x.id === 'back');
    return usable(o, 'switch:')[0] ?? o.find((x) => x.id === 'fight' && !x.off);
  };
  const deadline = Date.now() + 150_000;
  while (Date.now() < deadline) {
    if (!(await play(page))?.inBattle) break;
    if (await dismissMoments(page)) continue;
    const pick = order(await options(page));
    if (!pick) {
      await page.waitForTimeout(50);
      continue;
    }
    await page.locator(`.kb-commands [data-opt="${pick.id}"]`).first().click({ timeout: 5_000 });
    if (pick.id === 'continue') break;
    await page.waitForTimeout(30);
  }
  await expect.poll(async () => (await play(page))?.inBattle, SLOW).toBe(false);
  // The lines after the battle (levels, the prize).
  await settle(page);
  await expect.poll(async () => (await play(page))?.busy, SLOW).toBe(false);
}

/** Walks right and left over the two grass tiles of the spot until a battle starts. */
async function walkToBattle(page: Page, x0: number): Promise<void> {
  for (let i = 0; i < 200; i++) {
    if ((await play(page))?.inBattle) return;
    const x = Number((await world(page))?.x ?? x0);
    const key = x <= x0 ? 'ArrowRight' : 'ArrowLeft';
    await page.keyboard.down(key);
    await page.waitForTimeout(180);
    await page.keyboard.up(key);
    await expect.poll(async () => (await world(page))?.moving, SLOW).toBe(false);
    await settle(page);
  }
  throw new Error('no encounter after 200 steps');
}

test.describe('regions', () => {
  test.beforeEach(async ({ browserName: _b }, ti) => {
    test.skip(
      ti.project.name !== 'desktop',
      'desktop only (long walks; the phone layouts are covered by the slice checks)',
    );
  });

  for (const region of REGIONS) {
    test(`${region}: the test start, then a wild battle in the grass`, async ({ page }) => {
      test.setTimeout(120_000);
      const errors = await start(page, region, 'grass');
      const t = await info(page);
      expect(t?.region).toBe(region);
      expect(t?.k).toBe(MIN_K[region] ?? 0);
      const s = await play(page);
      expect(s?.party).toHaveLength(3);
      expect(s?.chapter0Done).toBe(true);
      expect(new Set(s?.party.map((k) => k.level)).size).toBe(1);
      test.skip(
        !t?.grass,
        `${region}: no encounter grass rolls only forms the game's catalog holds (the region's wild forms are stand-ins not in the catalog yet)`,
      );
      if (!t?.grass) return;
      expect((await world(page))?.areaId).toBe(t.grass.areaId);
      await settle(page);
      await walkToBattle(page, t.grass.x);
      await page.locator('.kb-commands').waitFor(SLOW);
      await finishBattle(page, 'run');
      const after = await play(page);
      expect(after?.battles).toBe(1);
      expect(['fled', 'won', 'lost', 'caught']).toContain(
        (await page.evaluate(() => window.__kindrelsPlay?.lastBattle()))?.end,
      );
      expect(after?.marks).toBe(1000); // wild battles never pay
      expect(errors).toEqual([]);
    });

    test(`${region}: a trainer battle with a placed trainer`, async ({ page }) => {
      test.setTimeout(240_000);
      const errors = await start(page, region, 'trainer');
      const t = await info(page);
      test.skip(
        !t?.trainer,
        `${region}: no trainer placed in the region's data yet (its T24 trainers are not merged)`,
      );
      if (!t?.trainer) return;
      expect((await world(page))?.areaId).toBe(t.trainer.areaId);
      await settle(page);
      // Talk to the trainer: the intro, then the battle.
      for (let i = 0; i < 40 && !(await play(page))?.inBattle; i++) {
        await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
      }
      expect((await play(page))?.inBattle).toBe(true);
      await finishBattle(page, null);
      const last = await page.evaluate(() => window.__kindrelsPlay?.lastBattle());
      expect(['won', 'lost']).toContain(last?.end);
      expect(last?.settlement).toBeDefined();
      const s = await play(page);
      expect(s?.battles).toBe(1);
      expect(s?.marks).toBe(Math.max(0, 1000 + (last?.settlement?.delta ?? 0)));
      expect(last?.settlement?.delta).not.toBe(0);
      expect(errors).toEqual([]);
    });
  }

  test('a trainer challenges the player who steps into its sight line, once', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'one battle, on desktop');
    test.setTimeout(240_000);
    const errors = await start(page, 'tidewater', 'sight');
    const t = await info(page);
    if (!t?.sight?.trainerId) throw new Error('no sight spot in Tidewater');
    const at = await world(page);
    expect([at?.areaId, at?.x, at?.y]).toEqual([t.sight.areaId, t.sight.x, t.sight.y]);
    const KEY = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;
    const BACK = { up: 'ArrowDown', down: 'ArrowUp', left: 'ArrowRight', right: 'ArrowLeft' } as const;
    const step = async (key: string) => {
      const before = await world(page);
      await page.keyboard.down(key);
      await expect
        .poll(async () => {
          const w = await world(page);
          return w?.x !== before?.x || w?.y !== before?.y || !!(await play(page))?.busy;
        }, SLOW)
        .toBe(true);
      await page.keyboard.up(key);
    };
    // One step into the line: the trainer's "!", its intro, then the battle.
    await step(KEY[t.sight.facing]);
    // Confirm its lines (only while a box is open) until the battle starts.
    for (let i = 0; i < 100 && !(await play(page))?.inBattle; i++) {
      if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
      await page.waitForTimeout(100);
    }
    expect((await play(page))?.inBattle).toBe(true);
    await finishBattle(page, null);
    const last = await page.evaluate(() => window.__kindrelsPlay?.lastBattle());
    expect(['won', 'lost']).toContain(last?.end);
    expect(last?.settlement).toBeDefined();
    if (last?.end === 'won') {
      // Beaten: out of the line and back in, and no second battle (no rematches).
      await settle(page);
      await step(BACK[t.sight.facing]);
      await settle(page);
      await step(KEY[t.sight.facing]);
      await settle(page);
      await page.waitForTimeout(500);
      expect((await play(page))?.inBattle).toBe(false);
      expect((await play(page))?.battles).toBe(1);
    }
    expect(errors).toEqual([]);
  });

  test('k is clamped down for a standard region', async ({ page }) => {
    await start(page, 'tidewater', 'hub', '&k=9');
    expect((await info(page))?.k).toBe(4);
    expect((await play(page))?.party.map((k) => k.level)).toEqual([178, 178, 178]);
  });

  test('k is raised for an advanced region', async ({ page }) => {
    await start(page, 'sky-shelf', 'hub', '&k=1');
    expect((await info(page))?.k).toBe(5);
    const s = await play(page);
    // The band for k = 5 is 195–265: the middle is 230.
    expect(s?.party.map((k) => k.level)).toEqual([230, 230, 230]);
  });
});
