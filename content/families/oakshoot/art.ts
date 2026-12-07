import type { FormArtModule, MarkingSpec, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  earLeaf,
  el,
  form,
  lf,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  rr,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'oakshoot';
/** Leaf-green hide, dark pine legs, snout and frond blades, bright steel edges, cream calf stripes. */
const palette = { base: '#62A944', second: '#2E4636', accent: '#CFD8E0', extra: '#EDE3B4' };
type XY = [number, number];
type Frond = [XY, XY, number, number];
const r = Math.round;
const hide = { surface: 'matte' } as const;

/**
 * A steel-edged frond: a dark pine leaf blade from `a` to `b` (width w, bend) over a steel blade
 * that shows as a bright bevel along its upper edge, with a midrib seam.
 */
function frond([a, b, w, bend]: Frond, rib = true, leaf = 0.72) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = (b[1] - a[1]) / len;
  const ny = -(b[0] - a[0]) / len;
  const off = w * (0.96 - leaf) * 0.5 + w * 0.12;
  const out = [
    lf('accent', a[0], a[1], b[0], b[1], w, bend),
    sub(
      lf(
        'second',
        r(a[0] - nx * off),
        r(a[1] - ny * off),
        r(b[0] - nx * off * 1.4),
        r(b[1] - ny * off * 1.4),
        r(w * leaf),
        bend,
      ),
      0.45,
    ),
  ];
  if (rib) {
    const mx = (a[0] + b[0]) / 2 + nx * bend * 0.5 - nx * off;
    const my = (a[1] + b[1]) / 2 + ny * bend * 0.5 - ny * off;
    out.push(
      lw(
        `M${a[0]} ${a[1]}Q${r(mx)} ${r(my)} ${r(a[0] + (b[0] - a[0]) * 0.82)} ${r(a[1] + (b[1] - a[1]) * 0.82)}`,
        0.6,
      ),
    );
  }
  return out;
}

/**
 * A tapir leg: a flat haunch (or shoulder) along the thigh that blends into the body, a slim dark
 * shin and a short three-toed foot with steel nails (near legs only carry nails and a toe seam).
 */
const leg = ([hip, knee, ankle, t]: [XY, XY, XY, number], near = true, bark = false) => {
  const len = Math.hypot(knee[0] - hip[0], knee[1] - hip[1]);
  const ang = (Math.atan2(knee[1] - hip[1], knee[0] - hip[0]) * 180) / Math.PI;
  const hx = hip[0] + (knee[0] - hip[0]) * 0.4;
  const hy = hip[1] + (knee[1] - hip[1]) * 0.4;
  // The final's legs are bark all the way up: dark, furrowed haunches like an oak's root flare.
  const haunch = el(bark ? 'second' : 'base', r(hx), r(hy), r(len * 0.6 + t * 0.35), r(t * 0.9), r(ang));
  const rs = Math.max(8, t * 0.5);
  const fy = ankle[1] + 9;
  const fx = ankle[0] + rs * 0.45;
  const out = [
    ca('second', knee[0], knee[1], ankle[0], ankle[1], rs, r(rs * 0.88)),
    near ? sub(haunch, 0.5) : haunch,
    sub(el('second', r(fx), r(fy), r(rs * 1.45), 8), 0.5),
  ];
  if (bark) {
    // Bark: furrows down the shin and a ring at the knee, like an old oak's trunk.
    const dx = ankle[0] - knee[0];
    const dy = ankle[1] - knee[1];
    const L = Math.hypot(dx, dy) || 1;
    const [ux, uy, vx, vy] = [dx / L, dy / L, -dy / L, dx / L];
    const P = (u: number, v: number) => `${r(knee[0] + ux * u + vx * v)} ${r(knee[1] + uy * u + vy * v)}`;
    out.push(
      lw(
        `M${P(L * 0.1, -rs * 0.1)}Q${P(L * 0.4, rs * 0.3)} ${P(L * 0.62, -rs * 0.15)}L${P(L * 0.88, rs * 0.1)}`,
        0.7,
      ),
    );
    out.push(lw(`M${P(L * 0.42, -rs * 0.9)}Q${P(L * 0.5, 0)} ${P(L * 0.42, rs * 0.9)}`, 0.6));
    const hu = (knee[0] - hip[0]) / (len || 1);
    const hv = (knee[1] - hip[1]) / (len || 1);
    const H = (u: number, v: number) => `${r(hip[0] + hu * u - hv * v)} ${r(hip[1] + hv * u + hu * v)}`;
    out.push(lw(`M${H(len * 0.05, -t * 0.3)}Q${H(len * 0.4, -t * 0.1)} ${H(len * 0.75, -t * 0.35)}`, 0.7));
    out.push(lw(`M${H(len * 0.1, t * 0.35)}Q${H(len * 0.45, t * 0.15)} ${H(len * 0.8, t * 0.4)}`, 0.7));
  }
  if (near) {
    out.push(lw(`M${r(fx + rs * 0.35)} ${fy - 6}L${r(fx + rs * 0.4)} ${fy + 6}`, 0.6));
    out.push(
      ...claws(
        'accent',
        [
          [r(fx + rs * 1.25), fy - 2],
          [r(fx + rs * 0.7), fy + 2],
        ],
        10,
        25,
        0.3,
      ),
    );
  }
  return out;
};

