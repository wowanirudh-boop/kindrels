import type { ArtPiece, EyeStyle, FormArtModule, Prim, SizeClass } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
  form,
  lf,
  ln,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'tarnewt';
/** Deep plum skin, sickly lime glands and belly, toxic green spots, near-black claws. */
const palette = { base: '#4A3558', second: '#B8D85A', accent: '#8CE04A', extra: '#2A2033' } as const;
/** The garden branch keeps the plum skin under a moss mantle; lime moves to the accent. */
const mossPal = { base: '#4A3558', second: '#6E9E46', accent: '#B8D85A', extra: '#2A2033' } as const;
type XY = [number, number];
type P3 = [number, number, number];
const r = Math.round;

/** A splayed newt leg: upper limb out to a raised elbow, forearm down, a palm with three fat toes. */
function leg(hip: XY, elbow: XY, wrist: XY, t: number, near: boolean, dir: 1 | -1): Prim[] {
  const px0 = wrist[0] + dir * t * 0.5;
  const py0 = -t * 0.75;
  const tips: XY[] = [
    [px0 + dir * t * 2.1, -8.5],
    [px0 + dir * t * 1.5, -7],
    [px0 + dir * t * 0.4, -7],
  ];
  const out: Prim[] = [
    ca('base', hip[0], hip[1], elbow[0], elbow[1], t, t * 0.85),
    sub(ca('base', elbow[0], elbow[1], wrist[0], wrist[1], t * 0.85, t * 0.72), 0.5),
    ...tips.map(([x, y]) => sub(ca('base', r(px0), r(py0), r(x), r(y), 6.5, 6), 0.45)),
    sub(el('base', r(px0), r(py0 - 1), r(t * 1.05), r(Math.max(6.5, t * 0.62))), 0.5),
  ];
  if (near)
    out.push(
      ...claws(
        'extra',
        tips.slice(0, 2).map(([x, y]) => [x + dir * 4, y - 2] as XY),
        10,
        dir === 1 ? 20 : 160,
        dir === 1 ? 0.3 : -0.3,
      ),
    );
  return out;
}

interface Newt {
  id: string;
  cls: SizeClass;
  /** Trunk half-length and depth, belly clearance, tail length, head half-length, eye size. */
  R: number;
  Y: number;
  c: number;
  T: number;
  H: number;
  E: number;
  eye: EyeStyle;
  /** Head rise over the body, in body depths; tail curl at the tip, in body depths. */
  neck: number;
  curl: number;
  /** 0 none, 1 a fold seam, 2 loose hanging folds. */
  folds: 0 | 1 | 2;
  crest: (top: (x: number) => number, bx: number, R: number) => ArtPiece;
  extra?: (hx: number, hy: number, H: number) => ArtPiece[];
  jaw?: boolean;
  moss?: boolean;
  hook?: string;
  k: number;
}

