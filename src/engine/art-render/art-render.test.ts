import { describe, expect, it } from 'vitest';
import type { FormArt, Prim } from '../../contracts/art';
import { familyId, formId } from '../../contracts/ids';
import {
  darken,
  formArtToSvg,
  hexToLab,
  lintFamily,
  lintFormArt,
  outlineColour,
  primRings,
  SHADE,
  SIZE_TABLE,
  silhouetteIoU,
  slotShares,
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

  it('rejects more than 24 primitives', () => {
    const a = example();
    const dots: Prim[] = Array.from({ length: 18 }, (_, i) => ({
      k: 'circle',
      d: [-60 + i * 4, -100, 6],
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

  it('rejects gradients', () => {
    const a = example();
    a.palette.accent = 'url(#grad)';
    expect(rules(a)).toContain('gradient');
    const b = example();
    b.pieces[0]?.prims.push({ k: 'path', d: 'M0 0L10 0L10 10Z" fill="url(#linearGradient1)', fill: 'base' });
    expect(rules(b)).toContain('gradient');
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
    expect(one).not.toMatch(/gradient|opacity|NaN|undefined/i);
  });

  it('draws the outline at exactly outlinePx at every level of detail', () => {
    for (const lod of ['icon', 'card', 'rig'] as const) {
      for (const px of [2, 3]) {
        const svg = formArtToSvg(example(), lod, px);
        const vb = (svg.match(/viewBox="([^"]+)"/)?.[1] ?? '').split(' ').map(Number);
        const width = Number(svg.match(/ width="([^"]+)"/)?.[1]);
        const pxPerUnit = width / (vb[2] as number);
        const stroke = Number(svg.match(/stroke-width="([^"]+)"/)?.[1]);
        // the outline is drawn under the fill, so half the stroke shows
        expect((stroke / 2) * pxPerUnit).toBeCloseTo(px, 1);
        const fr = svgFrame(example(), lod, px);
        expect(fr.outlineUnits * fr.pxPerUnit).toBeCloseTo(px, 9);
      }
    }
  });

  it('sizes the rig by class display height', () => {
    const a = example();
    const fr = svgFrame(a, 'rig', 3);
    const artH = fr.viewBox[3] - (2 * (3 + 1)) / fr.pxPerUnit;
    expect(artH * fr.pxPerUnit).toBeCloseTo(SIZE_TABLE.m.displayPx, 5);
  });

  it('draws silhouettes in one colour and mirrors the foe side', () => {
    const sil = formArtToSvg(example(), 'icon', 2, { silhouette: true, boxPx: 48 });
    const fills = new Set([...sil.matchAll(/fill="(#[0-9A-Fa-f]{6})"/g)].map((m) => m[1]));
    expect([...fills]).toEqual(['#000000']);
    expect(formArtToSvg(example(), 'rig', 3, { mirror: true })).toContain('scale(-1 1)');
  });

  it('shades each large piece with a crescent mask and darkens far-side pieces', () => {
    const a = example();
    const svg = formArtToSvg(a, 'rig', 3);
    const shade = darken(a.palette.base, SHADE.darkenL);
    // The crescent is the piece minus a copy moved up and towards the front.
    const masks = [...svg.matchAll(/<mask [^>]*>.*?<\/mask>/g)].map((m) => m[0]);
    expect(masks.length).toBeGreaterThan(0);
    for (const m of masks) {
      const t = m.match(/fill="#000000" transform="translate\(([-\d.]+) ([-\d.]+)\)"/);
      expect(t).not.toBeNull();
      expect(Number(t?.[1])).toBeGreaterThan(0);
      expect(Number(t?.[2])).toBeLessThan(0);
    }
    expect(svg).toContain(`fill="${shade}"`);
    // Far-side legs are painted wholly in the shade colour of their slot.
    const far = svg.match(/<g data-piece="legsF"[\s\S]*?(?=<g data-piece=)/)?.[0] ?? '';
    expect(far).toContain(`fill="${darken(a.palette.second, SHADE.darkenL)}"`);
    expect(formArtToSvg(a, 'rig', 3, { shade: false })).not.toContain('<mask');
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
