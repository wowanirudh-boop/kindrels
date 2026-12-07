/**
 * Creature-art runtime in the browser (T11 acceptance). Builds the probe page
 * (src/game/art/kindrel/check) on its own and serves it, since the app does not boot the art
 * runtime yet. Timings are reported (CI machines vary); sizes, stuck clips and errors gate.
 * Strict local timing gates: node src/game/art/kindrel/kindrel.e2e.mjs.
 */
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize, relative } from 'node:path';
import { expect, test } from '@playwright/test';
import { buildProbe } from '../../../tools/budget/probe.mjs';

const XL_TARGET_PX = 182;
const XL_TOLERANCE_PX = 5;
/** Rig outline at xl: 1.9% of 182 px, capped at 3.5 px (style v3). */
const OUTLINE_PX = 3.5;
/** Reported targets (not gated in CI). */
const BAKE_TARGET_MS = 250;
const CLIP_TARGET_MS = 900;
/** A clip that has not resolved by now is stuck (gated). */
const CLIP_STUCK_MS = 3000;

interface CheckApi {
  ready(): Promise<void>;
  forms(): string[];
  bake(ids: string[], lod: string): Promise<{ ms: number; pages: number }>;
  clips(id: string): Promise<Record<string, number>>;
  foe(id: string): Promise<{ expected: number; painted: number }>;
}
type CheckWindow = { __kindrelCheck: CheckApi };

async function serveProbe(): Promise<{ url: string; close: () => void }> {
  const out = mkdtempSync(join(tmpdir(), 'kindrels-art-e2e-'));
  const html: string = await buildProbe(out);
  const page0 = `/${relative(out, html).replaceAll('\\', '/')}`;
  const types: Record<string, string> = { '.js': 'text/javascript', '.html': 'text/html' };
  const server: Server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)).replace(
      /^(\.\.[/\\])+/,
      '',
    );
    try {
      const file = join(out, path);
      res.setHeader('content-type', types[extname(file)] ?? 'application/octet-stream');
      res.end(readFileSync(file));
    } catch {
      res.statusCode = 404;
      res.end();
    }
  });
  await new Promise<void>((r) => server.listen(0, r));
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  return {
    url: `http://localhost:${port}${page0}`,
    close: () => {
      server.close();
      rmSync(out, { recursive: true, force: true });
    },
  };
}

const W = () => (window as unknown as CheckWindow).__kindrelCheck;

test('creature art: bakes lazily, plays every clip, shows an xl foe at 182 ± 5 px on 720 px', async ({
  page,
  browserName,
}, info) => {
  test.skip(browserName !== 'chromium' || info.project.name !== 'desktop', 'desktop Chromium only');
  test.setTimeout(180_000);
  const probe = await serveProbe();
  try {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(probe.url);
    await page.waitForFunction(() => (window as unknown as CheckWindow).__kindrelCheck !== undefined);
    await page.evaluate(`(${W})().ready()`);
    const forms = (await page.evaluate(`(${W})().forms()`)) as string[];
    expect(forms.length).toBeGreaterThan(0);
    const note = (type: string, description: string) => {
      info.annotations.push({ type, description });
      console.log(`${type}: ${description}`);
    };

    const rig = (await page.evaluate(`(${W})().bake(${JSON.stringify(forms)}, 'rig')`)) as { ms: number };
    note(
      'timing',
      `ensureFormArt(${forms.length} forms, rig): ${rig.ms.toFixed(1)} ms (target < ${BAKE_TARGET_MS} ms)`,
    );

    const clips = (await page.evaluate(`(${W})().clips('spirewhal')`)) as Record<string, number>;
    const worst = Math.max(...Object.values(clips));
    note(
      'timing',
      `slowest of ${Object.keys(clips).length} clips resolved in ${worst.toFixed(0)} ms (target ≤ ${CLIP_TARGET_MS} ms)`,
    );
    expect(Object.keys(clips)).toHaveLength(10);
    expect(worst).toBeLessThan(CLIP_STUCK_MS);

    for (const id of ['spirewhal', 'vaultmanta']) {
      const r = (await page.evaluate(`(${W})().foe(${JSON.stringify(id)})`)) as { painted: number };
      const art = r.painted - 2 * OUTLINE_PX;
      note('size', `xl foe ${id}: art ${art} px, painted ${r.painted} px with the outline`);
      expect(Math.abs(art - XL_TARGET_PX)).toBeLessThanOrEqual(XL_TOLERANCE_PX);
    }
    expect(errors).toEqual([]);
  } finally {
    probe.close();
  }
});
