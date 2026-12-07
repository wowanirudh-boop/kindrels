/**
 * UI-2 layout acceptance (ui-ux §6): for every art fixture (xs to xl, the 4:1 and 1:3 shapes,
 * xl at scale 1.1 and colossal) × singles and doubles × the viewports, the sprite never overlaps
 * a plate, a strip or the panel, and is at least 28 dp tall.
 */
import { describe, expect, it } from 'vitest';
import { BATTLE_FORMATS } from '../../contracts/battle';
import { computeViewport, VIEWPORT_MATRIX } from '../../platform/viewport/compute';
import { gameArtManifest } from '../art/bake/library';
import type { ManifestEntry } from '../art/bake/manifest';
import { classDisplayPx } from '../art/kindrel/display';
import { ART_FIXTURE_IDS, STUB_ARTS } from './fixtures';
import { battleLayout, hudRects, overlaps, type Rect } from './layout';
import { classHeightDp, FRAME_H_DP, idleRect, SPRITE_MIN_DP, stageSprite } from './staging';

const entry = (id: string): ManifestEntry => {
  const e = STUB_ARTS[id]?.entry ?? gameArtManifest().forms.get(id as never);
  if (!e) throw new Error(`no art fixture ${id}`);
  return e;
};

/** The matrix viewports plus a few odd sizes. */
const VIEWPORTS = [
  ...VIEWPORT_MATRIX,
  { name: 'laptop-1366', input: { cssW: 1366, cssH: 768, dpr: 1 } },
  { name: 'square-ish-1024x768', input: { cssW: 1024, cssH: 768, dpr: 1 } },
  { name: 'small-phone-landscape-667x375', input: { cssW: 667, cssH: 375, dpr: 2 } },
  { name: 'small-phone-portrait-360x640', input: { cssW: 360, cssH: 640, dpr: 2 } },
  { name: 'narrow-window-600x560', input: { cssW: 600, cssH: 560, dpr: 1 } },
];

const inside = (r: Rect, w: number, h: number) =>
  r.x >= -0.01 && r.y >= -0.01 && r.x + r.w <= w + 0.01 && r.y + r.h <= h + 0.01;
const within = (r: Rect, b: Rect) =>
  r.x >= b.x - 0.01 && r.y >= b.y - 0.01 && r.x + r.w <= b.x + b.w + 0.01 && r.y + r.h <= b.y + b.h + 0.01;

describe.each(VIEWPORTS)('$name', ({ input }) => {
  const v = computeViewport(input);
  describe.each(BATTLE_FORMATS)('%s', (format) => {
    const l = battleLayout(v, format);
    const hud = hudRects(l);

    it('keeps plates and strips apart and on screen', () => {
      const parts = [...l.plates.foe, ...l.plates.player, l.foeStrip, l.panel];
      for (const r of [...parts, l.ticker, l.playerStrip]) expect(inside(r, l.w, l.h)).toBe(true);
      for (let i = 0; i < parts.length; i++)
        for (let j = i + 1; j < parts.length; j++)
          expect(overlaps(parts[i] as Rect, parts[j] as Rect)).toBe(false);
      expect(within(l.ticker, l.panel)).toBe(true);
      expect(within(l.playerStrip, l.panel)).toBe(true);
      expect(overlaps(l.ticker, l.playerStrip)).toBe(false);
    });

    it('reserves stage boxes clear of the HUD', () => {
      for (const b of [...l.stages.foe, ...l.stages.player]) {
        expect(b.h).toBeGreaterThanOrEqual(SPRITE_MIN_DP * 2);
        expect(inside(b, l.w, l.h)).toBe(true);
        for (const r of hud) expect(overlaps(b, r)).toBe(false);
      }
    });

    it.each(ART_FIXTURE_IDS)('stages %s clear of the HUD, at least 28 dp tall', (id) => {
      for (const [side, boxes] of [
        ['foe', l.stages.foe],
        ['player', l.stages.player],
      ] as const)
        for (const box of boxes) {
          const p = stageSprite(entry(id), box, side, format);
          expect(p.heightDp).toBeGreaterThanOrEqual(SPRITE_MIN_DP - 1e-9);
          const reach = idleRect(p);
          expect(within(reach, box)).toBe(true);
          for (const r of hud) expect(overlaps(reach, r)).toBe(false);
        }
    });
  });
});

describe('size classes against the stage boxes', () => {
  const wide = computeViewport({ cssW: 1280, cssH: 720 });
  it('maps the 720 px class heights onto the 540 dp frame', () => {
    expect(FRAME_H_DP / 720).toBe(0.75);
    expect(classHeightDp(entry('stub-colossal'), 'singles', 'foe')).toBeCloseTo(
      classDisplayPx('colossal') * 1.1 * 0.75,
      6,
    );
    expect(classHeightDp(entry('spirewhal'), 'singles', 'foe')).toBeCloseTo(classDisplayPx('xl') * 0.75, 6);
  });

  it('draws xl at scale 1.1 at its class height in the 170 dp foe box (singles, wide); colossal fits the box', () => {
    const box = battleLayout(wide, 'singles').stages.foe[0];
    if (!box) throw new Error('no box');
    expect(box.h).toBe(170);
    for (const id of ['stub-xl-big', 'spirewhal']) {
      const p = stageSprite(entry(id), box, 'foe', 'singles');
      expect(p.by).toBe('class');
      expect(p.heightDp).toBeLessThanOrEqual(170);
    }
    // Since the 88 × 1.2^k size table (style v3), colossal at scale 1.1 (181 dp) is taller than the
    // box allows, so it is drawn at the box limit, still taller than any xl.
    const c = stageSprite(entry('stub-colossal'), box, 'foe', 'singles');
    expect(c.by).toBe('box');
    expect(c.heightDp).toBeGreaterThan(stageSprite(entry('stub-xl-big'), box, 'foe', 'singles').heightDp);
  });

  it('keeps the class order: a taller class is never drawn shorter in the same box', () => {
    for (const vp of VIEWPORT_MATRIX) {
      const v = computeViewport(vp.input);
      for (const format of BATTLE_FORMATS) {
        const box = battleLayout(v, format).stages.foe[0];
        if (!box) continue;
        const order = ['brimbub', 'kiteray', 'grovescarab', 'mangrovern', 'spirewhal'];
        const heights = order.map((id) => stageSprite(entry(id), box, 'foe', format).heightDp);
        for (let i = 1; i < heights.length; i++)
          expect(heights[i] as number).toBeGreaterThanOrEqual((heights[i - 1] as number) - 1e-9);
      }
    }
  });

  it('scales the 4:1 shape down to its box width and keeps it above 28 dp', () => {
    const v = computeViewport({ cssW: 390, cssH: 844, safe: { top: 47, bottom: 34 } });
    for (const box of battleLayout(v, 'doubles').stages.foe) {
      const p = stageSprite(entry('stub-wide'), box, 'foe', 'doubles');
      expect(p.by).toBe('box');
      expect(p.widthDp).toBeLessThanOrEqual(box.w + 1e-9);
      expect(p.heightDp).toBeGreaterThanOrEqual(SPRITE_MIN_DP);
    }
  });
});
