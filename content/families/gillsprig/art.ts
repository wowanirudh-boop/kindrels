import type { FormArtModule } from '../../../src/contracts/art';
import { el, form, lf, limb, ln, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'gillsprig';
/** Soft coral skin, fern-green gill fronds, aqua fin membranes, a cream belly. */
const palette = { base: '#E98C7F', second: '#4E9A47', accent: '#56C6D2', extra: '#F6EAD0' };
type XY = [number, number];
type P = [number, number, number][];
const R = (v: number) => Math.round(v);

/** A fern frond: a tapering blade with saw-toothed pinnae angled to the tip, and a midrib. */
function frond(root: XY, ang: number, len: number, w: number, n: number) {
  const a = (ang * Math.PI) / 180;
  const u: XY = [Math.cos(a), Math.sin(a)];
  const at = (t: number, o: number) =>
    `${R(root[0] + u[0] * len * t - u[1] * o)} ${R(root[1] + u[1] * len * t + u[0] * o)}`;
  const hw = (t: number) => w * (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, t * 1.25))) * (1 - t * 0.6);
  const side = (sg: 1 | -1) => {
    const out: string[] = [];
    for (let i = 0; i < n; i++) {
      const t0 = 0.12 + (0.84 * i) / n;
      const t1 = 0.12 + (0.84 * (i + 1)) / n;
      out.push(
        `Q${at(t0 + 0.2 / n, sg * hw(t0) * 1.05)} ${at(t1, sg * hw(t1))}`,
        `L${at(t1, sg * hw(t1) * 0.35)}`,
      );
    }
    return out;
  };
  const left = side(1);
  // Walk out along one side, round the tip, and back down the other.
  const back: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const t0 = 0.12 + (0.84 * i) / n;
    const t1 = 0.12 + (0.84 * (i + 1)) / n;
    back.push(`L${at(t1, -hw(t1))}`, `Q${at(t0 + 0.2 / n, -hw(t0) * 1.05)} ${at(t0, -hw(t0) * 0.35)}`);
  }
  const d = `M${at(0, 4)}L${at(0.12, 4)}${left.join('')}L${at(1, 0)}${back.join('')}L${at(0, -4)}Z`;
  return [pa('second', d), lw(`M${at(0.05, 0)}L${at(0.92, 0)}`, 0.6)];
}

/** A splayed salamander leg: haunch, shin, and three long toes fanned on the ground. */
const leg = (
  hip: XY,
  knee: XY,
  ankle: XY,
  t: number,
  dir: 1 | -1 = 1,
  fy = ankle[1] > -24 ? -R(Math.max(12, t * 1.2) / 2) - 3 : ankle[1] + 4,
) => [
  ...limb({ hip, knee, ankle, thigh: t, shin: R(Math.max(7, t * 0.8)), fill: 'base', foot: 'none' }),
  ...[-1, 0, 1].map((i) =>
    sub(
      lf(
        'base',
        ankle[0],
        fy,
        R(ankle[0] + dir * (18 + 5 * (1 - Math.abs(i))) * (t / 10)),
        fy + i * (fy < -20 ? 5 : 2),
        R(Math.max(12, t * 1.2)),
        i * 2,
      ),
      0.45,
    ),
  ),
];

interface Newt {
  id: string;
  cls: 's' | 'm' | 'l';
  body: P;
  head: [number, number, number, number, number];
  fronds: [number, number, number, number, number][];
  legs: [XY, XY, XY, number][];
  fin: string;
  veins: string[];
  leafy: boolean;
  eyes: XY[];
  eye: number;
  k: number;
  hook: string;
}

function newt(c: Newt) {
  const [hx, hy, hrx, hry, hrot] = c.head;
  const near = c.legs.slice(2);
  const far = c.legs.slice(0, 2);
  return form({
    id: c.id,
    family,
    plan: 'saurian',
    cls: c.cls,
    palette,
    batch: 'P05',
    surface: 'glossy',
    pieces: [
      px(
        'gills',
        'crest',
        1,
        { surface: 'matte', role: 'hook' },
        ...c.fronds.flatMap(([x, y, a, l, w]) => frond([x, y], a, l, w, R(l / 9))),
      ),
      pc('legsF', 'legFF', 1, ...far.flatMap(([h, k, a, t]) => leg(h, k, a, t))),
      px(
        'fin',
        'tail2',
        2,
        c.leafy ? { surface: 'matte', role: 'feature' } : { surface: 'gel' },
        pa(c.leafy ? 'second' : 'accent', c.fin),
        ...c.veins.map((v) => lw(v, 0.6)),
      ),
      px(
        'body',
        'body',
        3,
        { surface: 'glossy', belly: { fill: 'extra', depth: 0.18 } },
        pa('base', tube(c.body)),
      ),
      pc('legs', 'legFN', 4, ...near.flatMap(([h, k, a, t]) => leg(h, k, a, t))),
      px(
        'head',
        'head',
        5,
        { surface: 'glossy', belly: { fill: 'extra', depth: 0.2 } },
        el('base', hx, hy, hrx, hry, hrot),
        ln(
          `M${R(hx + hrx * 0.92)} ${R(hy + hry * 0.25)}Q${R(hx + hrx * 0.3)} ${R(hy + hry * 0.5)} ${R(hx - hrx * 0.2)} ${R(hy + hry * 0.4)}`,
        ),
        lw(
          `M${R(hx - hrx * 0.6)} ${R(hy + hry * 0.1)}Q${R(hx - hrx * 0.7)} ${R(hy + hry * 0.6)} ${R(hx - hrx * 0.5)} ${R(hy + hry * 0.85)}`,
          0.6,
        ),
      ),
    ],
    eyes: { style: 'bead', at: c.eyes, size: c.eye },
    head: [hx, hy],
    mouth: [R(hx + hrx * 0.9), R(hy + hry * 0.3)],
    center: [c.body[3]?.[0] ?? 0, c.body[3]?.[1] ?? -40],
    motion: motion('breathe', 'lunge', 0.35, 0.025),
    anatomy: ['legs', 'tail', 'jaws', 'fins'],
    hook: c.hook,
    k: c.k,
  });
}