/**
 * A tapir proboscis from (x, y), `len` long: drooping with a slight curl at the tip, or (`curl`)
 * a prehensile trunk that reaches forward and rolls up into a tight upward coil.
 */
const proboscis = (x: number, y: number, len: number, rad: number, curl = false) =>
  tube(
    curl
      ? [
          [x - 6, y - 4, rad * 1.1],
          [x + len * 0.55, y + len * 0.22, rad * 0.92],
          [x + len * 0.95, y + len * 0.2, rad * 0.82],
          [x + len * 1.12, y - len * 0.12, rad * 0.74],
          [x + len * 0.9, y - len * 0.36, rad * 0.66],
          [x + len * 0.7, y - len * 0.16, rad * 0.6],
        ]
      : [
          [x - 6, y - 4, rad * 1.1],
          [x + len * 0.5, y + len * 0.12, rad * 0.9],
          [x + len * 0.85, y + len * 0.42, rad * 0.85],
          [x + len * 0.9, y + len * 0.62, rad * 0.85],
        ],
  );

/** Turns a prim about `c` by `deg`, then shifts it by `sh` (absolute paths only, as this file draws them). */
function turn(p: Prim, c: XY, deg: number, sh: XY = [0, 0]): Prim {
  const a = (deg * Math.PI) / 180;
  const [co, si] = [Math.cos(a), Math.sin(a)];
  const R2 = (x: number, y: number): [number, number] => [
    Math.round((c[0] + sh[0] + (x - c[0]) * co - (y - c[1]) * si) * 10) / 10,
    Math.round((c[1] + sh[1] + (x - c[0]) * si + (y - c[1]) * co) * 10) / 10,
  ];
  if (typeof p.d === 'string') {
    const nums: number[] = [];
    const d = p.d;
    d.replace(/-?\d+(?:\.\d+)?/g, (m) => {
      nums.push(Number(m));
      return m;
    });
    let i = 0;
    const out = nums.map(() => 0);
    for (; i + 1 < nums.length; i += 2) [out[i], out[i + 1]] = R2(nums[i] as number, nums[i + 1] as number);
    let j = 0;
    return { ...p, d: d.replace(/-?\d+(?:\.\d+)?/g, () => String(out[j++])) };
  }
  const v = [...p.d];
  if (p.k === 'ellipse' || p.k === 'circle' || p.k === 'rrect') {
    [v[0], v[1]] = R2(v[0] as number, v[1] as number);
    if (p.k === 'ellipse') v[4] = (v[4] ?? 0) + deg;
    if (p.k === 'rrect') v[5] = (v[5] ?? 0) + deg;
  } else {
    const n = p.k === 'poly' ? v.length : 4;
    for (let i = 0; i + 1 < n; i += 2) [v[i], v[i + 1]] = R2(v[i] as number, v[i + 1] as number);
  }
  return { ...p, d: v };
}

