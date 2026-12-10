#!/usr/bin/env node
/**
 * Scans `public/sprites/*.webp` and regenerates `src/game/art/rasterSprites.generated.ts`
 * with `[width, height]` per formId (GDD v0.80).
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SPRITES_DIR = path.join(ROOT, 'public', 'sprites');
const OUT_FILE = path.join(ROOT, 'src', 'game', 'art', 'rasterSprites.generated.ts');

/** Reads width and height from a WebP buffer (VP8X, VP8L, or VP8). */
function webpSize(buf) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('Not a WebP file');
  }
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X') {
    const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return [w, h];
  }
  if (chunk === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    const w = (bits & 0x3fff) + 1;
    const h = ((bits >> 14) & 0x3fff) + 1;
    return [w, h];
  }
  if (chunk === 'VP8 ') {
    const w = buf.readUInt16LE(26) & 0x3fff;
    const h = buf.readUInt16LE(28) & 0x3fff;
    return [w, h];
  }
  throw new Error(`Unsupported WebP chunk: ${chunk}`);
}

const entries = [];
if (fs.existsSync(SPRITES_DIR)) {
  for (const name of fs.readdirSync(SPRITES_DIR).sort()) {
    if (!name.endsWith('.webp')) continue;
    const formId = name.slice(0, -5);
    try {
      const [w, h] = webpSize(fs.readFileSync(path.join(SPRITES_DIR, name)));
      entries.push([formId, w, h]);
    } catch {
      // Skip files currently being written by a concurrent slicer worker
    }
  }
}

const fmtKey = (id) => (/^[a-zA-Z_$][\w$]*$/.test(id) ? id : `'${id}'`);

const lines = [
  '/**',
  ' * Generated index of pre-rendered WebP creature sprites (GDD v0.80).',
  ' * Updated automatically by `tools/sprite-gen/index.mjs`: maps formId -> [width, height] in px.',
  ' */',
  'export const RASTER_SPRITES: Readonly<Record<string, readonly [number, number]>> = {',
  ...entries.map(([id, w, h]) => `  ${fmtKey(id)}: [${w}, ${h}],`),
  '};',
  '',
];

fs.writeFileSync(OUT_FILE, lines.join('\n'), 'utf8');
console.log(`Updated ${path.relative(ROOT, OUT_FILE)} with ${entries.length} raster sprites.`);
