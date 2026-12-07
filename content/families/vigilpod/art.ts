import type { FormArt, FormArtModule, PaletteSlot } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  form,
  jointLeg,
  lf,
  lw,
  motion,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'vigilpod';
/** Deep indigo-blue shell, star-white dots and underside, violet glow, pale gold bright stars. */
const palette = {
  base: '#4A4FA0',
  second: '#ECEAFB',
  accent: '#B07AE8',
  extra: '#FFE29A',
};
type XY = [number, number];
type P3 = [number, number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * The crab is built in its own dorsal frame (x forward, y towards the viewer, z up) and seen from
 * above and behind its near side: turned `yaw` degrees (head away, tail towards the viewer),
 * lateral axis foreshortened by `sq`. `pitch` lifts the front about the tail (z grows with x).
 */
interface View {
  yaw: number;
  sq: number;
  pitch: number;
  s: number;
  ox: number;
  oy: number;
}
function view(v: View) {
  const a = (v.yaw * Math.PI) / 180;
  const P = (x: number, y: number, z = 0): XY => {
    const zz = z + Math.max(0, x + 100) * v.pitch;
    const X = x * Math.cos(a) - y * Math.sin(a);
    const Y = (x * Math.sin(a) + y * Math.cos(a)) * v.sq - zz;
    return [r1(v.ox + X * v.s), r1(v.oy + Y * v.s)];
  };
  const poly = (f: PaletteSlot, pts: P3[]) => po(f, ...pts.flatMap((p) => P(...p)));
  const line = (pts: P3[], w: number) => {
    const q = pts.map((p) => P(...p));
    return lw(`M${q.map((p) => `${p[0]} ${p[1]}`).join('L')}`, w);
  };
  return { P, poly, line };
}

/** Points round an ellipse in the dorsal plane at height z (from angle a0 to a1, degrees). */
const ring = (cx: number, rx: number, ry: number, z: number, a0 = 0, a1 = 360, n = 24): P3[] =>
  Array.from({ length: n }, (_, i) => {
    const t = ((a0 + ((a1 - a0) * i) / (a1 - a0 === 360 ? n : n - 1)) * Math.PI) / 180;
    return [r1(cx + Math.cos(t) * rx), r1(Math.sin(t) * ry), z] as P3;
  });

interface Opts {
  id: 'vigilpod' | 'vigilstar';
  cls: 's' | 'l';
  v: View;
  star?: boolean;
  /** Walking legs under the near rim: hip x positions. */
  legs: number[];
  hook: string;
}

function crab(o: Opts) {
  const { P, poly, line } = view(o.v);
  // The horseshoe prosoma: a round front, two swept-back corner spines and a straight hinge.
  const shell: P3[] = [
    ...ring(0, 66, 66, 6, -122, 122, 15),
    [-60, 62, 4],
    [-36, 42, 8],
    [-36, -42, 8],
    [-60, -62, 4],
  ];
  // The raised dome inside the rim.
  const dome = ring(4, 50, 46, 24, 0, 360, 20);
  // The hinged opisthosoma: a tapering hexagonal plate with movable spines on its edges.
  const abd: P3[] = [
    [-34, 40, 10],
    [-84, 30, 8],
    [-98, 0, 8],
    [-84, -30, 8],
    [-34, -40, 10],
  ];
  const edgeSpines = [-50, -64, -78].flatMap((x) => {
    const w = 40 - ((x + 34) / -50) * 10;
    const a = P(x, w, 8);
    const b = P(x - 8, w + 16, 4);
    const c = P(x, -w, 8);
    const d = P(x - 8, -w - 16, 4);
    return [sub(lf('base', ...a, ...b, 10), 0.45), sub(lf('base', ...c, ...d, 10), 0.45)];
  });
  const t0 = P(-96, 0, 8);
  const t1 = P(-172, 0, 0);
  const legs = o.legs.flatMap((x, i) => {
    const hip = P(x, 44, 4);
    const knee = P(x - 4, 64, 8);
    const foot = P(x - 2, 68, -4);
    return [
      ...jointLeg('base', [hip, knee, foot], 6),
      ...(i === 0 ? claws('second', [foot, [foot[0] + 6, foot[1]]], 10, 60, 0.4) : []),
    ];
  });
  const starPts: XY[] = [P(10, 10, 32), P(-14, -6, 30), P(-22, 22, 28), P(-40, 6, 26)];
  const [sx, sy] = P(30, -18, 30);
  const pieces = [
    px(
      'telson',
      'tail1',
      1,
      { surface: 'glossy', role: 'hook' },
      ca('base', ...t0, ...t1, 9, 5),
      lw(`M${r1(t0[0] - 12)} ${r1(t0[1] + 1)}L${r1(t1[0] + 16)} ${r1(t1[1])}`, 0.6),
      ...(o.star ? [sub(ca('extra', ...P(-150, 0, 4), ...t1, 5, 5), 0.4)] : []),
    ),
    px(
      'abdomen',
      'body',
      2,
      {},
      poly('base', abd),
      line(
        [
          [-40, 30, 12],
          [-80, 22, 10],
          [-92, 0, 10],
        ],
        0.6,
      ),
      ...edgeSpines,
    ),
    pc('legs', 'legBN', 3, ...legs),
    // The pale underside showing as a thin rim below the shell edge.
    pc('rim', 'body', 4, poly('second', shell)),
    px(
      'shell',
      'body',
      5,
      { surface: 'glossy', role: 'hook' },
      poly(
        'base',
        shell.map(([x, y, z]) => [r1(x * 0.98), r1(y * 0.98), z + 4] as P3),
      ),
      line(
        [
          [-34, 38, 12],
          [-34, -38, 12],
        ],
        0.6,
      ),
    ),
    px(
      'dome',
      'body',
      6,
      {
        surface: 'glossy',
        marking: {
          kind: 'spots',
          fill: 'second',
          n: o.star ? 10 : 7,
          size: 0.07,
          seed: 7,
          area: [0.08, 0.1, 0.9, 0.85],
        },
      },
      poly('base', dome),
      line(
        [
          [50, 0, 26],
          [-40, 0, 26],
        ],
        0.8,
      ),
      line(
        [
          [34, 26, 24],
          [0, 36, 26],
          [-34, 26, 24],
        ],
        0.6,
      ),
      line(
        [
          [34, -26, 24],
          [0, -36, 26],
          [-34, -26, 24],
        ],
        0.6,
      ),
      ...(o.star
        ? [
            lw(`M${starPts.map((p) => `${p[0]} ${p[1]}`).join('L')}`, 0.7),
            ...starPts.map((p, i) => sub(ci(i === 1 ? 'extra' : 'second', ...p, i === 1 ? 7 : 5.5), 0.4)),
            sub(po('accent', sx - 9, sy, sx, sy - 14, sx + 9, sy, sx, sy + 14), 0.4),
          ]
        : []),
    ),
  ];
  const eyeN = P(4, 36, 28);
  const eyeF = P(4, -36, 28);
  return form({
    id: o.id,
    family,
    plan: 'crustacean',
    cls: o.cls,
    palette,
    surface: 'chitin',
    pieces,
    eyes: {
      style: 'compound',
      at: [eyeN, eyeF].map(([x, y]) => [x, y + 4] as XY),
      size: r1(20 * o.v.s),
      iris: 'accent',
    },
    head: P(30, 0, 24),
    mouth: P(50, 30, 0),
    center: P(0, 0, 20),
    motion: motion('breathe', 'strike', o.star ? 0.35 : 0.5, 0.03),
    anatomy: ['claws', 'legs', 'shell', 'tail'],
    hook: o.hook,
    batch: 'T23d',
  });
}

/** Vigilpod: crawling level over the sand, the tail spine lying low behind it. */
const vigilpod = crab({
  id: 'vigilpod',
  cls: 's',
  v: { yaw: -34, sq: 0.8, pitch: 0, s: 1, ox: 38, oy: -82 },
  legs: [30, 6, -18],
  hook: 'a smooth star-dotted horseshoe dome with a spined hinged tail plate and a long tail spike lying low behind',
});

/**
 * Vigilstar: levers its front up off the sand on its planted tail spike to face the night sky,
 * showing its walking legs; the star dots on its dome join into a constellation.
 */
const vigilstar = crab({
  id: 'vigilstar',
  cls: 'l',
  v: { yaw: -14, sq: 0.66, pitch: 0.7, s: 0.92, ox: 40, oy: -30 },
  star: true,
  legs: [40, 20, 0, -20],
  hook: 'a horseshoe crab levered up on its tail spike, its dome a lit constellation facing the sky',
});

/**
 * Rig frame fix: a small cap behind the top of each eye. The eyes are this form's highest point,
 * and the frame counts an eye as `size / 2` while its outline reaches a little further.
 */
function eyeCap(a: FormArt): FormArt {
  const h = a.eyes.size / 2;
  const caps = a.eyes.at.map(([x, y]) => ci('base', x, y - h + 1, 6));
  const i = Math.max(
    0,
    a.pieces.findIndex((p) => p.bone === 'head'),
  );
  return { ...a, pieces: a.pieces.map((p, j) => (j === i ? { ...p, prims: [...p.prims, ...caps] } : p)) };
}

export default {
  provenance: provenance('content/families/vigilpod/brief.ts', 'T23d', 2),
  arts: [eyeCap(vigilpod), vigilstar],
} satisfies FormArtModule;