interface TapirSpec {
  id: string;
  cls: 's' | 'm' | 'l';
  /** Body outline: chest, back, high rounded rump, belly. */
  body: string;
  center: XY;
  /** Head centre, radii and tilt. */
  head: [number, number, number, number, number];
  /** Proboscis root, length and root radius. */
  snout: [number, number, number, number];
  /** The dark dorsal saddle: its top follows the back line. */
  saddle: string;
  /** Flank marking: calf stripes or their faint remnants. */
  coat?: 'stripes' | 'faded';
  /** Skin folds on the body: shoulder and flank. */
  folds?: string[];
  ear: [XY, XY, number];
  legsN: [XY, XY, XY, number][];
  legsF: [XY, XY, XY, number][];
  fronds: Frond[];
  frondsF: Frond[];
  tail: [number, number, number, number, number, number];
  eyes: XY[];
  eye: number;
  hook: string;
  k: number;
  dx: number;
  /**
   * Pose: the body, head, fronds and tail turn about a pivot (x, y) by `deg`, then shift by
   * (sx, sy); the legs are drawn in place.
   */
  rot?: [number, number, number, number?, number?];
  /** A prehensile trunk curled up at the tip (final stage). */
  curl?: boolean;
  /** Bark furrows on the legs (final stage). */
  bark?: boolean;
  /** Fronds sprouting from the tail tip: a leaf tuft (stage 2) or one great glaive blade (final). */
  tailFronds?: Frond[];
  /**
   * How much of each frond is still dark leaf (the rest is the steel edge): the blades harden
   * stage by stage until the final's crest is mostly bright steel.
   */
  leaf?: number;
  /** Stage 1: a woody acorn cup (cx, cy, rx, ry) on the back that the sprig sprouts from. */
  acorn?: [number, number, number, number];
  /** Final: a stepped ridge of bark plates (cx, cy, w, h, tilt) over the shoulders and back. */
  ridge?: [number, number, number, number, number][];
}

function tapir(s: TapirSpec) {
  const [hx, hy] = s.head;
  const [sx, sy, sl, sr] = s.snout;
  const [px0, py0, deg, shx, shy] = s.rot ?? [0, 0, 0];
  const sh: XY = [shx ?? 0, shy ?? 0];
  const T = (p: Prim) => (s.rot ? turn(p, [px0, py0], deg, sh) : p);
  const TP = (q: XY): XY => {
    if (!s.rot) return q;
    const d = turn(ci('base', q[0], q[1], 1), [px0, py0], deg, sh).d as number[];
    return [r(d[0] as number), r(d[1] as number)];
  };
  const nose: XY = s.curl ? [r(sx + sl * 0.72), r(sy - sl * 0.2)] : [r(sx + sl * 0.9), r(sy + sl * 0.64)];
  const tip = TP(s.curl ? [r(sx + 4), r(sy + sr + 6)] : [r(sx + sl * 0.9), r(sy + sl * 0.7)]);
  const coat: Record<'stripes' | 'faded', MarkingSpec> = {
    stripes: { kind: 'stripes', fill: 'extra', n: 5, size: 0.1, angle: 8 + deg },
    faded: { kind: 'stripes', fill: 'extra', n: 3, size: 0.08, angle: 8 + deg, area: [0.2, 0.3, 0.75, 0.85] },
  };
  const bark = !!s.bark;
  const leafW = s.leaf ?? 0.72;
  return form({
    id: s.id,
    family,
    plan: 'quadruped',
    cls: s.cls,
    palette,
    surface: 'matte',
    pieces: [
      px('legsF', 'legFF', 1, hide, ...s.legsF.flatMap((l) => leg(l, false))),
      ...(s.frondsF.length
        ? [
            px(
              'frondsF',
              'tail1',
              1,
              { surface: 'metal' },
              ...s.frondsF.flatMap((f) => frond(f, false, leafW)).map(T),
            ),
          ]
        : []),
      px(
        'tail',
        'tail1',
        2,
        { surface: 'metal' },
        T(ca('base', ...s.tail)),
        ...(s.tailFronds ?? []).flatMap((f) => frond(f, true, leafW)).map(T),
      ),
      px(
        'body',
        'body',
        3,
        s.coat ? { ...hide, marking: coat[s.coat] } : hide,
        T(pa('base', s.body)),
        T(sub(pa('second', s.saddle), 0.5)),
        ...(s.folds ?? []).map((d) => T(lw(d, 0.7))),
      ),
      px('legs', 'legFN', 4, hide, ...s.legsN.flatMap((l) => leg(l, true, bark))),
      ...(s.ridge
        ? [
            px(
              'bark',
              'body',
              5,
              { surface: 'matte', role: 'feature' },
              ...s.ridge
                .flatMap(([x, y, w, h, a]) => [
                  sub(rr('second', x, y, w, h, 7, a), 0.55),
                  lw(`M${r(x - w * 0.15)} ${r(y - h * 0.38)}L${r(x - w * 0.05)} ${r(y + h * 0.4)}`, 0.7),
                ])
                .map(T),
            ),
          ]
        : []),
      px(
        'fronds',
        'body',
        5,
        { surface: 'metal', role: 'hook' },
        ...s.fronds.flatMap((f) => frond(f, true, leafW)).map(T),
        ...(s.acorn
          ? [
              sub(el('extra', ...s.acorn), 0.5),
              lw(
                `M${r(s.acorn[0] - s.acorn[2] * 0.8)} ${r(s.acorn[1] - s.acorn[3] * 0.1)}Q${s.acorn[0]} ${r(s.acorn[1] + s.acorn[3] * 0.5)} ${r(s.acorn[0] + s.acorn[2] * 0.8)} ${r(s.acorn[1] - s.acorn[3] * 0.1)}`,
                0.7,
              ),
              lw(
                `M${r(s.acorn[0] - s.acorn[2] * 0.3)} ${r(s.acorn[1] - s.acorn[3] * 0.8)}L${r(s.acorn[0] - s.acorn[2] * 0.4)} ${r(s.acorn[1] + s.acorn[3] * 0.6)}`,
                0.6,
              ),
              lw(
                `M${r(s.acorn[0] + s.acorn[2] * 0.3)} ${r(s.acorn[1] - s.acorn[3] * 0.8)}L${r(s.acorn[0] + s.acorn[2] * 0.4)} ${r(s.acorn[1] + s.acorn[3] * 0.6)}`,
                0.6,
              ),
            ].map(T)
          : []),
      ),
      px(
        'head',
        'head',
        6,
        hide,
        ...[
          el('base', ...s.head),
          sub(pa('base', proboscis(sx, sy, sl, sr, s.curl)), 0.55),
          sub(el('second', nose[0], nose[1], r(sr * 0.95), r(sr * 0.75), s.curl ? -60 : 20), 0.45),
          lw(
            `M${r(sx - 14)} ${r(sy + sr + 4)}Q${r(sx)} ${r(sy + sr + 10)} ${r(sx + 10)} ${r(sy + sr + 2)}`,
            0.8,
          ),
          lw(
            `M${r(sx + sl * 0.42)} ${r(sy + sl * 0.12 - sr * 0.8)}Q${r(sx + sl * 0.5)} ${r(sy + sl * 0.12)} ${r(sx + sl * 0.44)} ${r(sy + sl * 0.12 + sr * 0.8)}`,
            0.6,
          ),
        ].map(T),
      ),
      pc('ear', 'earN', 7, ...earLeaf('base', 'extra', s.ear[0], s.ear[1], s.ear[2], 4).map(T)),
    ],
    eyes: { style: 'gentle', at: s.eyes.map(TP), size: s.eye, iris: 'second', lidFill: 'base' },
    head: TP([hx, hy]),
    mouth: tip,
    center: s.center,
    motion: motion('breathe', s.cls === 'l' ? 'slam' : 'lunge', 0.4, 0.03),
    anatomy: ['legs', 'tail', 'jaws'],
    hook: s.hook,
    batch: 'ART2-C',
    k: s.k,
    dx: s.dx,
  });
}

