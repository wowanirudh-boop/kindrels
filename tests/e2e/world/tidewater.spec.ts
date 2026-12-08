/**
 * The Tidewater Delta in the browser (tracks T21 and R1). The long R-pilot walk is replaced by
 * the sim reachability test (`tests/sim/world/tidewater.test.ts`); this spec keeps:
 *  1. The east gate is closed until the travel desk books the expedition; then it leads into
 *     Cradlewater (the gate village), and the way back is shut while the expedition runs.
 *  2. A short teleport check: every Area of the region (`?scene=slice&area=<id>`) starts and
 *     renders with no page errors, with the player standing in it.
 *
 * Paths are planned here on the compiled hub with the same step rule the game uses, then walked
 * with the keyboard. `&quiet=1` turns wild encounters off.
 */
import { expect, type Page, test } from '@playwright/test';
import { AREA as CAMPUS } from '../../../content/hub/world/campus.area';
import { DESK_OPTIONS } from '../../../content/hub/world/scripts';
import { TIDEWATER_ALL_AREAS, TIDEWATER_REGION } from '../../../content/regions/tidewater/region';
import { AREA as CRADLEWATER } from '../../../content/regions/tidewater/world/cradlewater.area';
import { AREA as MENDING_HOUSE } from '../../../content/regions/tidewater/world/cradlewater-mending-house.area';
import { bandFor } from '../../../src/contracts/bands';
import type { Capability } from '../../../src/contracts/world';
import {
  type CompiledArea,
  compileAreaOrThrow,
  DIRECTIONS,
  type Direction,
  gateAt,
  tryStep,
  warpAt,
} from '../../../src/engine/world/format';

const AREAS = new Map(
  [CAMPUS, CRADLEWATER, MENDING_HOUSE].map((a) => [a.id, compileAreaOrThrow(a)] as const),
);
const area = (id: string): CompiledArea => {
  const a = AREAS.get(id);
  if (!a) throw new Error(`no area ${id}`);
  return a;
};

interface Pos {
  areaId: string;
  x: number;
  y: number;
  facing: Direction;
  moving: boolean;
}

async function open(page: Page, query: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`/?scene=slice${query}`);
  await page.waitForFunction(
    () =>
      !!window.__kindrelsWorld?.state().areaId && !!window.__kindrelsWorldSystems && !!window.__kindrelsSlice,
    null,
    { timeout: 30_000 },
  );
  // Let the shader warm-up frames pass before giving input.
  await page.waitForTimeout(300);
  return errors;
}

const pos = (page: Page) => page.evaluate(() => window.__kindrelsWorld?.state() as unknown as Pos);

async function caps(page: Page): Promise<Set<Capability>> {
  const items = await page.evaluate(() => window.__kindrelsSlice?.items() ?? {});
  return new Set(
    TIDEWATER_REGION.travelItems.filter((t) => (items[t.itemId] ?? 0) > 0).map((t) => t.capability),
  );
}

/**
 * The shortest path in one area, as directions. Links (warps, gates) and pickups are walls
 * except at the goal, so a planned walk never leaves the area or picks something up early.
 */
function plan(
  a: CompiledArea,
  from: { x: number; y: number },
  to: { x: number; y: number },
  c: Set<Capability>,
) {
  const blocked = new Set<number>();
  for (const o of a.objects) if (o.kind !== 'dig') blocked.add(o.y * a.width + o.x);
  for (const w of a.warps) blocked.add(w.y * a.width + w.x);
  const goal = to.y * a.width + to.x;
  const prev = new Map<number, { from: number; dir: Direction }>();
  const start = from.y * a.width + from.x;
  const queue = [start];
  prev.set(start, { from: -1, dir: 'up' });
  while (queue.length > 0) {
    const i = queue.shift() as number;
    if (i === goal) break;
    const x = i % a.width;
    const y = Math.floor(i / a.width);
    for (const dir of DIRECTIONS) {
      const r = tryStep(a, x, y, 0, dir, {
        caps: c,
        occupied: (ox, oy) => blocked.has(oy * a.width + ox) && oy * a.width + ox !== goal,
      });
      if (!r.ok) continue;
      const j = r.y * a.width + r.x;
      if (prev.has(j)) continue;
      const link = gateAt(a, r.x, r.y) ?? warpAt(a, r.x, r.y);
      if (link && j !== goal) continue;
      prev.set(j, { from: i, dir });
      queue.push(j);
    }
  }
  if (!prev.has(goal)) throw new Error(`no path in ${a.meta.id} from ${from.x},${from.y} to ${to.x},${to.y}`);
  const dirs: Direction[] = [];
  for (let i = goal; i !== start; ) {
    const p = prev.get(i);
    if (!p) break;
    dirs.unshift(p.dir);
    i = p.from;
  }
  return dirs;
}

