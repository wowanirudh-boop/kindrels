import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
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
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'sootflit';
/** Soot indigo fur and membranes, lavender-grey smoke and finger bones, ember glow, hot yellow core. */
const palette = { base: '#4A4466', second: '#B8B0CC', accent: '#F2733A', extra: '#FFC14D' };
const r = Math.round;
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
function wing(sh: XY, wr: XY, tips: XY[], back: XY, depth: number, embers = true): Prim[] {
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
  if (embers)
    for (const w of wisps.slice(0, 3)) {
      const deg = r((Math.atan2(w[1] - wr[1], w[0] - wr[0]) * 180) / Math.PI);
      out.push(mk(el('accent', r(w[0]), r(w[1]), 18, 12, deg)));
    }
  out.push(
    ...claws('second', [[wr[0], wr[1] - 4]], 11, wr[0] > sh[0] ? -70 : -110, wr[0] > sh[0] ? 0.3 : -0.3),
  );
  return out;
}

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

const sootflit = form({
  id: 'sootflit',
  family,
  plan: 'chiropter',
  cls: 'xs',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([-14, -178], [-40, -226], 28, 4, false)),
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [-20, -132],
        [-56, -170],
        [
          [-118, -172],
          [-120, -126],
          [-96, -92],
        ],
        [-26, -104],
        18,
        false,
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook', surface: 'matte' },
      pa(
        'second',
        tube([
          [0, -110, 26],
          [-6, -78, 20],
          [6, -52, 14],
          [26, -40, 9],
          [38, -50, 6],
        ]),
      ),
      sub(lf('second', -10, -74, -40, -40, 16, 6), 0.45),
      lw('M-8 -92Q-16 -76 -6 -62', 0.6),
    ),
    px(
      'wing',
      'wingN',
      3,
      { role: 'feature', surface: 'matte' },
      ...wing(
        [22, -134],
        [58, -172],
        [
          [120, -176],
          [122, -128],
          [98, -92],
        ],
        [26, -104],
        18,
      ),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.42 } },
      el('base', 0, -118, 32, 34),
      sub(tuft('base', [-18, -150], [-30, -132], 3, 22), 0.45),
    ),
    px(
      'head',
      'head',
      5,
      {},
      ci('base', 6, -160, 36),
      sub(tuft('base', [-14, -188], [-4, -204], 3, 24), 0.45),
      ...muzzle('second', 32, -146, 14, 10, { nose: 'base', rot: -6 }),
    ),
    pc('ear', 'earN', 6, ...ear([22, -184], [48, -232], 30, -4)),
  ],
  eyes: {
    style: 'round',
    at: [
      [4, -166],
      [28, -168],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [8, -160],
  mouth: [40, -140],
  center: [0, -120],
  k: 0.92,
  motion: motion('hover', 'swoop', 0.6, 0.05),
  anatomy: ['wings', 'jaws', 'floating', 'tail'],
  hook: 'no feet: the body tapers into a curling lavender smoke tail; wings tatter into ember-lit wisps',
  batch: 'P13',
});

const sootwraith = form({
  id: 'sootwraith',
  family,
  plan: 'chiropter',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear([-12, -194], [-34, -244], 24, 4, false)),
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [-18, -152],
        [-50, -218],
        [
          [-104, -250],
          [-126, -196],
          [-122, -142],
          [-92, -104],
        ],
        [-24, -114],
        20,
        false,
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook', surface: 'matte' },
      pa(
        'second',
        tube([
          [0, -118, 26],
          [-14, -86, 21],
          [-8, -52, 16],
          [14, -28, 12],
          [42, -20, 9],
          [58, -34, 7],
          [50, -50, 5],
        ]),
      ),
      sub(lf('second', -14, -80, -50, -46, 18, 8), 0.45),
      sub(lf('second', 2, -46, -20, -6, 14, -6), 0.45),
      lw('M-12 -100Q-22 -80 -12 -60', 0.6),
    ),
    px(
      'wing',
      'wingN',
      3,
      { role: 'feature', surface: 'matte' },
      ...wing(
        [20, -154],
        [52, -220],
        [
          [108, -252],
          [128, -198],
          [124, -144],
          [94, -106],
        ],
        [24, -116],
        20,
      ),
    ),
    px(
      'body',
      'body',
      4,
      { role: 'feature', belly: { fill: 'second', depth: 0.36 } },
      el('base', 0, -134, 36, 46, 4),
      mk(po('accent', 2, -160, 16, -156, 26, -146, 22, -132, 28, -120, 14, -112, 2, -118, -4, -134, 4, -144)),
      sub(po('extra', 10, -148, 18, -140, 16, -128, 8, -124, 6, -136), 0.35),
      sub(tuft('base', [-20, -170], [-34, -150], 3, 24), 0.45),
      sub(tuft('base', [26, -110], [40, -96], 3, 18), 0.45),
    ),
    px(
      'head',
      'head',
      5,
      {},
      ci('base', 8, -186, 30),
      sub(tuft('base', [-10, -208], [0, -222], 3, 22), 0.45),
      ...muzzle('second', 30, -174, 14, 9, { nose: 'base', rot: -6 }),
    ),
    pc('ear', 'earN', 6, ...ear([20, -206], [42, -252], 26, -4)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [6, -192],
      [26, -194],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [10, -186],
  mouth: [38, -168],
  center: [0, -134],
  k: 0.9,
  dy: -2,
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['wings', 'jaws', 'floating', 'tail'],
  hook: 'a long smoke tail in place of legs, wide tattered wings with ember-lit wisps, and an ember glowing in its chest',
  batch: 'P13',
});

export default {
  provenance: provenance('content/families/sootflit/brief.ts', 'P13', 1),
  arts: [sootflit, sootwraith],
} satisfies FormArtModule;
