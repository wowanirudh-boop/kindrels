/**
 * Track A1: the music's CPU cost. The overworld frame-rate loop (as in world/world.spec.ts) is
 * run twice on the same page set-up, once silent and once with music playing (`&audio=1`, which
 * lifts the browser checks' default silence), on desktop and on the phone-portrait project.
 * The main-thread budget must hold with music on.
 */
import { expect, type Page, test } from '@playwright/test';

const MEASURE_MS = 4000;
/** The same per-frame main-thread budget as the world frame-rate gate. */
const MAX_CPU_P95_MS = 8;

async function loop(page: Page, query: string) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`/?scene=world-fixture&area=fx-big${query}`);
  await page.waitForFunction(() => !!window.__kindrelsWorld?.state().areaId, null, { timeout: 30_000 });
  // The first key press unlocks the audio port (and starts the area's theme when sound is on).
  await page.keyboard.press('Shift');
  await page.waitForTimeout(800);
  const playing = await page.evaluate(() => window.__kindrelsAudio?.playing() ?? null);
  await page.keyboard.down('Shift');
  const counting = page.evaluate(
    (ms) =>
      new Promise<number>((resolve) => {
        let n = 0;
        const t0 = performance.now();
        const tick = (t: number) => {
          n++;
          if (t - t0 < ms) requestAnimationFrame(tick);
          else resolve((n * 1000) / (t - t0));
        };
        requestAnimationFrame(tick);
      }),
    MEASURE_MS,
  );
  for (const key of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) {
    await page.keyboard.down(key);
    await page.waitForTimeout(MEASURE_MS / 4);
    await page.keyboard.up(key);
  }
  const fps = await counting;
  await page.keyboard.up('Shift');
  const cpu = await page.evaluate(() => window.__kindrelsWorld?.cpuMs() ?? []);
  const sched = await page.evaluate(() => window.__kindrelsAudio?.schedulerStats() ?? null);
  const recent = cpu.slice(-Math.round((fps * MEASURE_MS) / 1000)).sort((a, b) => a - b);
  const avg = recent.reduce((a, b) => a + b, 0) / Math.max(1, recent.length);
  const p95 = recent[Math.floor(recent.length * 0.95)] ?? 0;
  return { fps, avg, p95, playing, sched, errors };
}

test('music playing keeps the overworld inside its frame budget', async ({ page }, info) => {
  test.skip(
    !['desktop', 'phone-portrait'].includes(info.project.name),
    'measured on desktop and phone portrait',
  );
  test.setTimeout(90_000);
  const silent = await loop(page, '');
  const music = await loop(page, '&audio=1');
  const fmt = (r: typeof silent) =>
    `${r.fps.toFixed(1)} fps, ${r.avg.toFixed(2)} ms avg, ${r.p95.toFixed(2)} ms p95`;
  const s = music.sched;
  const schedText = s
    ? `scheduler ${s.ticks} ticks, ${(s.busyMs / Math.max(1, s.ticks)).toFixed(3)} ms avg, ${s.maxMs.toFixed(2)} ms max`
    : 'scheduler not running';
  const summary = `silent: ${fmt(silent)}; music (${music.playing}): ${fmt(music)}; ${schedText}`;
  info.annotations.push({ type: 'audio cpu', description: summary });
  console.log(`[${info.project.name}] ${summary}`);

  // Silent by default under automation; playing for real with `&audio=1`.
  expect(silent.playing).toBeNull();
  expect(music.playing).toMatch(/^(town|route)-|^campus$/);
  expect(music.p95).toBeLessThan(MAX_CPU_P95_MS);
  // The scheduler runs every 50 ms off the frame loop; each tick must stay far under a frame.
  expect(s?.ticks).toBeGreaterThan(20);
  expect(s && s.busyMs / s.ticks).toBeLessThan(1);
  expect([...silent.errors, ...music.errors]).toEqual([]);
});

test('the music scheduler costs little main-thread time per second during a battle theme', async ({
  page,
}, info) => {
  test.skip(
    !['desktop', 'phone-portrait'].includes(info.project.name),
    'measured on desktop and phone portrait',
  );
  await page.goto('/?test=1&audio=1');
  // The port exists before the opening requests its theme, which would replace the battle music.
  await page.waitForFunction(() => window.__kindrelsAudio?.theme() === 'title');
  await page.keyboard.press('Shift');
  await page.evaluate(() => window.__kindrelsAudio?.play('battle-wild'));
  await expect.poll(() => page.evaluate(() => window.__kindrelsAudio?.playing())).toBe('battle-wild');
  const before = await page.evaluate(() => ({
    s: window.__kindrelsAudio?.schedulerStats(),
    t: performance.now(),
  }));
  await page.waitForTimeout(5000);
  const after = await page.evaluate(() => ({
    s: window.__kindrelsAudio?.schedulerStats(),
    t: performance.now(),
  }));
  const secs = (after.t - before.t) / 1000;
  const busy = (after.s?.busyMs ?? 0) - (before.s?.busyMs ?? 0);
  const ticks = (after.s?.ticks ?? 0) - (before.s?.ticks ?? 0);
  const perSecond = busy / secs;
  const summary = `battle-wild: ${perSecond.toFixed(2)} ms of scheduler time per second (${ticks} ticks, ${(busy / Math.max(1, ticks)).toFixed(3)} ms each, max so far ${after.s?.maxMs.toFixed(2)} ms)`;
  info.annotations.push({ type: 'audio scheduler', description: summary });
  console.log(`[${info.project.name}] ${summary}`);
  expect(ticks).toBeGreaterThan(50);
  // Under 1% of the main thread.
  expect(perSecond).toBeLessThan(10);
});