const CODE: Record<Direction, string> = {
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight',
};

interface Until {
  areaId?: string;
  /** Let go once the step onto this tile has started, so the player stops on it. */
  stepTo?: { x: number; y: number };
  facing?: Direction;
  /** Hold Run (Shift) too. */
  run?: boolean;
}

/** Wall-clock limit for one held key: CI runners under load can draw very few frames. */
const HOLD_TIMEOUT_MS = 120_000;

/**
 * Holds a direction key until a condition holds, then lets go: all inside the page, on the
 * frame the condition turns true, so no round trip to the test runner can overshoot a tile.
 * The key goes to the window-level input service as a key event, like a real one.
 */
async function hold(page: Page, dir: Direction, until: Until): Promise<void> {
  const err = await page.evaluate(
    ({ code, until, limit }) =>
      new Promise<string | null>((resolve) => {
        const w = window.__kindrelsWorld;
        if (!w) return resolve('no world');
        const press = (type: string, c: string) =>
          window.dispatchEvent(new KeyboardEvent(type, { code: c, key: c }));
        const key = (type: string) => {
          if (until.run) press(type, 'ShiftLeft');
          press(type, code);
        };
        const n = w.steps().length;
        const t0 = performance.now();
        const done = () => {
          const st = w.state() as { areaId: string; facing: string };
          if (until.areaId && st.areaId !== until.areaId) return false;
          if (until.facing && st.facing !== until.facing) return false;
          const to = until.stepTo;
          if (!to) return true;
          const steps = w.steps();
          for (let i = steps.length - 1; i >= n; i--) {
            const e = steps[i];
            if (e && e.to.x === to.x && e.to.y === to.y && (!until.areaId || e.areaId === until.areaId))
              return true;
          }
          return false;
        };
        const settle = () => {
          if (w.state().moving) requestAnimationFrame(settle);
          else resolve(null);
        };
        const tick = () => {
          if (done()) {
            key('keyup');
            requestAnimationFrame(settle);
          } else if (performance.now() - t0 > limit) {
            key('keyup');
            resolve(`timed out holding ${code}: ${JSON.stringify(w.state())}`);
          } else requestAnimationFrame(tick);
        };
        key('keydown');
        requestAnimationFrame(tick);
      }),
    { code: CODE[dir], until, limit: HOLD_TIMEOUT_MS },
  );
  if (err) throw new Error(err);
}

const DELTA: Record<Direction, readonly [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};

/** Runs this many tiles short of a straight run's end, then walks the rest. */
const RUN_MARGIN = 3;

/**
 * Walks to (x, y) in the current area: plans a path, takes its first straight run (running
 * all but its last tiles), and plans again from where the player stands, until there. A slow
 * frame can carry the player a tile or two past a release point; planning again from the real
 * position absorbs that. A goal on a link (a door, a gate) takes it; leaving the area ends the
 * walk (the caller checks where the player is).
 */
async function walkTo(page: Page, x: number, y: number) {
  const a = area((await pos(page)).areaId);
  for (let guard = 0; guard < 80; guard++) {
    await closeDialogue(page);
    const p = await pos(page);
    if (p.areaId !== a.meta.id || (p.x === x && p.y === y)) return;
    const dirs = plan(a, p, { x, y }, await caps(page));
    const dir = dirs[0] as Direction;
    let n = 0;
    while (dirs[n] === dir) n++;
    const [dx, dy] = DELTA[dir];
    const run = n > RUN_MARGIN;
    const k = run ? n - RUN_MARGIN : n;
    await hold(page, dir, { areaId: a.meta.id, stepTo: { x: p.x + dx * k, y: p.y + dy * k }, run });
  }
  throw new Error(`could not reach ${x},${y} in ${a.meta.id}`);
}

/** Turns to face a direction without moving (the tile ahead is blocked). */
const face = (page: Page, dir: Direction) => hold(page, dir, { facing: dir });

const box = (page: Page) => page.locator('.kr-textbox__text');

/** Expectation timeout: CI runners under load can draw very few frames. */
const SLOW = { timeout: 60_000 };

/** Confirms any open dialogue away (a pickup walked onto by a step too many). */
async function closeDialogue(page: Page) {
  for (let i = 0; i < 6 && (await box(page).count()) > 0; i++) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
}

/** Waits for a dialogue box with `text`, then confirms until it closes and the world is free. */
async function readDialogue(page: Page, text: string | RegExp) {
  await expect(box(page)).toHaveText(text, SLOW);
  for (let i = 0; i < 6 && (await box(page).count()) > 0; i++) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(120);
  }
  await expect(box(page)).toHaveCount(0, SLOW);
  await expect
    .poll(() => page.evaluate(() => window.__kindrelsWorldSystems?.snapshot().busy), SLOW)
    .toBe(false);
}

