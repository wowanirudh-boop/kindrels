import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  hollowEyes,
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
  wispTrail,
} from '../../art/plans/kit';

const family = 'cloakit';
/** Fog blue-grey, pale plume white, lavender wisps, a slate bill and shins. */
const palette = { base: '#A3AFC6', second: '#EEF0F6', accent: '#9A86CF', extra: '#3F4762' };
const down = { surface: 'fur' } as const;
type XY = [number, number];
const P = (p: XY) => `${Math.round(p[0])} ${Math.round(p[1])}`;
const toward = (a: XY, b: XY, t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/**
 * The hooded plume cloak: from the throat it rises over the head into a pointed hood, falls down
 * the back in a wide drape and ends in a ragged hem of `n` points, each tipped with a lavender fog
 * wisp. Fold lines run down the drape. The silhouette is a tall hooded teardrop, not a stilt bird.
 */
function drape(o: { throat: XY; peak: XY; back: XY; hem0: XY; hem1: XY; n: number; depth: number }) {
  const { throat: f, peak: k, back: c, hem0, hem1, n, depth } = o;
  const notch = (t: number): XY => toward(hem0, hem1, t);
  const tip = (i: number): XY => {
    const m = notch((i + 0.5) / n);
    return [m[0] - 10, m[1] + depth * (0.75 + 0.25 * Math.sin((Math.PI * (i + 0.5)) / n))];
  };
  let d = `M${P(f)}C${P([f[0] - 24, f[1] - 58])} ${P([k[0] + 46, k[1] - 8])} ${P(k)}`;
  d += `C${P([k[0] - 30, k[1] + 24])} ${P(c)} ${P(hem0)}`;
  for (let i = 0; i < n; i++) d += `L${P(tip(i))}L${P(notch((i + 1) / n))}`;
  d += `C${P([hem1[0] + 8, hem1[1] - 40])} ${P([f[0] + 14, f[1] + 46])} ${P(f)}Z`;
  const out = [pa('base', d)];
  for (let i = 0; i < n; i++) {
    const t = tip(i);
    const from: XY = [t[0] + 6, t[1] - depth * 1.1];
    out.push(
      sub(
        lf('accent', from[0], from[1], t[0] - 4, t[1] + 6, Math.max(14, ((hem1[0] - hem0[0]) / n) * 0.7), 3),
        0.45,
      ),
    );
  }
  for (let i = 1; i < n; i++) {
    const m = notch(i / n);
    const top = toward(k, m, 0.32);
    out.push(
      lw(
        `M${P(top)}Q${P([toward(top, m, 0.5)[0] - 8, toward(top, m, 0.5)[1]])} ${P([m[0], m[1] - 4])}`,
        0.55,
      ),
    );
  }
  return out;
}

/** A slate dagger bill from `x`,`y` (gape) `len` long, tipped slightly down, with a mouth seam. */
const bill = (x: number, y: number, len: number, h: number) => [
  pa(
    'extra',
    `M${x} ${y - h * 0.6}Q${x + len * 0.5} ${y - h * 0.62} ${x + len} ${y + h * 0.5}Q${x + len * 0.5} ${y + h * 0.7} ${x} ${y + h * 0.5}Z`,
  ),
  ln(`M${x + 4} ${y + h * 0.05}Q${x + len * 0.5} ${y + h * 0.15} ${x + len * 0.9} ${y + h * 0.42}`),
];

/** A folded wing: a covert leaf with two primaries past its tip and a covert seam. */
const wing = (r: XY, t: XY, w: number) => {
  const a = (Math.atan2(t[1] - r[1], t[0] - r[0]) * 180) / Math.PI;
  const len = Math.hypot(t[0] - r[0], t[1] - r[1]);
  const m = toward(r, t, 0.5);
  return [
    lf('base', r[0], r[1], ...toward(r, t, 0.85), w, -6),
    ...feathers('extra', m, a - 4, a + 8, 2, len * 0.6, w * 0.45),
    sub(lf('base', r[0] + 2, r[1] + 4, ...toward(r, t, 0.5), w * 0.7, -4), 0.5),
  ];
};

/** Two lavender fog wisps hanging under the hem where the shins would be: it never stands. */
const wisps = (a: XY, b: XY, len: number) =>
  pc('legs', 'legFN', 1, sub(wispTrail('accent', a, b, len, { angle: 100, lobes: 2, curl: 0.9 }), 0.45));

const cloakit = form({
  id: 'cloakit',
  family,
  plan: 'wader',
  cls: 's',
  palette,
  surface: 'fur',
  batch: 'P02',
  pieces: [
    wisps([-30, -62], [8, -62], 44),
    pc('tail', 'tail1', 2, ...feathers('base', [-50, -84], 165, 200, 3, 56, 18)),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'second', depth: 0.4 } },
      el('base', -8, -100, 52, 44, -6),
    ),
    px(
      'cloak',
      'crest',
      4,
      { ...down, role: 'hook' },
      ...drape({
        throat: [26, -116],
        peak: [6, -206],
        back: [-60, -168],
        hem0: [-52, -112],
        hem1: [6, -106],
        n: 3,
        depth: 16,
      }),
    ),
    px('wing', 'wingN', 5, down, ...wing([2, -110], [-56, -76], 28)),
    px(
      'head',
      'head',
      6,
      down,
      el('accent', 30, -154, 48, 46, 0),
      ci('base', 40, -150, 38),
      sub(el('second', 56, -128, 22, 14, -12), 0.45),
      sub(tuft('second', [4, -204], [-26, -228], 3, 18), 0.5),
    ),
    px('bill', 'jaw', 8, { surface: 'glossy' }, ...bill(72, -150, 40, 14)),
  ],
  eyes: hollowEyes(
    {
      style: 'gentle',
      at: [
        [52, -158],
        [72, -160],
      ],
      size: 24,
      iris: 'second',
    },
    'second',
  ),
  head: [40, -150],
  mouth: [108, -144],
  center: [-8, -104],
  motion: motion('hover', 'strike', 0.5, 0.04),
  anatomy: ['beak', 'wings', 'tail', 'floating'],
  hook: 'a compact downy chick in a short plume cowl, its hem fraying into lavender wisps',
});

