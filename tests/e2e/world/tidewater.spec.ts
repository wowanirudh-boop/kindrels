/**
 * The Tidewater slice in the browser (track T21; world-regions track R-pilot):
 *  1. The east gate is closed until the travel desk books the expedition; then it leads into
 *     Stiltmoor.
 *  2. The R-pilot walk: from the hub through the travel desk and the gate into Stiltmoor (the
 *     Reed Skiff), Glasswater Flats, Rootwater Mangrove (the Glow Lantern), the drowned
 *     catacombs in the dark, and up to the hall door and into the hall.
 *  3. Walking through the flats' saltgrass with a fixed seed starts the expected wild battle.
 *
 * Paths are planned here on the compiled areas with the same step rule the game uses, then
 * walked with the keyboard. `&quiet=1` turns wild encounters off for the walks.
 */
import { expect, type Page, test } from '@playwright/test';
import { AREA as CAMPUS } from '../../../content/hub/world/campus.area';
import { DESK_OPTIONS } from '../../../content/hub/world/scripts';
import { TIDEWATER_HABITATS } from '../../../content/regions/tidewater/habitats/slice';
import { TIDEWATER_REGION } from '../../../content/regions/tidewater/region';
import { AREA as CATACOMBS } from '../../../content/regions/tidewater/world/drowned-catacombs.area';
import { AREA as FLATS } from '../../../content/regions/tidewater/world/glasswater-flats.area';
import { AREA as MANGROVE } from '../../../content/regions/tidewater/world/rootwater-mangrove.area';
import { AREA as STILTMOOR } from '../../../content/regions/tidewater/world/stiltmoor.area';
import { AREA as HALL } from '../../../content/regions/tidewater/world/stiltmoor-hall.area';
import type { AreaSource } from '../../../src/contracts/area';
import { bandFor } from '../../../src/contracts/bands';
import type { HabitatId } from '../../../src/contracts/ids';
import type { Capability, HabitatDef } from '../../../src/contracts/world';
import { createRng } from '../../../src/engine/rng';
import { EncounterTracker, periodAt } from '../../../src/engine/world/encounters';
import {
  type CompiledArea,
  compileAreaOrThrow,
  DIRECTIONS,
  type Direction,
  gateAt,
  tryStep,
  warpAt,
} from '../../../src/engine/world/format';

const SOURCES: readonly AreaSource[] = [CAMPUS, STILTMOOR, FLATS, MANGROVE, CATACOMBS, HALL];
const AREAS = new Map(SOURCES.map((s) => [s.id, compileAreaOrThrow(s)]));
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

/** Walks off the edge of the area into its seam neighbour. */
const cross = (page: Page, dir: Direction, to: string) => hold(page, dir, { areaId: to });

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
  await expect(box(page)).toHaveText(/east gate opens once the travel desk/, SLOW);
  await page.keyboard.up('ArrowRight');
  await readDialogue(page, /east gate/);
  expect(await pos(page)).toMatchObject({ areaId: 'campus', x: 34, y: 11 });

  await bookExpedition(page);
  const world = await page.evaluate(() => window.__kindrelsSlice?.world());
  expect(world?.activeRegion).toBe('tidewater');
  expect(world?.regions.tidewater).toMatchObject({ status: 'active', completedAtEntry: 0, band: bandFor(0) });

  await walkTo(page, 35, 11);
  await expect.poll(() => pos(page), SLOW).toMatchObject({ areaId: 'stiltmoor', x: 1, y: 15 });
  // The way back is shut while the expedition runs (the expedition lock).
  await page.keyboard.down('ArrowLeft');
  await expect(box(page)).toHaveCount(1, SLOW);
  await page.keyboard.up('ArrowLeft');
  await readDialogue(page, /expedition/);
  expect(await pos(page)).toMatchObject({ areaId: 'stiltmoor', x: 1, y: 15 });
  expect(errors).toEqual([]);
});

