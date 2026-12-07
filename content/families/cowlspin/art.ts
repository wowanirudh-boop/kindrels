import type { FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  jointLeg,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'cowlspin';
/** Near-black plum, pale bone crescents, plum-magenta eyes and hood lining, dusty lilac knee bands. */
const palette = { base: '#4E3C60', second: '#EADCC8', accent: '#C2569A', extra: '#8E7FA6' } as const;
const chitin = { surface: 'chitin' } as const;
type XY = [number, number];
const r = Math.round;

/**
 * A crescent from tip a to tip b: the outer edge bows `out` units to the left of travel, the inner
 * edge `inn` units (less than `out`), so the crescent is thickest in the middle.
 */
function crescent(
  a: XY,
  b: XY,
  out: number,
  inn: number,
  fill: 'second' | 'accent' | 'base' = 'second',
): Prim {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = (b[1] - a[1]) / l;
  const ny = -(b[0] - a[0]) / l;
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  return pa(
    fill,
    `M${a[0]} ${a[1]}Q${r(mx + nx * out * 2)} ${r(my + ny * out * 2)} ${b[0]} ${b[1]}Q${r(mx + nx * inn * 2)} ${r(my + ny * inn * 2)} ${a[0]} ${a[1]}Z`,
  );
}

/**
 * A long jointed spider leg (hip, knee, ankle, foot): femur, tibia and tarsus tapering to `min`,
 * each later segment a sub-part; near legs get lilac bands at the joints and a small tarsal claw.
 */
function leg(pts: XY[], rad: number, min: number, near = true): Prim[] {
  const radii = [rad, rad * 0.85, rad * 0.72].map((v) => Math.max(min, v));
  const out: Prim[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const p = pts[i] as XY;
    const q = pts[i + 1] as XY;
    const r0 = radii[i] ?? min;
    const seg = ca('base', p[0], p[1], q[0], q[1], r0, Math.max(min, r0 * 0.9));
    out.push(i ? sub(seg, 0.45) : seg);
  }
  if (near) {
    for (const k of pts.slice(1, 3)) out.push(sub(ci('extra', k[0], k[1], r(rad * 1.1)), 0.45));
    const f = pts[3] as XY;
    const dir = f[0] >= (pts[2] as XY)[0] ? 0 : 180;
    out.push(...claws('extra', [[f[0], f[1] - 3]], 11, dir, dir ? -0.3 : 0.3));
  }
  return out;
}

/** The hooked fangs: two thick chelicera bases with pale fangs curving down and back. */
function fangs(x: number, y: number, len: number, t: number): Prim[] {
  return [
    ca('base', x - 10, y - 14, x - 8, y + 4, 10 * t, 9 * t),
    sub(ca('base', x + 2, y - 14, x + 4, y + 4, 10 * t, 9 * t), 0.5),
    ...claws(
      'second',
      [
        [x - 9, y + 4],
        [x + 4, y + 6],
      ],
      len,
      100,
      0.55,
    ),
  ];
}

const shift = (l: XY[], dx: number, dy: number): XY[] =>
  l.map(([x, y], i) => [x + (i ? dx : dx / 2), y + (i === 3 ? 0 : dy)]);

interface SpiderOpts {
  id: string;
  cls: 's' | 'm';
  legs: XY[][];
  far: [number, number];
  rad: number;
  abdomen: [number, number, number, number, number];
  marks: Prim[];
  thorax: [number, number, number, number, number];
  palp: XY[];
  /** The cowl: a dark hood with a peaked back point, framing the face. */
  hood: string;
  folds: string[];
  /** The pale crescent rim inside the cowl, and the face set into it. */
  rim: [number, number, number, number, number];
  face: [number, number, number, number, number];
  fang: [number, number, number];
  eyes: XY[];
  eye: number;
  k: number;
  dx?: number;
  dy?: number;
  hook: string;
}

function spider(o: SpiderOpts) {
  const [ax, ay, arx, ary, aa] = o.abdomen;
  const t = 1 / o.k;
  return form({
    id: o.id,
    family,
    plan: 'arachnid',
    cls: o.cls,
    surface: 'chitin',
    palette,
    batch: 'P02',
    pieces: [
      pc(
        'legsF',
        'legBF',
        1,
        ...o.legs.flatMap((l) => leg(shift(l, o.far[0], o.far[1]), o.rad * 0.92, 5.2 * t, false)),
      ),
      pc('legs', 'legBN', 2, ...o.legs.flatMap((l) => leg(l, o.rad, 5.4 * t))),
      px(
        'body',
        'body',
        3,
        chitin,
        el('base', ax, ay, arx, ary, aa),
        sub(el('base', ax - arx * 0.96, ay + ary * 0.3, 12 * t, 9 * t, -20), 0.5),
        ...o.marks,
        lw(
          `M${r(ax - arx * 0.7)} ${r(ay + ary * 0.6)}Q${ax} ${r(ay + ary)} ${r(ax + arx * 0.75)} ${r(ay + ary * 0.45)}`,
          0.6,
        ),
      ),
      px('thorax', 'body', 4, chitin, el('base', ...o.thorax), ...jointLeg('base', o.palp, 6.6 * t)),
      px(
        'hood',
        'head',
        5,
        { role: 'hook' },
        pa('base', o.hood),
        ...o.folds.map((f) => lw(f, 0.6)),
        sub(el('second', ...o.rim), 0.5),
      ),
      px('face', 'head', 6, chitin, el('base', ...o.face), ...fangs(o.fang[0], o.fang[1], o.fang[2], t)),
    ],
    eyes: { style: 'keen', at: o.eyes, size: o.eye, iris: 'accent' },
    head: [o.face[0], o.face[1]],
    mouth: [o.fang[0], o.fang[1] + 6],
    center: [ax, ay],
    k: o.k,
    dx: o.dx,
    dy: o.dy,
    motion: motion('breathe', 'pounce', 0.55, 0.025),
    anatomy: ['legs', 'jaws'],
    hook: o.hook,
  });
}

const cowlspin = spider({
  id: 'cowlspin',
  cls: 's',
  legs: [
    [
      [28, -60],
      [56, -128],
      [90, -112],
      [114, -4],
    ],
    [
      [18, -58],
      [30, -140],
      [60, -104],
      [72, -4],
    ],
    [
      [6, -56],
      [-20, -138],
      [-46, -102],
      [-56, -4],
    ],
    [
      [-2, -54],
      [-50, -122],
      [-82, -104],
      [-104, -4],
    ],
  ],
  far: [14, -12],
  rad: 5.6,
  abdomen: [-46, -70, 44, 36, -14],
  marks: [mk(crescent([-78, -86], [-38, -100], 16, 4)), mk(crescent([-60, -62], [-20, -76], 15, 3))],
  thorax: [18, -60, 32, 24, -6],
  palp: [
    [54, -54],
    [84, -60],
    [92, -38],
  ],
  hood: 'M-6 -64Q-6 -102 8 -128Q24 -112 42 -108Q86 -104 94 -70Q96 -48 82 -38L40 -42Q8 -48 -6 -64Z',
  folds: ['M10 -112Q14 -88 12 -66', 'M26 -104Q32 -82 30 -56'],
  rim: [62, -72, 31, 29, 0],
  face: [64, -70, 23, 20, -6],
  fang: [72, -50, 18],
  eyes: [
    [60, -76],
    [76, -72],
  ],
  eye: 19.5,
  k: 0.95,
  dx: -8,
  dy: -1.5,
  hook: 'a peaked dark cowl over the front body, a pale crescent rim framing the face',
});

const cowlfang = spider({
  id: 'cowlfang',
  cls: 'm',
  legs: [
    [
      [34, -126],
      [64, -196],
      [106, -204],
      [124, -170],
    ],
    [
      [24, -114],
      [58, -162],
      [92, -112],
      [108, -4],
    ],
    [
      [6, -102],
      [-14, -166],
      [-46, -112],
      [-58, -4],
    ],
    [
      [-4, -94],
      [-62, -142],
      [-96, -102],
      [-114, -4],
    ],
  ],
  far: [14, -12],
  rad: 6.4,
  abdomen: [-54, -62, 52, 44, -24],
  marks: [mk(crescent([-92, -40], [-46, -100], 26, 10))],
  thorax: [14, -112, 40, 30, -40],
  palp: [
    [44, -100],
    [82, -112],
    [94, -88],
  ],
  hood: 'M-14 -112Q-18 -160 2 -190Q18 -172 36 -168Q82 -164 92 -124Q94 -100 80 -88L40 -94Q0 -98 -14 -112Z',
  folds: ['M4 -172Q8 -140 4 -112', 'M20 -164Q26 -136 24 -104'],
  rim: [58, -128, 35, 33, 0],
  face: [60, -126, 27, 24, -10],
  fang: [66, -102, 30],
  eyes: [
    [56, -134],
    [74, -129],
  ],
  eye: 22,
  k: 0.88,
  dx: -6,
  dy: -2,
  hook: 'a raised peaked cowl with a pale crescent rim, long hooked fangs bared beneath it',
});

export default {
  provenance: provenance('content/families/cowlspin/brief.ts', 'P02', 1),
  arts: [cowlspin, cowlfang],
} satisfies FormArtModule;