/** A dagger bill angled by `ang` degrees (positive tips it down), with a mouth seam. */
function billAt(x: number, y: number, len: number, h: number, ang: number) {
  const c = Math.cos((ang * Math.PI) / 180);
  const sn = Math.sin((ang * Math.PI) / 180);
  const T = (u: number, v: number) => P([x + u * c - v * sn, y + u * sn + v * c]);
  return [
    pa(
      'extra',
      `M${T(0, -h * 0.6)}Q${T(len * 0.5, -h * 0.62)} ${T(len, h * 0.3)}Q${T(len * 0.5, h * 0.7)} ${T(0, h * 0.5)}Z`,
    ),
    ln(`M${T(4, h * 0.05)}Q${T(len * 0.5, h * 0.15)} ${T(len * 0.9, h * 0.28)}`),
  ];
}

/** A half-opened wing lifted from under the cloak: arm, a fan of flight feathers, slate tips. */
function liftedWing(root: XY, a0: number, a1: number, len: number) {
  const r0 = (a0 * Math.PI) / 180;
  const wrist: XY = [root[0] + Math.cos(r0) * len * 0.5, root[1] + Math.sin(r0) * len * 0.5];
  return [
    ...feathers('extra', wrist, a0 - 6, a1 - 6, 3, len * 0.72, 16),
    ...feathers('base', wrist, a0, a1, 4, len * 0.62, 22),
    lf('base', root[0], root[1], wrist[0], wrist[1], 26, -4),
  ];
}

/**
 * The wing-cloak: the cloak spread like a cape between both outstretched wings. The top edge
 * runs from the hood peak out to each wrist (a wing arm along it, slate primaries fanning from
 * the wrist), the sides fall to a wide ragged hem tipped with lavender wisps.
 */
function cape(k: XY, wl: XY, wr: XY, hl: XY, hr: XY, n: number, depth: number) {
  const notch = (t: number): XY => toward(hr, hl, t);
  const tip = (i: number): XY => {
    const m = notch((i + 0.5) / n);
    return [m[0] - 6, m[1] + depth * (0.7 + 0.3 * Math.sin((Math.PI * (i + 0.5)) / n))];
  };
  const top = (w: XY): XY => [(k[0] + w[0]) * 0.55, k[1] - 4];
  const side = (w: XY, h: XY): XY => [h[0] + (w[0] - h[0]) * 0.12, (w[1] + h[1]) / 2];
  let d = `M${P(k)}Q${P(top(wr))} ${P(wr)}`;
  d += `Q${P(side(wr, hr))} ${P(hr)}`;
  for (let i = 0; i < n; i++) d += `L${P(tip(i))}L${P(notch((i + 1) / n))}`;
  d += `Q${P(side(wl, hl))} ${P(wl)}Q${P(top(wl))} ${P(k)}Z`;
  const out = [pa('base', d)];
  for (let i = 0; i < n; i++) {
    const t = tip(i);
    out.push(sub(lf('accent', t[0] + 4, t[1] - depth * 1.1, t[0] - 2, t[1] + 6, 16, 3), 0.45));
  }
  for (let i = 1; i < n; i++) {
    const m = notch(i / n);
    const from = i < n / 2 ? toward(k, wr, 0.75) : toward(k, wl, 0.75);
    out.push(
      lw(`M${P(from)}Q${P([(from[0] + m[0]) / 2 + 6, (from[1] + m[1]) / 2])} ${P([m[0], m[1] - 4])}`, 0.55),
    );
  }
  /** The wing arm along the cape's top edge: shoulder to elbow to wrist, slate primaries fanned. */
  const arm = (w: XY, dir: number) => {
    const c = top(w);
    const B = (t: number): XY => [
      (1 - t) ** 2 * k[0] + 2 * (1 - t) * t * c[0] + t * t * w[0],
      (1 - t) ** 2 * k[1] + 2 * (1 - t) * t * c[1] + t * t * w[1] + 9,
    ];
    const s0 = B(0.15);
    const e = B(0.55);
    const w1 = B(0.97);
    return [
      ...feathers('extra', w, dir > 0 ? -40 : 220, dir > 0 ? 10 : 170, 3, 34, 14),
      ca('base', s0[0], s0[1], e[0], e[1], 11, 9),
      sub(ca('base', e[0], e[1], w1[0], w1[1], 9, 8), 0.5),
    ];
  };
  return { cape: out, armL: arm(wl, -1), armR: arm(wr, 1) };
}