const gillsprig = newt({
  id: 'gillsprig',
  cls: 's',
  body: [
    [-118, -50, 6],
    [-90, -46, 12],
    [-56, -44, 20],
    [-20, -46, 28],
    [16, -50, 29],
    [44, -58, 24],
  ],
  head: [72, -66, 40, 23, -6],
  fronds: [
    [40, -58, -186, 56, 12],
    [42, -72, -162, 62, 13],
    [48, -84, -138, 54, 12],
  ],
  legs: [
    [[-48, -48], [-72, -38], [-70, -12], 10],
    [[24, -52], [46, -42], [48, -12], 10],
    [[-36, -42], [-62, -28], [-58, -10], 11],
    [[34, -48], [60, -34], [62, -10], 11],
  ],
  fin: 'M-14 -64C-60 -88 -108 -74 -134 -50C-110 -30 -70 -22 -34 -30Z',
  veins: ['M-60 -58L-72 -74', 'M-90 -54L-102 -66'],
  leafy: false,
  eyes: [
    [74, -80],
    [94, -82],
  ],
  eye: 20,
  k: 0.92,
  hook: 'three fern-frond gills fanning from the back of a wide head',
});

const gillfern = newt({
  id: 'gillfern',
  cls: 'm',
  body: [
    [-132, -60, 7],
    [-100, -58, 13],
    [-62, -58, 22],
    [-22, -62, 30],
    [18, -68, 31],
    [46, -80, 26],
  ],
  head: [76, -96, 42, 24, -14],
  fronds: [
    [44, -84, -190, 62, 15],
    [44, -96, -170, 70, 16],
    [48, -108, -150, 70, 16],
    [56, -116, -128, 58, 15],
  ],
  legs: [
    [[-54, -62], [-82, -48], [-82, -14], 11],
    [[26, -66], [48, -52], [52, -14], 11],
    [[-42, -56], [-72, -40], [-68, -10], 12],
    [[36, -62], [66, -56], [84, -34], 12],
  ],
  fin: 'M-24 -78C-76 -104 -126 -88 -150 -62C-126 -42 -84 -36 -48 -44Z',
  veins: ['M-70 -74L-84 -90', 'M-104 -68L-118 -80', 'M-96 -50L-110 -46'],
  leafy: false,
  eyes: [
    [78, -110],
    [98, -114],
  ],
  eye: 23,
  k: 0.8,
  hook: 'four longer fern-frond gills; strides with the head raised',
});

const gillgrove = newt({
  id: 'gillgrove',
  cls: 'l',
  body: [
    [-140, -54, 8],
    [-106, -56, 16],
    [-62, -60, 30],
    [-14, -64, 40],
    [30, -70, 40],
    [62, -82, 32],
  ],
  head: [100, -94, 50, 29, -6],
  fronds: [
    [58, -86, -192, 72, 17],
    [58, -98, -176, 84, 18],
    [60, -110, -158, 88, 18],
    [66, -120, -140, 80, 18],
    [76, -126, -122, 64, 17],
  ],
  legs: [
    [[-70, -60], [-100, -44], [-100, -14], 14],
    [[40, -66], [66, -50], [70, -14], 14],
    [[-56, -54], [-90, -36], [-84, -12], 15],
    [[50, -60], [82, -42], [86, -12], 15],
  ],
  fin: 'M-30 -88C-90 -124 -152 -100 -172 -58C-146 -28 -94 -26 -54 -36Z',
  veins: ['M-40 -62Q-100 -66 -164 -58', 'M-80 -64L-96 -96', 'M-118 -62L-136 -88', 'M-100 -62L-114 -38'],
  leafy: true,
  eyes: [
    [100, -114],
    [124, -118],
  ],
  eye: 25,
  k: 0.72,
  hook: 'a crown of five long fern-frond gills and a broad leaf-shaped tail fin',
});

export default {
  provenance: provenance('content/families/gillsprig/brief.ts', 'P05', 1),
  arts: [gillsprig, gillfern, gillgrove],
} satisfies FormArtModule;
