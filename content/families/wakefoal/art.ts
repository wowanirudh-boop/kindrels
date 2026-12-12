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
  mk,
  motion,
  muzzle,
  pc,
  po,
  provenance,
  px,
  rayFrill,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'wakefoal';
/** Dawn salmon-rose coat, cream belly and muzzle, sunrise-gold mane and toes, rust-rose stripes. */
const palette = { base: '#D98C7A', second: '#F6E4D2', accent: '#F2B53C', extra: '#A2564A' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
type Toe = 'accent' | 'extra';

/**
 * A slim jointed leg ending in three toes: a broad middle hooflet and two small side toes. The toes
 * sit just under the ankle, so a raised leg carries its foot with it.
 */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, toe: Toe, haunch = true) => {
  const x = ankle[0];
  const y = ankle[1] + 12;
  return [
    ...limb({ hip, knee, ankle, thigh: t * 0.7, shin: t * 0.62, fill: 'base', foot: 'none', haunch }),
    sub(ci(toe, x - 6, y, 6.5), 0.45),
    sub(ci(toe, x + 10, y, 6.5), 0.45),
    sub(el(toe, x + 3, y - 2, t * 0.62 + 2, 8), 0.5),
  ];
};

/**
 * Light: a glow rim along the lit edge of a tilted ellipse body (cx, cy, rx, ry, rot), `thick`
 * units deep between angles a0 and a1 of the body's own frame; a marking clipped to the body.
 */
function rim(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot: number,
  thick: number,
  a0: number,
  a1: number,
) {
  const t = (rot * Math.PI) / 180;
  const at = (a: number, rxx: number, ryy: number, dy = 0) => {
    const u = rxx * Math.cos((a * Math.PI) / 180);
    const v = ryy * Math.sin((a * Math.PI) / 180) + dy;
    return [
      Math.round(cx + u * Math.cos(t) - v * Math.sin(t)),
      Math.round(cy + u * Math.sin(t) + v * Math.cos(t)),
    ];
  };
  const pts: number[] = [];
  for (let i = 0; i <= 8; i++) pts.push(...at(a0 + ((a1 - a0) * i) / 8, rx * 1.08, ry * 1.08));
  for (let i = 8; i >= 0; i--)
    pts.push(...at(a0 + ((a1 - a0) * i) / 8, rx - thick * 0.6, ry - thick, thick * 0.35));
  return mk(po('accent', ...pts));
}

/** Rust-rose calf stripes over the haunch, drawn as markings so the glow rim can share the piece. */
const stripes = (at: XY[], run: XY, w: number) =>
  at.map(([x, y]) => mk(lf('extra', x, y, x + run[0], y + run[1], w, 0)));

/**
 * The standing mane: one brush along the neck crest from poll to withers, its top edge cut into
 * `n` upright bristle locks (tallest mid-neck), with a seam between locks.
 */
const mane = (poll: XY, withers: XY, n: number, h: number, lean = 0.3) => {
  const r = Math.round;
  const dx = withers[0] - poll[0];
  const dy = withers[1] - poll[1];
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const at = (t: number, up: number): XY => [
    poll[0] + dx * t + nx * up - up * lean,
    poll[1] + dy * t + ny * up,
  ];
  const pts: number[] = [];
  const seams = [];
  pts.push(...at(0, -8).map(r));
  for (let i = 0; i < n; i++) {
    const t0 = i / n;
    const t1 = (i + 1) / n;
    const hh = h * (0.7 + 0.45 * Math.sin(Math.PI * ((i + 0.5) / n)));
    pts.push(
      ...at(t0 + 0.02, hh * 0.45).map(r),
      ...at((t0 + t1) / 2 - 0.04, hh).map(r),
      ...at(t1, hh * 0.5).map(r),
    );
    if (i > 0)
      seams.push(
        lw(
          `M${at(t0, 4).map(r).join(' ')}L${at(t0 + 0.01, hh * 0.4)
            .map(r)
            .join(' ')}`,
          0.6,
        ),
      );
  }
  pts.push(...at(1, -8).map(r));
  return [sub(po('accent', ...pts), 0.55), ...seams];
};

/** A slender horse head with a cream muzzle, nostril and jaw seam. */
const head = (poll: XY, nose: XY, w: number) => [
  ca('base', poll[0], poll[1], nose[0], nose[1], w, w * 0.72),
  ...muzzle('second', nose[0] - 2, nose[1] + 2, w * 0.9, w * 0.72, { rot: 40 }),
  lw(
    `M${poll[0] - 2} ${poll[1] + w}Q${poll[0] + w * 0.6} ${poll[1] + w * 1.5} ${poll[0] + w * 1.3} ${poll[1] + w * 1.2}`,
    0.7,
  ),
];