const oakshoot = tapir({
  id: 'oakshoot',
  cls: 's',
  body: 'M58 -54C72 -82 62 -112 32 -116C2 -120 -20 -126 -46 -130C-84 -134 -102 -106 -98 -80C-94 -56 -78 -46 -56 -44L40 -42Z',
  saddle:
    'M32 -116C2 -120 -20 -126 -46 -130C-84 -134 -102 -106 -98 -84Q-80 -98 -58 -102Q-20 -98 8 -104Q24 -106 32 -116Z',
  coat: 'stripes',
  center: [-14, -86],
  head: [72, -94, 38, 32, 18],
  snout: [100, -84, 24, 12],
  ear: [[56, -116], [48, -144], 22],
  legsN: [
    [[28, -72], [36, -42], [36, -18], 15],
    [[-44, -44], [-6, -30], [-20, -18], 20],
  ],
  legsF: [
    [[14, -72], [18, -42], [16, -18], 13],
    [[-58, -46], [-24, -32], [-38, -18], 16],
  ],
  fronds: [
    [[-14, -120], [-52, -160], 24, -6],
    [[-10, -122], [-26, -178], 26, -4],
    [[-6, -120], [12, -164], 22, 4],
  ],
  frondsF: [],
  tail: [-84, -100, -96, -90, 7, 5.5],
  eyes: [
    [76, -104],
    [94, -102],
  ],
  eye: 21,
  acorn: [-10, -118, 22, 13],
  hook: 'a single sprig of three steel-edged leaflets sprouting from an acorn cup on the back of a striped calf',
  /** Sits back on its haunches like a puppy, head up. */
  rot: [-56, -44, -26, 0, 26],
  k: 0.96,
  dx: 8,
});

