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
function frond(pts: T3[], fork: number, spread: number, blad: [number, number][] = [], s = 9) {
  const end = pts[pts.length - 1] as T3;
  const prev = pts[pts.length - 2] as T3;
  const a = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
  const w = end[2] * 2.1;
  const lobe = (da: number) => {
    const b = a + (da * Math.PI) / 180;
    return lf('base', end[0], end[1], r(end[0] + Math.cos(b) * fork), r(end[1] + Math.sin(b) * fork), w, 0);
  };
  const mid = pts.map(([x, y]) => `${x} ${y}`).join('L');
  const out = [pa('base', tube(pts)), lobe(spread / 2), lobe(-spread / 2), lw(`M${mid}`, 0.6)];
  for (const [i, ang] of blad) {
    const p = pts[i] as T3;
    out.push(...bladders([p[0], p[1]], ang, s));
  }
  return out;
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
  surface: 'glossy',
  pieces: [
    pc(
      'armF',
      'armF',
      1,
      ...frond([[-8, -100, 9], [-40, -112, 8], [-66, -134, 7]], 22, 60, [[1, -20]]),
    ),
    px('holdfast', 'root', 2, { surface: 'matte' }, ...holdfast(0, 30, 34, [-40, -20, 18, 40])),
    px(
      'stipe',
      'body',
      3,
      {},
      pa('base', tube([[0, -30, 13], [4, -66, 14], [6, -100, 16]])),
      lw('M2 -34Q6 -66 6 -100', 0.6),
    ),
    px(
      'crown',
      'crest',
      4,
      {},
      ...frond([[-6, -178, 9], [-22, -200, 8], [-30, -216, 7]], 18, 60, [[1, -60]], 8),
      ...frond([[18, -180, 9], [34, -202, 8], [46, -216, 7]], 18, 60, [[1, -130]], 8),
    ),
    px(
      'head',
      'head',
      5,
      {},
      pa('base', 'M-34 -124Q-46 -170 -12 -188Q8 -194 26 -188Q58 -172 48 -128Q38 -100 6 -98Q-26 -100 -34 -124Z'),
      lw('M6 -98Q4 -112 6 -122', 0.6),
      ln('M18 -120Q28 -112 38 -122'),
    ),
    px(
      'arm',
      'armN',
      6,
      { role: 'hook' },
      ...frond([[14, -90, 9], [46, -104, 8], [72, -128, 7]], 24, 60, [[1, -30]]),
    ),
  ],
  eyes: { style: 'round', at: [[4, -146], [30, -148]], size: 30 },
  head: [8, -146],
  mouth: [30, -118],
  center: [4, -100],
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
  surface: 'glossy',
  pieces: [
    px(
      'tangle',
      'tail1',
      0,
      {},
      ...frond([[-10, -150, 9], [-44, -140, 8], [-62, -108, 7], [-70, -70, 7]], 20, 50, [[1, 70]], 8),
      ...frond([[10, -150, 9], [40, -134, 8], [54, -100, 7]], 20, 50, [[1, 110]], 8),
    ),
    pc(
      'armF',
      'armF',
      1,
      ...frond([[-10, -128, 10], [-46, -146, 9], [-72, -172, 8]], 24, 60, [[1, -25]]),
    ),
    px('holdfast', 'root', 2, { surface: 'matte' }, ...holdfast(0, 34, 36, [-46, -24, 22, 48])),
    px(
      'stipe',
      'body',
      3,
      {},
      pa('base', tube([[0, -32, 14], [-4, -80, 15], [4, -126, 17], [6, -150, 17]])),
      lw('M0 -36Q-4 -80 4 -126', 0.6),
      sub(lf('base', -2, -60, -28, -96, 14, 4), 0.45),
      sub(lf('base', 2, -84, 26, -112, 14, -4), 0.45),
    ),
    px(
      'floats',
      'crest',
      4,
      { role: 'feature' },
      sub(el('second', -26, -214, 15, 12, -40), 0.45),
      sub(el('second', -6, -228, 15, 13, -14), 0.45),
      sub(el('second', 18, -230, 15, 13, 14), 0.45),
      sub(el('second', 38, -214, 15, 12, 40), 0.45),
      lw('M-26 -202L-14 -196', 0.6),
      lw('M38 -202L28 -196', 0.6),
    ),
    px(
      'head',
      'head',
      5,
      {},
      pa('base', 'M-30 -170Q-40 -206 -10 -216Q8 -220 24 -216Q54 -204 46 -172Q38 -148 8 -146Q-22 -148 -30 -170Z'),
      lw('M8 -146Q6 -156 8 -164', 0.6),
      ln('M18 -168Q28 -160 38 -170'),
    ),
    px(
      'arm',
      'armN',
      6,
      { role: 'hook' },
      ...frond([[16, -122, 10], [52, -132, 9], [80, -158, 8]], 26, 60, [[1, -20]], 10),
    ),
  ],
  eyes: { style: 'keen', at: [[6, -190], [30, -192]], size: 24 },
  head: [8, -190],
  mouth: [30, -162],
  center: [2, -120],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['roots', 'hands'],
  hook: 'a tall stipe in a thick tangle of forked fronds, frond arms with paired air bladders and a crown of air-bladder floats',
});

export default {
  provenance: provenance('content/families/quobwrack/brief.ts', 'P07', 1),
  arts: [quobwrack, quobtangle],
} satisfies FormArtModule;
