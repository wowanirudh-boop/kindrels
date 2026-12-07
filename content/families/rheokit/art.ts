import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, lw, motion, pa, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'rheokit';
/** Olive-verdigris hide, pale khaki belly, porcelain-white knob and cyan-white sparks, copper tips. */
const palette = { base: '#4F6B58', second: '#D8CC9C', accent: '#E4F8FA', extra: '#C7773F' };
/**
 * Branch: the line's green hide, darker and warmer, with a warm khaki belly; the fire shows only in
 * accents: ember-glowing scute tips, collar and sparks, red-hot snout bulb and shoulder flaps.
 */
const blaze = { base: '#3E5C3F', second: '#D8C08C', accent: '#FFB23A', extra: '#D63A22' };
type XY = [number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
const rd = (v: number) => Math.round(v * 10) / 10;
const hide = { surface: 'glossy' } as const;
const belly = { ...hide, belly: { fill: 'second', depth: 0.34 } } as const;

/** Maps a local point (head frame: +x towards the snout tip) to the world. */
const at = (o: XY, s: number, rot: number) => {
  const a = (rot * Math.PI) / 180;
  const c = Math.cos(a);
  const n = Math.sin(a);
  return (x: number, y: number): XY => [rd(o[0] + (x * c - y * n) * s), rd(o[1] + (x * n + y * c) * s)];
};
const P = (p: XY) => `${p[0]} ${p[1]}`;

/** A four-point spark. */
const spark = (x: number, y: number, r: number, fill: S = 'accent') =>
  sub(
    pa(
      fill,
      `M${x} ${rd(y - r)}Q${x} ${y} ${rd(x + r)} ${y}Q${x} ${y} ${x} ${rd(y + r)}Q${x} ${y} ${rd(x - r)} ${y}Q${x} ${y} ${x} ${rd(y - r)}Z`,
    ),
    0.4,
  );

/**
 * Bony brow knobs: a pair of short swept-back scute crests rising behind the eyes (the line's
 * horns), `h` long in head units; they grow with each stage.
 */
const brow = (L: (x: number, y: number) => XY, s: number, h: number, fill: S) =>
  h <= 0
    ? []
    : (
        [
          [-22, -18],
          [-8, -24],
        ] as XY[]
      ).map(([x, y]) => lf(fill, ...L(x, y), ...L(rd(x - h * 0.7), rd(y - h * 0.75)), rd(14 * s), -2));

/**
 * A vestigial skin sail at the shoulder (the line's wings): a small webbed flap fanned from a root
 * `r` at `ang` degrees, `len` long and `spread` degrees wide, with a scalloped trailing edge between
 * three bony fin rays.
 */
function sail(r: XY, ang: number, len: number, spread: number, fill: S, ribs = true) {
  const T = (d: number, l: number): XY => {
    const a = ((ang + d) * Math.PI) / 180;
    return [rd(r[0] + Math.cos(a) * l), rd(r[1] + Math.sin(a) * l)];
  };
  const h = spread / 2;
  const [a0, a1] = [T(-h - 40, 6), T(h + 40, 6)];
  const [t0, t1, t2] = [T(-h, len * 0.8), T(0, len), T(h, len * 0.86)];
  const d = `M${P(a0)}L${P(t0)}Q${P(T(-h / 2, len * 0.58))} ${P(t1)}Q${P(T(h / 2, len * 0.6))} ${P(t2)}L${P(a1)}Z`;
  return [
    ribs ? sub(pa(fill, d), 0.45) : pa(fill, d),
    ...(ribs
      ? [
          lw(
            `M${P(T(-h / 2, 8))}L${P(T(-h / 2, len * 0.5))}M${P(T(h / 2, 8))}L${P(T(h / 2, len * 0.5))}`,
            0.6,
          ),
        ]
      : []),
  ];
}

/**
 * A long-snouted river head at `o`, turned `rot` degrees: a narrow skull with a raised eye bump, a
 * needle-thin upper jaw `len` long, a lower jaw dropped `open` degrees on its hinge, a zig-zag of
 * fine interlocking teeth, and on the snout tip the knob: a copper collar under a porcelain bulb
 * (`knob` is its radius; under 9 it is only a nub).
 */
function ghHead(
  o: XY,
  s: number,
  rot: number,
  len: number,
  open: number,
  knob: number,
  k: { bulb: S; collar: S },
  horn = 0,
  hornFill: S = 'second',
) {
  const L = at(o, s, rot);
  const tip = 18 + len;
  const hinge: XY = [12, 8];
  const oa = (open * Math.PI) / 180;
  const jl = len + 2;
  const J = (u: number, v: number): [number, number] => [
    hinge[0] + u * Math.cos(oa) - v * Math.sin(oa),
    hinge[1] + u * Math.sin(oa) + v * Math.cos(oa),
  ];
  let teeth = `M${P(L(26, 5))}`;
  for (let x = 32, i = 0; x < tip - 6; x += 8, i++) teeth += `L${P(L(x, i % 2 ? 5 : 10))}`;
  let low = `M${P(L(...J(14, -6)))}`;
  for (let u = 20, i = 0; u < jl - 6; u += 8, i++) low += `L${P(L(...J(u, i % 2 ? -6 : -11)))}`;
  const jaw = [sub(ca('base', ...L(...J(0, 0)), ...L(...J(jl, 0)), 10, 7), 0.55)];
  if (open > 8) jaw.push(lw(low, 0.6));
  const kx = tip + Math.max(knob * 0.55, 4);
  return {
    eyes: [L(-10, -18), L(4, -20)] as [number, number][],
    knobAt: L(kx, -2),
    mouth: L(tip * 0.6, 4),
    jaw,
    head: [
      el('base', ...L(0, 0), rd(30 * s), rd(19 * s), rot),
      ...brow(L, s, horn, hornFill),
      sub(el('base', ...L(-4, -16), rd(15 * s), rd(10 * s), rot), 0.5),
      sub(ca('base', ...L(16, -2), ...L(tip, 0), 11, 8), 0.55),
      lw(teeth, 0.6),
      ...(knob >= 9
        ? [
            sub(el(k.collar, ...L(tip - 2, 0), rd(7 * s), rd(knob * 0.62 * s), rot), 0.45),
            sub(ci(k.bulb, ...L(kx, -2), rd(knob * s)), 0.45),
            lw(
              `M${P(L(kx - knob * 0.4, -2 - knob * 0.8))}Q${P(L(kx + knob * 0.15, -2))} ${P(L(kx - knob * 0.4, -2 + knob * 0.8))}`,
              0.6,
            ),
          ]
        : [sub(ci(k.bulb, ...L(kx, -2), rd(Math.max(7, knob) * s)), 0.45)]),
    ],
  };
}

/**
 * Paired keel scutes: at each [x, y, angle, length] two pointed keels side by side along the spine,
 * each with a coloured tip.
 */
const scutes = (list: [number, number, number, number][], tip: S) =>
  list.flatMap(([x, y, ang, l]) => {
    const a = (ang * Math.PI) / 180;
    const [ux, uy] = [Math.cos(a), Math.sin(a)];
    const [vx, vy] = [-uy, ux];
    return [-6, 6].flatMap((o) => {
      const bx = x + vx * o;
      const by = y + vy * o;
      const t: XY = [rd(bx + ux * l), rd(by + uy * l)];
      const m: XY = [rd(bx + ux * l * 0.45), rd(by + uy * l * 0.45)];
      return [
        sub(po('base', rd(bx - vx * 8), rd(by - vy * 8), t[0], t[1], rd(bx + vx * 8), rd(by + vy * 8)), 0.5),
        sub(lf(tip, m[0], m[1], t[0], t[1], 14, 0), 0.4),
      ];
    });
  });

/** A short splayed leg: upper and lower capsules and three short toes fanning from `c`. */
function leg(a: XY, b: XY, c: XY, r: number, toes: number[], tl = 16) {
  const out = [
    ca('base', a[0], a[1], b[0], b[1], r, r * 0.85),
    sub(ca('base', b[0], b[1], c[0], c[1], r * 0.85, Math.max(6.8, r * 0.7)), 0.5),
  ];
  for (const ang of toes) {
    const t = (ang * Math.PI) / 180;
    out.push(
      sub(ca('base', c[0], c[1], rd(c[0] + Math.cos(t) * tl), rd(c[1] + Math.sin(t) * tl), 7, 6.8), 0.4),
    );
  }
  return out;
}

/** A flat paddle tail end with a crest of short fins along its top ridge. */
const fins = (list: [number, number, number, number][]) =>
  list.map(([x, y, ang, l]) => {
    const a = (ang * Math.PI) / 180;
    return sub(lf('base', x, y, rd(x + Math.cos(a) * l), rd(y + Math.sin(a) * l), 15, -3), 0.5);
  });

/** The flat paddle tail tip: an oval blade continuing the tail from a to b, with a midrib ridge. */
function paddle(a: XY, b: XY, len: number, w: number) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const [ux, uy] = [Math.cos(ang), Math.sin(ang)];
  const c: XY = [rd(b[0] + ux * len * 0.4), rd(b[1] + uy * len * 0.4)];
  const e: XY = [rd(b[0] + ux * len * 0.85), rd(b[1] + uy * len * 0.85)];
  return [
    el('base', c[0], c[1], rd(len / 2), rd(w / 2), rd((ang * 180) / Math.PI)),
    lw(`M${P(b)}L${P(e)}`, 0.7),
  ];
}