/** Stage 2: taller, the neck rising out of a hood at the shoulders, bill angled down to strike. */
const cloakwade = form({
  id: 'cloakwade',
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  surface: 'fur',
  batch: 'P02',
  pieces: [
    wisps([-50, -48], [-10, -50], 50),
    pc('tail', 'tail1', 1, ...feathers('base', [-100, -74], 166, 198, 3, 44, 18)),
    px('wingF', 'wingF', 2, down, ...liftedWing([-24, -146], -150, -100, 120)),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'second', depth: 0.36 } },
      el('base', -26, -104, 64, 42, -12),
    ),
    px(
      'cloak',
      'crest',
      4,
      { ...down, role: 'hook' },
      ...drape({
        throat: [6, -118],
        peak: [-30, -178],
        back: [-118, -150],
        hem0: [-112, -54],
        hem1: [6, -58],
        n: 5,
        depth: 22,
      }),
      sub(tuft('second', [-30, -176], [-62, -196], 3, 18), 0.5),
    ),
    px(
      'neck',
      'head',
      6,
      { ...down, belly: { fill: 'second', depth: 0.3 } },
      el('accent', -8, -146, 30, 22, -30),
      pa(
        'base',
        tube([
          [-4, -136, 19],
          [20, -170, 14],
          [16, -204, 13],
          [36, -228, 15],
        ]),
      ),
      ci('base', 48, -232, 23),
    ),
    px('bill', 'jaw', 8, { surface: 'glossy' }, ...billAt(62, -226, 72, 13, 38)),
  ],
  eyes: hollowEyes(
    {
      style: 'gentle',
      at: [
        [50, -240],
        [66, -238],
      ],
      size: 22,
      iris: 'second',
    },
    'second',
  ),
  head: [48, -232],
  mouth: [116, -180],
  center: [-26, -108],
  motion: motion('hover', 'strike', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'tail', 'floating'],
  hook: 'the neck rises out of a shoulder hood, bill angled down to strike, one wing half-opened from under the cloak',
  k: 0.84,
  dx: 6,
});

/** Stage 3: the wing-cloak, spread wide like a cape on both outstretched wings, hood peaked. */
const wc = cape([0, -156], [-126, -258], [116, -252], [-52, -44], [44, -50], 5, 32);
const cloakwraith = form({
  id: 'cloakwraith',
  family,
  plan: 'wader',
  cls: 'l',
  palette,
  surface: 'fur',
  batch: 'P02',
  pieces: [
    wisps([-24, -40], [16, -42], 40),
    px('wingF', 'wingF', 1, down, ...wc.armL),
    px('cloak', 'crest', 2, { ...down, role: 'hook' }, ...wc.cape),
    px(
      'streamers',
      'tail1',
      1,
      { ...down, role: 'feature' },
      sub(lf('base', -60, -70, -104, -14, 20, -6), 0.5),
      sub(lf('accent', -96, -26, -112, -2, 14, -3), 0.45),
    ),
    pc('tail', 'tail1', 3, ...feathers('second', [-10, -82], 100, 130, 3, 40, 16)),
    px('wing', 'wingN', 4, down, ...wc.armR),
    px(
      'body',
      'body',
      5,
      { ...down, belly: { fill: 'second', depth: 0.42 } },
      el('base', 0, -124, 34, 54, -8),
    ),
    px(
      'head',
      'head',
      7,
      down,
      pa(
        'base',
        tube([
          [8, -160, 17],
          [26, -186, 13],
          [20, -208, 13],
          [32, -224, 15],
        ]),
      ),
      pa('base', 'M-12 -176Q-40 -244 -10 -276Q52 -262 58 -206Q40 -178 -12 -176Z'),
      el('accent', 26, -232, 34, 32, 0),
      ci('base', 36, -230, 24),
      sub(tuft('second', [-4, -252], [-30, -284], 4, 22), 0.5),
    ),
    px('bill', 'jaw', 9, { surface: 'glossy' }, ...bill(52, -232, 68, 13)),
  ],
  eyes: hollowEyes(
    {
      style: 'gentle',
      at: [
        [40, -238],
        [56, -239],
      ],
      size: 24,
      iris: 'second',
    },
    'second',
  ),
  head: [36, -230],
  mouth: [118, -224],
  center: [0, -130],
  motion: motion('hover', 'strike', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'tail', 'floating'],
  hook: 'the wing-cloak: the plume cloak spread like a cape on both outstretched wings under a peaked hood, streamers trailing',
  k: 0.76,
  dx: 4,
});

export default {
  provenance: provenance('content/families/cloakit/brief.ts', 'P02', 1),
  arts: [cloakit, cloakwade, cloakwraith],
} satisfies FormArtModule;
