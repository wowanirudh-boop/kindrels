import type { FormArtModule } from '../../../src/contracts/art';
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

const arcegret = form({
  id: 'arcegret',
  family,
  plan: 'wader',
  cls: 'l',
  palette,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg(-30, -118, -24, -62, -30, 36, 5.6)),
    px(
      'plumes',
      'tail1',
      2,
      { surface: 'glossy', role: 'feature' },
      bolt('base', [
        [-30, -164],
        [-62, -174],
        [-72, -158],
        [-104, -164],
      ]),
      bolt('accent', [
        [-36, -150],
        [-64, -148],
        [-70, -130],
        [-102, -128],
      ]),
      bolt('base', [
        [-36, -138],
        [-56, -122],
        [-58, -104],
        [-84, -92],
      ]),
      star(-114, -166, 12),
      star(-112, -128, 12),
      star(-94, -88, 11),
    ),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'base', depth: 0.3 } },
      el('base', -14, -140, 64, 38, -14),
      sub(tuft('base', [-46, -142], [-78, -150], 4, 28), 0.45),
    ),
    pc('legs', 'legFN', 4, ...leg(0, -124, 12, -64, 4, 42, 6)),
    px('wing', 'wingN', 5, down, ...wing(30, -158, -78, -126, 40)),
    px(
      'head',
      'head',
      6,
      down,
      pa(
        'base',
        tube([
          [20, -152, 15],
          [46, -170, 10],
          [40, -194, 8],
          [32, -208, 8],
          [44, -220, 11],
        ]),
      ),
      sub(tuft('base', [44, -170], [56, -156], 3, 16), 0.45),
      ci('base', 52, -220, 18),
      sub(lf('extra', 58, -214, 74, -216, 11), 0.4),
      ...bill(64, -217, 58, 12, 6),
    ),
    px(
      'crest',
      'crest',
      7,
      { surface: 'glossy', role: 'hook' },
      bolt('accent', [
        [44, -232],
        [28, -236],
        [32, -244],
        [4, -246],
      ]),
      bolt('accent', [
        [36, -226],
        [18, -226],
        [20, -236],
        [-6, -236],
      ]),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [50, -226],
      [60, -227],
    ],
    size: 19,
    iris: 'accent',
  },
  head: [52, -220],
  mouth: [116, -212],
  center: [-14, -142],
  k: 0.95,
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a zigzag lightning crest, now with storm-lit breeding plumes tipped with light stars',
});

export default {
  provenance: provenance('content/families/arcfledge/brief.ts', 'p16', 1),
  arts: [arcfledge, arcegret],
} satisfies FormArtModule;