const kitHead = ghHead([58, -76], 1.05, -40, 46, 0, 7, { bulb: 'accent', collar: 'extra' }, 18);
const rheokit = form({
  id: 'rheokit',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      hide,
      ...leg([22, -44], [40, -34], [44, -7], 9, [0, -20]),
      ...leg([-36, -42], [-56, -32], [-64, -7], 9, [180, 200]),
    ),
    px(
      'tail',
      'tail1',
      2,
      hide,
      pa(
        'base',
        tube([
          [-38, -40, 16],
          [-68, -32, 13],
          [-94, -40, 10],
          [-106, -60, 9],
          [-102, -80, 8],
        ]),
      ),
      ...paddle([-106, -68], [-102, -80], 30, 20),
      ...fins([
        [-74, -44, -100, 15],
        [-100, -58, -160, 14],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      belly,
      pa(
        'base',
        tube([
          [-42, -38, 17],
          [-12, -42, 23],
          [22, -46, 21],
          [44, -58, 15],
          [54, -68, 13],
        ]),
      ),
      ...scutes(
        [
          [-22, -60, -100, 14],
          [4, -64, -92, 15],
          [28, -64, -75, 13],
        ],
        'extra',
      ),
      ...sail([24, -54], -130, 42, 55, 'second'),
    ),
    px(
      'legs',
      'legFN',
      4,
      hide,
      ...leg([30, -38], [50, -26], [56, -7], 10, [0, -20]),
      ...leg([-30, -36], [-50, -24], [-44, -7], 10, [0, -20]),
    ),
    px('jaw', 'jaw', 5, hide, ...kitHead.jaw),
    px('head', 'head', 6, { ...hide, role: 'hook' }, ...kitHead.head),
  ],
  eyes: { style: 'round', at: kitHead.eyes, size: 22, iris: 'extra' },
  head: [58, -76],
  mouth: kitHead.mouth,
  center: [-6, -44],
  k: 1,
  dx: 0,
  motion: motion('breathe', 'lunge', 0.45, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'wings', 'horns'],
  hook: 'a hatchling basking belly-down, head raised on a short needle snout with a porcelain nub',
});

