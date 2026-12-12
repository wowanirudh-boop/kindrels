import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  hemBand,
  hollowEyes,
  lf,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
  wispTrail,
} from '../../art/plans/kit';

const family = 'sootflit';
/** Soot indigo fur and membranes, lavender-grey smoke and finger bones, ember glow, hot yellow core. */
const palette = { base: '#4A4466', second: '#B8B0CC', accent: '#F2733A', extra: '#FFC14D' };
const r = Math.round;
const batch = 'art2-d';
type XY = [number, number];
const lerp = (a: XY, b: XY, t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const away = (p: XY, from: XY, d: number): XY => {
  const l = Math.hypot(p[0] - from[0], p[1] - from[1]) || 1;
  return [p[0] + ((p[0] - from[0]) / l) * d, p[1] + ((p[1] - from[1]) / l) * d];
};
const P = (p: XY) => `${r(p[0])} ${r(p[1])}`;

/**
 * A membrane wing: the arm from shoulder to wrist, lavender finger bones fanning from the wrist,
 * the soot membrane between them, and a trailing edge that tatters into smoke wisps (one wisp
 * point between each pair of fingers), the wisp ends lit by embers (clipped marks, near wing).
 */
function wing(sh: XY, wr: XY, tips: XY[], back: XY, depth: number, embers = 0, es = 1): Prim[] {
  let d = `M${P(sh)}L${P(wr)}L${P(tips[0] as XY)}`;
  const wisps: XY[] = [];
  const edge = [...tips, back];
  for (let i = 0; i + 1 < edge.length; i++) {
    const a = edge[i] as XY;
    const b = edge[i + 1] as XY;
    const n1 = away(lerp(a, b, 0.3), wr, -depth * 1.3);
    const w = away(lerp(a, b, 0.58), wr, depth * 0.35);
    const n2 = away(lerp(a, b, 0.8), wr, -depth * 1.1);
    d += `Q${P(lerp(a, n1, 0.5))} ${P(n1)}L${P(w)}L${P(n2)}Q${P(lerp(n2, b, 0.4))} ${P(b)}`;
    wisps.push(w);
  }
  const out: Prim[] = [pa('base', `${d}Z`)];
  out.push(sub(ca('base', sh[0], sh[1], wr[0], wr[1], 9, 7), 0.5));
  for (const t of tips) out.push(lw(`M${P(wr)}L${P(away(t, wr, -12))}`, 0.9));
  for (const w of wisps.slice(0, embers)) {
    const deg = r((Math.atan2(w[1] - wr[1], w[0] - wr[0]) * 180) / Math.PI);
    out.push(mk(el('accent', r(w[0]), r(w[1]), r(18 * es), r(12 * es), deg)));
  }
  out.push(
    ...claws('second', [[wr[0], wr[1] - 4]], 11, wr[0] > sh[0] ? -70 : -110, wr[0] > sh[0] ? 0.3 : -0.3),
  );
  return out;
}

/**
 * Ghost cue: the soot body trails off below into broad smoke lobes (no feet), the trail fading
 * to a pale hem at `hem` and below, with one inner curl line.
 */
const smokeTail = (a: XY, b: XY, len: number, angle: number, hem: number): Prim[] => [
  wispTrail('base', a, b, len, { angle, lobes: 3, curl: 0.8 }),
  hemBand('second', a[0] - len, b[0] + 20, hem, len, { n: 3, h: 9 }),
  lw(`M${a[0] + 14} ${a[1] + 14}Q${a[0] + 4} ${a[1] + len * 0.4} ${a[0] + 18} ${a[1] + len * 0.6}`, 0.6),
];

/** A tall pointed ear with an ember-lit inner ear. */
const ear = (base: XY, tip: XY, w: number, bend: number, inner = true): Prim[] => [
  lf('base', base[0], base[1], tip[0], tip[1], w, bend),
  ...(inner
    ? [
        mk(
          lf(
            'accent',
            r(base[0] + (tip[0] - base[0]) * 0.15),
            r(base[1] + (tip[1] - base[1]) * 0.15),
            tip[0],
            tip[1],
            r(w * 0.5),
            bend,
          ),
        ),
      ]
    : []),
];

/**
 * Sootflit: a big-headed bat pup hovering face-on, short rounded wings spread low on three
 * fingers, small round ears, the body ending in a short smoke curl.
 */
const sootflit = form({
  id: 'sootflit',
  family,
  plan: 'chiropter',
  cls: 'xs',
  palette,
  surface: 'fur',
  batch,
  pieces: [
    pc('earF', 'earF', 1, ...ear([-22, -180], [-40, -206], 30, 6, false)),
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [-20, -124],
        [-54, -142],
        [
          [-112, -136],
          [-116, -96],
          [-86, -70],
        ],
        [-24, -96],
        16,
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook', surface: 'matte' },
      ...smokeTail([-30, -104], [28, -98], 70, 110, -50),
    ),
    px(
      'wing',
      'wingN',
      3,
      { role: 'feature', surface: 'matte' },
      ...wing(
        [22, -126],
        [56, -144],
        [
          [114, -140],
          [118, -100],
          [88, -72],
        ],
        [26, -96],
        16,
        2,
      ),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.42 } },
      el('base', 0, -112, 34, 32),
      sub(tuft('base', [-18, -140], [-30, -124], 3, 22), 0.45),
    ),
    px(
      'head',
      'head',
      5,
      {},
      ci('base', 4, -160, 42),
      sub(tuft('base', [-18, -194], [-8, -210], 3, 24), 0.45),
      ...muzzle('second', 30, -144, 15, 11, { nose: 'base', rot: -6 }),
    ),
    pc('ear', 'earN', 6, ...ear([26, -186], [46, -212], 32, -6)),
  ],
  eyes: hollowEyes({
    style: 'round',
    at: [
      [0, -166],
      [26, -168],
    ],
    size: 28,
    iris: 'accent',
  }),
  head: [6, -160],
  mouth: [40, -134],
  center: [0, -114],
  k: 0.98,
  motion: motion('hover', 'swoop', 0.6, 0.05),
  anatomy: ['wings', 'jaws', 'floating', 'tail'],
  hook: 'no feet: the body tapers into a curling lavender smoke tail; wings tatter into ember-lit wisps',
});

