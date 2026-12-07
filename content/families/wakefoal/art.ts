import type { FormArtModule } from '../../../src/contracts/art';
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
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'wakefoal';
/** Dawn salmon-rose coat, cream belly and muzzle, sunrise-gold mane and toes, rust-rose stripes. */
const palette = { base: '#D98C7A', second: '#F6E4D2', accent: '#F2B53C', extra: '#A2564A' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
type Toe = 'accent' | 'extra';

/** A slim jointed leg ending in three toes: a broad middle hooflet and two small side toes. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, toe: Toe, haunch = true) => {
  const x = ankle[0];
  return [
    ...limb({ hip, knee, ankle, thigh: t * 0.7, shin: t * 0.62, fill: 'base', foot: 'none', haunch }),
    sub(ci(toe, x - 6, -6, 6.5), 0.45),
    sub(ci(toe, x + 10, -6, 6.5), 0.45),
    sub(el(toe, x + 3, -8, t * 0.62 + 2, 8), 0.5),
  ];
};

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
      ...leg([36, -84], [40, -46], [38, -18], 13, 'extra'),
      ...leg([-56, -88], [-68, -50], [-58, -18], 15, 'extra'),
    ),
    pc('tail', 'tail1', 2, sub(tuft('base', [-82, -100], [-110, -76], 3, 22), 0.5)),
    px(
      'body',
      'body',
      3,
      {
        ...fur,
        belly: { fill: 'second', depth: 0.34 },
        marking: { kind: 'stripes', fill: 'extra', n: 4, size: 0.1, angle: 8, area: [0.08, 0, 0.62, 0.7] },
      },
      el('base', -12, -94, 70, 36, -6),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([52, -84], [58, -46], [56, -18], 14, 'extra'),
      ...leg([-40, -88], [-52, -50], [-42, -18], 16, 'extra'),
    ),
    pc('neck', 'body', 5, ca('base', 40, -100, 62, -138, 24, 18)),
    px('mane', 'crest', 5, { role: 'hook' }, ...mane([66, -160], [34, -116], 3, 24)),
    pc('earF', 'earF', 5, lf('base', 66, -166, 58, -196, 16, 3)),
    px('head', 'head', 6, fur, ...head([72, -152], [106, -122], 21)),
    pc('ear', 'earN', 7, lf('base', 78, -168, 80, -200, 16, -3), lf('second', 78, -172, 80, -194, 10, -2)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [78, -150],
      [94, -146],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [86, -142],
  mouth: [116, -112],
  center: [-12, -94],
  motion: motion('breathe', 'lunge', 0.45, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a small striped dawn-rose foal with a short standing gold mane and three-toed feet',
  batch: 'p15',
  k: 1.02,
  dx: 2,
  dy: -1,
});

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
      ...leg([40, -116], [46, -60], [42, -18], 15, 'accent'),
      ...leg([-70, -120], [-84, -64], [-70, -18], 17, 'accent'),
    ),
    pc(
      'tail',
      'tail1',
      2,
      sub(tuft('base', [-92, -124], [-118, -84], 3, 26), 0.5),
      sub(tuft('extra', [-108, -98], [-124, -58], 3, 22), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      {
        ...fur,
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'stripes', fill: 'extra', n: 3, size: 0.09, angle: 8, area: [0.05, 0, 0.42, 0.6] },
      },
      el('base', -14, -128, 84, 40, -4),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([56, -116], [64, -60], [60, -18], 16, 'accent'),
      ...leg([-52, -120], [-68, -64], [-54, -18], 18, 'accent'),
    ),
    pc('neck', 'body', 5, ca('base', 44, -134, 76, -184, 30, 20)),
    px('mane', 'crest', 5, { role: 'hook' }, ...mane([84, -212], [32, -146], 5, 44)),
    pc('earF', 'earF', 5, lf('base', 82, -214, 72, -244, 16, 3)),
    px('head', 'head', 6, fur, ...head([86, -200], [122, -166], 22)),
    pc('ear', 'earN', 7, lf('base', 92, -216, 96, -250, 17, -3), lf('second', 92, -220, 95, -244, 12, -2)),
    px('forelock', 'head', 7, { role: 'feature' }, sub(tuft('accent', [96, -214], [118, -224], 3, 18), 0.45)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [92, -196],
      [108, -192],
    ],
    size: 21,
    iris: 'extra',
  },
  head: [100, -188],
  mouth: [132, -156],
  center: [-14, -128],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a tall standing sunrise-gold mane on a dawn-rose steppe horse with glowing gold toes',
  batch: 'p15',
  k: 0.89,
  dx: -2,
});

export default {
  provenance: provenance('content/families/wakefoal/brief.ts', 'p15', 1),
  arts: [wakefoal, wakemane],
} satisfies FormArtModule;