const wyrmHead = ghHead([62, -66], 1, 0, 64, 0, 11, { bulb: 'accent', collar: 'extra' }, 22);
const rheowyrm = form({
  id: 'rheowyrm',
  family,
  plan: 'saurian',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      hide,
      ...leg([24, -56], [46, -46], [52, -8], 11, [0, -20]),
      ...leg([-48, -54], [-72, -42], [-80, -8], 11, [180, 200]),
    ),
    px(
      'tail',
      'tail1',
      2,
      hide,
      pa(
        'base',
        tube([
          [-58, -50, 22],
          [-92, -56, 17],
          [-116, -74, 13],
          [-128, -98, 10],
          [-126, -118, 9],
        ]),
      ),
      ...paddle([-128, -106], [-126, -120], 38, 26),
      ...fins([
        [-94, -74, -100, 18],
        [-118, -90, -125, 17],
        [-138, -104, -165, 16],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      belly,
      pa(
        'base',
        tube([
          [-62, -48, 22],
          [-26, -54, 29],
          [12, -56, 28],
          [44, -60, 20],
          [58, -64, 15],
        ]),
      ),
      ...scutes(
        [
          [-40, -74, -100, 16],
          [-12, -80, -95, 18],
          [18, -80, -85, 17],
          [42, -76, -78, 14],
        ],
        'extra',
      ),
      ...sail([26, -64], -135, 50, 60, 'second'),
    ),
    px(
      'legs',
      'legFN',
      4,
      hide,
      ...leg([30, -46], [56, -32], [64, -8], 12, [0, -20]),
      ...leg([-40, -44], [-64, -30], [-58, -8], 12, [0, -20]),
    ),
    px('jaw', 'jaw', 5, hide, ...wyrmHead.jaw),
    px('head', 'head', 6, { ...hide, role: 'hook' }, ...wyrmHead.head),
  ],
  eyes: { style: 'slit', at: wyrmHead.eyes, size: 25, iris: 'extra' },
  head: [62, -66],
  mouth: wyrmHead.mouth,
  center: [-20, -56],
  k: 0.76,
  dx: 0,
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'wings', 'horns'],
  hook: 'sprawled belly-down, the long needle snout held forward with a porcelain insulator knob on the tip',
});

