import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  lf,
  limb,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'kvalfin';
/** Deep sea teal, sea-foam belly, sea-glass fin membranes, bone horns and claws. */
const palette = { base: '#2D6E6A', second: '#D6EEE2', accent: '#5FC2B4', extra: '#EFE0BC' };
type XY = [number, number];
const r = (v: number) => Math.round(v);

/**
 * A fin membrane fanned from `root` through ray tips: scalloped between tips (each edge sags
 * towards the root by `sag`), with a fin ray to every inner tip.
 */
function fan(fill: 'base' | 'accent', root: XY, tips: XY[], sag = 0.22, rays = true) {
  const t0 = tips[0] as XY;
  let d = `M${root[0]} ${root[1]}L${t0[0]} ${t0[1]}`;
  for (let i = 1; i < tips.length; i++) {
    const a = tips[i - 1] as XY;
    const b = tips[i] as XY;
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2;
    d += `Q${r(mx + (root[0] - mx) * sag)} ${r(my + (root[1] - my) * sag)} ${b[0]} ${b[1]}`;
  }
  const out = [pa(fill, `${d}Z`)];
  if (rays)
    for (const t of tips.slice(1, -1))
      out.push(
        lw(
          `M${r(root[0] + (t[0] - root[0]) * 0.12)} ${r(root[1] + (t[1] - root[1]) * 0.12)}L${t[0]} ${t[1]}`,
          0.6,
        ),
      );
  return out;
}

/** A webbed, clawed leg: haunch, shin, a webbed sea-glass foot with toe seams and bone claws. */
const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, haunch = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh,
    shin,
    fill: 'base',
    foot: 'paw',
    footFill: 'accent',
    toes: 3,
    claws: 'extra',
    haunch,
  });

/** Small swept-back horns from the poll, near and far, with a growth ring on the near one. */
const horns = (x: number, y: number, s: number) => [
  lf('extra', x - 8, y + 2, r(x - s * 1.15), r(y - s * 0.5), 13, -6),
  sub(lf('extra', x, y + 4, r(x - s * 1.05), r(y - s * 0.75), 14, -7), 0.45),
  lw(`M${r(x - s * 0.3)} ${r(y - s * 0.12)}L${r(x - s * 0.24)} ${r(y - s * 0.34)}`, 0.6),
];

/** A drake head: skull, a long snout with nostril and mouth seam, a pale jaw, a fanned cheek fin. */
const head = (x: number, y: number, rr: number, sn: number, rot: number) => {
  const [f, ...fr] = fan(
    'accent',
    [x - rr * 0.2, y + rr * 0.15],
    [
      [r(x - rr * 0.95), r(y + rr * 0.5)],
      [r(x - rr * 1.15), r(y + rr * 0.02)],
      [r(x - rr * 0.85), r(y - rr * 0.45)],
    ],
    0.25,
  );
  return [
    el('base', x, y, rr, rr * 0.82, rot),
    ...muzzle('base', r(x + rr * 0.85), r(y + rr * 0.12), sn, r(sn * 0.55), { nose: 'base', rot }),
    ...(f ? [sub(f, 0.5)] : []),
    ...fr,
  ];
};

/** The wing arm: a fleshy leading edge from the shoulder to the top ray tip. */
const arm = (a: XY, b: XY, t: number) => sub(ca('base', a[0], a[1], b[0], b[1], t, t * 0.56), 0.5);

const kvalfin = form({
  id: 'kvalfin',
  family,
  plan: 'drake',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([12, -66], [20, -40], [16, -16], 11, 8),
      ...leg([-54, -66], [-64, -40], [-56, -16], 13, 8),
    ),
    pc(
      'wingF',
      'wingF',
      2,
      ...fan(
        'accent',
        [-16, -100],
        [
          [-40, -138],
          [-26, -156],
          [-6, -152],
        ],
        0.2,
        false,
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        tube([
          [-50, -80, 18],
          [-82, -78, 13],
          [-104, -92, 9],
          [-112, -112, 6],
        ]),
      ),
      ...fan(
        'accent',
        [-104, -104],
        [
          [-115, -86],
          [-123, -106],
          [-119, -128],
          [-104, -140],
        ],
        0.25,
      ),
      // A rounded ray tip: keeps the outline's sharp corner inside the form's bounds.
      ci('accent', -121, -106, 5.5),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.38 } },
      el('base', -16, -76, 56, 34, -6),
      ca('base', 18, -88, 46, -108, 22, 19),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([28, -62], [36, -38], [32, -16], 12, 9),
      ...leg([-40, -64], [-50, -38], [-42, -16], 15, 9),
    ),
    px('horns', 'earN', 5, { role: 'feature' }, ...horns(48, -146, 52)),
    px('head', 'head', 6, {}, ...head(60, -122, 38, 30, -6)),
    px(
      'wing',
      'wingN',
      7,
      { role: 'hook' },
      ...fan(
        'accent',
        [-6, -96],
        [
          [-60, -108],
          [-70, -130],
          [-64, -154],
          [-46, -170],
          [-24, -176],
        ],
        0.24,
      ),
      arm([-4, -100], [-24, -170], 11),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [60, -132],
      [80, -134],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [62, -122],
  mouth: [110, -108],
  center: [-16, -80],
  k: 0.9,
  dx: 4,
  dy: -1,
  motion: motion('breathe', 'pounce', 0.45, 0.035),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'fins', 'horns'],
  hook: 'stubby fanned fin-wings with fin rays, sea-glass webbed feet, a big horned head',
});

