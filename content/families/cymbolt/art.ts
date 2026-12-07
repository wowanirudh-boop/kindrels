import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'cymbolt';
/** Royal-blue scales, storm-lavender membranes and belly, yellow lightning, pale horns and claws. */
const palette = { base: '#2F45A8', second: '#A3ABE3', accent: '#FFD23A', extra: '#EEF1FB' };
const r = (v: number) => Math.round(v);
type XY = [number, number];

/** A zigzag bolt from `a` to `b` with `n` kinks of `amp` units, `w` thick, tapering to a point. */
function bolt(a: XY, b: XY, n: number, amp: number, w: number) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const mid: XY[] = [a];
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const s = i % 2 ? amp : -amp;
    mid.push([a[0] + dx * t + nx * s, a[1] + dy * t + ny * s]);
  }
  const left: number[] = [];
  const right: number[] = [];
  mid.forEach(([x, y], i) => {
    const h = (w / 2) * (1 - (0.5 * i) / (n + 1));
    left.push(r(x + nx * h), r(y + ny * h));
    right.unshift(r(y - ny * h));
    right.unshift(r(x - nx * h));
  });
  return po('accent', ...left, r(b[0]), r(b[1]), ...right);
}

/**
 * A bat-boned wing: an arm from the shoulder to the elbow and the wrist, three finger bones
 * fanning from the wrist to their tips, the storm-grey membrane scalloping between the tips and
 * back to the body at `root`, a thumb claw, and (near wing) forked lightning veins in the membrane.
 */
function wing(sh: XY, elb: XY, wr: XY, tips: [XY, XY, XY], root: XY, t: number, veins: boolean) {
  const [a, b, c] = tips;
  const pull = (p: XY, q: XY, k = 0.22): string => {
    // The trailing edge between two tips bows in towards the wrist.
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    return `${r(mx + (wr[0] - mx) * k)} ${r(my + (wr[1] - my) * k)}`;
  };
  const out = [
    pa(
      'second',
      `M${wr[0]} ${wr[1]}L${a[0]} ${a[1]}Q${pull(a, b)} ${b[0]} ${b[1]}Q${pull(b, c)} ${c[0]} ${c[1]}Q${pull(c, root, 0.16)} ${root[0]} ${root[1]}L${sh[0]} ${sh[1]}L${elb[0]} ${elb[1]}Z`,
    ),
  ];
  if (veins) {
    const m1: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const m2: XY = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
    const from = (m: XY, k: number): XY => [wr[0] + (m[0] - wr[0]) * k, wr[1] + (m[1] - wr[1]) * k];
    out.push(mk(bolt(from(m1, 0.16), from(m1, 0.98), 3, 11, 26)));
    out.push(mk(bolt(from(m2, 0.16), from(m2, 0.98), 3, 11, 26)));
  }
  out.push(ca('base', sh[0], sh[1], elb[0], elb[1], t * 1.25, t));
  out.push(sub(ca('base', elb[0], elb[1], wr[0], wr[1], t, t * 0.8), 0.5));
  // Finger bones: heavy seams from the wrist out to each tip.
  for (const p of tips)
    out.push(
      lw(`M${wr[0]} ${wr[1]}L${r(wr[0] + (p[0] - wr[0]) * 0.9)} ${r(wr[1] + (p[1] - wr[1]) * 0.9)}`, 1.4),
    );
  if (veins) out.push(...claws('extra', [[wr[0] + 2, wr[1] - 3]], Math.max(11, t * 1.4), -60, 0.3));
  return out;
}

/** Triangular back plates along `pts` ([x, y, size]), leaning back. */
const plates = (pts: [number, number, number][]) =>
  pts.map(([x, y, s]) =>
    sub(po('accent', r(x - s * 0.55), y, r(x - s * 0.35), r(y - s), r(x + s * 0.5), y), 0.45),
  );

/** A swept-back horn from (x, y) of length `len`, rising at `deg` degrees above the backward line. */
function horn(x: number, y: number, len: number, w: number, deg: number) {
  const a = ((180 + deg) * Math.PI) / 180;
  const tx = x + Math.cos(a) * len;
  const ty = y - Math.sin((deg * Math.PI) / 180) * len;
  return pa(
    'extra',
    `M${r(x - w * 0.2)} ${r(y - w * 0.7)}Q${r((x + tx) / 2)} ${r((y + ty) / 2 - w * 0.5)} ${r(tx)} ${r(ty)}Q${r((x + tx) / 2 + w * 0.3)} ${r((y + ty) / 2 + w * 0.5)} ${r(x + w * 0.5)} ${r(y + w * 0.4)}Z`,
  );
}

const leg = (hip: XY, knee: XY, ankle: XY, t: number, near = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.7,
    fill: 'base',
    foot: 'paw',
    footFill: 'base',
    toes: near ? 3 : 0,
    ...(near ? { claws: 'extra' as const } : {}),
    footLen: t * 2.2,
  });

/**
 * A short storm frill fanning back from the cheek at (x, y): three swept spines of size `s` joined
 * by lavender webbing, with spine seams and a forked bolt in the web.
 */
const frill = (x: number, y: number, s: number) => [
  pa(
    'second',
    `M${x} ${r(y - s * 0.3)}L${r(x - s * 1.1)} ${r(y - s * 0.62)}Q${r(x - s * 0.8)} ${r(y - s * 0.3)} ${r(x - s * 1.2)} ${r(y - s * 0.02)}Q${r(x - s * 0.8)} ${r(y + s * 0.12)} ${r(x - s * 1.0)} ${r(y + s * 0.5)}L${x} ${r(y + s * 0.34)}Z`,
  ),
  lw(`M${x} ${r(y - s * 0.2)}L${r(x - s * 1.0)} ${r(y - s * 0.56)}`, 0.8),
  lw(`M${x} ${r(y + s * 0.05)}L${r(x - s * 1.1)} ${r(y - s * 0.02)}`, 0.8),
  lw(`M${x} ${r(y + s * 0.28)}L${r(x - s * 0.92)} ${r(y + s * 0.46)}`, 0.8),
  mk(bolt([x - s * 0.2, y - s * 0.12], [x - s * 0.95, y - s * 0.3], 2, s * 0.08, s * 0.3)),
];