/** Books the expedition at the travel desk (the clerk stands at (21, 7), behind the counter). */
async function bookExpedition(page: Page) {
  await walkTo(page, 21, 8);
  await face(page, 'up');
  await page.keyboard.press('Enter');
  await expect(box(page)).toHaveText('Where would you like to go?', SLOW);
  await page.locator('.kr-textbox__choices button', { hasText: DESK_OPTIONS[0] }).click();
  await readDialogue(page, /Booked: an expedition to the Tidewater Delta/);
}

test('the east gate opens once the travel desk books the expedition', async ({ page }) => {
  test.setTimeout(400_000);
  const errors = await open(page, '&quiet=1');
  // Closed at first: walking into it shows why.
  await walkTo(page, 32, 11);
  await page.keyboard.down('ArrowRight');
  await expect(box(page)).toHaveText(/Tidewater gate opens once the travel desk/, SLOW);
  await page.keyboard.up('ArrowRight');
  await readDialogue(page, /Tidewater gate/);
  expect(await pos(page)).toMatchObject({ areaId: 'campus', x: 34, y: 11 });

  await bookExpedition(page);
  const world = await page.evaluate(() => window.__kindrelsSlice?.world());
  expect(world?.activeRegion).toBe('tidewater');
  expect(world?.regions.tidewater).toMatchObject({ status: 'active', completedAtEntry: 0, band: bandFor(0) });

  await walkTo(page, 35, 11);
  await expect.poll(() => pos(page), SLOW).toMatchObject({ areaId: 'cradlewater', x: 1, y: 11 });
  // The way back is shut while the expedition runs (the expedition lock).
  await page.keyboard.down('ArrowLeft');
  await expect(box(page)).toHaveCount(1, SLOW);
  await page.keyboard.up('ArrowLeft');
  await readDialogue(page, /expedition/);
  expect(await pos(page)).toMatchObject({ areaId: 'cradlewater', x: 1, y: 11 });
  expect(errors).toEqual([]);
});

test('every Tidewater area starts and renders with no page errors', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'the teleport check runs once, on desktop');
  test.setTimeout(300_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  for (const id of TIDEWATER_ALL_AREAS) {
    await page.goto(`/?scene=slice&quiet=1&area=${id}`);
    await page.waitForFunction(
      (want) => window.__kindrelsWorld?.state().areaId === want && !!window.__kindrelsSlice,
      id,
      { timeout: 30_000 },
    );
    await page.waitForTimeout(200);
    expect((await pos(page)).areaId, id).toBe(id);
    expect(await page.locator('canvas').count(), id).toBeGreaterThan(0);
  }
  expect(errors).toEqual([]);
});

test('a mending house: in through the door, the healer heals and sets the respawn, out again', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // The real game (the town's healer is a region trigger), started on Cradlewater's square.
  await page.goto('/?test=1&speed=0&seed=7&partner=brimbub&start=cradlewater,5,8');
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  // The region intro may play on arrival; read it away.
  await closeDialogue(page);
  await expect.poll(() => page.evaluate(() => window.__kindrelsPlay?.state().busy), SLOW).toBe(false);
  await closeDialogue(page);
  // The red-roofed house's door is straight north; walking into it enters the house.
  await walkTo(page, 5, 8);
  await hold(page, 'up', { areaId: MENDING_HOUSE.id });
  expect((await pos(page)).areaId).toBe(MENDING_HOUSE.id);
  // Up to the counter, facing the healer across it.
  await walkTo(page, 6, 5);
  await face(page, 'up');
  await page.keyboard.press('Enter');
  // Read every box to the end (the text types out; Enter shows the rest, then moves on).
  const said: string[] = [];
  for (let i = 0; i < 120; i++) {
    const n = await box(page).count();
    const busy = await page.evaluate(() => window.__kindrelsPlay?.state().busy);
    if (n === 0 && !busy && said.length > 0) break;
    if (n > 0) {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(200);
      said.push(
        (await box(page)
          .first()
          .textContent()
          .catch(() => '')) ?? '',
      );
      await page.keyboard.press('Enter');
    }
    await page.waitForTimeout(150);
  }
  expect(said.join(' ')).toMatch(/mending house/);
  expect(said.join(' ')).toMatch(/wake up here/);
  await expect
    .poll(() => page.evaluate(() => window.__kindrelsPlay?.state().respawn), SLOW)
    .toBe(MENDING_HOUSE.id);
  // Back out through the door, onto the step in front of it.
  await expect.poll(() => page.evaluate(() => window.__kindrelsPlay?.state().busy), SLOW).toBe(false);
  await walkTo(page, 6, 9);
  await expect.poll(async () => (await pos(page)).areaId, SLOW).toBe('cradlewater');
  expect(await pos(page)).toMatchObject({ x: 5, y: 7 });
  expect(errors).toEqual([]);
});
