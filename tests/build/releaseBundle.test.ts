import { build } from 'vite';
import { expect, test } from 'vitest';

/** Every global the test hooks install on `window`, plus the URL flag that turns them on. */
const HOOK_MARKERS = [
  '__kindrels',
  '__kindrelsWorld',
  '__kindrelsWorldSystems',
  '__kindrelsSlice',
  '__battle',
];

async function bundleText(mode: string): Promise<string> {
  const out = await build({
    mode,
    logLevel: 'silent',
    build: { write: false, minify: false, reportCompressedSize: false },
  });
  const results = Array.isArray(out) ? out : [out];
  const chunks = results.flatMap((r) => ('output' in r ? r.output : []));
  return chunks.map((c) => (c.type === 'chunk' ? c.code : '')).join('\n');
}

test('the release bundle has no test API, the browser-check bundle does', async () => {
  const release = await bundleText('production');
  for (const marker of HOOK_MARKERS) expect(release, marker).not.toContain(marker);
  const e2e = await bundleText('e2e');
  for (const marker of HOOK_MARKERS) expect(e2e, marker).toContain(marker);
}, 240_000);