const stormHead = ghHead([30, -176], 1.1, -78, 66, 36, 15, { bulb: 'accent', collar: 'extra' }, 24);
const rheostorm = form({
  id: 'rheostorm',
  family,
  plan: 'saurian',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      hide,
      ...leg([-34, -50], [-52, -28], [-44, -10], 14, [10, -10]),
      ...leg([20, -126], [50, -128], [64, -146], 12, [-60, -30]),
    ),
    px(
      'tail',
      'tail1',
      2,
      hide,
      pa(
        'base',
        tube([
          [-40, -54, 32],
          [-72, -32, 26],
          [-102, -24, 20],
          [-124, -40, 15],
          [-130, -66, 12],
          [-124, -88, 10],
        ]),
      ),
      ...paddle([-128, -76], [-124, -88], 40, 28),
      ...fins([
        [-80, -60, -110, 22],
        [-108, -46, -120, 20],
        [-140, -48, -160, 18],
        [-144, -72, -175, 16],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      belly,
      pa(
        'base',
        tube([
          [-44, -50, 34],
          [-24, -94, 38],
          [0, -134, 32],
          [16, -160, 24],
          [26, -170, 20],
        ]),
      ),
      ...scutes(
        [
          [-64, -88, -165, 20],
          [-50, -124, -150, 20],
          [-26, -160, -135, 18],
        ],
        'extra',
      ),
    ),
    px('legs', 'legFN', 4, hide, ...leg([-14, -56], [18, -34], [6, -11], 16, [0, -14, 180])),
    px(
      'arm',
      'legFN',
      4,
      hide,
      ...sail([32, -116], -40, 66, 65, 'extra', false),
      ...leg([26, -118], [58, -100], [80, -114], 14, [-30, 0, 30], 18),
    ),
    px('jaw', 'jaw', 5, hide, ...stormHead.jaw),
    px(
      'head',
      'head',
      6,
      { ...hide, role: 'hook' },
      ...stormHead.head,
      spark(rd(stormHead.knobAt[0] - 28), rd(stormHead.knobAt[1] - 4), 17),
      spark(rd(stormHead.knobAt[0] + 18), rd(stormHead.knobAt[1] + 22), 14),
    ),
  ],
  eyes: { style: 'keen', at: stormHead.eyes, size: 25, iris: 'extra' },
  head: [30, -176],
  mouth: stormHead.mouth,
  center: [-20, -100],
  k: 0.78,
  dx: 22,
  motion: motion('breathe', 'strike', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'wings', 'horns'],
  hook: 'reared out of the river, jaws open to the sky, the porcelain knob crackling with sparks',
});

