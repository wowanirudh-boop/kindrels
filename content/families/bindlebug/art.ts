import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, claws, el, form, jointLeg, lw, motion, pa, pc, provenance, px, sub } from '../../art/plans/kit';

const family = 'bindlebug';
/** Slate-blue plates, a cream underside and legs, terracotta tile ridges, dark antenna tips. */
const palette = { base: '#7C8DA6', second: '#E6E1D6', accent: '#C9653F', extra: '#3E475C' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

interface Dome {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** Plate count, the rim line (y) and the depth of each plate's rim lobe. */
  n: number;
  bot: number;
  lobe: number;
}

const topY = (d: Dome, x: number) => d.cy - d.ry * Math.sqrt(Math.max(0, 1 - ((x - d.cx) / d.rx) ** 2));

/**
 * Overlapping tergites over the dome, drawn tail first: each plate's rounded trailing edge laps
 * over the plate behind it, and its rim ends in a lobe, so the skirt is scalloped.
 */
function tergites(d: Dome, tiles = false): Prim[] {
  const xa = d.cx - d.rx * 0.94;
  const xb = d.cx + d.rx * 0.8;
  const w = (xb - xa) / d.n;
  const out: Prim[] = [];
  for (let i = 0; i < d.n; i++) {
    const a = xa + i * w;
    const b = Math.min(d.cx + d.rx * 0.98, a + w * 1.4);
    let p = `M${r1(b)} ${r1(topY(d, b) - 2)}`;
    for (let k = 1; k <= 4; k++) {
      const x = b + ((a - b) * k) / 4;
      p += `L${r1(x)} ${r1(topY(d, x) - 2)}`;
    }
    const ta = topY(d, a) - 2;
    p += `Q${r1(a - w * 0.4)} ${r1((ta + d.bot) / 2)} ${r1(a)} ${r1(d.bot)}`;
    p += `Q${r1(a + w * 0.5)} ${r1(d.bot + d.lobe * 1.6)} ${r1(b)} ${r1(d.bot)}Z`;
    out.push(sub(pa('base', p), 0.5));
    if (tiles) {
      const m = a + w * 0.55;
      const ang = (Math.atan2(topY(d, m + 4) - topY(d, m - 4), 8) * 180) / Math.PI;
      out.push(sub(el('accent', r1(m), r1(topY(d, m) - 4), r1(w * 0.62), 10, r1(ang)), 0.45));
    }
  }
  return out;
}

/**
 * A row of short jointed legs from the rim to the ground, rear first: the rear legs rake back and
 * the front legs reach forward (`spread`), each knee lifted out past the rim.
 */
const legRow = (xs: number[], top: number, knee: number, r: number, spread: number, hook = false) =>
  xs.flatMap((x, i) => {
    const t = xs.length === 1 ? 0.5 : i / (xs.length - 1);
    const f = (t - 0.5) * 2 * spread;
    const dir = t < 0.5 ? -1 : 1;
    return jointLeg(
      'second',
      [
        [x, top],
        [x + dir * (12 + Math.abs(f) * 0.5), knee],
        [x + dir * 4 + f * 0.9, -5],
      ],
      r,
      hook ? { hook: 'extra' } : {},
    );
  });

/** An elbowed antenna: a scape up, a whip forward and down, and a dark tip. */
const antenna = (pts: XY[], r: number): Prim[] => {
  const t = pts[pts.length - 1] as XY;
  return [...jointLeg('base', pts, r), sub(el('extra', t[0], t[1], r * 1.3, r * 1.1), 0.45)];
};

/** The head shield: a domed cephalon with a seam, mouthparts and two antennae. */
function headPiece(cx: number, cy: number, rx: number, ry: number, ant: [XY[], XY[]], r: number): ArtPiece {
  return px(
    'head',
    'head',
    6,
    { surface: 'chitin' },
    ...antenna(ant[0], r),
    el('base', cx, cy, rx, ry, 8),
    sub(el('second', cx + rx * 0.62, cy + ry * 0.58, rx * 0.34, ry * 0.3, 8), 0.45),
    ...claws('extra', [[cx + rx * 0.78, cy + ry * 0.7]], 11, 80, 0.5),
    lw(
      `M${r1(cx - rx * 0.55)} ${r1(cy - ry * 0.75)}Q${r1(cx - rx * 0.2)} ${r1(cy)} ${r1(cx - rx * 0.45)} ${r1(cy + ry * 0.85)}`,
      0.7,
    ),
    ...antenna(ant[1], r),
  );
}

function bug(
  id: string,
  cls: 'xs' | 's' | 'm',
  d: Dome,
  o: {
    head: [number, number, number, number];
    ant: [XY[], XY[]];
    antR: number;
    legsN: number[];
    legsF: number[];
    leg: [number, number, number];
    hooks?: boolean;
    tail?: Prim[];
    tiles?: boolean;
    eyes: XY[];
    eye: number;
    k?: number;
    dx?: number;
    anatomy: ('legs' | 'jaws' | 'shell' | 'tail')[];
    hook: string;
    attack: 'strike' | 'slam';
  },
) {
  const [hx, hy, hrx, hry] = o.head;
  const pieces: ArtPiece[] = [
    pc('legsF', 'legBF', 1, ...legRow(o.legsF, d.bot + 4, o.leg[0] - 2, o.leg[1], o.leg[2], o.hooks)),
  ];
  if (o.tail) pieces.push(pc('tail', 'tail1', 2, ...o.tail));
  pieces.push(
    px(
      'body',
      'body',
      3,
      { surface: 'chitin', role: 'hook', belly: { fill: 'second', depth: 0.32 } },
      el('base', d.cx, d.cy, d.rx, d.ry),
      ...tergites(d, o.tiles),
    ),
    pc('legs', 'legFN', 4, ...legRow(o.legsN, d.bot + 2, o.leg[0], o.leg[1], o.leg[2], o.hooks)),
    headPiece(hx, hy, hrx, hry, o.ant, o.antR),
  );
  return form({
    id,
    family,
    plan: 'myriapod',
    batch: 'P01',
    cls,
    palette,
    surface: 'chitin',
    pieces,
    eyes: { style: 'bead', at: o.eyes, size: o.eye },
    head: [hx, hy],
    mouth: [hx + hrx * 0.8, hy + hry * 0.6],
    center: [d.cx, d.cy],
    k: o.k,
    dx: o.dx,
    motion: motion('slither', o.attack, 0.6, 0.025),
    anatomy: o.anatomy,
    hook: o.hook,
  });
}

const bindlebug = bug(
  'bindlebug',
  'xs',
  { cx: -14, cy: -70, rx: 86, ry: 64, n: 6, bot: -42, lobe: 11 },
  {
    head: [72, -48, 32, 28],
    ant: [
      [
        [66, -70],
        [86, -104],
        [104, -86],
      ],
      [
        [80, -68],
        [104, -96],
        [122, -72],
      ],
    ],
    antR: 5,
    legsN: [-62, -26, 8, 40],
    legsF: [-44, -8, 26],
    leg: [-24, 5.5, 8],
    eyes: [
      [74, -54],
      [92, -55],
    ],
    eye: 22,
    dx: -8,
    anatomy: ['legs', 'jaws', 'shell'],
    hook: 'a short high dome of overlapping slate plates with a scalloped rim',
    attack: 'strike',
  },
);

const bindleback = bug(
  'bindleback',
  's',
  { cx: -10, cy: -82, rx: 84, ry: 52, n: 8, bot: -60, lobe: 11 },
  {
    head: [76, -62, 28, 25],
    ant: [
      [
        [70, -82],
        [88, -118],
        [102, -98],
      ],
      [
        [84, -80],
        [102, -112],
        [113, -90],
      ],
    ],
    antR: 5,
    legsN: [-70, -38, -6, 26, 56],
    legsF: [-54, -22, 10, 42],
    leg: [-36, 6, 12],
    tail: [
      sub(ca('second', -88, -70, -114, -50, 7, 6), 0.5),
      sub(ca('second', -84, -64, -104, -36, 7, 6), 0.5),
    ],
    eyes: [
      [78, -68],
      [94, -69],
    ],
    eye: 20,
    anatomy: ['legs', 'jaws', 'shell', 'tail'],
    hook: 'a long low dome of eight slate plates with a scalloped rim and forked tail prongs',
    attack: 'strike',
  },
);

const bindlehulk = bug(
  'bindlehulk',
  'm',
  { cx: -2, cy: -104, rx: 84, ry: 70, n: 7, bot: -74, lobe: 14 },
  {
    head: [80, -88, 32, 30],
    ant: [
      [
        [72, -112],
        [90, -160],
        [106, -132],
      ],
      [
        [88, -110],
        [108, -152],
        [118, -122],
      ],
    ],
    antR: 5.5,
    legsN: [-72, -40, -8, 24, 54],
    legsF: [-56, -24, 8, 40],
    leg: [-42, 7, 14],
    hooks: true,
    tiles: true,
    tail: [
      sub(ca('second', -82, -88, -108, -68, 8, 6), 0.5),
      sub(ca('second', -78, -80, -100, -50, 8, 6), 0.5),
    ],
    eyes: [
      [82, -96],
      [100, -97],
    ],
    eye: 22,
    anatomy: ['legs', 'jaws', 'shell', 'tail'],
    hook: 'a heavy dome of slate plates, each ridged with a terracotta tile',
    attack: 'slam',
  },
);

export default {
  provenance: provenance('content/families/bindlebug/brief.ts', 'P01', 1),
  arts: [bindlebug, bindleback, bindlehulk],
} satisfies FormArtModule;
