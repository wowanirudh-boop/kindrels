import { describe, expect, it } from 'vitest';
import { BODY_PLAN_IDS, type BodyPlanId, EYE_STYLES, type FormArt, type Prim } from '../../contracts/art';
import { familyId, formId } from '../../contracts/ids';
import {
  CAPS,
  darken,
  formArtToSvg,
  hexToLab,
  isBrownTan,
  lintFamily,
  lintFormArt,
  lintPaletteSpread,
  lintPlanShare,
  lintSamePlanLookalikes,
  MIN_DETAIL_PX,
  n2,
  OUTLINE_MIN_PX,
  OUTLINE_SHARE,
  outlineColour,
  outlineForHeight,
  PLAN_FAMILY_CAP,
  primRings,
  renderStats,
  SIZE_TABLE,
  silhouetteIoU,
  slotShares,
  subpartLinePx,
  svgFrame,
} from './index';

const prov = {
  method: 'code-vector',
  author: 'assistant',
  brief: 'test',
  briefVersion: 1,
  reviewedBatch: 'test',
  date: '2026-12-07',
} as const;

/** A small, valid example form: a round-bodied quadruped. */
function example(): FormArt {
  return {
    formId: formId('example-pup'),
    familyId: familyId('example'),
    plan: 'quadruped',
    size: { cls: 'm', scale: 1 },
    palette: { base: '#C77F4A', second: '#F1DDBD', accent: '#5C7A3A' },
    pieces: [
      {
        id: 'legsF',
        bone: 'legFF',
        z: 1,
        prims: [{ k: 'capsule', d: [30, -70, 30, -12, 12], fill: 'second' }],
      },
      {
        id: 'tail',
        bone: 'tail1',
        z: 2,
        prims: [{ k: 'leaf', d: [-80, -110, -120, -160, 26], fill: 'accent' }],
      },
      {
        id: 'body',
        bone: 'body',
        z: 3,
        prims: [
          { k: 'ellipse', d: [-10, -100, 84, 44], fill: 'base' },
          { k: 'circle', d: [-30, -110, 18], fill: 'second', mark: true },
        ],
      },
      {
        id: 'legs',
        bone: 'legFN',
        z: 4,
        prims: [
          { k: 'capsule', d: [44, -76, 44, -13, 13], fill: 'base' },
          { k: 'capsule', d: [-50, -76, -50, -13, 13], fill: 'base' },
        ],
      },
      {
        id: 'head',
        bone: 'head',
        z: 5,
        prims: [
          { k: 'circle', d: [74, -146, 36], fill: 'base' },
          { k: 'rrect', d: [104, -136, 30, 24, 10], fill: 'second' },
          { k: 'path', d: 'M96 -124Q104 -120 112 -124', fill: 'base' },
        ],
      },
    ],
    eyes: {
      style: 'round',
      at: [
        [80, -154],
        [100, -156],
      ],
      size: 18,
    },
    sockets: {
      ground: [0, 0],
      center: [-10, -100],
      head: [74, -146],
      mouth: [110, -130],
      cast: [110, -130],
      status: [74, -194],
    },
    motion: { idle: 'breathe', tempo: 0.4, amp: 0.03, attack: 'lunge' },
    anatomy: ['legs', 'tail', 'jaws'],
    hook: 'leaf tail',
    provenance: { ...prov },
  };
}

const rules = (a: FormArt) =>
  lintFormArt(a)
    .filter((i) => i.level === 'error')
    .map((i) => i.rule);

