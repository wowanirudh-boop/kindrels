import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, claws, el, form, lf, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'voltmite';
/** Slate-charcoal plates, near-black legs and head, electric-yellow lobe edges, toxic purple venom. */
const palette = {
  base: '#56616E',
  second: '#1F2329',
  accent: '#FFE23A',
  extra: '#9A48B8',
};
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

interface Mill {
  id: string;
  cls: 's' | 'm' | 'l';
  /** Heading of each segment, tail to head (degrees; negative tilts the front up). */
  ang: number[];
  step: number;
  /** Plate half length and half height. */
  rx: number;
  ry: number;
  /** Height of the tail segment's centre above the ground. */
  y0: number;
  ant: number;
  venom?: boolean;
  spines?: boolean;
  hook: string;
  dx: number;
  k?: number;
}

/** A beaded antenna: two segments tipped with a forked spark. */
const antenna = (a: XY, b: XY, c: XY, s: number): Prim[] => [
  ca('second', a[0], a[1], b[0], b[1], 5.5, 5.2),
  sub(ca('second', b[0], b[1], c[0], c[1], 5.2, 5), 0.45),
  sub(
    po(
      'accent',
      ...[
        c[0] - 5 * s,
        c[1] + 4 * s,
        c[0] - 3 * s,
        c[1] - 15 * s,
        c[0] + 4 * s,
        c[1] - 5 * s,
        c[0] + 16 * s,
        c[1] - 11 * s,
        c[0] + 8 * s,
        c[1] + 6 * s,
      ].map(r1),
    ),
    0.4,
  ),
];

function mill(o: Mill) {
  // Walk the centre line from the tail.
  const pts: [number, number, number][] = [];
  let x = 0;
  let y = -o.y0;
  o.ang.forEach((a, i) => {
    if (i) {
      const p = pts[i - 1] as [number, number, number];
      const am = ((a + p[2]) / 2) * (Math.PI / 180);
      x = p[0] + Math.cos(am) * o.step;
      y = p[1] + Math.sin(am) * o.step;
    }
    pts.push([r1(x), r1(y), a]);
  });
  const n = pts.length;
  const plates: Prim[] = [];
  const near: Prim[] = [];
  const far: Prim[] = [];
  const arms: Prim[] = [];
  const spines: Prim[] = [];
  pts.forEach(([cx, cy, a], i) => {
    // Plates taper at the tail and the first (collum) plate behind the head is the widest.
    const g = Math.min(1, 0.55 + i * 0.15) * (i === n - 1 ? 1.08 : 1);
    const rx = o.rx * g;
    const ry = o.ry * g;
    const c = Math.cos((a * Math.PI) / 180);
    const s = Math.sin((a * Math.PI) / 180);
    const L = (u: number, v: number): XY => [r1(cx + u * c - v * s), r1(cy + u * s + v * c)];
    const P = (u: number, v: number) => L(u, v).join(' ');
    // A wide flat plate: a domed top, and a side lobe (paranotum) sweeping down and back to a
    // point, its edge rimmed in electric yellow.
    const plate = (f: 'base' | 'accent', d: number) =>
      sub(
        pa(
          f,
          `M${P(-rx, -ry)}Q${P(0, -ry * 1.25)} ${P(rx, -ry * 0.95)}Q${P(rx * 1.2, -ry * 0.2)} ${P(rx * 0.95, ry * 0.6 + d)}Q${P(0, ry * 0.9 + d)} ${P(-rx * 1.4 - d * 0.6, ry * 1.5 + d)}Q${P(-rx * 1.0, ry * 0.4)} ${P(-rx, -ry)}Z`,
        ),
        0.5,
      );
    plates.push(plate('accent', 8), plate('base', 0));
    if (i === n - 1) return;
    // Thin legs under every plate (two near, one far between them), feet planted.
    const hip = L(0, ry * 0.6);
    if (hip[1] > -o.y0 - o.ry * 1.5) {
      near.push(ca('second', hip[0], hip[1], r1(hip[0] - 4), -5.5, 5.5, 5.2));
      far.push(
        ca('second', r1(hip[0] + rx * 0.9), r1(hip[1] - 4), r1(hip[0] + rx * 0.9 + 2), -5.5, 5.3, 5.2),
      );
    } else {
      // Raised front segments hold their legs forward like grasping hooks.
      const kn = L(rx * 1.4, ry * 2.3);
      arms.push(ca('second', hip[0], hip[1], kn[0], kn[1], 5.5, 5.2));
    }
    if (o.spines && i > 0 && i < 7 && i % 2 === 1) {
      const b = L(-rx * 0.2, -ry * 0.9);
      const t = L(-rx * 0.9, -ry - 40 * g);
      spines.push(lf('accent', b[0], b[1], t[0], t[1], 13, -4));
    }
  });
  const [lx, ly, la] = pts[n - 1] as [number, number, number];
  const c = Math.cos((la * Math.PI) / 180);
  const s = Math.sin((la * Math.PI) / 180);
  const hr = o.ry * 0.8;
  const hx = r1(lx + c * o.rx * 1.3 - s * 4);
  const hy = r1(ly + s * o.rx * 1.3 + c * 4);
  const H = (u: number, v: number): XY => [r1(hx + u * c - v * s), r1(hy + u * s + v * c)];
  const A = o.ant;
  const pieces = [
    pc('legsF', 'legBF', 1, ...far),
    ...(o.spines ? [px('spines', 'crest', 2, { surface: 'gel', role: 'feature' as const }, ...spines)] : []),
    px('body', 'body', 3, { surface: 'chitin' }, ...plates),
    pc('legs', 'legFN', 2, ...near),
    ...(arms.length ? [pc('arms', 'armN', 4, ...arms)] : []),
    px(
      'antennae',
      'crest',
      5,
      { role: 'hook' },
      ...antenna(H(hr * 0.5, -hr * 0.5), H(hr + 18 * A, -28 * A), H(hr + 42 * A, -34 * A), A),
      ...antenna(H(hr * 0.2, -hr * 0.7), H(hr + 4 * A, -40 * A), H(hr + 20 * A, -62 * A), A),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'glossy' },
      el('base', hx, hy, r1(hr * 1.1), r1(hr * 0.85), r1(la)),
      sub(el('second', ...H(hr * 0.55, hr * 0.35), r1(hr * 0.5), r1(hr * 0.35), r1(la + 20)), 0.4),
      ...claws('second', [H(hr * 0.9, hr * 0.45)], 14, r1(la + 50), 0.4),
    ),
    ...(o.venom
      ? [
          px(
            'fangs',
            'jaw',
            7,
            { surface: 'glossy', role: 'feature' as const },
            ...claws('extra', [H(hr * 0.5, hr * 0.7), H(hr * 0.1, hr * 0.8)], 20, r1(la + 70), 0.45),
          ),
        ]
      : []),
  ];
  const minX = (pts[0] as [number, number, number])[0] - o.rx * 1.6;
  const tips = [H(hr + 42 * A, -34 * A), H(hr + 20 * A, -62 * A), H(hr * 1.3, 0)];
  const maxX = Math.max(...tips.map((t) => t[0] + 14 * A));
  return form({
    id: o.id,
    family,
    plan: 'myriapod',
    batch: 'T23d',
    cls: o.cls,
    palette,
    surface: 'chitin',
    pieces,
    eyes: {
      style: 'bead',
      iris: 'accent',
      at: [H(hr * 0.2, -hr * 0.15), H(hr * 0.65, -hr * 0.05)],
      size: 18,
    },
    head: [hx, hy],
    mouth: H(hr, hr * 0.5),
    center: [r1((minX + lx) / 2), r1(ly / 2 - o.y0 / 2)],
    k: o.k ?? 1,
    dx: r1(-(minX + maxX) / 2 + o.dx),
    motion: motion('slither', 'strike', 0.6, 0.025),
    anatomy: ['legs', 'jaws'],
    hook: o.hook,
  });
}

