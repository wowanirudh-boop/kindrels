import type { FormArtModule } from '../../../src/contracts/art';
import { el, form, lf, ln, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'quobwrack';
/** Sea-grass green fronds, olive-gold air bladders, an umber holdfast. */
const palette = { base: '#6E9A2E', second: '#D8BE52', accent: '#6B4E2E' };
type XY = [number, number];
type T3 = [number, number, number];
const r = (v: number) => Math.round(v);

/** Paired air bladders straddling the midrib at `p`, set across the frond direction `a` (degrees). */
function bladders(p: XY, a: number, s: number) {
  const t = (a * Math.PI) / 180;
  const nx = -Math.sin(t) * s * 0.75;
  const ny = Math.cos(t) * s * 0.75;
  return [
    sub(el('second', r(p[0] + nx), r(p[1] + ny), s, r(s * 0.72), a), 0.45),
    sub(el('second', r(p[0] - nx), r(p[1] - ny), s, r(s * 0.72), a), 0.45),
  ];
}

/**
 * A forked frond: a flat ribbon through `pts`, splitting at its end into two blunt lobes (`fork`
 * long, `spread` degrees apart), with a midrib and paired bladders at the given points.
 */
function frond(pts: T3[], fork: number, spread: number, blad: number[] = [], s = 9) {
  const end = pts[pts.length - 1] as T3;
  const prev = pts[pts.length - 2] as T3;
  const a = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
  const w = end[2] * 2.1;
  const lobe = (da: number) => {
    const b = a + (da * Math.PI) / 180;
    return lf('base', end[0], end[1], r(end[0] + Math.cos(b) * fork), r(end[1] + Math.sin(b) * fork), w, 0);
  };
  const mid = pts.map(([x, y]) => `${x} ${y}`).join('L');
  const wavy: T3[] = [];
  pts.forEach((p, i) => {
    const q = pts[i + 1];
    wavy.push(p);
    if (q) wavy.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.max(5.5, ((p[2] + q[2]) / 2) * 0.84)]);
  });
  const out = [pa('base', tube(wavy)), lobe(spread / 2), lobe(-spread / 2), lw(`M${mid}`, 0.6)];
  for (const i of blad) {
    const p = pts[i] as T3;
    const a0 = pts[Math.max(0, i - 1)] as T3;
    const a1 = pts[Math.min(pts.length - 1, i + 1)] as T3;
    out.push(...bladders([p[0], p[1]], r((Math.atan2(a1[1] - a0[1], a1[0] - a0[0]) * 180) / Math.PI), s));
  }
  return out;
}

/**
 * A frond blade (the head): a flat blade from (cx, y0) up to (cx, y1), `w` half-wide, its margin
 * scalloped like a wrack frond, with a midrib running up from the stem.
 */
function blade(cx: number, y0: number, y1: number, w: number, n = 4) {
  const hw = (t: number) => 8 + (w - 8) * Math.sin(Math.PI * (0.12 + t * 0.8)) ** 0.8;
  const pt = (t: number, side: number): XY => [r(cx + side * hw(t)), r(y0 + (y1 - y0) * t)];
  const go = (side: number, from: number, to: number) => {
    let d = '';
    for (let i = 1; i <= n; i++) {
      const a = pt(from + ((to - from) * (i - 1)) / n, side);
      const b = pt(from + ((to - from) * i) / n, side);
      d += `Q${r((a[0] + b[0]) / 2 + side * 10)} ${r((a[1] + b[1]) / 2)} ${b[0]} ${b[1]}`;
    }
    return d;
  };
  const s0 = pt(0, -1);
  const top2 = pt(1, 1);
  return [
    pa('base', `M${s0[0]} ${s0[1]}${go(-1, 0, 1)}Q${cx} ${r(y1 - 14)} ${top2[0]} ${top2[1]}${go(1, 1, 0)}Z`),
    lw(`M${cx} ${y0}L${cx} ${r(y0 + (y1 - y0) * 0.2)}`, 0.6),
    lw(`M${cx} ${r(y0 + (y1 - y0) * 0.82)}L${cx} ${y1 - 6}`, 0.6),
  ];
}

/** The holdfast: a knotted umber base gripping the rock with curled haptera toes. */
function holdfast(x: number, w: number, h: number, toes: number[]) {
  const out = [el('accent', x, -h * 0.55, w, h * 0.55)];
  for (const dx of toes) {
    const s = Math.sign(dx) || 1;
    out.push(
      sub(
        pa(
          'accent',
          tube([
            [x + dx * 0.4, -h * 0.5, 7],
            [x + dx * 0.85, -h * 0.35, 6],
            [x + dx * 1.1 + s * 6, -5, 5.5],
          ]),
        ),
        0.45,
      ),
    );
  }
  return out;
}