describe('art lint', () => {
  it('passes the example form', () => {
    expect(rules(example())).toEqual([]);
  });

  it('rejects more than 64 primitives', () => {
    const a = example();
    const dots: Prim[] = Array.from({ length: 60 }, (_, i) => ({
      k: 'circle',
      d: [-60 + (i % 30) * 4, -100 + Math.floor(i / 30) * 12, 6],
      fill: 'second',
      mark: true,
    }));
    a.pieces[2]?.prims.push(...dots);
    expect(rules(a)).toContain('primitives');
  });

  it('rejects more than 4 palette slots', () => {
    const a = example();
    (a.palette as Record<string, string>).fifth = '#123456';
    expect(rules(a)).toContain('palette-slots');
  });

  it('rejects authored gradients (the renderer derives them)', () => {
    const a = example();
    a.palette.accent = 'url(#grad)';
    expect(rules(a)).toContain('authored-paint');
    const b = example();
    b.pieces[0]?.prims.push({ k: 'path', d: 'M0 0L10 0L10 10Z" fill="url(#linearGradient1)', fill: 'base' });
    expect(rules(b)).toContain('authored-paint');
  });

  it('rejects features thinner than 10 units', () => {
    const a = example();
    a.pieces[1] = {
      id: 'tail',
      bone: 'tail1',
      z: 2,
      prims: [{ k: 'capsule', d: [-80, -110, -120, -150, 3], fill: 'base' }],
    };
    expect(rules(a)).toContain('thin');
    const b = example();
    b.pieces[1] = {
      id: 'whisker',
      bone: 'tail1',
      z: 2,
      prims: [{ k: 'poly', d: [-80, -110, -124, -150, -120, -154, -78, -116], fill: 'base' }],
    };
    expect(rules(b)).toContain('thin');
  });

  it('allows pointed tips on free shapes', () => {
    const a = example();
    a.pieces[1] = {
      id: 'horn',
      bone: 'tail1',
      z: 2,
      prims: [{ k: 'poly', d: [-70, -100, -120, -160, -90, -96], fill: 'accent' }],
    };
    expect(rules(a)).not.toContain('thin');
  });

  it('checks size, eyes and the 48 px fill', () => {
    const a = example();
    a.eyes.size = 12;
    a.size.scale = 1.3;
    expect(rules(a)).toEqual(expect.arrayContaining(['eye-size', 'scale']));
  });

  it('checks family rules', () => {
    const a = example();
    const b = { ...example(), formId: formId('example-dog'), size: { cls: 's' as const, scale: 1 } };
    const r = lintFamily([a, b]).map((i) => i.rule);
    expect(r).toContain('stage-iou');
    expect(r).toContain('stage-size');
  });
});