const cymbolt = form({
  id: 'cymbolt',
  family,
  batch: 'P02',
  plan: 'drake',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [-4, -98],
        [-14, -142],
        [16, -180],
        [
          [-22, -214],
          [-60, -198],
          [-74, -150],
        ],
        [-38, -98],
        7.5,
        false,
      ),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ...leg([20, -70], [34, -44], [28, -18], 14, false),
      ...leg([-58, -66], [-44, -40], [-56, -18], 14, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      {},
      pa(
        'base',
        tube([
          [-62, -62, 20],
          [-100, -48, 13],
          [-126, -58, 8],
          [-138, -84, 5],
        ]),
      ),
      sub(po('base', -146, -76, -150, -112, -124, -92), 0.5),
      ...plates([
        [-88, -62, 16],
        [-114, -64, 13],
      ]),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.42 } },
      el('base', -16, -70, 56, 38, -6),
      ...plates([
        [-54, -100, 18],
        [-24, -108, 20],
      ]),
      lw('M-4 -46Q8 -40 22 -44', 0.6),
      lw('M-24 -42Q-10 -36 4 -38', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([32, -66], [46, -40], [42, -16], 15),
      ...leg([-40, -62], [-26, -36], [-38, -16], 17),
    ),
    px(
      'head',
      'head',
      6,
      {},
      horn(42, -146, 50, 22, 18),
      sub(horn(56, -152, 44, 20, 32), 0.5),
      ca('base', 24, -94, 46, -116, 24, 22),
      ci('base', 62, -122, 36),
      el('base', 94, -108, 26, 18, -6),
      lw('M70 -96Q90 -94 116 -104', 0.8),
      lw('M110 -118L116 -116', 0.7),
    ),
    px(
      'wing',
      'wingN',
      7,
      { role: 'hook' },
      ...wing(
        [-20, -92],
        [-44, -134],
        [-24, -176],
        [
          [-64, -208],
          [-106, -172],
          [-110, -120],
        ],
        [-72, -86],
        8,
        true,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [68, -128],
      [88, -130],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [62, -122],
  mouth: [114, -102],
  center: [-16, -70],
  motion: motion('breathe', 'swoop', 0.4, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a chubby blue hatchling holding up two small bat-boned wings veined with forked yellow lightning',
  k: 0.86,
  dx: 12,
  dy: -1,
});

const cymbastorm = form({
  id: 'cymbastorm',
  family,
  batch: 'P02',
  plan: 'drake',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [6, -150],
        [-4, -216],
        [10, -296],
        [
          [-34, -340],
          [-96, -330],
          [-128, -262],
        ],
        [-48, -134],
        10.5,
        false,
      ),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ...leg([-44, -76], [-22, -44], [-36, -18], 20, false),
      ...leg([30, -140], [50, -116], [76, -130], 19, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      {},
      pa(
        'base',
        tube([
          [-40, -70, 28],
          [-100, -38, 19],
          [-160, -22, 12],
          [-210, -32, 7],
        ]),
      ),
      sub(po('base', -220, -24, -232, -62, -198, -44), 0.5),
      ...plates([
        [-100, -54, 20],
        [-144, -34, 17],
        [-182, -30, 13],
      ]),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.3 } },
      el('base', -6, -100, 62, 46, -38),
      pa(
        'base',
        tube([
          [14, -130, 32],
          [40, -182, 23],
          [62, -236, 19],
        ]),
      ),
      ...plates([
        [-56, -120, 22],
        [-26, -154, 24],
        [12, -194, 20],
      ]),
      lw('M30 -116Q42 -108 54 -116', 0.6),
      lw('M44 -150Q54 -144 64 -152', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([-28, -78], [-2, -44], [-16, -16], 24),
      ...leg([40, -136], [64, -108], [90, -122], 19),
    ),
    px('frill', 'head', 6, { role: 'feature' }, ...frill(66, -246, 50)),
    px(
      'head',
      'head',
      7,
      {},
      horn(66, -268, 72, 26, 20),
      sub(horn(80, -276, 58, 32, 34), 0.5),
      el('base', 88, -254, 40, 29, -12),
      el('base', 124, -240, 32, 19, -10),
      lw('M94 -230Q120 -224 152 -236', 0.8),
      lw('M146 -254L152 -252', 0.7),
    ),
    px(
      'wing',
      'wingN',
      8,
      { role: 'hook' },
      ...wing(
        [-12, -138],
        [-50, -200],
        [-72, -282],
        [
          [-140, -318],
          [-210, -250],
          [-204, -160],
        ],
        [-94, -104],
        10.5,
        true,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [96, -264],
      [116, -266],
    ],
    size: 33,
    iris: 'accent',
  },
  head: [90, -254],
  mouth: [152, -234],
  center: [-6, -110],
  motion: motion('breathe', 'swoop', 0.3, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a rearing royal-blue drake with neck raised under wide-spread bat-boned wings forked with yellow lightning',
  k: 0.61,
  dx: 28,
  dy: -1,
});

export default {
  provenance: provenance('content/families/cymbolt/brief.ts', 'P02', 1),
  arts: [cymbolt, cymbastorm],
} satisfies FormArtModule;
