// Bundle analysis for the budgets (architecture-tooling §3.6): which files a page loads at boot,
// their gzipped sizes, and whether any family art reached the initial chunk.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

export const BUDGETS = {
  /** Initial transfer: HTML, JS, CSS and fonts, gzip. */
  initialGzip: 1.2 * 1024 * 1024,
  /** Any lazy chunk, gzip. */
  lazyChunkGzip: 150 * 1024,
  /** The eager form-art manifest for 800 forms, gzip (CD-2). */
  manifestGzip: 40 * 1024,
};

const gz = (buf) => gzipSync(buf, { level: 9 }).length;

/** Every file under a directory, relative paths. */
function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

/** Static imports of an ES module chunk (not dynamic `import()`). */
export function staticImports(code) {
  const out = new Set();
  const re = /(?:^|[;\n}])\s*(?:import|export)\s*(?:[\w$*{}\s,]+?\s*from\s*)?["']([^"']+)["']/g;
  for (const m of code.matchAll(re)) out.add(m[1]);
  return [...out];
}

/** Dynamic imports of a chunk. */
export function dynamicImports(code) {
  return [...code.matchAll(/import\(\s*["']([^"']+)["']\s*\)/g)].map((m) => m[1]);
}

/**
 * Hook strings of every family art module: each FormArt's one-line hook survives minification as
 * a string literal, so it marks where that form's art ended up.
 */
export function artSignatures(root) {
  const dir = join(root, 'content/families');
  const sigs = [];
  for (const fam of readdirSync(dir)) {
    const file = join(dir, fam, 'art.ts');
    let src;
    try {
      src = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    // Hooks repeated in eager data (the family brief) would be false positives.
    let others = '';
    for (const n of readdirSync(join(dir, fam)))
      if (n !== 'art.ts') others += readFileSync(join(dir, fam, n), 'utf8');
    for (const m of src.matchAll(/\bhook:\s*(['"])((?:\\.|(?!\1).)+)\1/g)) {
      const hook = m[2].replace(/\\(.)/g, '$1');
      if (!others.includes(hook)) sigs.push({ family: fam, hook });
    }
  }
  return sigs;
}

/** Analyses a built page: the boot closure of its HTML and every other chunk. */
export function analysePage(outDir, htmlFile, root) {
  const html = readFileSync(htmlFile, 'utf8');
  const base = dirname(htmlFile);
  const initial = new Set([htmlFile]);
  const queue = [];
  for (const m of html.matchAll(/<(?:script[^>]*\ssrc|link[^>]*\shref)="([^"]+)"/g)) {
    if (/^https?:/.test(m[1])) continue;
    queue.push(resolve(base, m[1]));
  }
  while (queue.length) {
    const f = queue.pop();
    if (initial.has(f)) continue;
    initial.add(f);
    if (f.endsWith('.js'))
      for (const s of staticImports(readFileSync(f, 'utf8'))) queue.push(resolve(dirname(f), s));
    if (f.endsWith('.css'))
      for (const m of readFileSync(f, 'utf8').matchAll(/url\(([^)]+)\)/g)) {
        const u = m[1].replace(/["']/g, '');
        // Fonts: only the Latin subsets are fetched for English text.
        if (/\.woff2$/.test(u) && /latin-\d|latin-wght|-latin-[0-9]/.test(u) && !/ext/.test(u))
          queue.push(resolve(dirname(f), u));
      }
  }
  const files = walk(outDir).filter((f) => /\.(js|css|html|woff2?)$/.test(f));
  const row = (f) => {
    const buf = readFileSync(f);
    return { file: relative(outDir, f), raw: buf.length, gzip: gz(buf), initial: initial.has(f) };
  };
  const rows = files.map(row);
  const sigs = artSignatures(root);
  const jsText = new Map(
    files.filter((f) => f.endsWith('.js')).map((f) => [relative(outDir, f), readFileSync(f, 'utf8')]),
  );
  const artIn = new Map();
  for (const s of sigs) {
    const lit = JSON.stringify(s.hook).slice(1, -1);
    for (const [f, code] of jsText)
      if (code.includes(s.hook) || code.includes(lit)) artIn.set(s.hook, [...(artIn.get(s.hook) ?? []), f]);
  }
  const initialFiles = new Set(rows.filter((r) => r.initial).map((r) => r.file));
  const artInInitial = sigs.filter((s) => (artIn.get(s.hook) ?? []).some((f) => initialFiles.has(f)));
  const artFound = sigs.filter((s) => artIn.has(s.hook)).length;
  return {
    rows,
    initialGzip: rows.filter((r) => r.initial).reduce((t, r) => t + r.gzip, 0),
    largestLazy: rows.filter((r) => !r.initial && r.file.endsWith('.js')).sort((a, b) => b.gzip - a.gzip)[0],
    artSignatures: sigs.length,
    artFound,
    artInInitial,
  };
}

export const kb = (n) => `${(n / 1024).toFixed(1)} KB`;

/**
 * Exact module placement from the probe build's chunk map: the boot closure (entry chunks and their
 * static imports) must hold no family art module, and every family art module must be in a lazy chunk.
 */
export function artPlacement(outDir) {
  const chunks = JSON.parse(readFileSync(join(outDir, 'chunks.json'), 'utf8'));
  const boot = new Set();
  const queue = Object.keys(chunks).filter((f) => chunks[f].isEntry);
  while (queue.length) {
    const f = queue.pop();
    if (boot.has(f) || !chunks[f]) continue;
    boot.add(f);
    queue.push(...chunks[f].imports);
  }
  const art = /^content\/families\/[^/]+\/art\.ts$/;
  const inBoot = [];
  const lazy = [];
  for (const [f, c] of Object.entries(chunks))
    for (const m of c.modules) if (art.test(m)) (boot.has(f) ? inBoot : lazy).push(m);
  const manifestInBoot = [...boot].some((f) =>
    chunks[f].modules.includes('src/game/art/bake/manifest.generated.ts'),
  );
  // Rendered bytes in the boot chunks per source area, for the report.
  const areas = {};
  for (const f of boot)
    for (const [m, n] of Object.entries(chunks[f].sizes ?? {})) {
      const nm = m.lastIndexOf('node_modules/');
      const area =
        nm >= 0
          ? m.slice(nm).split('/').slice(0, 2).join('/')
          : m
              .split('/')
              .slice(0, m.startsWith('content/families') ? 2 : 3)
              .join('/');
      areas[area] = (areas[area] ?? 0) + n;
    }
  return { bootChunks: [...boot], artInBoot: inBoot, artLazy: lazy, manifestInBoot, areas };
}