describe('formArtToSvg', () => {
  it('is deterministic and matches the snapshot', () => {
    const one = formArtToSvg(example(), 'card', 2.5);
    expect(formArtToSvg(example(), 'card', 2.5)).toBe(one);
    expect(one).toMatchSnapshot();
    expect(one).not.toMatch(/NaN|undefined/);
  });

  it('draws the outline at outlinePx on icons and at a share of the drawn height elsewhere', () => {
    for (const lod of ['icon', 'card', 'rig'] as const) {
      for (const px of [2, 3]) {
        const svg = formArtToSvg(example(), lod, px);
        const vb = (svg.match(/viewBox="([^"]+)"/)?.[1] ?? '').split(' ').map(Number);
        const width = Number(svg.match(/ width="([^"]+)"/)?.[1]);
        const pxPerUnit = width / (vb[2] as number);
        const stroke = Number(svg.match(/stroke-width="([^"]+)"/)?.[1]);
        const fr = svgFrame(example(), lod, px);
        // the outline is drawn under the fill, so half the stroke shows
        expect((stroke / 2) * pxPerUnit).toBeCloseTo(fr.outlinePx, 1);
        expect(fr.outlineUnits * fr.pxPerUnit).toBeCloseTo(fr.outlinePx, 9);
        if (lod === 'icon') expect(fr.outlinePx).toBe(px);
        else {
          expect(fr.outlinePx).toBeLessThanOrEqual(px);
          expect(fr.outlinePx).toBeGreaterThanOrEqual(Math.min(OUTLINE_MIN_PX, px));
        }
      }
    }
    // A size-m rig (127 px) gets 1.9% of its height, under the 3.5 px cap.
    expect(svgFrame(example(), 'rig', 3.5).outlinePx).toBeCloseTo(SIZE_TABLE.m.displayPx * OUTLINE_SHARE, 9);
    expect(outlineForHeight('rig', 3.5, 400)).toBe(3.5);
    expect(outlineForHeight('card', 2.2, 40)).toBe(OUTLINE_MIN_PX);
  });

  it('draws sub-parts over their piece with a finer outline, and merges them at icon size', () => {
    const a = example();
    const sub: Prim = { k: 'ellipse', d: [40, -60, 14, 10, 0], fill: 'second', inner: 0.5 };
    a.pieces[2]?.prims.push(sub);
    const rig = formArtToSvg(a, 'rig', 3.5);
    const fr = svgFrame(a, 'rig', 3.5);
    const lw = subpartLinePx(fr.outlinePx, 0.5, 'rig');
    expect(lw).toBeLessThan(fr.outlinePx);
    expect(rig).toContain(`stroke-width="${n2((2 * lw) / fr.pxPerUnit)}"`);
    expect(subpartLinePx(2, 0.5, 'icon')).toBe(0);
  });

  it('sizes the rig by class display height', () => {
    const a = example();
    const fr = svgFrame(a, 'rig', 3);
    const artH = fr.viewBox[3] - (2 * (fr.outlinePx + 1)) / fr.pxPerUnit;
    expect(artH * fr.pxPerUnit).toBeCloseTo(SIZE_TABLE.m.displayPx, 5);
  });

  it('draws silhouettes in one colour and mirrors the foe side', () => {
    const sil = formArtToSvg(example(), 'icon', 2, { silhouette: true, boxPx: 48 });
    const fills = new Set([...sil.matchAll(/fill="(#[0-9A-Fa-f]{6})"/g)].map((m) => m[1]));
    expect([...fills]).toEqual(['#000000']);
    expect(formArtToSvg(example(), 'rig', 3, { mirror: true })).toContain('scale(-1 1)');
  });

  it('shades every shape with a volume overlay and tints far-side pieces', () => {
    const a = example();
    const svg = formArtToSvg(a, 'rig', 3);
    // Flat slot colour first, then the derived overlay on the same geometry.
    expect(svg).toContain(`fill="${a.palette.base}"`);
    expect(svg).toMatch(/<radialGradient id="[^"]*-v-matte"/);
    const far = svg.match(/<g data-piece="legsF"[\s\S]*?(?=<g data-piece=)/)?.[0] ?? '';
    expect(far).toContain('-vf-matte)');
    const off = formArtToSvg(a, 'rig', 3, { shade: false });
    expect(off).not.toMatch(/Gradient id="[^"]*-v/);
  });

  it('derives the outline and shade colours', () => {
    const base = example().palette.base;
    expect(hexToLab(outlineColour(base, 18))[0]).toBeCloseTo(18, 0);
    expect(hexToLab(base)[0] - hexToLab(darken(base, 18))[0]).toBeCloseTo(18, 0);
  });
});

describe('metrics', () => {
  it('gives IoU 1 for identical forms', () => {
    expect(silhouetteIoU(example(), example())).toBe(1);
  });

  it('samples primitives into closed rings', () => {
    expect(primRings({ k: 'capsule', d: [0, 0, 40, 0, 10, 6], fill: 'base' })[0]?.length).toBeGreaterThan(20);
  });

  it('measures palette shares', () => {
    const s = slotShares(example());
    expect(s.base).toBeGreaterThan(0.5);
    expect(s.base + s.second + s.accent + s.extra).toBeCloseTo(1, 5);
  });
});

/** Screen px of every drawn stroke and round detail in an SVG (outline-under strokes show half). */
function detailSizesPx(svg: string): { strokes: number[]; rounds: number[] } {
  const vb = (svg.match(/viewBox="([^"]+)"/)?.[1] ?? '').split(' ').map(Number);
  const k = Number(svg.match(/ width="([^"]+)"/)?.[1]) / (vb[2] as number);
  const body = svg.replace(/<defs>[\s\S]*?<\/defs>/, '');
  const strokes: number[] = [];
  for (const m of body.matchAll(/<(g|path|ellipse|circle|rect)\b([^>]*)>/g)) {
    const attrs = m[2] ?? '';
    const sw = attrs.match(/stroke-width="([^"]+)"/);
    if (!sw) continue;
    // Outline-under groups fill and stroke in one colour; only half the stroke shows.
    const under = /fill="(#[0-9A-F]{6})" stroke="\1"/i.test(attrs);
    strokes.push(Number(sw[1]) * k * (under ? 0.5 : 1));
  }
  const rounds: number[] = [];
  for (const m of body.matchAll(/<circle\b[^>]*\sr="([^"]+)"/g)) rounds.push(2 * Number(m[1]) * k);
  for (const m of body.matchAll(/<ellipse\b[^>]*\srx="([^"]+)" ry="([^"]+)"/g))
    rounds.push(2 * Math.min(Number(m[1]), Number(m[2])) * k);
  return { strokes, rounds };
}