const blazeHead = ghHead([52, -44], 1.12, 6, 52, 0, 13, { bulb: 'extra', collar: 'accent' }, 24, 'accent');
const rheoblaze = form({
  id: 'rheoblaze',
  family,
  plan: 'saurian',
  cls: 'l',
  palette: blaze,
  surface: 'glossy',
  pieces: [
    px(
      'legsF',
      'legFF',
      1,
      hide,
      ...leg([24, -44], [46, -34], [50, -11], 14, [0, -15]),
      ...leg([-44, -46], [-66, -36], [-74, -11], 14, [180, 195]),
    ),
    px(
      'tail',
      'tail1',
      2,
      hide,
      pa(
        'base',
        tube([
          [-56, -50, 30],
          [-92, -42, 22],
          [-120, -54, 16],
          [-134, -88, 12],
        ]),
      ),
      ...paddle([-133, -76], [-134, -90], 44, 26),
      ...fins([
        [-94, -62, -100, 20],
        [-124, -66, -150, 18],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      { ...hide, belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        tube([
          [-64, -50, 30],
          [-30, -60, 46],
          [6, -60, 46],
          [34, -50, 28],
          [48, -44, 18],
        ]),
      ),
      ...scutes(
        [
          [-56, -82, -120, 20],
          [-34, -100, -105, 27],
          [-8, -108, -92, 30],
          [18, -102, -78, 22],
        ],
        'accent',
      ),
      ...sail([26, -70], -140, 56, 60, 'extra'),
    ),
    px(
      'legs',
      'legFN',
      4,
      hide,
      ...leg([32, -36], [58, -26], [64, -11], 16, [0, -15]),
      ...leg([-36, -38], [-58, -26], [-50, -11], 16, [0, -15]),
    ),
    px('jaw', 'jaw', 5, hide, ...blazeHead.jaw),
    px(
      'head',
      'head',
      6,
      { ...hide, role: 'hook' },
      ...blazeHead.head,
      spark(rd(blazeHead.knobAt[0] - 4), rd(blazeHead.knobAt[1] - 26), 13),
    ),
  ],
  eyes: { style: 'stern', at: blazeHead.eyes, size: 24, iris: 'accent' },
  head: [52, -44],
  mouth: blazeHead.mouth,
  center: [-10, -54],
  k: 0.76,
  dx: 4,
  motion: motion('breathe', 'slam', 0.25, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'wings', 'horns'],
  hook: "lying low and broad in the line's green, ember-glowing scute tips, ember shoulder flaps and a red-hot snout knob",
});

export default {
  provenance: provenance('content/families/rheokit/brief.ts', 'P12', 3),
  arts: [rheokit, rheowyrm, rheostorm, rheoblaze],
} satisfies FormArtModule;
