/**
 * Overworld browser checks (track T6, world-regions draft §3.1):
 *  1. A held Run (Shift + Right) carries across a seam, a door and a gate at run speed, each
 *     step starting exactly when the previous one ends.
 *  2. The 120 × 120 fixture area holds 60 frames per second while the player runs through it.
 */
import { expect, type Page, test } from '@playwright/test';

const RUN_STEP_MS = 125;
const MIN_FPS = 58;
const MEASURE_MS = 6000;
/** Main-thread budget per frame at 60 fps, with room for everything that is not the world yet. */
const MAX_CPU_P95_MS = 8;

async function openWorld(page: Page, query = ''): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`/?scene=world-fixture${query}`);
  await page.waitForFunction(() => !!window.__kindrelsWorld?.state().areaId, null, { timeout: 30_000 });
  return errors;
}

test('a held Run carries across a seam, a door and a gate', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = await openWorld(page);
  await page.keyboard.down('Shift');
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(
    () => {
      const s = window.__kindrelsWorld?.state();
      return s?.areaId === 'fx-hub-yard' && s.x === 22 && !s.moving;
    },
    null,
    { timeout: 45_000 },
  );
  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('Shift');

  const { steps, changes } = await page.evaluate(() => ({
    steps: window.__kindrelsWorld?.steps() ?? [],
    changes: window.__kindrelsWorld?.changes() ?? [],
  }));
  expect(changes.map((c) => `${c.via}:${c.to}`)).toEqual([
    'seam:fx-lane',
    'warp:fx-gatehouse',
    'gate:fx-hub-yard',
  ]);
  expect(steps.length).toBeGreaterThan(70);
  expect(steps.filter((s) => s.mode !== 'run' || s.durationMs !== RUN_STEP_MS)).toEqual([]);
  for (let i = 1; i < steps.length; i++) {
    const prev = steps[i - 1];
    const cur = steps[i];
    if (prev && cur) expect(Math.abs(cur.atMs - prev.atMs - prev.durationMs)).toBeLessThan(0.01);
  }
  for (const c of changes) expect(steps.find((s) => s.atMs >= c.atMs && s.areaId === c.to)?.mode).toBe('run');
  expect(errors).toEqual([]);
});

test.describe('frame rate on the 120 × 120 area', () => {
  // The 480 × 270 logical view at zoom 2. Measured once, on the desktop project.
  test.use({ viewport: { width: 960, height: 540 } });

  test('runs a loop at 60 fps', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'measured once, on desktop');
    test.setTimeout(90_000);
    const errors = await openWorld(page, '&area=fx-big');
    await page.waitForTimeout(1000);
    await page.keyboard.down('Shift');
    const counting = page.evaluate(
      (ms) =>
        new Promise<number[]>((resolve) => {
          const times: number[] = [];
          const t0 = performance.now();
          const tick = (t: number) => {
            times.push(t);
            if (t - t0 < ms) requestAnimationFrame(tick);
            else resolve(times);
          };
          requestAnimationFrame(tick);
        }),
      MEASURE_MS,
    );
    // Paths run every 12 tiles from (6, 6): a loop right, down, left and up along them.
    for (const key of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) {
      await page.keyboard.down(key);
      await page.waitForTimeout(MEASURE_MS / 4);
      await page.keyboard.up(key);
    }
    const times = await counting;
    await page.keyboard.up('Shift');
    const { cpu, steps } = await page.evaluate(() => ({
      cpu: window.__kindrelsWorld?.cpuMs() ?? [],
      steps: window.__kindrelsWorld?.steps().length ?? 0,
    }));

    const first = times[0] ?? 0;
    const last = times[times.length - 1] ?? 0;
    const fps = ((times.length - 1) * 1000) / Math.max(1, last - first);
    const recent = [...cpu.slice(-(times.length - 1))].sort((a, b) => a - b);
    const cpuAvg = recent.reduce((a, b) => a + b, 0) / Math.max(1, recent.length);
    const cpuP95 = recent[Math.floor(recent.length * 0.95)] ?? 0;
    const summary = `${fps.toFixed(1)} fps; main-thread work ${cpuAvg.toFixed(2)} ms average, ${cpuP95.toFixed(2)} ms p95`;
    info.annotations.push({ type: 'fx-big 960x540', description: summary });
    console.log(`fx-big (120 × 120) at 960 × 540: ${summary}`);

    // The player moved (a slow software renderer gives fewer, longer frames, so few steps).
    expect(steps).toBeGreaterThan(5);
    expect(cpuP95).toBeLessThan(MAX_CPU_P95_MS);
    // CI runners draw in software on shared CPUs, so the frame rate itself is asserted only
    // locally (or with KINDRELS_STRICT_FPS=1); the main-thread budget above is asserted everywhere.
    if (!process.env.CI || process.env.KINDRELS_STRICT_FPS) expect(fps).toBeGreaterThanOrEqual(MIN_FPS);
    expect(errors).toEqual([]);
  });
});