describe('style v2 finish', () => {
  const withEyes = (style: (typeof EYE_STYLES)[number]): FormArt => ({
    ...example(),
    eyes: {
      ...example().eyes,
      style,
      iris: 'accent',
      at: style === 'mono' ? [[90, -154]] : example().eyes.at,
    },
  });

  it('renders every eye style deterministically, with the iris from a palette slot', () => {
    for (const style of EYE_STYLES) {
      const svg = formArtToSvg(withEyes(style), 'card', 2.5);
      expect(svg).toBe(formArtToSvg(withEyes(style), 'card', 2.5));
      expect(svg).toContain('data-bone="eyes"');
      expect(svg).not.toMatch(/NaN|undefined/);
      if (style !== 'bead') expect(svg.split('data-bone="eyes"')[1]).toContain(example().palette.accent);
    }
  });

  it('keeps every stroke and detail at least 1.5 px at 48 px (level of detail)', () => {
    for (const style of EYE_STYLES) {
      const a = withEyes(style);
      a.pieces[2] = {
        ...(a.pieces[2] as FormArt['pieces'][number]),
        surface: 'glossy',
        marking: { kind: 'spots', fill: 'second' },
      };
      a.pieces[4]?.prims.push({ k: 'path', d: 'M60 -170Q70 -176 80 -170', fill: 'base', w: 0.6 });
      const svg = formArtToSvg(a, 'icon', 2, { boxPx: 48 });
      const { strokes, rounds } = detailSizesPx(svg);
      expect(Math.min(...strokes)).toBeGreaterThanOrEqual(MIN_DETAIL_PX - 1e-6);
      expect(Math.min(...rounds)).toBeGreaterThanOrEqual(MIN_DETAIL_PX - 1e-6);
    }
  });

  it('drops markings and short lines at icon size but keeps them on the card', () => {
    const a = example();
    a.pieces[2] = {
      ...(a.pieces[2] as FormArt['pieces'][number]),
      prims: [{ k: 'ellipse', d: [-10, -100, 84, 44], fill: 'base' }],
      marking: { kind: 'stripes', fill: 'accent', size: 0.08 },
    };
    const card = formArtToSvg(a, 'card', 2.5);
    const icon = formArtToSvg(a, 'icon', 2, { boxPx: 48 });
    expect(card).toContain(`fill="${a.palette.accent}" fill-rule="evenodd"`);
    expect(icon).not.toContain(`fill="${a.palette.accent}" fill-rule="evenodd"`);
  });

  it('draws a soft ground shadow on cards only by default', () => {
    expect(formArtToSvg(example(), 'card', 2.5)).toContain('data-shadow');
    expect(formArtToSvg(example(), 'rig', 3)).not.toContain('data-shadow');
    expect(formArtToSvg(example(), 'rig', 3, { shadow: true })).toContain('data-shadow');
  });

  it('counts the card render within the v2 caps', () => {
    const st = renderStats(formArtToSvg(example(), 'card', 2.5));
    expect(st.shapes).toBeLessThanOrEqual(CAPS.renderShapes);
    expect(st.gradients).toBeGreaterThan(0);
  });
});

