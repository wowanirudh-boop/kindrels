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

const family = 'tarnewtle';
/** Deep plum skin, sickly lime glands and belly, toxic green spots, near-black claws. */
const palette = { base: '#4A3558', second: '#B8D85A', accent: '#8CE04A', extra: '#2A2033' } as const;
/** The garden branch keeps the plum skin under a moss mantle; lime moves to the accent. */
const mossPal = { base: '#4A3558', second: '#6E9E46', accent: '#B8D85A', extra: '#2A2033' } as const;
type XY = [number, number];
type P3 = [number, number, number];
const r = Math.round;

/**
 * A splayed newt leg: a slim upper limb out to a raised elbow, the forearm angled down, a small
 * palm and four separate splayed digits lying on the ground (claws on the near side).
 */
function leg(hip: XY, elbow: XY, wrist: XY, t: number, near: boolean, dir: 1 | -1, tr: number): Prim[] {
  const m = (v: number) => Math.max(tr + 0.4, v);
  const px0 = wrist[0] + dir * t * 0.3;
  const py0 = -tr - 2;
  const digits: XY[] = [
    [px0 + dir * t * 2.3, -tr - 0.5],
    [px0 + dir * t * 1.5, -tr - 0.5],
    [px0 + dir * t * 0.7, -tr - 0.5],
    [px0 - dir * t * 1.1, -tr - 1],
  ];
  const out: Prim[] = [
    ca('base', hip[0], hip[1], elbow[0], elbow[1], m(t * 0.8), m(t * 0.66)),
    sub(ca('base', elbow[0], elbow[1], wrist[0], wrist[1], m(t * 0.64), m(t * 0.54)), 0.5),
    ...(near ? digits : digits.slice(0, 3)).map(([x, y]) =>
      sub(ca('base', r(px0), r(py0), r(x), r(y), tr, tr), 0.45),
    ),
    ...(near ? [sub(el('base', r(px0), r(py0), r(t * 0.85), r(tr + 1)), 0.5)] : []),
  ];
  if (near)
    out.push(
      ...claws(
        'extra',
        digits.slice(0, 2).map(([x, y]) => [x + dir * (tr - 1), y] as XY),
        9,
        dir === 1 ? 15 : 165,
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
  /** A gaping lower jaw hinged under the head, with a lime mouth lining (a threat gape). */
  jaw?: boolean;
  /** A broad flat hellbender head with a wide mouth. */
  wide?: boolean;
  moss?: boolean;
  hook?: string;
  k: number;
  /** Posture: the front of the trunk propped up by this many units (the hips stay put). */
  lift?: number;
  /** Elbow splay of the forelegs, in body depths (default 0.85; low = straight, propped legs). */
  splay?: number;
  /** A custom tail centre line from the hip to the tip (default: a low tail curling at the tip). */
  tailPts?: (bx: number, by: number, R: number, Y: number, T: number) => P3[];
  /** Horizontal shift of the head forward (or back) from its default place. */
  reach?: number;
}

function newt(o: Newt) {
  const { R, Y, c, T, H } = o;
  const bx = -10;
  const by = -(c + Y);
  const lift = o.lift ?? 0;
  const liftAt = (x: number) => lift * Math.min(1, Math.max(0, (x - (bx - R * 0.3)) / (R * 1.1)));
  const top = (x: number) =>
    by - liftAt(x) - Y * 0.92 * Math.sqrt(Math.max(0, 1 - ((x - bx) / (R * 1.1)) ** 2));
  const hx = bx + R + H * 0.55 + (o.reach ?? 0);
  const hy = by - Y * o.neck - lift;
  const t = Math.max(9, Y * 0.28);
  const tr = Math.round((5.6 / o.k) * 10) / 10;
  const lime = o.moss ? 'accent' : 'second';
  const trunk: P3[] = [
    [hx - H * 0.5, hy + H * 0.12, H * 0.42],
    [bx + R * 0.62, by - Y * 0.1 - liftAt(bx + R * 0.62), Y * 0.92],
    [bx, by - liftAt(bx), Y],
    [bx - R * 0.65, by + Y * 0.06, Y * 0.86],
  ];
  const tail: P3[] = o.tailPts?.(bx, by, R, Y, T) ?? [
    [bx - R * 0.6, by + Y * 0.06, Y * 0.8],
    [bx - R - T * 0.2, by + Y * 0.2, Y * 0.64],
    [bx - R - T * 0.5, by + Y * 0.1, Y * 0.5],
    [bx - R - T * 0.78, by - Y * 0.3 * o.curl, Y * 0.34],
    [bx - R - T * 0.96, by - Y * o.curl, 1.5],
  ];
  const up = (i: number) => `${r((tail[i] as P3)[0])} ${r((tail[i] as P3)[1] - (tail[i] as P3)[2] * 0.45)}`;
  const fin = `M${up(1)}Q${up(2)} ${up(3)}`;
  const legs = (near: boolean) => {
    const s = near ? 0 : R * 0.18;
    const tt = near ? t : t * 0.9;
    const fx = bx + R * 0.48 + s;
    const hx2 = bx - R * 0.55 + s;
    const up = near ? 0 : 3;
    const fl = liftAt(fx);
    const sp = o.splay ?? 0.85;
    return [
      ...leg(
        [fx, by + Y * 0.3 - fl],
        [fx + Y * sp, by + Y * 0.2 - up - fl * 0.5],
        [fx + Y * 0.55, -tr - 4],
        tt,
        near,
        1,
        tr,
      ),
      ...leg(
        [hx2, by + Y * 0.3],
        [hx2 - Y * 0.9, by + Y * 0.15 - up],
        [hx2 - Y * 0.55, -tr - 4],
        tt * 1.05,
        near,
        -1,
        tr,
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
  /** Loose wrinkled skin along the lower flank: a frill with a scalloped hem and wrinkle lines. */
  const scallops = (y0: number, depth: number, n: number, x0: number, x1: number) => {
    let d = `M${r(x0)} ${r(y0)}`;
    for (let i = 1; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      d += `Q${r(x - (x1 - x0) / n / 2)} ${r(y0 + depth)} ${r(x)} ${r(y0)}`;
    }
    return d;
  };
  const fx0 = bx - R * 0.72;
  const fx1 = bx + R * 0.62;
  const hem = by + Y * 0.8;
  const flapPiece: Prim[] =
    o.folds === 2
      ? [
          lw(scallops(by + Y * 0.22, Y * 0.18, 6, fx0 + 10, fx1 - 6), 0.6),
          lw(scallops(by + Y * 0.42, Y * 0.2, 5, fx0 + 8, fx1 - 10), 0.6),
        ]
      : [];
  const lobes: ArtPiece[] =
    o.folds === 2
      ? [
          px(
            'skinfolds',
            'body',
            5.5,
            {},
            ...[0.36, 0.12, -0.12, -0.36].map((f, i) =>
              el(
                'base',
                r(bx + R * f),
                r(hem - (i % 2) * 4),
                r(R * 0.17),
                r(Math.max(6.5, Y * 0.2)),
                i % 2 ? 6 : -6,
              ),
            ),
            ...[0.36, 0.12, -0.12, -0.36].map((f) =>
              lw(
                `M${r(bx + R * f - 6)} ${r(hem - 2)}Q${r(bx + R * f)} ${r(hem + 4)} ${r(bx + R * f + 6)} ${r(hem - 2)}`,
                0.5,
              ),
            ),
          ),
        ]
      : [];
  const skin = o.moss
    ? {}
    : {
        marking: {
          kind: 'spots' as const,
          fill: 'accent' as const,
          n: o.folds === 2 ? 4 : 6,
          size: 0.09,
          seed: 3,
        },
      };
  /** One broad flat wedge from the neck to a rounded snout, flat below; the eyes bulge above it. */
  const W = o.wide ? H * 1.15 : H;
  const T2 = o.wide ? H * 0.36 : H * 0.42;
  const wedge = `M${r(hx - W * 0.8)} ${r(hy - T2 * 0.6)}Q${r(hx)} ${r(hy - T2 * 1.1)} ${r(hx + W * 0.8)} ${r(hy - T2 * 0.55)}Q${r(hx + W * 1.12)} ${r(hy - T2 * 0.3)} ${r(hx + W * 1.08)} ${r(hy + H * 0.08)}Q${r(hx + W * 0.98)} ${r(hy + H * 0.32)} ${r(hx + W * 0.5)} ${r(hy + H * 0.34)}L${r(hx - W * 0.6)} ${r(hy + H * 0.3)}Q${r(hx - W * 0.95)} ${r(hy + H * 0.1)} ${r(hx - W * 0.8)} ${r(hy - T2 * 0.6)}Z`;
  const eyeAt: XY[] = [
    [r(hx + W * 0.12), r(hy - T2 * 0.85)],
    [r(hx + W * 0.5), r(hy - T2 * 0.95)],
  ];
  const pieces: ArtPiece[] = [
    pc('legsF', 'legFF', 1, ...legs(false)),
    px('tail', 'tail1', 2, { belly: { fill: lime, depth: 0.22 } }, pa('base', tube(tail)), lw(fin, 0.6)),
    px(
      'body',
      'body',
      3,
      { ...skin, belly: { fill: lime, depth: 0.26 } },
      pa('base', tube(trunk)),
      ...fold,
      ...flapPiece,
    ),
    o.crest(top, bx, R),
    pc('legs', 'legFN', 5, ...legs(true)),
    ...lobes,
    px(
      'head',
      'head',
      6,
      { belly: { fill: lime, depth: 0.22 } },
      pa('base', wedge),
      ...eyeAt.map(([x, y]) => sub(ci('base', x, r(y + o.E * 0.02), r(o.E * 0.64)), 0.5)),
      sub(
        el(
          o.moss ? 'accent' : 'second',
          r(hx - W * 0.45),
          r(hy - H * 0.04),
          r(H * 0.26),
          r(Math.max(6.6, H * 0.14)),
          -6,
        ),
        0.5,
      ),
      ln(
        `M${r(hx + W * 0.94)} ${r(hy + H * 0.1)}Q${r(hx + W * 0.3)} ${r(hy + H * 0.24)} ${r(hx - W * (o.wide ? 0.55 : 0.3))} ${r(hy + H * 0.14)}`,
      ),
      lw(`M${r(hx + W * 0.92)} ${r(hy - H * 0.12)}L${r(hx + W * 0.84)} ${r(hy - H * 0.1)}`, 0.6),
    ),
    ...(o.jaw
      ? [
          px(
            'jaw',
            'jaw',
            5.8,
            { belly: { fill: lime, depth: 0.3 } },
            pa(
              'base',
              `M${r(hx - W * 0.6)} ${r(hy + H * 0.1)}Q${r(hx + W * 0.3)} ${r(hy + H * 0.34)} ${r(hx + W * 1.0)} ${r(hy + H * 0.6)}Q${r(hx + W * 1.08)} ${r(hy + H * 0.8)} ${r(hx + W * 0.8)} ${r(hy + H * 0.82)}Q${r(hx)} ${r(hy + H * 0.8)} ${r(hx - W * 0.6)} ${r(hy + H * 0.44)}Z`,
            ),
            sub(
              pa(
                'second',
                `M${r(hx - W * 0.3)} ${r(hy + H * 0.24)}Q${r(hx + W * 0.4)} ${r(hy + H * 0.32)} ${r(hx + W * 0.86)} ${r(hy + H * 0.5)}L${r(hx + W * 0.84)} ${r(hy + H * 0.68)}Q${r(hx + W * 0.3)} ${r(hy + H * 0.66)} ${r(hx - W * 0.3)} ${r(hy + H * 0.5)}Z`,
              ),
              0.45,
            ),
          ),
        ]
      : []),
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
      at: eyeAt,
      size: o.E,
      iris: 'accent',
    },
    head: [hx, hy],
    mouth: [r(hx + H * 0.9), r(hy + H * 0.1)],
    center: [bx, by],
    k: o.k,
    dx: r((-o.k * (Math.min(...tail.map(([x, , w]) => x - w)) + hx + H * 1.15)) / 2),
    batch: 'P14',
    motion: motion('breathe', 'lunge', 0.35, 0.025),
    anatomy: ['legs', 'tail', 'jaws', 'claws'],
    hook:
      o.hook ?? 'a low dorsal ridge studded with lime poison warts, and a lime parotoid gland behind the eye',
  });
}

/**
 * The hook: a low dorsal ridge along the back line from x0 to x1 (height h), studded with paired
 * lime warts in two staggered rows of varying size (cores in toxic green when `core`).
 */
const SIZES = [1, 0.75, 0.9, 0.7, 1.05, 0.8, 0.95];
const glands =
  (n: number, x0: number, x1: number, h: number, w: number, core = false) =>
  (top: (x: number) => number): ArtPiece => {
    const step = (x1 - x0) / n;
    let d = `M${r(x0 - step * 0.4)} ${r(top(x0 - step * 0.4) + 6)}`;
    for (let i = 0; i <= n; i++) {
      const x = x0 + step * i;
      d += `Q${r(x - step / 2)} ${r(top(x) - h * 1.25)} ${r(x)} ${r(top(x) - h * 0.55)}`;
    }
    d += `L${r(x1 + step * 0.3)} ${r(top(x1) + 6)}Z`;
    const prims: Prim[] = [sub(pa('base', d), 0.5)];
    for (let i = 0; i < n; i++) {
      const x = x0 + step * (i + 0.5);
      const s = SIZES[i % SIZES.length] as number;
      if (i % 2 === 0)
        prims.push(
          sub(el('second', r(x), r(top(x) - h * 0.7), r(w * s), r(Math.max(6.6, w * 0.75 * s)), -8), 0.45),
        );
      else
        prims.push(
          sub(el('second', r(x), r(top(x) + h * 0.5), r(Math.max(6.6, w * 0.75 * s)), 6.6, -8), 0.45),
        );
      if (core && i % 2 === 0) prims.push(sub(ci('accent', r(x + 1), r(top(x) - h * 0.75), 6), 0.4));
    }
    return px('glands', 'crest', 4, { surface: 'glossy', role: 'hook' }, ...prims);
  };

/** Tarnewtle: a small eft propped up on straight forelegs, head held high, the tail tip curled. */
const tarnewtle = newt({
  id: 'tarnewtle',
  cls: 's',
  R: 40,
  Y: 24,
  c: 14,
  T: 54,
  H: 38,
  E: 27,
  eye: 'round',
  neck: 1.2,
  curl: 1.6,
  folds: 0,
  lift: 26,
  splay: 0.3,
  crest: glands(4, -44, 12, 9, 7),
  k: 1.1,
});

/** Tarslink: long and slinking, head low to the ground, the tail raised in a high warning arch. */
const tarslink = newt({
  id: 'tarslink',
  cls: 'm',
  R: 58,
  Y: 21,
  c: 10,
  T: 66,
  H: 30,
  E: 22,
  eye: 'round',
  neck: 0.3,
  curl: 0,
  folds: 1,
  reach: 4,
  tailPts: (bx, by, R, Y) => [
    [bx - R * 0.6, by + Y * 0.06, Y * 0.8],
    [bx - R - 8, by - Y * 0.7, Y * 0.68],
    [bx - R - 16, by - Y * 2.4, Y * 0.56],
    [bx - R - 2, by - Y * 3.8, Y * 0.42],
    [bx - R + 24, by - Y * 4.5, Y * 0.26],
    [bx - R + 44, by - Y * 4.3, 1.5],
  ],
  crest: glands(7, -60, 36, 10, 7),
  hook: 'a dorsal ridge of lime poison warts from neck to tail, under a tail raised in a warning arch',
  k: 1.08,
});

/** Tarwarden: a huge flat hellbender pressed to the ground, legs splayed wide, a long paddle tail. */
const tarwarden = newt({
  id: 'tarwarden',
  cls: 'l',
  R: 52,
  Y: 30,
  c: 5,
  T: 44,
  H: 50,
  E: 22,
  eye: 'stern',
  neck: 1.5,
  curl: 0,
  folds: 2,
  splay: 1.25,
  tailPts: (bx, by, R, Y, T) => [
    [bx - R * 0.6, by + Y * 0.1, Y * 0.86],
    [bx - R - T * 0.25, by + Y * 0.22, Y * 0.84],
    [bx - R - T * 0.6, by + Y * 0.22, Y * 0.72],
    [bx - R - T * 0.9, by + Y * 0.1, Y * 0.44],
    [bx - R - T * 1.05, by - Y * 0.05, 1.5],
  ],
  crest: glands(5, -50, 26, 12, 8),
  k: 0.95,
  jaw: true,
  wide: true,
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

/** Tarthicket: the giant newt high-walking on straightened legs under its moss mantle, tail trailing. */
const tarthicket = newt({
  id: 'tarthicket',
  cls: 'l',
  R: 60,
  Y: 30,
  c: 22,
  T: 56,
  H: 40,
  E: 22,
  eye: 'gentle',
  neck: 1.1,
  curl: 0,
  folds: 0,
  lift: 10,
  splay: 0.45,
  tailPts: (bx, by, R, Y, T) => [
    [bx - R * 0.6, by + Y * 0.06, Y * 0.8],
    [bx - R - T * 0.2, by + Y * 0.5, Y * 0.62],
    [bx - R - T * 0.45, by + Y * 1.0, Y * 0.48],
    [bx - R - T * 0.72, by + Y * 1.3, Y * 0.32],
    [bx - R - T * 0.98, by + Y * 1.42, 1.5],
  ],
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
  provenance: provenance('content/families/tarnewtle/brief.ts', 'P14', 2),
  arts: [tarnewtle, tarslink, tarwarden, tarthicket],
} satisfies FormArtModule;