function newt(o: Newt) {
  const { R, Y, c, T, H } = o;
  const bx = -10;
  const by = -(c + Y);
  const top = (x: number) => by - Y * 0.92 * Math.sqrt(Math.max(0, 1 - ((x - bx) / (R * 1.1)) ** 2));
  const hx = bx + R + H * 0.55;
  const hy = by - Y * o.neck;
  const t = Math.max(8.5, Y * 0.3);
  const lime = o.moss ? 'accent' : 'second';
  const trunk: P3[] = [
    [hx - H * 0.5, hy + H * 0.12, H * 0.42],
    [bx + R * 0.62, by - Y * 0.1, Y * 0.92],
    [bx, by, Y],
    [bx - R * 0.65, by + Y * 0.06, Y * 0.86],
  ];
  const tail: P3[] = [
    [bx - R * 0.6, by + Y * 0.06, Y * 0.8],
    [bx - R - T * 0.2, by + Y * 0.2, Y * 0.64],
    [bx - R - T * 0.5, by + Y * 0.1, Y * 0.5],
    [bx - R - T * 0.78, by - Y * 0.3 * o.curl, Y * 0.34],
    [bx - R - T * 0.96, by - Y * o.curl, 1.5],
  ];
  const up = (i: number) => `${r((tail[i] as P3)[0])} ${r((tail[i] as P3)[1] - (tail[i] as P3)[2] * 0.45)}`;
  const fin = `M${up(1)}Q${up(2)} ${up(3)}`;
  const legs = (near: boolean) => {
    const s = near ? 0 : R * 0.16;
    const tt = near ? t : t * 0.9;
    const fx = bx + R * 0.5 + s;
    const hx2 = bx - R * 0.55 + s;
    return [
      ...leg([fx, by + Y * 0.35], [fx + Y * 0.6, by + Y * 0.45], [fx + Y * 0.7, -tt], tt, near, 1),
      ...leg(
        [hx2, by + Y * 0.35],
        [hx2 - Y * 0.65, by + Y * 0.42],
        [hx2 - Y * 0.55, -tt],
        tt * 1.05,
        near,
        -1,
      ),
    ];
  };
  const fold: Prim[] =
    o.folds === 0
      ? []
      : o.folds === 1
        ? [
            lw(
              `M${r(bx - R * 0.55)} ${r(by + Y * 0.4)}Q${r(bx - R * 0.3)} ${r(by + Y * 0.62)} ${r(bx)} ${r(by + Y * 0.42)}T${r(bx + R * 0.5)} ${r(by + Y * 0.36)}`,
              0.7,
            ),
          ]
        : [];
  const flapPiece: ArtPiece[] =
    o.folds === 2
      ? [
          px(
            'folds',
            'body',
            5.5,
            { belly: { fill: lime, depth: 0.2 } },
            pa(
              'base',
              `M${r(bx - R * 0.7)} ${r(by + Y * 0.05)}Q${r(bx)} ${r(by - Y * 0.12)} ${r(bx + R * 0.58)} ${r(by + Y * 0.05)}Q${r(bx + R * 0.5)} ${r(by + Y * 1.05)} ${r(bx + R * 0.28)} ${r(by + Y * 0.82)}Q${r(bx + R * 0.06)} ${r(by + Y * 1.12)} ${r(bx - R * 0.14)} ${r(by + Y * 0.84)}Q${r(bx - R * 0.36)} ${r(by + Y * 1.12)} ${r(bx - R * 0.54)} ${r(by + Y * 0.82)}Q${r(bx - R * 0.74)} ${r(by + Y * 0.95)} ${r(bx - R * 0.7)} ${r(by + Y * 0.05)}Z`,
            ),
            ...[0.28, -0.14, -0.54].map((f) =>
              lw(
                `M${r(bx + R * (f - 0.05))} ${r(by + Y * 0.3)}Q${r(bx + R * f)} ${r(by + Y * 0.55)} ${r(bx + R * f)} ${r(by + Y * 0.8)}`,
                0.6,
              ),
            ),
          ),
        ]
      : [];
  const skin = o.moss
    ? {}
    : { marking: { kind: 'spots' as const, fill: 'accent' as const, n: 6, size: 0.09, seed: 3 } };
  const pieces: ArtPiece[] = [
    pc('legsF', 'legFF', 1, ...legs(false)),
    px('tail', 'tail1', 2, { belly: { fill: lime, depth: 0.22 } }, pa('base', tube(tail)), lw(fin, 0.6)),
    px('body', 'body', 3, { ...skin, belly: { fill: lime, depth: 0.26 } }, pa('base', tube(trunk)), ...fold),
    o.crest(top, bx, R),
    pc('legs', 'legFN', 5, ...legs(true)),
    ...flapPiece,
    px(
      'head',
      'head',
      6,
      { belly: { fill: lime, depth: 0.22 } },
      el('base', hx, hy, H, H * 0.46, -4),
      ...(o.jaw ? [sub(el('base', r(hx), r(hy + H * 0.26), r(H * 0.86), r(H * 0.27), -4), 0.5)] : []),
      sub(
        el(
          o.moss ? 'accent' : 'second',
          r(hx - H * 0.55),
          r(hy - H * 0.22),
          r(H * 0.36),
          r(Math.max(6.5, H * 0.18)),
          -10,
        ),
        0.5,
      ),
      ln(
        `M${r(hx + H * 0.96)} ${r(hy + H * 0.06)}Q${r(hx + H * 0.6)} ${r(hy + H * 0.3)} ${r(hx + H * 0.05)} ${r(hy + H * 0.26)}`,
      ),
      lw(`M${r(hx + H * 0.82)} ${r(hy - H * 0.24)}l3 1`, 0.6),
      lw(
        `M${r(hx - H * 0.72)} ${r(hy - H * 0.2)}Q${r(hx - H * 0.56)} ${r(hy - H * 0.3)} ${r(hx - H * 0.4)} ${r(hy - H * 0.2)}`,
        0.6,
      ),
    ),
    ...(o.extra?.(hx, hy, H) ?? []),
  ];
  return form({
    id: o.id,
    family,
    plan: 'saurian',
    cls: o.cls,
    palette: o.moss ? mossPal : palette,
    surface: 'glossy',
    pieces,
    eyes: {
      style: o.eye,
      at: [
        [r(hx + H * 0.1), r(hy - H * 0.22)],
        [r(hx + H * 0.5), r(hy - H * 0.28)],
      ],
      size: o.E,
      iris: 'accent',
    },
    head: [hx, hy],
    mouth: [r(hx + H * 0.9), r(hy + H * 0.1)],
    center: [bx, by],
    k: o.k,
    dx: r((-o.k * (bx - R - T * 0.96 + hx + H)) / 2),
    batch: 'P14',
    motion: motion('breathe', 'lunge', 0.35, 0.025),
    anatomy: ['legs', 'tail', 'jaws', 'claws'],
    hook: o.hook ?? 'lime poison-gland bulbs along the back',
  });
}