describe('lint v2 fixtures', () => {
  const piece = (id: string, extra: Partial<FormArt['pieces'][number]> = {}): FormArt['pieces'][number] => ({
    id,
    bone: 'body',
    z: 2.5,
    prims: [{ k: 'ellipse', d: [0, -110, 30, 16], fill: 'second' }],
    ...extra,
  });
  const accepted: [string, (a: FormArt) => void][] = [
    ['the example', () => {}],
    [
      'a glossy piece with stripes',
      (a) => {
        a.pieces[2]?.prims.splice(1, 1);
        Object.assign(a.pieces[2] as object, {
          surface: 'glossy',
          marking: { kind: 'stripes', fill: 'second' },
        });
      },
    ],
    [
      'countershading and a patch on one piece',
      (a) => Object.assign(a.pieces[2] as object, { belly: { fill: 'second' } }),
    ],
    [
      'whiskers on a furred head',
      (a) => {
        Object.assign(a.pieces[4] as object, { surface: 'fur' });
        a.pieces.push({ ...piece('whiskers'), bone: 'head', z: 6 });
      },
    ],
    ['a hook that shows in the silhouette', (a) => Object.assign(a.pieces[1] as object, { role: 'hook' })],
  ];
  const rejected: [string, string, (a: FormArt) => void][] = [
    ['bracers', 'worn-item', (a) => a.pieces.push(piece('bracerN'))],
    ['a belt', 'worn-item', (a) => a.pieces.push(piece('belt'))],
    ['gloves', 'worn-item', (a) => a.pieces.push(piece('gloveF'))],
    ['a type sticker', 'sticker', (a) => a.pieces.push(piece('bolt-sticker'))],
    [
      'a lone forehead mark',
      'sticker',
      (a) => a.pieces[4]?.prims.push({ k: 'circle', d: [70, -170, 5], fill: 'accent', mark: true }),
    ],
    ['blush on a scaled head', 'blush', (a) => a.pieces.push({ ...piece('blush'), bone: 'head' })],
    [
      'whiskers on a glossy head',
      'whiskers',
      (a) => {
        Object.assign(a.pieces[4] as object, { surface: 'glossy' });
        a.pieces.push({ ...piece('whiskers'), bone: 'head' });
      },
    ],
    [
      'two mark families on one piece',
      'mark-family',
      (a) => Object.assign(a.pieces[2] as object, { marking: { kind: 'spots', fill: 'second' } }),
    ],
    [
      'four features',
      'features',
      (a) => {
        for (const p of a.pieces.slice(0, 4)) p.role = 'feature';
      },
    ],
    [
      'a hook hidden inside the body',
      'hook-silhouette',
      (a) => a.pieces.push({ ...piece('hook'), role: 'hook' }),
    ],
    [
      'too many primitives',
      'primitives',
      (a) =>
        a.pieces.push({
          ...piece('lumps'),
          prims: Array.from({ length: CAPS.primitives }, (_, i) => ({
            k: 'circle' as const,
            d: [-60 + i * 3, -100, 6],
            fill: 'base' as const,
          })),
        }),
    ],
    [
      'too many interior lines',
      'interior-lines',
      (a) =>
        a.pieces[2]?.prims.push(
          ...Array.from({ length: CAPS.interiorLines + 1 }, (_, i) => ({
            k: 'path' as const,
            d: `M${-60 + i * 8} -110L${-60 + i * 8} -96`,
            fill: 'base' as const,
          })),
        ),
    ],
    [
      'too many patches',
      'marks',
      (a) =>
        a.pieces[2]?.prims.push(
          ...Array.from({ length: CAPS.marks }, (_, i) => ({
            k: 'circle' as const,
            d: [-60 + i * 14, -110, 6],
            fill: 'second' as const,
            mark: true,
          })),
        ),
    ],
    [
      'too many marked pieces',
      'marked-pieces',
      (a) => {
        for (const p of a.pieces) p.marking = { kind: 'spots', fill: 'second' };
        a.pieces[2]?.prims.splice(1, 1);
      },
    ],
    [
      'markings too fine',
      'marking',
      (a) =>
        Object.assign(a.pieces[1] as object, { marking: { kind: 'dapples', fill: 'second', size: 0.02 } }),
    ],
    [
      'too many opacity layers',
      'render-opacity',
      (a) => {
        a.pieces = a.pieces.map((p, i) => ({
          ...p,
          surface: 'gel' as const,
          prims: [
            ...p.prims,
            ...(i === 2
              ? Array.from({ length: 9 }, (_, j) => ({
                  k: 'ellipse' as const,
                  d: [-60 + j * 2, -100, 40, 30],
                  fill: 'base' as const,
                }))
              : []),
          ],
        }));
        for (let j = 0; j < 9; j++)
          a.pieces.push({
            ...piece(`blob${j}`),
            z: 10 + j,
            surface: 'gel',
            prims: [{ k: 'circle', d: [-60 + j * 12, -60, 24], fill: 'base' }],
          });
      },
    ],
    [
      'an unknown eye style',
      'eye-style',
      (a) => {
        (a.eyes as { style: string }).style = 'sticker';
      },
    ],
  ];
  for (const [name, edit] of accepted)
    it(`accepts ${name}`, () => {
      const a = example();
      edit(a);
      expect(rules(a)).toEqual([]);
    });
  for (const [name, rule, edit] of rejected)
    it(`rejects ${name}`, () => {
      const a = example();
      edit(a);
      expect(rules(a)).toContain(rule);
    });
});

