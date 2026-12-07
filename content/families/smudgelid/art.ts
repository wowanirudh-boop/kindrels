import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  limb,
  lw,
  motion,
  muzzle,
  pa,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'smudgelid';
/** Dusk-mauve smoky fur, pale ash stripe and belly, soot eye patches, pink glow rings and nose. */
const palette = { base: '#B07AA6', second: '#D2C8CE', accent: '#F28DB8', extra: '#4E4450' };
const fur = { surface: 'fur' } as const;

const R = (v: number) => Math.round(v);
type XY = [number, number];

/** A teardrop: round (radius r) at (x, y), tapering to a point at `tip`. */
function teardrop(fill: 'extra' | 'second', x: number, y: number, r: number, tip: XY) {
  const len = Math.hypot(tip[0] - x, tip[1] - y);
  const dx = (tip[0] - x) / len;
  const dy = (tip[1] - y) / len;
  const P = (u: number, v: number) => `${R(x + dx * u - dy * v)} ${R(y + dy * u + dx * v)}`;
  return pa(
    fill,
    `M${P(len, 0)}Q${P(len * 0.45, r * 1.05)} ${P(0, r)}Q${P(-r * 1.1, r * 0.95)} ${P(-r, 0)}Q${P(-r * 1.1, -r * 0.95)} ${P(0, -r)}Q${P(len * 0.45, -r * 1.05)} ${P(len, 0)}Z`,
  );
}

/**
 * Loris face fur: pale cheeks round the muzzle, a dark teardrop patch round each eye running down
 * towards the muzzle with a pale ring inside it (the concentric ring cue), and a pale nose stripe
 * between the patches that widens onto the forehead.
 */
function face(e1: XY, e2: XY, er: number, nose: XY, top: number) {
  const [nx, ny] = nose;
  const mid = (e1[0] + e2[0]) / 2;
  const tip = (e: XY): XY => [R(e[0] + (nx - e[0]) * 0.35), R(ny + er * 0.1)];
  return [
    sub(teardrop('extra', e1[0], e1[1], er, tip(e1)), 0.4),
    sub(teardrop('extra', e2[0], e2[1], er, tip(e2)), 0.4),
    sub(ci('accent', e1[0], e1[1], er * 0.78), 0.35),
    sub(ci('accent', e2[0], e2[1], er * 0.78), 0.35),
    sub(
      pa(
        'second',
        `M${R(nx - 7)} ${R(ny - er * 0.3)}L${R(mid - 6)} ${R(e1[1] - er * 0.2)}Q${R(mid - er * 0.9)} ${R(top + er * 0.6)} ${R(mid - er * 0.5)} ${R(top)}Q${R(mid)} ${R(top - er * 0.25)} ${R(mid + er * 0.5)} ${R(top)}Q${R(mid + er * 0.9)} ${R(top + er * 0.6)} ${R(mid + 6)} ${R(e1[1] - er * 0.2)}L${R(nx + 7)} ${R(ny - er * 0.3)}Z`,
      ),
      0.4,
    ),
  ];
}

/** A loris hand: a small palm and three long thin fingers curling round a grip, and a thumb. */
function hand(x: number, y: number, ang: number, r: number, nails?: 'second') {
  const out = [sub(el('base', x, y, r * 1.7, r * 1.4, ang), 0.5)];
  const tips: XY[] = [];
  for (const da of [-22, 0, 22]) {
    const a = ((ang + da) * Math.PI) / 180;
    const u: XY = [Math.cos(a), Math.sin(a)];
    const n: XY = [-u[1], u[0]];
    const L = r * (da === 0 ? 4.4 : 3.8);
    const tip: XY = [R(x + u[0] * L + n[0] * r * 1.6), R(y + u[1] * L + n[1] * r * 1.6)];
    tips.push(tip);
    out.push(
      sub(
        pa(
          'base',
          tube([
            [R(x + u[0] * r), R(y + u[1] * r), r],
            [R(x + u[0] * L * 0.7), R(y + u[1] * L * 0.7), r * 0.95],
            [tip[0], tip[1], r * 0.85],
          ]),
        ),
        0.45,
      ),
    );
  }
  const t = ((ang + 150) * Math.PI) / 180;
  out.push(sub(ca('base', x, y, R(x + Math.cos(t) * r * 2.8), R(y + Math.sin(t) * r * 2.8), r, r), 0.45));
  if (nails) out.push(...claws(nails, tips.slice(0, 2), r * 1.8, ang + 60, 0.2));
  return out;
}

