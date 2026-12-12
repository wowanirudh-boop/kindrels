import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'arcfledge';
/** White plumage, slate legs and wing tips, electric-yellow bill, crest bolts and lores. */
const palette = { base: '#F1EEDC', second: '#4E5A6E', accent: '#F5CE2E', extra: '#9FE0EE' };
const down = { surface: 'fur' } as const;
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A zigzag bolt of even width `w` along `pts`, ending in a point. */
function bolt(fill: 'accent' | 'base', pts: XY[], w = 11) {
  const L: XY[] = [];
  const R: XY[] = [];
  const nrm = (a: XY, b: XY): XY => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i] as XY;
    const n1 = nrm(pts[Math.max(0, i - 1)] as XY, pts[Math.max(1, i)] as XY);
    const n2 = nrm(pts[Math.min(i, n - 2)] as XY, pts[Math.min(i + 1, n - 1)] as XY);
    const nl = Math.hypot(n1[0] + n2[0], n1[1] + n2[1]) || 1;
    const nx = (n1[0] + n2[0]) / nl;
    const ny = (n1[1] + n2[1]) / nl;
    const m = Math.min(1.8, 1 / Math.max(0.3, nx * n1[0] + ny * n1[1])) * (w / 2);
    L.push([r1(p[0] + nx * m), r1(p[1] + ny * m)]);
    R.push([r1(p[0] - nx * m), r1(p[1] - ny * m)]);
  }
  const a = pts[n - 2] as XY;
  const b = pts[n - 1] as XY;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const tip: XY = [r1(b[0] + ((b[0] - a[0]) / l) * w * 1.2), r1(b[1] + ((b[1] - a[1]) / l) * w * 1.2)];
  return po(fill, ...[...L, tip, ...R.reverse()].flat());
}

/** A four-point light star. */
const star = (x: number, y: number, r: number) => {
  const p: number[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const rr = i % 2 ? r * 0.42 : r;
    p.push(r1(x + Math.cos(a) * rr), r1(y + Math.sin(a) * rr));
  }
  return sub(po('accent', ...p), 0.45);
};

/** A stilt leg: feathered thigh, slate shank and tarsus with a knobbed heel, long toes. */
const leg = (hx: number, hy: number, ax: number, ay: number, fx: number, toe: number, t: number) => [
  ca('second', hx, hy, ax, ay, t, Math.max(5.5, t * 0.85)),
  ca('second', ax, ay, fx, -8, Math.max(5.5, t * 0.85), Math.max(5.5, t * 0.8)),
  sub(ci('second', ax, ay, t * 1.15), 0.45),
  sub(lf('second', fx - 4, -5, fx + toe, -5, 11), 0.45),
  sub(lf('second', fx + 4, -5, fx - toe * 0.45, -5, 11), 0.45),
  lw(`M${fx + 4} -9L${fx + toe * 0.6} -6`, 0.6),
];

/** A dagger bill from (x, y), `len` long and `h` deep at the base, with a gape seam. */
const bill = (x: number, y: number, len: number, h: number, drop = 4) => [
  pa(
    'accent',
    `M${x} ${y - h / 2}Q${x + len * 0.5} ${y - h * 0.42} ${x + len} ${y + drop}Q${x + len * 0.5} ${y + h * 0.5} ${x} ${y + h / 2}Z`,
  ),
  lw(`M${x + 4} ${y + 1}Q${x + len * 0.5} ${y + 2} ${x + len * 0.9} ${y + drop}`, 0.7),
];

/** A folded wing: a covert leaf with layered primaries, slate tips. */
const wing = (rx: number, ry: number, tx: number, ty: number, w: number) => {
  const a = (Math.atan2(ty - ry, tx - rx) * 180) / Math.PI;
  const len = Math.hypot(tx - rx, ty - ry);
  const mx = rx + (tx - rx) * 0.5;
  const my = ry + (ty - ry) * 0.5;
  return [
    ...feathers('second', [mx, my], a - 8, a + 8, 3, len * 0.55, w * 0.42),
    lf('base', rx, ry, rx + (tx - rx) * 0.82, ry + (ty - ry) * 0.82, w, -6),
    ...feathers('base', [rx + (tx - rx) * 0.3, ry + (ty - ry) * 0.3], a - 4, a + 6, 3, len * 0.5, w * 0.5),
  ];
};

