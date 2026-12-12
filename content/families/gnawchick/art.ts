import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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
  tuft,
} from '../../art/plans/kit';

const family = 'gnawchick';
/** Deep verdigris-teal plumage, rose bare skin, toxic-violet ruff and caruncle bulbs, a bone-cream beak and talons. */
const palette = { base: '#2F5F5C', second: '#E8939C', accent: '#9B4FD8', extra: '#EFE3C8' };
type XY = [number, number];
const down = { surface: 'fur' } as const;

/** A bare rose leg with three toes and bone talons. */
function leg(hip: XY, foot: XY, r: number, L: number) {
  const [x, y] = foot;
  return [
    ca('second', hip[0], hip[1], x, y, r, r * 0.8),
    sub(lf('second', x, y, x + L, y + 2, 13, 0), 0.5),
    sub(lf('second', x, y + 1, x + L * 0.75, y + 5, 13, 0), 0.5),
    sub(lf('second', x, y, x - L * 0.45, y + 3, 13, 0), 0.5),
    ...claws(
      'extra',
      [
        [x + L, y + 2],
        [x + L * 0.75, y + 5],
      ],
      10,
      30,
      0.3,
    ),
  ];
}

/** The ruff: layered downy violet feather tufts ringing the base of the bare neck, bone-cream at the inner edge. */
function ruff(c: XY, r: number, back: XY) {
  const [x, y] = c;
  return [
    ...feathers('accent', c, 20, 250, 6, r * 1.15, r * 0.62, { shrink: 0.1 }),
    sub(tuft('accent', [x - r * 0.3, y - r * 0.2], back, 4, r * 1.1), 0.45),
    sub(tuft('accent', [x + r * 0.05, y + r * 0.25], [x + r * 0.3, y + r * 1.35], 4, r * 1.5), 0.45),
    sub(tuft('extra', [x + r * 0.05, y - r * 0.05], [x + r * 0.35, y + r * 0.6], 3, r * 0.9), 0.4),
  ];
}

/** A violet toxin drop (a teardrop hanging from `c`, `r` round, `h` long). */
const drop = (c: XY, r: number, h: number) =>
  pa(
    'accent',
    `M${c[0]} ${c[1]}Q${c[0] + r * 0.9} ${c[1] + h - r * 1.6} ${c[0] + r} ${c[1] + h - r}C${c[0] + r} ${c[1] + h + r * 0.33} ${c[0] - r} ${c[1] + h + r * 0.33} ${c[0] - r} ${c[1] + h - r}Q${c[0] - r * 0.9} ${c[1] + h - r * 1.6} ${c[0]} ${c[1]}Z`,
  );

/**
 * The family signature: a comb of fleshy rose caruncles on the crown, each tipped with a violet
 * toxin bulb, fanned between angles a0 and a1 (degrees, -90 is straight up).
 */
function comb(c: XY, r: number, n: number, a0: number, a1: number, len: number, bulb: number) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / Math.max(1, n - 1)) * Math.PI) / 180;
    const bx = Math.round(c[0] + Math.cos(a) * r * 0.7);
    const by = Math.round(c[1] + Math.sin(a) * r * 0.7);
    const tx = Math.round(c[0] + Math.cos(a) * (r + len));
    const ty = Math.round(c[1] + Math.sin(a) * (r + len));
    out.push(ca('second', bx, by, tx, ty, bulb * 0.75, bulb * 0.62));
    out.push(sub(ci('accent', tx, ty, bulb), 0.45));
  }
  return out;
}

