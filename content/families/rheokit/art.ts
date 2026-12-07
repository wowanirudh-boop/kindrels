import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, lw, motion, pa, po, provenance, px, rr, sub, tube } from '../../art/plans/kit';

const family = 'rheokit';
/** Olive-verdigris hide, pale khaki belly, porcelain-white knob and cyan-white sparks, copper tips. */
const palette = { base: '#4F6B58', second: '#D8CC9C', accent: '#E4F8FA', extra: '#C7773F' };
/** Branch: soot-black hide, ember-orange glowing scutes, white-hot sparks, red-hot knob and belly. */
const blaze = { base: '#2F2B2A', second: '#E8622A', accent: '#FFD45A', extra: '#C23A28' };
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

const kitHead = ghHead([62, -162], 1, -26, 54, 0, 7, { bulb: 'accent', collar: 'extra' });
const rheokit = form({
  id: 'rheokit',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'post',
      'root',
      0,
      { surface: 'matte' },
      rr('second', -6, -56, 76, 112, 8),
      sub(rr('extra', -6, -82, 80, 14, 4), 0.45),
      lw('M-30 -60L-30 -8', 0.7),
      lw('M10 -50L10 -6', 0.7),
    ),
    px(
      'legsF',
      'legFF',
      1,
      hide,
      ...leg([32, -130], [48, -126], [44, -112], 9, [0, 30]),
      ...leg([-34, -128], [-48, -122], [-40, -112], 9, [170, 140]),
    ),
    px(
      'tail',
      'tail1',
      2,
      hide,
      pa(
        'base',
        tube([
          [-34, -122, 15],
          [-58, -110, 12],
          [-66, -82, 10],
          [-62, -50, 9],
          [-66, -34, 8],
        ]),
      ),
      ...paddle([-62, -50], [-66, -34], 30, 20),
      ...fins([
        [-64, -96, 190, 16],
        [-66, -66, 180, 15],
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
          [-40, -122, 16],
          [-10, -130, 22],
          [24, -132, 21],
          [48, -144, 15],
        ]),
      ),
      ...scutes(
        [
          [-24, -142, -100, 16],
          [0, -150, -95, 18],
          [24, -150, -90, 16],
        ],
        'extra',
      ),
    ),
    px(
      'legs',
      'legFN',
      4,
      hide,
      ...leg([36, -126], [56, -118], [52, -112], 10, [10, 40]),
      ...leg([-28, -124], [-42, -116], [-30, -112], 10, [20, 50]),
    ),
    px('jaw', 'jaw', 5, hide, ...kitHead.jaw),
    px('head', 'head', 6, { ...hide, role: 'hook' }, ...kitHead.head),
  ],
  eyes: { style: 'round', at: kitHead.eyes, size: 22, iris: 'extra' },
  head: [62, -162],
  mouth: kitHead.mouth,
  center: [0, -130],
  k: 1.05,
  dx: -22,
  motion: motion('breathe', 'lunge', 0.45, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a hatchling basking on a mooring post, head raised on a needle snout with a porcelain nub',
});

const wyrmHead = ghHead([62, -84], 1, 6, 64, 0, 11, { bulb: 'accent', collar: 'extra' });
const rheowyrm = form({
  id: 'rheowyrm',
  family,
  plan: 'saurian',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    px('legsF', 'legFF', 1, hide, ...leg([20, -96], [4, -76], [-16, -72], 9, [190, 160])),
    px(
      'tail',
      'tail1',
      2,
      hide,
      pa(
        'base',
        tube([
          [-40, -108, 22],
          [-66, -140, 18],
          [-96, -150, 15],
          [-114, -124, 12],
          [-110, -94, 10],
          [-118, -70, 9],
        ]),
      ),
      ...paddle([-112, -84], [-118, -70], 36, 24),
      ...fins([
        [-72, -160, -110, 18],
        [-100, -168, -70, 17],
        [-128, -122, -170, 16],
        [-124, -94, -170, 15],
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
          [-48, -112, 19],
          [-16, -96, 25],
          [20, -88, 23],
          [50, -84, 17],
        ]),
      ),
      ...scutes(
        [
          [-28, -122, -110, 16],
          [4, -114, -95, 18],
          [36, -106, -85, 15],
        ],
        'extra',
      ),
    ),
    px(
      'legs',
      'legFN',
      4,
      hide,
      ...leg([24, -80], [8, -60], [-14, -54], 10, [180, 150]),
      ...leg([-36, -98], [-58, -80], [-82, -82], 10, [190, 160]),
    ),
    px('jaw', 'jaw', 5, hide, ...wyrmHead.jaw),
    px('head', 'head', 6, { ...hide, role: 'hook' }, ...wyrmHead.head),
  ],
  eyes: { style: 'slit', at: wyrmHead.eyes, size: 25, iris: 'extra' },
  head: [62, -84],
  mouth: wyrmHead.mouth,
  center: [-20, -96],
  k: 0.76,
  dx: 0,
  motion: motion('swim', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'swimming in an S-curve, needle snout forward with a porcelain insulator knob on the tip',
});

const stormHead = ghHead([30, -176], 1.1, -78, 66, 36, 15, { bulb: 'accent', collar: 'extra' });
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
    px('arm', 'legFN', 4, hide, ...leg([26, -118], [58, -100], [80, -114], 14, [-30, 0, 30], 18)),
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
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'reared out of the river, jaws open to the sky, the porcelain knob crackling with sparks',
});

const blazeHead = ghHead([52, -44], 1.12, 6, 52, 0, 13, { bulb: 'extra', collar: 'second' });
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
      { ...hide, belly: { fill: 'extra', depth: 0.2 } },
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
        'second',
      ),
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
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'lying low and broad, soot-black with ember-glowing scute rows and a red-hot snout knob',
});

export default {
  provenance: provenance('content/families/rheokit/brief.ts', 'P12', 2),
  arts: [rheokit, rheowyrm, rheostorm, rheoblaze],
} satisfies FormArtModule;