const arcfledge = form({
  id: 'arcfledge',
  family,
  plan: 'wader',
  cls: 's',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg(-30, -84, -26, -50, -32, 34, 6)),
    px('tail', 'tail1', 2, down, tuft('base', [-52, -126], [-86, -142], 3, 30)),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'base', depth: 0.3 } },
      el('base', -12, -118, 54, 44, -10),
      sub(tuft('base', [14, -98], [26, -74], 4, 34), 0.45),
      sub(tuft('base', [-30, -86], [-36, -66], 3, 26), 0.45),
    ),
    pc('legs', 'legFN', 4, ...leg(0, -88, 8, -50, 4, 40, 6.5)),
    px('wing', 'wingN', 5, down, ...wing(22, -136, -70, -104, 40)),
    px(
      'head',
      'head',
      6,
      down,
      pa(
        'base',
        tube([
          [16, -136, 22],
          [30, -156, 18],
          [36, -176, 20],
        ]),
      ),
      ci('base', 38, -182, 30),
      sub(tuft('base', [12, -168], [-6, -160], 3, 24), 0.45),
      sub(lf('extra', 58, -178, 76, -180, 12), 0.4),
      ...bill(62, -180, 56, 16),
    ),
    px(
      'crest',
      'crest',
      7,
      { surface: 'glossy', role: 'hook' },
      bolt(
        'accent',
        [
          [30, -206],
          [16, -220],
          [26, -226],
          [4, -238],
        ],
        11,
      ),
      bolt(
        'accent',
        [
          [20, -196],
          [2, -204],
          [10, -212],
          [-14, -220],
        ],
        11,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [40, -190],
      [56, -191],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [38, -182],
  mouth: [110, -178],
  center: [-12, -118],
  k: 0.96,
  dx: 2,
  motion: motion('bob', 'strike', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a crest of two zigzag lightning plumes on a downy white chick',
});

/** A stilt leg with the heel (ankle) bending backwards: thin tibia, tarsus and three long toes. */
const stilt = (hx: number, hy: number, ax: number, ay: number, fx: number, toe: number) => [
  ca('second', hx, hy, ax, ay, 5.5, 5),
  ca('second', ax, ay, fx, -7, 5, 5),
  sub(ci('second', ax, ay, 7.5), 0.45),
  sub(lf('second', fx - 4, -5, fx + toe, -5, 11), 0.45),
  sub(lf('second', fx, -6, fx + toe * 0.7, -14, 11, -2), 0.45),
  sub(lf('second', fx + 4, -5, fx - toe * 0.5, -5, 11), 0.45),
];

const arcstilt = form({
  id: 'arcstilt',
  family,
  plan: 'wader',
  cls: 'l',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...stilt(-26, -88, -38, -48, -24, 40)),
    px(
      'plumes',
      'tail1',
      2,
      { surface: 'glossy', role: 'feature' },
      bolt('base', [
        [-56, -118],
        [-76, -128],
        [-84, -114],
        [-104, -118],
      ]),
      bolt('base', [
        [-60, -108],
        [-78, -104],
        [-82, -88],
        [-102, -84],
      ]),
      bolt('base', [
        [-58, -98],
        [-70, -86],
        [-70, -70],
        [-88, -58],
      ]),
      star(-112, -120, 11),
      star(-110, -82, 11),
    ),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'base', depth: 0.32 } },
      pa(
        'base',
        'M30 -128C30 -156 -14 -160 -54 -142L-100 -122C-64 -106 -14 -98 14 -106C26 -110 30 -118 30 -128Z',
      ),
    ),
    pc('legs', 'legFN', 4, ...stilt(-6, -88, -16, -48, 0, 44)),
    px('wing', 'wingN', 5, down, ...wing(24, -118, -90, -100, 34)),
    px(
      'head',
      'head',
      6,
      down,
      pa(
        'base',
        tube([
          [18, -118, 13],
          [40, -140, 9],
          [46, -164, 8],
          [30, -186, 8],
          [40, -200, 10],
        ]),
      ),
      sub(tuft('base', [36, -136], [50, -120], 3, 16), 0.45),
      ci('base', 50, -204, 17),
      sub(lf('extra', 56, -198, 72, -200, 11), 0.4),
      ...bill(62, -201, 48, 11, 6),
    ),
    px(
      'crest',
      'crest',
      7,
      { surface: 'glossy', role: 'hook' },
      bolt(
        'accent',
        [
          [42, -216],
          [24, -226],
          [30, -232],
          [-2, -232],
        ],
        11,
      ),
      bolt(
        'accent',
        [
          [36, -208],
          [16, -212],
          [20, -222],
          [-16, -218],
        ],
        11,
      ),
      bolt(
        'accent',
        [
          [36, -198],
          [16, -194],
          [16, -204],
          [-16, -198],
        ],
        11,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [48, -210],
      [60, -211],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [50, -204],
  mouth: [114, -196],
  center: [-24, -110],
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a big zigzag lightning crest on a tall S-necked egret, with storm-lit breeding plumes tipped with light stars',
});

export default {
  provenance: provenance('content/families/arcfledge/brief.ts', 'p16', 1),
  arts: growingStages([arcfledge, arcstilt], ['arcpinion', 0, 1, -15, -1, 'm']),
} satisfies FormArtModule;