/**
 * Sootwraith: seen side-on in a diving swoop, the body angled down towards its prey, both
 * four-fingered wings raised high in the upstroke, their trailing edges burnt through and
 * smouldering; a long smoke tail streams back where legs would be, and an ember glows in its chest.
 */
const sootwraith = form({
  id: 'sootwraith',
  family,
  plan: 'chiropter',
  cls: 'm',
  palette,
  surface: 'fur',
  batch,
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [26, -150],
        [40, -214],
        [
          [76, -250],
          [108, -238],
          [118, -200],
        ],
        [50, -152],
        16,
      ),
    ),
    pc('earF', 'earF', 1, ...ear([60, -124], [30, -146], 24, 4, false)),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook', surface: 'matte' },
      wispTrail('base', [-26, -160], [-2, -100], 116, { angle: 170, lobes: 3, curl: -0.2 }),
      hemBand('second', -160, -30, -124, 70, { n: 3, h: 9 }),
      lw('M-36 -140Q-70 -128 -96 -138', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      { role: 'feature', belly: { fill: 'second', depth: 0.36 } },
      el('base', 12, -128, 48, 30, 26),
      mk(po('accent', 6, -140, 22, -136, 28, -122, 18, -110, 4, -114, -2, -128)),
      sub(po('extra', 8, -132, 18, -128, 16, -118, 6, -120), 0.35),
    ),
    px(
      'wing',
      'wingN',
      4,
      { role: 'feature', surface: 'matte' },
      ...wing(
        [4, -146],
        [-14, -214],
        [
          [-56, -252],
          [-102, -240],
          [-124, -200],
          [-112, -160],
        ],
        [-26, -138],
        20,
        3,
        1.5,
      ),
    ),
    px(
      'head',
      'head',
      5,
      {},
      ci('base', 62, -100, 30),
      sub(tuft('base', [40, -76], [32, -60], 3, 20), 0.45),
      ...muzzle('second', 86, -88, 15, 10, { nose: 'base', rot: 24 }),
    ),
    pc('ear', 'earN', 6, ...ear([70, -126], [38, -154], 26, -4)),
  ],
  eyes: hollowEyes({
    style: 'keen',
    at: [
      [64, -108],
      [84, -106],
    ],
    size: 22,
    iris: 'accent',
  }),
  head: [62, -100],
  mouth: [96, -80],
  center: [12, -128],
  k: 0.9,
  dx: 6,
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['wings', 'jaws', 'floating', 'tail'],
  hook: 'a long smoke tail in place of legs, wide tattered wings burnt through and smouldering, and an ember glowing in its chest',
});

export default {
  provenance: provenance('content/families/sootflit/brief.ts', batch, 1),
  arts: growingStages([sootflit, sootwraith], ['sootglide', 4, 1, -1, 45, 'm']),
} satisfies FormArtModule;
