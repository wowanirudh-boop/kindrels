import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  el,
  feathers,
  form,
  hemBand,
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
 * A plume cloak: a scalloped mantle of `n` plume locks fanning from the nape (`root` → `tip`,
 * `spread` wide), with long plume streamers laid over it, each ending in a lavender fog wisp.
 */
function cloak(root: XY, tip: XY, n: number, spread: number, streamers: [XY, XY, number][]) {
  const out = [tuft('second', root, tip, n, spread)];
  for (const [a, b, w] of streamers) {
    const end = toward(a, b, 0.78);
    out.push(sub(lf('base', a[0], a[1], end[0], end[1], w, -4), 0.5));
    out.push(lw(`M${P(toward(a, b, 0.2))}L${P(toward(a, b, 0.66))}`, 0.55));
    out.push(sub(lf('accent', ...toward(a, b, 0.66), b[0], b[1], Math.max(12, w * 0.62), -3), 0.45));
  }
  return out;
}

/** A ghost leg: a feathered thigh to the knee, then a lavender wisp swept back instead of a shin and foot. */
function ghostLeg(hip: XY, knee: XY, tip: XY, thigh: number, near: boolean) {
  const mid = toward(hip, knee, 0.5);
  const len = Math.hypot(knee[0] - hip[0], knee[1] - hip[1]);
  const ang = (Math.atan2(knee[1] - hip[1], knee[0] - hip[0]) * 180) / Math.PI;
  const t = el('base', mid[0], mid[1], len / 2 + thigh * 0.5, thigh, ang);
  const w = thigh * 0.62;
  const dx = knee[0] - tip[0];
  const dy = tip[1] - knee[1];
  return [
    pa(
      'accent',
      `M${knee[0] - w} ${knee[1] - 6}C${knee[0] - w} ${knee[1] + dy * 0.75} ${tip[0] + dx * 0.55} ${tip[1] - 2} ${tip[0]} ${tip[1]}C${tip[0] + dx * 0.45} ${tip[1] + 8} ${knee[0] + w} ${knee[1] + dy * 0.9} ${knee[0] + w} ${knee[1] - 6}Z`,
    ),
    near ? sub(t, 0.55) : t,
    lw(`M${P(toward(hip, knee, 0.45))}L${P(toward(hip, knee, 0.95))}`, 0.6),
  ];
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

const cloakit = form({
  id: 'cloakit',
  family,
  plan: 'wader',
  cls: 's',
  palette,
  surface: 'fur',
  batch: 'P02',
  pieces: [
    pc('legsF', 'legFF', 1, ...ghostLeg([-24, -76], [-22, -54], [-62, -22], 12, false)),
    pc('tail', 'tail1', 2, ...feathers('base', [-56, -116], 168, 196, 3, 36, 18)),
    pc(
      'wisp',
      'body',
      2,
      wispTrail('base', [-60, -104], [36, -96], 92, { angle: 104, lobes: 3, curl: 0.8 }),
      hemBand('second', -120, 60, -30, 60, { n: 3, h: 7 }),
    ),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'second', depth: 0.36 } },
      el('base', -8, -106, 58, 50, -6),
      lw('M-40 -84Q-30 -78 -18 -82', 0.6),
    ),
    pc('legs', 'legFN', 4, ...ghostLeg([6, -72], [10, -52], [-28, -10], 13, true)),
    px('wing', 'wingN', 5, down, ...wing([8, -122], [-50, -84], 32)),
    px(
      'cloak',
      'crest',
      6,
      { ...down, role: 'hook' },
      ...cloak([26, -178], [-40, -122], 4, 60, [[[2, -150], [-92, -112], 15]]),
    ),
    px(
      'head',
      'head',
      7,
      down,
      ci('base', 44, -158, 40),
      sub(el('second', 60, -134, 24, 15, -12), 0.45),
      sub(tuft('base', [34, -192], [26, -214], 3, 22), 0.5),
    ),
    px('bill', 'jaw', 8, { surface: 'glossy' }, ...bill(78, -156, 44, 14)),
  ],
  eyes: hollowEyes(
    {
      style: 'gentle',
      at: [
        [56, -166],
        [76, -168],
      ],
      size: 24,
      iris: 'second',
    },
    'second',
  ),
  head: [44, -158],
  mouth: [118, -150],
  center: [-8, -106],
  motion: motion('hover', 'strike', 0.5, 0.04),
  anatomy: ['beak', 'wings', 'tail', 'floating'],
  hook: 'a small hood of plumes over the shoulders, one plume trailing into a lavender wisp',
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
    pc('legsF', 'legFF', 1, ...ghostLeg([-28, -100], [-24, -72], [-68, -34], 14, false)),
    pc('tail', 'tail1', 2, ...feathers('base', [-62, -118], 165, 192, 3, 40, 18)),
    pc(
      'wisp',
      'tail1',
      2,
      wispTrail('base', [-50, -116], [16, -74], 92, { angle: 162, lobes: 3, curl: 0.7 }),
      hemBand('second', -170, 30, -64, 70, { n: 3, h: 8 }),
    ),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'second', depth: 0.34 } },
      el('base', -8, -124, 64, 40, -14),
    ),
    pc('legs', 'legFN', 4, ...ghostLeg([4, -98], [8, -70], [-32, -18], 15, true)),
    px('wing', 'wingN', 5, down, ...wing([22, -136], [-62, -100], 40)),
    px(
      'cloak',
      'crest',
      6,
      { ...down, role: 'hook' },
      ...cloak([36, -184], [-36, -128], 4, 64, [
        [[16, -152], [-126, -110], 18],
        [[4, -142], [-108, -88], 16],
        [[-8, -134], [-84, -76], 14],
      ]),
    ),
    px(
      'head',
      'head',
      7,
      down,
      pa(
        'base',
        tube([
          [30, -140, 17],
          [50, -166, 13],
          [40, -192, 12],
          [52, -212, 15],
        ]),
      ),
      ci('base', 56, -214, 22),
    ),
    px('bill', 'jaw', 8, { surface: 'glossy' }, ...bill(72, -214, 70, 13)),
  ],
  eyes: hollowEyes(
    {
      style: 'gentle',
      at: [
        [60, -220],
        [75, -221],
      ],
      size: 22,
      iris: 'second',
    },
    'second',
  ),
  head: [56, -214],
  mouth: [138, -206],
  center: [-8, -124],
  motion: motion('hover', 'strike', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'tail', 'floating'],
  hook: 'a plume cloak from the nape over the whole back, its streamers trailing past the tail into wisps',
  k: 0.88,
  dx: -6,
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
    pc('legsF', 'legFF', 1, ...ghostLeg([-14, -98], [-12, -74], [-50, -36], 14, false)),
    pc('tail', 'tail1', 2, ...feathers('base', [-36, -100], 140, 160, 2, 40, 18)),
    pc(
      'wisp',
      'body',
      2,
      wispTrail('base', [-40, -126], [50, -112], 118, { angle: 108, lobes: 4, curl: 0.8 }),
      hemBand('second', -130, 80, -34, 80, { n: 4, h: 8 }),
    ),
    px(
      'body',
      'body',
      3,
      { ...down, belly: { fill: 'second', depth: 0.4 } },
      el('base', 6, -130, 58, 40, -64),
    ),
    pc('legs', 'legFN', 4, ...ghostLeg([14, -98], [18, -74], [-18, -20], 15, true)),
    px('wing', 'wingN', 5, down, ...wing([32, -164], [-18, -86], 38)),
    px(
      'cloak',
      'crest',
      6,
      { ...down, role: 'hook' },
      ...cloak([24, -200], [-40, -140], 5, 78, [
        [[-14, -150], [-112, -40], 24],
        [[2, -164], [-76, -12], 26],
      ]),
    ),
    px(
      'head',
      'head',
      7,
      down,
      pa(
        'base',
        tube([
          [30, -164, 17],
          [46, -192, 13],
          [34, -216, 12],
          [46, -232, 15],
        ]),
      ),
      ci('base', 50, -234, 21),
    ),
    px(
      'plumes',
      'earN',
      8,
      { ...down, role: 'feature' },
      sub(lf('base', 40, -248, -30, -238, 12, 6), 0.45),
      sub(lf('accent', 38, -242, -12, -222, 12, 4), 0.45),
    ),
    px('bill', 'jaw', 9, { surface: 'glossy' }, ...bill(66, -236, 70, 13)),
  ],
  eyes: hollowEyes(
    {
      style: 'gentle',
      at: [
        [55, -241],
        [70, -242],
      ],
      size: 21,
      iris: 'second',
    },
    'second',
  ),
  head: [50, -234],
  mouth: [132, -228],
  center: [0, -134],
  motion: motion('hover', 'strike', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'tail', 'floating'],
  hook: 'a long plume cloak hanging from the nape to the water, its streamers trailing into lavender wisps',
  k: 0.9,
  dx: -2,
});

export default {
  provenance: provenance('content/families/cloakit/brief.ts', 'P02', 1),
  arts: [cloakit, cloakwade, cloakwraith],
} satisfies FormArtModule;
