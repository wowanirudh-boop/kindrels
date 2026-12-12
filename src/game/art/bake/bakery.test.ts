import { describe, expect, it } from 'vitest';
import { ART_MODULE_LOADERS } from '../../../../content';
import type { ArtLod, FormArt } from '../../../contracts/art';
import { type FormId, formId } from '../../../contracts/ids';
import { formArtToSvg, OUTLINE_PX } from '../../../engine/art-render';
import { allocKey } from './atlas';
import { ArtLibrary, type ArtSink, FormArtBakery, UnknownFormError } from './bakery';
import { gameArtManifest } from './library';
import { buildRigSheet, splitFormSvg, topLevelElements } from './rig';

const manifest = gameArtManifest();
const ALL = [...manifest.forms.keys()];

function fakeSink() {
  const pages = new Map<string, Map<string, [number, number, number, number]>>();
  const log: string[] = [];
  const sink: ArtSink = {
    createPage: (k) => {
      pages.set(k, new Map());
      log.push(`create ${k}`);
    },
    draw: () => undefined,
    addFrame: (k, f, x, y, w, h) => pages.get(k)?.set(f, [x, y, w, h]),
    refresh: (k) => log.push(`refresh ${k}`),
    destroyPage: (k) => {
      pages.delete(k);
      log.push(`destroy ${k}`);
    },
  };
  return { sink, pages, log };
}

function bakery(budget = 7, loaders = ART_MODULE_LOADERS, pageSize = 2048) {
  const f = fakeSink();
  let rasterised = 0;
  const b = new FormArtBakery({
    library: new ArtLibrary(manifest, loaders),
    sink: f.sink,
    rasterize: async (_svg, w, h) => {
      rasterised++;
      return { width: w, height: h } as unknown as CanvasImageSource;
    },
    atlas: { pageSize, budgets: { icon: 1, detail: budget } },
  });
  return { b, ...f, count: () => rasterised };
}

async function allArts(): Promise<FormArt[]> {
  const lib = new ArtLibrary(manifest, ART_MODULE_LOADERS);
  await lib.load(ALL);
  return ALL.map((id) => lib.art(id) as FormArt);
}

describe('rig layers', () => {
  it('finds the top-level elements of markup', () => {
    const s = '<svg><g a="1"><path/></g><defs><mask id="m"><g/></mask></defs><circle r="1"/></svg>';
    expect(topLevelElements(s, 5, s.length - 6).map(([a, b]) => s.slice(a, b))).toEqual([
      '<g a="1"><path/></g>',
      '<defs><mask id="m"><g/></mask></defs>',
      '<circle r="1"/>',
    ]);
  });

  it('splits every pilot form into one layer per piece plus the eyes, losing no markup', async () => {
    for (const art of await allArts()) {
      const svg = formArtToSvg(art, 'rig', OUTLINE_PX.rig);
      const { defs, groups } = splitFormSvg(svg);
      const sheet = buildRigSheet(art);
      const L = sheet.layout;
      expect(L.layers).toHaveLength(art.pieces.length + (art.eyes.at.length ? 1 : 0));
      expect(groups).toHaveLength(L.layers.length);
      const markup = sheet.svg(1);
      for (const g of groups) expect(markup).toContain(g);
      for (const [id] of defs) expect(markup).toContain(`id="${id}"`);
      // Layers sit inside the frame and on the sheet.
      for (const l of L.layers) {
        expect(l.w).toBeGreaterThan(0);
        expect(l.x).toBeGreaterThan(-1);
        expect(l.y).toBeGreaterThan(-1);
        expect(l.x + l.w).toBeLessThan(L.frameW + 6);
        expect(l.y + l.h).toBeLessThan(L.frameH + 6);
        expect(l.sx + l.w).toBeLessThanOrEqual(L.sheetW);
        expect(l.sy + l.h).toBeLessThanOrEqual(L.sheetH);
      }
      // The art height in the frame is the class display height × scale.
      expect(L.artH).toBeCloseTo((manifest.forms.get(art.formId)?.bbox[1] ?? 0) * L.pxPerUnit, -1);
      expect(L.ground[1]).toBeGreaterThan(L.frameH * 0.5);
    }
  }, 60_000); // Walks the whole catalog; over 5 s on a loaded CI runner.
});

describe('bakery', () => {
  it('bakes every pilot form at every level of detail with one raster each', async () => {
    const { b, pages, count } = bakery();
    for (const lod of ['icon', 'card', 'rig'] as ArtLod[]) await b.ensure(ALL, lod);
    expect(count()).toBe(ALL.length * 3);
    for (const id of ALL) {
      const rig = b.get(id, 'rig');
      expect(rig?.rig?.layers.length).toBe(rig?.frames.length);
      for (const f of rig?.frames ?? []) expect(pages.get(rig?.pageKey as string)?.has(f)).toBe(true);
      expect(pages.get(b.get(id, 'icon')?.pageKey as string)?.has(allocKey(id, 'icon'))).toBe(true);
    }
    // Baking again costs nothing.
    await b.ensure(ALL, 'rig');
    expect(count()).toBe(ALL.length * 3);
  }, 60_000); // every catalog form at three levels of detail

  it('shares one bake between concurrent requests', async () => {
    const { b, count } = bakery();
    const id = ALL[0] as FormId;
    await Promise.all([b.ensure([id], 'card'), b.ensure([id, id], 'card')]);
    expect(count()).toBe(1);
  });

  it('refreshes each touched page once per batch', async () => {
    const { b, log } = bakery();
    await b.ensure(ALL, 'icon');
    // The complete v0.83 roster exceeds one 2048 px sheet of 64 px icons.
    expect(log.filter((l) => l.startsWith('refresh'))).toEqual([
      'refresh kindrel-art-1',
      'refresh kindrel-art-2',
    ]);
  });

  it('evicts unpinned pages under a tight budget but keeps pinned forms baked', async () => {
    const { b, log } = bakery(2, ART_MODULE_LOADERS, 640);
    const pinned = ALL[0] as FormId;
    await b.ensure([pinned], 'rig');
    b.pin(pinned);
    // Fill a page with cards until a new page is needed: the pinned page must survive.
    for (const id of ALL.slice(1)) await b.ensure([id], 'card');
    for (let i = 0; i < 3; i++) for (const id of ALL.slice(1)) await b.ensure([id], 'rig');
    expect(b.get(pinned, 'rig')).toBeDefined();
    expect(log.some((l) => l.startsWith('destroy'))).toBe(true);
    b.unpin(pinned);
  }, 60_000); // Walks the whole catalog; over 5 s on a loaded CI runner.

  it('rejects unknown forms and missing modules', async () => {
    const { b } = bakery();
    await expect(b.ensure([formId('no-such-form')], 'icon')).rejects.toBeInstanceOf(UnknownFormError);
    const { b: b2 } = bakery(7, {});
    await expect(b2.ensure([ALL[0] as FormId], 'icon')).rejects.toThrow(/no art module/);
  });

  it('loads each family module once', async () => {
    let loads = 0;
    const counted = Object.fromEntries(
      Object.entries(ART_MODULE_LOADERS).map(([k, load]) => [
        k,
        () => {
          loads++;
          return load();
        },
      ]),
    );
    const { b } = bakery(7, counted);
    await Promise.all([b.ensure(ALL, 'icon'), b.library.load(ALL)]);
    await b.ensure(ALL, 'card');
    expect(loads).toBe(manifest.modules.size);
  });
});