/** Stage 1: a wobbly, big-headed foal on splayed legs, head held high, the first gold glow along its back. */
const wakefoal = form({
  id: 'wakefoal',
  family,
  plan: 'ungulate',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([20, -98], [26, -58], [22, -18], 13, 'extra'),
      ...leg([-50, -100], [-64, -60], [-74, -18], 15, 'extra'),
    ),
    pc('tail', 'tail1', 2, sub(tuft('base', [-60, -114], [-84, -96], 3, 20), 0.5)),
    px(
      'body',
      'body',
      3,
      {
        ...fur,
        belly: { fill: 'second', depth: 0.34 },
      },
      el('base', -8, -106, 58, 34, -4),
      ...stripes(
        [
          [-54, -146],
          [-38, -146],
          [-22, -146],
        ],
        [-4, 50],
        12,
      ),
      rim(-8, -106, 58, 34, -4, 11, 225, 320),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([32, -96], [44, -58], [52, -18], 14, 'extra'),
      ...leg([-36, -100], [-46, -60], [-56, -18], 16, 'extra'),
    ),
    pc('neck', 'body', 5, ca('base', 26, -114, 42, -152, 22, 17)),
    px('mane', 'crest', 5, { role: 'hook' }, ...mane([48, -178], [24, -124], 3, 24)),
    pc('earF', 'earF', 5, lf('base', 46, -182, 36, -212, 16, 3)),
    px('head', 'head', 6, fur, ...head([54, -170], [84, -146], 24)),
    pc('ear', 'earN', 7, lf('base', 58, -186, 60, -218, 16, -3), lf('second', 58, -190, 60, -212, 10, -2)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [60, -168],
      [76, -164],
    ],
    size: 25,
    iris: 'extra',
  },
  head: [66, -162],
  mouth: [96, -136],
  center: [-8, -106],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a small striped dawn-rose foal with a short standing gold mane and three-toed feet',
  batch: 'p15',
  k: 1.04,
  dx: 2,
});

/** Stage 2: rears on its hind legs, forelegs striking, the gold mane flared into a sunburst of rays. */
const wakemane = form({
  id: 'wakemane',
  family,
  plan: 'ungulate',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([26, -166], [62, -194], [94, -184], 15, 'accent'),
      ...leg([-64, -88], [-46, -52], [-72, -18], 17, 'accent'),
    ),
    pc(
      'tail',
      'tail1',
      2,
      sub(tuft('base', [-74, -84], [-112, -48], 3, 26), 0.5),
      sub(tuft('extra', [-88, -66], [-118, -26], 3, 22), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      {
        ...fur,
        belly: { fill: 'second', depth: 0.3 },
      },
      el('base', -12, -124, 84, 44, -40),
      ...stripes(
        [
          [-74, -134],
          [-55, -150],
          [-36, -166],
        ],
        [30, 40],
        13,
      ),
      rim(-12, -124, 84, 44, -40, 11, 215, 290),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([40, -158], [84, -168], [92, -132], 16, 'accent'),
      ...leg([-48, -88], [-26, -52], [-44, -18], 18, 'accent'),
    ),
    px('sun', 'crest', 4, { role: 'feature' }, rayFrill('second', [50, -210], 22, 74, 160, 290, 6)),
    pc('neck', 'body', 5, ca('base', 34, -170, 64, -222, 30, 20)),
    px('mane', 'crest', 5, { role: 'hook' }, ...mane([76, -252], [30, -176], 5, 38)),
    pc('earF', 'earF', 5, lf('base', 76, -254, 64, -282, 16, 3)),
    px('head', 'head', 6, fur, ...head([80, -240], [112, -206], 22)),
    pc('ear', 'earN', 7, lf('base', 86, -256, 92, -288, 17, -3), lf('second', 86, -260, 91, -282, 13, -2)),
    px('forelock', 'head', 7, { role: 'feature' }, sub(tuft('accent', [90, -254], [112, -264], 3, 18), 0.45)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [86, -236],
      [102, -232],
    ],
    size: 23,
    iris: 'extra',
  },
  head: [94, -228],
  mouth: [122, -196],
  center: [-12, -124],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a tall standing sunrise-gold mane on a dawn-rose steppe horse with glowing gold toes',
  batch: 'p15',
  k: 0.8,
  dx: -4,
});

export default {
  provenance: provenance('content/families/wakefoal/brief.ts', 'p15', 1),
  arts: growingStages([wakefoal, wakemane], ['wakecolt', 0, 1, -10, -1, 'm']),
} satisfies FormArtModule;