/** Gland bulbs on the back line: n bulbs from x0 to x1, radius r0 → r1, with toxic cores when `core`. */
const glands =
  (n: number, x0: number, x1: number, r0: number, r1: number, core = false) =>
  (top: (x: number) => number): ArtPiece => {
    const prims: Prim[] = [];
    for (let i = 0; i < n; i++) {
      const f = n === 1 ? 0 : i / (n - 1);
      const x = r(x0 + (x1 - x0) * f);
      const rr = r(r0 + (r1 - r0) * f);
      prims.push(sub(ci('second', x, r(top(x) + rr * 0.2), rr), 0.5));
      if (core)
        prims.push(
          sub(ci('accent', r(x + rr * 0.15), r(top(x) - rr * 0.05), r(Math.max(6.5, rr * 0.42))), 0.4),
        );
    }
    return px('glands', 'crest', 4, { surface: 'gel', role: 'hook' }, ...prims);
  };

const tarnewt = newt({
  id: 'tarnewt',
  cls: 's',
  R: 42,
  Y: 24,
  c: 14,
  T: 52,
  H: 36,
  E: 30,
  eye: 'round',
  neck: 1.5,
  curl: 0.9,
  folds: 0,
  crest: glands(5, -44, 18, 8, 9),
  k: 1.1,
});

const tarslink = newt({
  id: 'tarslink',
  cls: 'm',
  R: 54,
  Y: 22,
  c: 12,
  T: 58,
  H: 30,
  E: 22,
  eye: 'keen',
  neck: 2.2,
  curl: 2.4,
  folds: 1,
  crest: glands(7, -56, 36, 8, 11),
  k: 0.95,
});

const tarwarden = newt({
  id: 'tarwarden',
  cls: 'l',
  R: 60,
  Y: 32,
  c: 10,
  T: 50,
  H: 40,
  E: 22,
  eye: 'stern',
  neck: 1.6,
  curl: 1.4,
  folds: 2,
  crest: glands(5, -54, 36, 12, 16, true),
  k: 0.95,
  jaw: true,
});

/** A moss mantle draped over the back (fringed lower edge) and fern fronds rising from it. */
const fronds = (top: (x: number) => number, bx: number, R: number): ArtPiece => {
  const a = bx - R * 0.8;
  const b = bx + R * 0.75;
  let d = `M${r(a)} ${r(top(a) + 4)}Q${r(bx)} ${r(top(bx) - 16)} ${r(b)} ${r(top(b) + 4)}`;
  for (let i = 1; i <= 6; i++) {
    const x = b + ((a - b) * i) / 6;
    d += `Q${r(x + (b - a) / 12)} ${r(top(bx) + 44)} ${r(x)} ${r(top(bx) + (i === 6 ? 10 : 30))}`;
  }
  const prims: Prim[] = [sub(pa('second', `${d}Z`), 0.5)];
  [-0.55, -0.2, 0.15, 0.48].forEach((f, i) => {
    const x = r(bx + R * f);
    const y = r(top(x) - 2);
    const l = 34 + (i % 2) * 10;
    prims.push(...feathers('second', [x, y], -128 + i * 8, -92 + i * 8, 2, l, 15, { line: 0.45 }));
    prims.push(lw(`M${x} ${y}Q${x - 6} ${r(y - l * 0.5)} ${x - 8} ${r(y - l * 0.85)}`, 0.5));
  });
  return px('fronds', 'crest', 4, { surface: 'matte', role: 'hook' }, ...prims);
};

const tarthicket = newt({
  id: 'tarthicket',
  cls: 'l',
  R: 66,
  Y: 32,
  c: 10,
  T: 52,
  H: 40,
  E: 22,
  eye: 'gentle',
  neck: 1.5,
  curl: 1.6,
  folds: 0,
  crest: fronds,
  moss: true,
  hook: 'a moss mantle with a crest of fern fronds along the back',
  k: 0.86,
  extra: (hx, hy, H) => {
    const x = r(hx - H * 0.15);
    const y = r(hy - H * 0.36);
    return [
      pc(
        'sprouts',
        'earN',
        7,
        lf('second', x, y, x - 14, y - 30, 14, 4),
        lf('second', x + 4, y, x + 20, y - 26, 13, -4),
        lw(`M${x - 2} ${y}Q${x - 6} ${y - 14} ${x - 11} ${y - 24}`, 0.5),
      ),
    ];
  },
});

export default {
  provenance: provenance('content/families/tarnewt/brief.ts', 'P14', 1),
  arts: [tarnewt, tarslink, tarwarden, tarthicket],
} satisfies FormArtModule;