/** A long, slow grasping arm: upper arm, forearm and a long-fingered hand pointing `ang` degrees. */
const arm = (sh: XY, el2: XY, wrist: XY, t: number, ang: number, nails?: 'second') => [
  ...limb({ hip: sh, knee: el2, ankle: wrist, thigh: t, shin: t * 0.72, fill: 'base', foot: 'none' }),
  ...hand(wrist[0], wrist[1], ang, Math.max(7, t * 0.45), nails),
];

/** A hind leg: haunch, shin and a gripping foot with toe seams. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, nails?: 'second') =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.72,
    fill: 'base',
    foot: 'paw',
    footLen: t * 2.4,
    toes: 4,
    ...(nails ? { claws: nails } : {}),
  });

const smudgelid = form({
  id: 'smudgelid',
  family,
  plan: 'climber',
  surface: 'fur',
  cls: 'xs',
  palette,
  pieces: [
    px('armF', 'armF', 1, fur, ...arm([36, -112], [68, -70], [80, -18], 13, 10)),
    px('legsF', 'legBF', 1, fur, ...leg([-46, -76], [-80, -46], [-66, -14], 15)),
    px(
      'body',
      'body',
      2,
      { surface: 'fur', belly: { fill: 'second', depth: 0.32 } },
      el('base', -12, -96, 70, 56, -18),
      sub(tuft('base', [-70, -110], [-96, -96], 3, 30), 0.45),
      lw('M-40 -132Q-20 -142 2 -140', 0.6),
    ),
    px('legs', 'legBN', 3, fur, ...leg([-30, -72], [-56, -40], [-42, -14], 17)),
    px('arm', 'armN', 4, fur, ...arm([46, -106], [84, -66], [98, -18], 14, 10)),
    px(
      'head',
      'head',
      5,
      { surface: 'fur', role: 'hook' },
      ci('base', 60, -152, 58),
      sub(ci('base', 18, -198, 14), 0.45),
      ...face([40, -158], [94, -160], 23, [68, -126], -204),
      ...muzzle('second', 68, -120, 20, 13, { nose: 'accent' }),
      sub(tuft('base', [12, -132], [-6, -118], 3, 26), 0.45),
    ),
  ],
  eyes: {
    style: 'glow',
    at: [
      [40, -158],
      [94, -160],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [60, -152],
  mouth: [80, -116],
  center: [-10, -96],
  motion: motion('sway', 'pounce', 0.3, 0.03),
  anatomy: ['legs', 'hands', 'jaws'],
  hook: 'huge glowing eyes ringed in pink inside dark teardrop fur patches',
  batch: 'P13',
  dx: -6,
  dy: -6,
});

/** A soot plume of crown fur streaming up and back like stack smoke. */
const plume = (x: number, y: number, s: number) => [
  tuft('second', [x, y], [x - 34 * s, y - 50 * s], 4, 46 * s),
  sub(tuft('extra', [x - 14 * s, y - 20 * s], [x - 60 * s, y - 40 * s], 3, 30 * s), 0.45),
];