/** Bare round head with a hooked bone beak, a nostril seam and a rose wattle ending in a violet bulb and drip. */
function head(neck: [number, number, number][], c: XY, r: number, s: number, wattle: number) {
  const [x, y] = c;
  const wx = Math.round(x + r * 0.5);
  const wy = Math.round(y + r * 0.45 + wattle);
  const br = Math.max(8, r * 0.3);
  return [
    pa('second', tube(neck)),
    ci('second', x, y, r),
    pa(
      'extra',
      `M${x + r * 0.6} ${y - r * 0.5}C${x + r * 1.4 * s} ${y - r * 0.7} ${x + r * 2 * s} ${y - r * 0.1} ${x + r * 1.85 * s} ${y + r * 0.6}C${x + r * 1.6 * s} ${y + r * 0.25} ${x + r * 1.2} ${y + r * 0.35} ${x + r * 0.7} ${y + r * 0.35}Z`,
    ),
    ln(`M${x + r * 0.85} ${y + r * 0.1}Q${x + r * 1.3} ${y + r * 0.16} ${x + r * 1.6 * s} ${y + r * 0.1}`),
    lw(`M${x + r * 0.95} ${y - r * 0.3}L${x + r * 1.2} ${y - r * 0.3}`, 0.8),
    sub(lf('second', x + r * 0.55, y + r * 0.4, wx, wy, Math.max(14, r * 0.5), 2), 0.45),
    sub(drop([wx, wy + br * 0.6], br * 0.62, br * 2.6), 0.45),
    sub(ci('accent', wx, wy, br), 0.45),
  ];
}

/** A layered wing: coverts over a fan of primaries and a row of secondaries. */
function wing(root: XY, tip: XY, w: number, prim: [number, number, number, number]) {
  const a = (Math.atan2(tip[1] - root[1], tip[0] - root[0]) * 180) / Math.PI;
  const m: XY = [root[0] + (tip[0] - root[0]) * 0.55, root[1] + (tip[1] - root[1]) * 0.55];
  return [
    ...feathers('base', m, a + prim[0], a + prim[1], prim[2], prim[3], w * 0.42, { shrink: 0.25 }),
    lf(
      'base',
      root[0],
      root[1],
      Math.round(root[0] + (tip[0] - root[0]) * 0.8),
      Math.round(root[1] + (tip[1] - root[1]) * 0.8),
      w,
      -8,
    ),
    sub(
      lf('extra', root[0] + 6, root[1] + 8, Math.round(m[0] + 4), Math.round(m[1]) + 8, w * 0.48, -4),
      0.45,
    ),
    lw(
      `M${root[0] + 4} ${root[1] - 6}Q${Math.round(m[0] + 10)} ${Math.round(m[1] - 14)} ${Math.round(m[0] - 6)} ${Math.round(m[1] - 10)}`,
      0.7,
    ),
  ];
}

/**
 * A great open wing as one shape: a leading edge from the shoulder `sh` out to the wrist along
 * angle `ang` (degrees) for `L`, `n` finger primaries `F` long fanning from the wrist, and a
 * scalloped trailing edge of secondaries `W` deep; a bone-cream wing bar over the coverts.
 */
function bigWing(sh: XY, ang: number, L: number, W: number, F: number, n: number, bar = true) {
  const a = (ang * Math.PI) / 180;
  const u: XY = [Math.cos(a), Math.sin(a)];
  let v: XY = [-u[1], u[0]];
  if (v[1] < 0) v = [-v[0], -v[1]];
  const P = (pu: number, pv: number) =>
    `${Math.round(sh[0] + u[0] * pu + v[0] * pv)} ${Math.round(sh[1] + u[1] * pu + v[1] * pv)}`;
  let d = `M${P(0, -W * 0.3)}Q${P(L * 0.5, -W * 0.55)} ${P(L, -W * 0.2)}`;
  for (let i = 0; i < n; i++) {
    const th = ((-12 + (78 * i) / Math.max(1, n - 1)) * Math.PI) / 180;
    const ru = L - i * W * 0.14;
    const rv = -W * 0.2 + i * W * 0.24;
    const f = F * (1 - 0.14 * i);
    const tu = ru + f * Math.cos(th);
    const tv = rv + f * Math.sin(th);
    d += `Q${P(ru + f * 0.6 * Math.cos(th) - 6 * Math.sin(th), rv + f * 0.6 * Math.sin(th) - 6)} ${P(tu, tv)}`;
    const nu = ru - W * 0.07 + f * 0.32 * Math.cos(th + 0.35);
    const nv = rv + W * 0.12 + f * 0.32 * Math.sin(th + 0.35);
    d += `Q${P(tu - 4, tv + 8)} ${P(nu, nv)}`;
  }
  const end = L - n * W * 0.14;
  for (let j = 0; j < 3; j++) {
    const u0 = end * (1 - j / 3);
    const u1 = end * (1 - (j + 1) / 3);
    d += `Q${P((u0 + u1) / 2 + 4, W * 1.15)} ${P(u1, W * 0.75)}`;
  }
  d += 'Z';
  const out = [pa('base', d)];
  if (bar)
    out.push(
      sub(
        lf(
          'extra',
          ...P(L * 0.08, W * 0.12)
            .split(' ')
            .map(Number),
          ...P(L * 0.85, W * 0.1)
            .split(' ')
            .map(Number),
          W * 0.42,
          0,
        ),
        0.45,
      ),
    );
  out.push(lw(`M${P(L * 0.1, -W * 0.18)}Q${P(L * 0.5, -W * 0.32)} ${P(L * 0.92, -W * 0.08)}`, 0.7));
  return out;
}