/** A dorsal sail of fin rays along the neck: base points with the tip offset for each ray. */
function sail(pts: [number, number, number, number][]) {
  const tips = pts.map(([x, y, dx, dy]) => [x + dx, y + dy] as XY);
  const first = pts[0] as [number, number, number, number];
  const last = pts[pts.length - 1] as [number, number, number, number];
  let d = `M${first[0]} ${first[1]}L${(tips[0] as XY)[0]} ${(tips[0] as XY)[1]}`;
  for (let i = 1; i < tips.length; i++) {
    const a = tips[i - 1] as XY;
    const b = tips[i] as XY;
    const p = pts[i] as [number, number, number, number];
    const q = pts[i - 1] as [number, number, number, number];
    d += `Q${r((a[0] + b[0] + p[0] + q[0]) / 4)} ${r((a[1] + b[1] + p[1] + q[1]) / 4)} ${b[0]} ${b[1]}`;
  }
  d += `L${last[0]} ${last[1]}Z`;
  return [
    pa('accent', d),
    ...pts.slice(1, -1).map(([x, y, dx, dy]) => lw(`M${x} ${y}L${x + dx} ${y + dy}`, 0.6)),
  ];
}

const kvaldrake = form({
  id: 'kvaldrake',
  family,
  plan: 'drake',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([18, -96], [30, -58], [22, -18], 13, 10),
      ...leg([-70, -96], [-84, -56], [-72, -18], 16, 10),
    ),
    pc(
      'wingF',
      'wingF',
      2,
      ...fan(
        'accent',
        [-14, -134],
        [
          [-56, -196],
          [-34, -228],
          [-4, -230],
          [14, -206],
        ],
        0.22,
        false,
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        tube([
          [-64, -110, 20],
          [-100, -100, 14],
          [-120, -76, 9],
          [-122, -50, 6],
        ]),
      ),
      ...fan(
        'accent',
        [-122, -58],
        [
          [-104, -36],
          [-118, -24],
          [-134, -30],
          [-140, -50],
        ],
        0.25,
      ),
    ),
    px(
      'sail',
      'crest',
      3,
      { role: 'feature' },
      ...sail([
        [6, -142, -24, -20],
        [24, -160, -30, -18],
        [40, -182, -28, -12],
        [54, -202, -24, -8],
        [68, -222, -18, -4],
      ]),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.3 } },
      el('base', -22, -108, 64, 40, -8),
      pa(
        'base',
        tube([
          [24, -122, 24],
          [42, -160, 18],
          [62, -196, 15],
          [80, -218, 14],
        ]),
      ),
      lw('M30 -112Q50 -140 58 -170', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([34, -94], [48, -58], [40, -18], 14, 11),
      ...leg([-52, -98], [-66, -56], [-54, -18], 18, 11),
    ),
    px('horns', 'earN', 6, { role: 'feature' }, ...horns(86, -230, 44)),
    px('head', 'head', 7, {}, ...head(98, -214, 30, 24, -10)),
    px(
      'wing',
      'wingN',
      8,
      { role: 'hook' },
      ...fan(
        'accent',
        [-4, -130],
        [
          [-106, -126],
          [-124, -160],
          [-118, -198],
          [-94, -230],
          [-60, -248],
          [-26, -250],
        ],
        0.22,
      ),
      arm([0, -134], [-26, -244], 12),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [98, -222],
      [116, -224],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [98, -214],
  mouth: [130, -200],
  center: [-20, -110],
  k: 0.82,
  dx: -6,
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'fins', 'horns'],
  hook: 'broad fanned fin-wings with fin rays and a dorsal sail of rays down the long neck',
});

export default {
  provenance: provenance('content/families/kvalfin/brief.ts', 'P07', 1),
  arts: growingStages([kvalfin, kvaldrake], ['kvalwake', 1, 1, -2, -1, 'm']),
} satisfies FormArtModule;