const smoglid = form({
  id: 'smoglid',
  family,
  plan: 'climber',
  surface: 'fur',
  cls: 's',
  palette,
  pieces: [
    px('legsF', 'legBF', 1, fur, ...leg([-40, -84], [-70, -48], [-56, -14], 16)),
    px('armF', 'armF', 1, fur, ...arm([28, -150], [60, -92], [72, -18], 14, 10)),
    px('plume', 'crest', 1, { surface: 'fur', role: 'feature' }, ...plume(34, -236, 1)),
    px(
      'body',
      'body',
      2,
      { surface: 'fur', belly: { fill: 'second', depth: 0.3 } },
      el('base', -12, -116, 56, 78, -32),
      sub(tuft('base', [-60, -120], [-86, -104], 3, 30), 0.45),
      lw('M-30 -168Q-10 -178 10 -172', 0.6),
    ),
    px('legs', 'legBN', 3, fur, ...leg([-22, -80], [-48, -42], [-30, -14], 19)),
    px(
      'head',
      'head',
      4,
      { surface: 'fur', role: 'hook' },
      ci('base', 58, -196, 54),
      sub(ci('base', 18, -238, 13), 0.45),
      ...face([40, -202], [90, -204], 22, [66, -170], -246),
      ...muzzle('second', 66, -166, 19, 12, { nose: 'accent' }),
    ),
    px('arm', 'armN', 5, fur, ...arm([40, -140], [88, -112], [116, -132], 14, -40)),
  ],
  eyes: {
    style: 'glow',
    at: [
      [40, -202],
      [90, -204],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [58, -196],
  mouth: [76, -162],
  center: [-10, -116],
  motion: motion('sway', 'pounce', 0.3, 0.03),
  anatomy: ['legs', 'hands', 'jaws'],
  hook: 'huge pink-ringed glowing eyes in dark teardrop patches, under a streaming soot plume',
  batch: 'P13',
  k: 0.8,
  dx: -4,
  dy: -5,
});

const stacklid = form({
  id: 'stacklid',
  family,
  plan: 'climber',
  surface: 'fur',
  cls: 'm',
  palette,
  pieces: [
    px('legsF', 'legBF', 1, fur, ...leg([-48, -80], [-84, -46], [-70, -14], 20, 'second')),
    px('armF', 'armF', 1, fur, ...arm([24, -150], [92, -184], [104, -226], 16, -70, 'second')),
    px('plume', 'crest', 1, { surface: 'fur', role: 'feature' }, ...plume(28, -214, 1.1)),
    px(
      'body',
      'body',
      2,
      { surface: 'fur', belly: { fill: 'second', depth: 0.3 } },
      el('base', -16, -108, 76, 76, -20),
      lw('M-70 -112Q-60 -86 -40 -74', 0.6),
    ),
    px(
      'mane',
      'body',
      3,
      { surface: 'fur', role: 'feature' },
      tuft('second', [-2, -166], [-40, -128], 5, 64),
      sub(tuft('base', [6, -148], [-18, -110], 4, 44), 0.45),
      tuft('second', [26, -134], [26, -90], 4, 50),
    ),
    px('legs', 'legBN', 4, fur, ...leg([-30, -74], [-60, -40], [-40, -14], 23, 'second')),
    px(
      'head',
      'head',
      5,
      { surface: 'fur', role: 'hook' },
      ci('base', 52, -174, 50),
      sub(ci('base', 14, -212, 12), 0.45),
      ...face([36, -180], [82, -182], 21, [60, -150], -222),
      ...muzzle('second', 60, -146, 18, 12, { nose: 'accent' }),
    ),
    px('arm', 'armN', 6, fur, ...arm([44, -128], [86, -74], [96, -20], 17, 10, 'second')),
  ],
  eyes: {
    style: 'glow',
    at: [
      [36, -180],
      [82, -182],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [52, -174],
  mouth: [70, -142],
  center: [-14, -108],
  motion: motion('sway', 'slam', 0.25, 0.025),
  anatomy: ['legs', 'hands', 'jaws', 'claws'],
  hook: 'huge pink-ringed glowing eyes in dark teardrop patches; one long arm raised as if climbing a stack',
  batch: 'P13',
  k: 0.82,
  dx: -8,
  dy: -10,
});

export default {
  provenance: provenance('content/families/smudgelid/brief.ts', 'P13', 1),
  arts: [smudgelid, smoglid, stacklid],
} satisfies FormArtModule;