const oakshear = tapir({
  id: 'oakshear',
  cls: 'm',
  body: 'M66 -70C82 -100 70 -134 38 -138C6 -142 -24 -146 -52 -150C-96 -154 -114 -122 -110 -94C-106 -70 -90 -60 -66 -58L48 -56Z',
  saddle:
    'M38 -138C6 -142 -24 -146 -52 -150C-96 -154 -114 -122 -110 -98Q-90 -114 -64 -118Q-24 -112 10 -120Q28 -124 38 -138Z',
  coat: 'faded',
  center: [-18, -104],
  head: [92, -70, 40, 32, 42],
  snout: [112, -50, 48, 12.5],
  ear: [[74, -98], [62, -128], 24],
  legsN: [
    [[46, -84], [70, -52], [82, -18], 16],
    [[-66, -98], [-84, -54], [-104, -18], 21],
  ],
  legsF: [
    [[30, -84], [22, -46], [6, -18], 14],
    [[-84, -98], [-70, -52], [-58, -18], 17],
  ],
  fronds: [
    [[22, -134], [36, -188], 24, 6],
    [[4, -138], [-2, -208], 28, 4],
    [[-18, -144], [-48, -214], 30, -2],
    [[-40, -148], [-90, -202], 28, -6],
    [[-62, -148], [-118, -178], 24, -6],
  ],
  frondsF: [
    [[-8, -140], [18, -200], 22, 4],
    [[-30, -146], [-70, -210], 24, -4],
  ],
  tail: [-104, -114, -116, -102, 7.5, 6.5],
  eyes: [
    [94, -80],
    [110, -72],
  ],
  eye: 22,
  folds: ['M-48 -88Q-14 -80 22 -88', 'M-30 -84L-22 -100', 'M-6 -82L2 -96'],
  hook: 'a fan of five steel-edged frond blades along the spine',
  k: 0.82,
  dx: -16,
});

const oakglaive = tapir({
  id: 'oakglaive',
  cls: 'l',
  body: 'M70 -64C88 -100 78 -142 40 -150C4 -156 -30 -160 -60 -162C-108 -164 -126 -128 -120 -94C-116 -66 -96 -54 -70 -52L52 -50Z',
  saddle:
    'M40 -150C4 -156 -30 -160 -60 -162C-108 -164 -126 -128 -120 -104Q-98 -124 -70 -128Q-30 -124 8 -132Q28 -136 40 -150Z',
  center: [-22, -106],
  head: [88, -90, 42, 34, 34],
  snout: [112, -76, 46, 14],
  ear: [[70, -118], [60, -144], 27],
  folds: ['M40 -120Q30 -96 36 -72', 'M-60 -92Q-20 -82 20 -92', 'M-40 -88L-30 -106', 'M-12 -84L-4 -102'],
  legsN: [
    [[26, -146], [64, -128], [72, -96], 18],
    [[-62, -84], [-40, -48], [-52, -18], 24],
  ],
  legsF: [
    [[10, -150], [50, -150], [66, -122], 15],
    [[-86, -86], [-74, -48], [-88, -18], 19],
  ],
  fronds: [
    [[-2, -184], [-12, -244], 32, 2],
    [[-38, -190], [-66, -246], 32, -2],
    [[-70, -180], [-110, -222], 32, -4],
  ],
  frondsF: [],
  ridge: [
    [26, -160, 40, 34, -10],
    [-6, -172, 44, 46, -4],
    [-42, -176, 42, 42, 2],
    [-76, -164, 38, 32, 10],
  ],
  tail: [-112, -118, -124, -104, 8, 7],
  tailFronds: [[[-118, -108], [-174, -122], 46, -10]],
  leaf: 0.48,
  eyes: [
    [94, -102],
    [113, -98],
  ],
  eye: 25,
  hook: 'a stepped ridge of bark plates crowned by three steel blade fronds, with a great steel glaive blade on the tail',
  /** Rears up on its hind legs, trunk curled, to slam down with its whole weight. */
  rot: [-90, -70, -32],
  curl: true,
  bark: true,
  k: 0.72,
  dx: 20,
});

export default {
  provenance: provenance('content/families/oakshoot/brief.ts', 'ART2-C', 1),
  arts: [oakshoot, oakshear, oakglaive],
} satisfies FormArtModule;