const quobwrack = form({
  id: 'quobwrack',
  family,
  plan: 'plant',
  cls: 'xs',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'armF',
      'armF',
      1,
      ...frond(
        [
          [-8, -98, 12],
          [-40, -108, 13],
          [-66, -100, 12],
          [-84, -106, 11],
        ],
        26,
        60,
        [1],
      ),
    ),
    px('holdfast', 'root', 2, { surface: 'matte' }, ...holdfast(0, 30, 34, [-40, -20, 18, 40])),
    px(
      'stipe',
      'body',
      3,
      {},
      pa(
        'base',
        tube([
          [0, -30, 13],
          [4, -66, 14],
          [6, -100, 16],
        ]),
      ),
      lw('M2 -34Q6 -66 6 -100', 0.6),
    ),
    px(
      'crown',
      'crest',
      4,
      {},
      ...frond(
        [
          [-4, -184, 10],
          [-26, -196, 10],
          [-50, -196, 9],
        ],
        20,
        64,
        [1],
        8,
      ),
      ...frond(
        [
          [12, -190, 10],
          [4, -212, 10],
          [-18, -222, 9],
        ],
        20,
        64,
        [1],
        8,
      ),
    ),
    px('head', 'head', 5, {}, ...blade(6, -94, -194, 44, 5), ln('M14 -122Q24 -114 34 -122')),
    px(
      'arm',
      'armN',
      6,
      { role: 'hook' },
      ...frond(
        [
          [14, -94, 12],
          [50, -106, 13],
          [78, -92, 12],
          [90, -64, 11],
        ],
        28,
        60,
        [1, 2],
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [4, -146],
      [30, -148],
    ],
    size: 30,
  },
  head: [8, -146],
  mouth: [30, -118],
  center: [4, -100],
  k: 0.94,
  motion: motion('sway', 'strike', 0.45, 0.04),
  anatomy: ['roots', 'hands'],
  hook: 'forked kelp-frond arms with paired olive-gold air bladders on a stipe stem gripping with a holdfast',
});

const quobtangle = form({
  id: 'quobtangle',
  family,
  plan: 'plant',
  cls: 'm',
  palette,
  surface: 'matte',
  pieces: [
    px(
      'tangle',
      'tail1',
      0,
      {},
      ...frond(
        [
          [-10, -156, 11],
          [-48, -158, 11],
          [-80, -142, 10],
          [-104, -134, 9],
        ],
        22,
        50,
        [2],
        8,
      ),
      ...frond(
        [
          [-6, -110, 11],
          [-40, -96, 11],
          [-70, -84, 10],
          [-98, -84, 9],
        ],
        22,
        50,
        [2],
        8,
      ),
    ),
    pc(
      'armF',
      'armF',
      1,
      ...frond(
        [
          [-10, -132, 11],
          [-46, -128, 12],
          [-74, -112, 11],
          [-100, -108, 10],
        ],
        26,
        60,
        [1],
      ),
    ),
    px('holdfast', 'root', 2, { surface: 'matte' }, ...holdfast(0, 34, 36, [-46, -24, 22, 48])),
    px(
      'stipe',
      'body',
      3,
      {},
      pa(
        'base',
        tube([
          [0, -32, 14],
          [-4, -80, 15],
          [4, -126, 17],
          [6, -150, 17],
        ]),
      ),
      lw('M0 -36Q-4 -80 4 -126', 0.6),
      sub(lf('base', -2, -60, -28, -96, 14, 4), 0.45),
      sub(lf('base', 2, -84, 26, -112, 14, -4), 0.45),
    ),
    px(
      'floats',
      'crest',
      4,
      { role: 'feature' },
      lw('M-6 -206L-36 -224', 0.8),
      lw('M2 -212L-10 -238', 0.8),
      lw('M14 -212L26 -238', 0.8),
      lw('M22 -206L52 -224', 0.8),
      sub(el('second', -38, -226, 15, 11, -30), 0.45),
      sub(el('second', -12, -240, 12, 15, -10), 0.45),
      sub(el('second', 28, -240, 12, 15, 10), 0.45),
      sub(el('second', 54, -226, 15, 11, 30), 0.45),
      sub(el('second', 8, -230, 12, 13, 0), 0.45),
    ),
    px('head', 'head', 5, {}, ...blade(8, -138, -218, 32, 5), ln('M16 -164Q26 -156 34 -164')),
    px(
      'arm',
      'armN',
      6,
      { role: 'hook' },
      ...frond(
        [
          [16, -126, 11],
          [54, -138, 12],
          [86, -122, 11],
          [98, -92, 10],
        ],
        28,
        60,
        [1, 2],
        10,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [6, -190],
      [30, -192],
    ],
    size: 24,
  },
  head: [8, -190],
  mouth: [30, -162],
  center: [2, -120],
  k: 0.92,
  dx: 4,
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['roots', 'hands'],
  hook: 'a tall stipe in a thick tangle of forked fronds, frond arms with paired air bladders and a crown of air-bladder floats',
});

export default {
  provenance: provenance('content/families/quobwrack/brief.ts', 'P07', 1),
  arts: [quobwrack, quobtangle],
} satisfies FormArtModule;