describe('batch checks', () => {
  // Pilot A v1's identity colours (stage-1 base slots), before the style v2 redraw.
  const V1 = {
    brimbub: '#EDB82E',
    curlguard: '#6B86A6',
    dripseed: '#4FA04A',
    echolet: '#8C7A6A',
    kiteray: '#23767A',
    narwee: '#4F8FBF',
    nutgrub: '#3F9A5C',
    puffwick: '#2D4C74',
    raggard: '#C7BCEA',
    sandsift: '#E6B96E',
    slateling: '#D9A464',
    zapsand: '#CFA866',
  };
  const batch = (m: Record<string, string>) =>
    Object.entries(m).map(([family, colour]) => ({ family, colour }));

  it('classifies brown/tan and leaves cream, orange and red out', () => {
    expect(isBrownTan('#D9A464')).toBe(true);
    expect(isBrownTan('#8C7A6A')).toBe(true);
    expect(isBrownTan('#E8DBC0')).toBe(false);
    expect(isBrownTan('#EDB82E')).toBe(false);
    expect(isBrownTan('#A8473C')).toBe(false);
  });

  it('fails pilot A v1 palettes: too much brown/tan, a crowded sector, too few sectors', () => {
    const rules = lintPaletteSpread(batch(V1)).map((i) => i.rule);
    expect(rules).toContain('brown-tan');
    expect(rules).toContain('hue-sector');
    expect(rules).toContain('hue-spread');
  });

  it('passes a spread batch', () => {
    const v2 = {
      ...V1,
      curlguard: '#A8473C',
      echolet: '#8A7484',
      sandsift: '#D27A45',
      slateling: '#E8DBC0',
      zapsand: '#B8655E',
    };
    expect(lintPaletteSpread(batch(v2))).toEqual([]);
  });

  it('caps a plan at 28 families and fails a 29-family fixture', () => {
    expect(PLAN_FAMILY_CAP).toBe(28);
    const fams = (n: number) =>
      Array.from({ length: n }, (_, i) => ({ family: `f${i}`, plan: 'quadruped' as const }));
    expect(lintPlanShare(fams(28)).filter((i) => i.level === 'error')).toEqual([]);
    const issues = lintPlanShare(fams(29));
    expect(issues.map((i) => [i.level, i.rule])).toContainEqual(['error', 'plan-share']);
  });

  it('warns once 50 families exist and a plan holds more than 8% of them', () => {
    const fams = Array.from({ length: 50 }, (_, i) => ({
      family: `f${i}`,
      plan: i < 5 ? 'serpent' : (BODY_PLAN_IDS.filter((p) => p !== 'serpent')[i % 15] as BodyPlanId),
    }));
    expect(lintPlanShare(fams).map((i) => i.level)).toEqual(['warn']);
    expect(lintPlanShare(fams.slice(0, 49))).toEqual([]);
  });

  it('warns on same-plan look-alikes from different families only', () => {
    const a = example();
    const b = { ...example(), familyId: familyId('other'), formId: formId('otherform') };
    expect(lintSamePlanLookalikes([a, b]).map((i) => i.rule)).toEqual(['same-plan-lookalike']);
    expect(lintSamePlanLookalikes([a, { ...b, plan: 'serpent' }])).toEqual([]);
    expect(lintSamePlanLookalikes([a, { ...a, formId: formId('stage2') }])).toEqual([]);
  });
});