/** A juvenile: short and arched, head bent down towards the ground. */
const voltmite = mill({
  id: 'voltmite',
  cls: 's',
  ang: [-50, -32, -14, 4, 22, 38],
  step: 24,
  rx: 17,
  ry: 22,
  y0: 46,
  ant: 0.85,
  dx: 0,
  hook: 'a short arched young millipede of slate plates rimmed in electric yellow, crackling antennae held low',
});

/** A long, flat walker: many wide plates on a fringe of legs, head and antennae raised. */
const voltcrawl = mill({
  id: 'voltcrawl',
  cls: 'm',
  ang: [-2, 0, 0, 0, 0, 0, 0, 0, -6, -16, -28],
  step: 16,
  rx: 11,
  ry: 20,
  y0: 44,
  ant: 0.9,
  venom: true,
  dx: 0,
  hook: 'a long, flat millipede of slate plates with electric-yellow side lobes on a fringe of legs, purple venom claws bared',
});

/** A swamp giant: the front half reared upright in an S, spark spines rising from its plates. */
const voltmorass = mill({
  id: 'voltmorass',
  cls: 'l',
  ang: [-2, 0, 0, 0, -20, -60, -86, -90, -90, -66, -16, 30],
  step: 17,
  rx: 12,
  ry: 23,
  y0: 46,
  ant: 1,
  venom: true,
  spines: true,
  dx: 0,
  hook: 'a huge swamp millipede reared high in an S, electric-yellow spark spines rising from its slate plates',
});

export default {
  provenance: provenance('content/families/voltmite/brief.ts', 'T23d', 2),
  arts: [voltmite, voltcrawl, voltmorass],
} satisfies FormArtModule;
