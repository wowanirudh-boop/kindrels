import type { FormArtModule } from '../../../src/contracts/art';
import {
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
    pc('tail', 'tail1', 2, ...feathers('base', [-58, -96], 170, 198, 3, 34, 16)),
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
        throat: [30, -118],
        peak: [4, -208],
        back: [-78, -150],
        hem0: [-66, -84],
        hem1: [8, -78],
        n: 3,
        depth: 20,
      }),
    ),
    px('wing', 'wingN', 5, down, ...wing([4, -116], [-46, -84], 28)),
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
  hook: 'a downy chick under a small pointed plume hood, its hem fraying into lavender wisps',
});

const cloakwade = form({
  id: 'cloakwade',
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  surface: 'fur',
  batch: 'P02',
  pieces: [
    wisps([-40, -50], [0, -52], 50),
    pc('tail', 'tail1', 2, ...feathers('base', [-98, -84], 168, 196, 3, 40, 18)),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'second', depth: 0.36 } },
      el('base', -10, -112, 62, 46, -10),
    ),
    px(
      'neck',
      'head',
      6,
      down,
      pa(
        'base',
        tube([
          [24, -120, 18],
          [42, -150, 14],
          [36, -180, 13],
          [50, -204, 15],
        ]),
      ),
    ),
    px(
      'cloak',
      'crest',
      4,
      { ...down, role: 'hook' },
      ...drape({
        throat: [22, -122],
        peak: [20, -264],
        back: [-126, -172],
        hem0: [-122, -64],
        hem1: [20, -68],
        n: 5,
        depth: 24,
      }),
    ),
    px('wing', 'wingN', 5, down, ...wing([6, -146], [-70, -96], 34)),
    px(
      'head',
      'head',
      7,
      down,
      el('accent', 44, -212, 37, 35, 0),
      ci('base', 54, -210, 26),
      sub(tuft('second', [18, -260], [-16, -284], 3, 20), 0.5),
    ),
    px('bill', 'jaw', 8, { surface: 'glossy' }, ...bill(70, -210, 64, 13)),
  ],
  eyes: hollowEyes(
    {
      style: 'gentle',
      at: [
        [58, -216],
        [73, -217],
      ],
      size: 22,
      iris: 'second',
    },
    'second',
  ),
  head: [54, -210],
  mouth: [130, -202],
  center: [-10, -120],
  motion: motion('hover', 'strike', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'tail', 'floating'],
  hook: 'a hooded plume cloak over the head and the whole back, its five-point hem fraying into wisps',
  k: 0.84,
  dx: -4,
});

const cloakwraith = form({
  id: 'cloakwraith',
  family,
  plan: 'wader',
  cls: 'l',
  palette,
  surface: 'fur',
  batch: 'P02',
  pieces: [
    wisps([-30, -36], [16, -38], 40),
    pc('tail', 'tail1', 2, ...feathers('base', [-100, -70], 160, 190, 3, 40, 18)),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'second', depth: 0.42 } },
      el('base', 2, -124, 50, 66, -70),
    ),
    px(
      'neck',
      'head',
      6,
      down,
      pa(
        'base',
        tube([
          [24, -150, 18],
          [42, -184, 14],
          [34, -212, 13],
          [48, -234, 15],
        ]),
      ),
    ),
    px(
      'cloak',
      'crest',
      4,
      { ...down, role: 'hook' },
      ...drape({
        throat: [22, -148],
        peak: [18, -294],
        back: [-140, -190],
        hem0: [-124, -34],
        hem1: [34, -40],
        n: 6,
        depth: 30,
      }),
    ),
    px(
      'streamers',
      'tail1',
      4,
      { ...down, role: 'feature' },
      sub(lf('base', -60, -150, -150, -90, 22, -6), 0.5),
      sub(lf('accent', -132, -102, -168, -76, 16, -3), 0.45),
    ),
    px('wing', 'wingN', 5, down, ...wing([14, -172], [-60, -110], 38)),
    px(
      'head',
      'head',
      7,
      down,
      el('accent', 42, -242, 36, 34, 0),
      ci('base', 52, -240, 25),
      sub(tuft('second', [16, -290], [-24, -314], 4, 24), 0.5),
    ),
    px('bill', 'jaw', 9, { surface: 'glossy' }, ...bill(68, -242, 68, 13)),
  ],
  eyes: hollowEyes(
    {
      style: 'gentle',
      at: [
        [57, -247],
        [72, -248],
      ],
      size: 24,
      iris: 'second',
    },
    'second',
  ),
  head: [52, -240],
  mouth: [134, -234],
  center: [-10, -140],
  motion: motion('hover', 'strike', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'tail', 'floating'],
  hook: 'a tall hooded plume cloak falling from a pointed hood to a six-point ragged hem of lavender wisps',
  k: 0.75,
  dx: 10,
});

export default {
  provenance: provenance('content/families/cloakit/brief.ts', 'P02', 1),
  arts: [cloakit, cloakwade, cloakwraith],
} satisfies FormArtModule;