test('R-pilot: from the hub through every slice area to the hall', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'the long walk runs once, on desktop');
  test.setTimeout(900_000);
  const errors = await open(page, '&quiet=1');

  await bookExpedition(page);
  await walkTo(page, 35, 11); // the east gate
  await expect.poll(() => pos(page), SLOW).toMatchObject({ areaId: 'stiltmoor', x: 1, y: 15 });

  // Stiltmoor: the Reed Skiff from the boatwright's rack.
  await walkTo(page, 10, 17);
  await face(page, 'down');
  await page.keyboard.press('Enter');
  await readDialogue(page, /Found Reed Skiff\./);
  expect(await page.evaluate(() => window.__kindrelsSlice?.items()['reed-skiff'])).toBe(1);

  // East along the boardwalk into the flats, then paddle up the channel into the mangrove.
  await walkTo(page, 43, 15);
  await cross(page, 'right', 'glasswater-flats');
  await walkTo(page, 23, 0);
  await cross(page, 'up', 'rootwater-mangrove');

  // The mangrove: the Glow Lantern lies on the path to the catacomb door.
  await walkTo(page, 37, 6);
  await expect.poll(() => page.evaluate(() => window.__kindrelsSlice?.items()['glow-lantern']), SLOW).toBe(1);
  await closeDialogue(page);
  await walkTo(page, 40, 5);
  await expect.poll(() => pos(page), SLOW).toMatchObject({ areaId: 'drowned-catacombs', x: 5, y: 14 });

  // The catacombs: dark galleries (the lantern) and a flooded stretch (the skiff), up the east stair.
  await walkTo(page, 36, 2);
  await expect.poll(() => pos(page), SLOW).toMatchObject({ areaId: 'stiltmoor', x: 36, y: 5 });

  // Stiltmoor's north quarter: the hall door, and in.
  await walkTo(page, 22, 5);
  await expect.poll(() => pos(page), SLOW).toMatchObject({ areaId: 'stiltmoor-hall', x: 8, y: 12 });

  const changes = await page.evaluate(() => window.__kindrelsWorld?.changes() ?? []);
  expect(changes.map((c) => `${c.via}:${c.to}`)).toEqual([
    'gate:stiltmoor',
    'seam:glasswater-flats',
    'seam:rootwater-mangrove',
    'warp:drowned-catacombs',
    'warp:stiltmoor',
    'warp:stiltmoor-hall',
  ]);
  const world = await page.evaluate(() => window.__kindrelsSlice?.world());
  expect(world?.regions.tidewater?.visitedAreas).toEqual([
    'stiltmoor',
    'glasswater-flats',
    'rootwater-mangrove',
    'drowned-catacombs',
    'stiltmoor-hall',
  ]);
  expect(errors).toEqual([]);
});

const CLOCK = { hour: 12, day: 0 };

/** The first encounter on a path, as the world systems roll it (the root stream from the seed, forked). */
function firstEncounter(a: CompiledArea, path: readonly { x: number; y: number }[], seed: number) {
  const rng = createRng(seed).fork('encounters');
  const tracker = new EncounterTracker();
  const habitats = new Map<HabitatId, HabitatDef>(TIDEWATER_HABITATS.map((h) => [h.id, h]));
  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    if (!p) continue;
    const ctx = {
      area: a,
      x: p.x,
      y: p.y,
      habitats,
      band: bandFor(0),
      period: periodAt(CLOCK.hour * 60),
      day: CLOCK.day,
      seed,
    };
    const enc = tracker.step(ctx, rng);
    if (enc) return { index: i, encounter: enc };
  }
  return null;
}

test('the flats saltgrass starts the expected wild battle with a fixed seed', async ({ page }) => {
  test.setTimeout(60_000);
  const flats = area('glasswater-flats');
  const path = Array.from({ length: 11 }, (_, i) => ({ x: 30 + i, y: 16 }));
  // The first seed (a fixed one) whose walk across the patch meets something.
  const SEED = Array.from({ length: 50 }, (_, i) => i).find((s) => firstEncounter(flats, path, s)) ?? -1;
  const expected = firstEncounter(flats, path, SEED);
  expect(expected).not.toBeNull();
  expect(expected?.encounter.habitatId).toBe('glasswater-saltgrass');
  expect(expected?.encounter.level).toBeGreaterThanOrEqual(3);
  expect(expected?.encounter.level).toBeLessThanOrEqual(6);

  const errors = await open(
    page,
    `&area=glasswater-flats&x=29&y=16&seed=${SEED}&hour=${CLOCK.hour}&day=${CLOCK.day}`,
  );
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => (window.__kindrelsWorldSystems?.battleRequests().length ?? 0) > 0, null, {
    timeout: 60_000,
  });
  const state = await pos(page);
  await page.keyboard.up('ArrowRight');
  const requests = await page.evaluate(() => window.__kindrelsWorldSystems?.battleRequests() ?? []);
  expect(requests).toHaveLength(1);
  expect(requests[0]).toEqual({
    kind: 'wild',
    format: 'singles',
    wild: expected?.encounter,
    rulesPreset: 'wild',
    environment: { weather: expected?.encounter.weather },
  });
  expect(state).toMatchObject({ areaId: 'glasswater-flats', x: 30 + (expected?.index ?? 0), y: 16 });
  expect(errors).toEqual([]);
});
