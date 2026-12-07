import { describe, expect, it } from 'vitest';
import { ART_MODULE_LOADERS } from '../../../../content';
import type { ClipId, FormArt, StatusLook } from '../../../contracts/art';
import { SIZE_TABLE } from '../../../engine/art-render';
import { ArtLibrary } from '../bake/bakery';
import { gameArtManifest } from '../bake/library';
import { buildRigSheet } from '../bake/rig';
import { COLOSSAL_DISPLAY_PX, displayHeightOf } from './display';
import { blinking, CLIP_MS, HIDING_CLIPS, IDLE, poseAt } from './pose';

const CLIPS = Object.keys(CLIP_MS) as ClipId[];
const LOOKS: StatusLook[] = ['none', 'poisoned', 'burned', 'frostbitten', 'asleep', 'paralyzed', 'confused'];

async function pilot(): Promise<FormArt[]> {
  const m = gameArtManifest();
  const lib = new ArtLibrary(m, ART_MODULE_LOADERS);
  await lib.load(m.forms.keys());
  return [...m.forms.keys()].map((id) => lib.art(id) as FormArt);
}

describe('display sizes', () => {
  it('follows 88 × 1.2^k px at the 720 px reference', () => {
    const e = { bbox: [200, 220] as [number, number], scale: 1 };
    expect(displayHeightOf({ ...e, cls: 'xl' }, 'singles')).toBe(SIZE_TABLE.xl.displayPx);
    expect(Math.abs(SIZE_TABLE.xl.displayPx - 182)).toBeLessThanOrEqual(1);
    expect(displayHeightOf({ ...e, cls: 'm' }, 'singles')).toBe(127);
    expect(displayHeightOf({ ...e, cls: 'm' }, 'doubles')).toBeCloseTo(127 * 0.85);
    expect(displayHeightOf({ ...e, cls: 'xs', scale: 1.1 }, 'singles', 1080)).toBeCloseTo(88 * 1.1 * 1.5);
    expect(displayHeightOf({ ...e, cls: 'l' }, 'menu')).toBeCloseTo(64);
    expect(displayHeightOf({ ...e, bbox: [220, 110], cls: 'l' }, 'menu')).toBeCloseTo(32);
  });

  it('keeps the colossal height a named constant', () => {
    expect(COLOSSAL_DISPLAY_PX).toBe(SIZE_TABLE.colossal.displayPx);
    expect(displayHeightOf({ bbox: [1, 1], scale: 1, cls: 'colossal' }, 'singles')).toBe(
      SIZE_TABLE.colossal.displayPx,
    );
  });
});

describe('clips and idle', () => {
  it('every clip lasts 300–900 ms', () => {
    for (const c of CLIPS) {
      expect(CLIP_MS[c]).toBeGreaterThanOrEqual(300);
      expect(CLIP_MS[c]).toBeLessThanOrEqual(900);
    }
  });

  it('poses every form through every clip with finite values (status looks on every 8th form)', async () => {
    const forms = await pilot();
    for (const [i, art] of forms.entries()) {
      // Every form runs every clip; every 8th form (in manifest order) also runs every status
      // look and five time points. The full grid over the 874-form catalog took over 70 s.
      const full = i % 8 === 0;
      const looks = full ? LOOKS : (['none'] as StatusLook[]);
      const layout = buildRigSheet(art).layout;
      for (const clip of CLIPS) {
        for (const t of (full ? [0, 0.25, 0.5, 0.75, 1] : [0, 0.5, 1]).map((f) => f * CLIP_MS[clip])) {
          for (const status of looks) {
            const p = poseAt({
              layout,
              motion: art.motion,
              t: 10_000 + t,
              idle: true,
              status,
              seed: 1,
              clip: { clip, elapsed: t, attack: art.motion.attack, target: [-200, 50] },
            });
            expect(p.layers).toHaveLength(layout.layers.length);
            for (const v of [...Object.values(p.root), ...p.layers.flatMap((l) => Object.values(l))])
              if (typeof v === 'number') expect(Number.isFinite(v)).toBe(true);
            // Motion stays small: no layer leaves the frame by more than half its size.
            for (const l of p.layers) {
              expect(Math.abs(l.x - layout.frameW / 2)).toBeLessThan(layout.frameW);
              expect(Math.abs(l.y - layout.frameH / 2)).toBeLessThan(layout.frameH);
            }
          }
        }
        const end = poseAt({
          layout,
          motion: art.motion,
          t: 0,
          idle: false,
          status: 'none',
          seed: 1,
          clip: { clip, elapsed: CLIP_MS[clip], attack: art.motion.attack },
        });
        if (HIDING_CLIPS.has(clip)) expect(end.root.alpha).toBeLessThan(0.05);
        else {
          expect(end.root.alpha).toBe(1);
          expect(Math.abs(end.root.dx)).toBeLessThan(1);
          expect(Math.abs(end.root.dy)).toBeLessThan(1);
        }
      }
    }
  }, 120_000); // Walks every form in the catalog (about 15 s alone at 874 forms).

  it('breathes the body by about ±3% at rest', async () => {
    const art = (await pilot()).find((a) => a.motion.idle === 'breathe') as FormArt;
    const layout = buildRigSheet(art).layout;
    const body = layout.layers.findIndex((l) => l.bone === 'body');
    let lo = 2;
    let hi = 0;
    for (let t = 0; t < 5000; t += 50) {
      const sy =
        poseAt({ layout, motion: art.motion, t, idle: true, status: 'none', seed: 1 }).layers[body]?.sy ?? 1;
      lo = Math.min(lo, sy);
      hi = Math.max(hi, sy);
    }
    expect(hi - 1).toBeCloseTo(art.motion.amp, 2);
    expect(1 - lo).toBeCloseTo(art.motion.amp, 2);
  });

  it('blinks for 90 ms every 2.5–5 s', () => {
    for (const seed of [1, 2, 3, 99]) {
      const starts: number[] = [];
      let prev = false;
      let on = 0;
      for (let t = 0; t < 120_000; t += 5) {
        const b = blinking(t, seed);
        if (b) on += 5;
        if (b && !prev) starts.push(t);
        prev = b;
      }
      const gaps = starts.slice(1).map((s, i) => s - (starts[i] as number));
      expect(Math.min(...gaps)).toBeGreaterThanOrEqual(IDLE.blinkEveryMs[0] - 5);
      expect(Math.max(...gaps)).toBeLessThanOrEqual(IDLE.blinkEveryMs[1] + 5);
      expect(on / starts.length).toBeCloseTo(IDLE.blinkMs, -1);
    }
  });
});