const gnawchick = form({
  id: 'gnawchick',
  family,
  batch: 'P05',
  plan: 'avian',
  cls: 's',
  palette,
  pieces: [
    pc('legs', 'legFN', 1, ...leg([-26, -44], [-30, -12], 10, 30), ...leg([14, -44], [14, -12], 10, 32)),
    pc('tail', 'tail1', 1, ...feathers('base', [-62, -82], 166, 200, 3, 40, 20)),
    px(
      'body',
      'body',
      2,
      down,
      el('base', -8, -88, 62, 58),
      sub(tuft('base', [-60, -112], [-82, -94], 3, 28), 0.45),
    ),
    px('wing', 'wingN', 3, down, ...wing([-12, -108], [-60, -62], 32, [-10, 12, 3, 34])),
    px('ruff', 'crest', 4, { ...down, role: 'hook' }, ...ruff([38, -126], 26, [-2, -160])),
    px(
      'head',
      'head',
      5,
      { surface: 'matte' },
      ...comb([52, -170], 40, 3, -140, -80, 18, 10),
      ...head(
        [
          [36, -130, 18],
          [48, -152, 20],
        ],
        [52, -170],
        40,
        0.78,
        26,
      ),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [58, -178],
      [78, -180],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [52, -170],
  mouth: [110, -158],
  center: [-8, -88],
  motion: motion('bob', 'swoop', 0.55, 0.04),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'a crown of rose caruncles tipped with violet toxin bulbs, and a small ruff of toxic-violet down at the base of the bare neck',
  dx: -6,
});

const gnawcondor = form({
  id: 'gnawcondor',
  family,
  batch: 'P05',
  plan: 'avian',
  cls: 'l',
  palette,
  pieces: [
    px('wingF', 'wingF', 0, down, ...bigWing([8, -148], -78, 70, 40, 60, 4, false)),
    pc('tail', 'tail1', 1, ...feathers('base', [-62, -106], 168, 196, 3, 44, 22, { shrink: 0.15 })),
    pc(
      'legs',
      'legFN',
      2,
      ...leg([-36, -78], [-62, -15], 12, 36),
      ...leg([14, -78], [38, -15], 12, 40),
      sub(tuft('base', [-38, -96], [-48, -56], 3, 32), 0.45),
      sub(tuft('base', [12, -96], [22, -56], 3, 32), 0.45),
    ),
    px('body', 'body', 3, down, el('base', -14, -112, 72, 46, 10)),
    px('wing', 'wingN', 4, down, ...bigWing([-2, -134], -142, 92, 52, 72, 5)),
    px('ruff', 'crest', 5, { ...down, role: 'hook' }, ...ruff([46, -140], 36, [12, -188])),
    px(
      'head',
      'head',
      6,
      { surface: 'matte' },
      ...comb([100, -150], 30, 4, -150, -60, 24, 10),
      ...head(
        [
          [46, -148, 15],
          [70, -158, 12],
          [90, -154, 13],
        ],
        [100, -150],
        30,
        1.1,
        52,
      ),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [102, -156],
      [118, -157],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [100, -150],
  mouth: [152, -136],
  center: [-14, -112],
  motion: motion('bob', 'swoop', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws'],
  hook: 'a tall crown of violet-bulbed caruncles and a long dripping wattle on a neck thrust forward, a violet ruff, and huge wings mantled wide',
  k: 0.8,
  dx: -4,
});

export default {
  provenance: provenance('content/families/gnawchick/brief.ts', 'P05', 2),
  arts: growingStages([gnawchick, gnawcondor], ['gnawbill', 8, 0.981, 2, -1, 'm']),
} satisfies FormArtModule;
