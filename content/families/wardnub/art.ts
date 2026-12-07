import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  limb,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'wardnub';
/** Slate iron hide, pale steel belly and spikes, rust-ore scutes, dark iron studs. */
const palette = { base: '#6E7C8C', second: '#D9DEE3', accent: '#B65A34', extra: '#353C47' };
const stone = { surface: 'stone' } as const;
const r = Math.round;
type XY = [number, number];

/** A sprawling clawed leg: haunch, shin and a broad paw with pale claws. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, far = false, ground?: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.75,
    fill: 'base',
    footLen: t * 2.4,
    ...(far ? {} : { claws: 'second' as const }),
    ...(ground === undefined ? {} : { ground }),
  });

/**
 * Keeled scutes standing out of an ellipse (cx, cy, rx, ry) at the given angles (degrees,
 * 90 = top, 180 = rear): each a pointed plate `len` long and `w` wide along the outward normal.
 */
const scutes = (
  fill: 'accent' | 'second',
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  at: number[],
  len: number,
  w: number,
) =>
  at.map((a) => {
    const t = (a * Math.PI) / 180;
    const x = cx + rx * Math.cos(t);
    const y = cy - ry * Math.sin(t);
    const nx = Math.cos(t) / rx;
    const ny = -Math.sin(t) / ry;
    const l = Math.hypot(nx, ny);
    return sub(
      po(
        fill,
        r(x - (ny / l) * w - (nx / l) * 6),
        r(y + (nx / l) * w - (ny / l) * 6),
        r(x + (nx / l) * len),
        r(y + (ny / l) * len),
        r(x + (ny / l) * w - (nx / l) * 6),
        r(y - (nx / l) * w - (ny / l) * 6),
      ),
      0.5,
    );
  });

/** A raised tail ending in a club of ore with seams and iron studs (and spikes on the mace). */
const clubTail = (pts: [number, number, number][], cx: number, cy: number, cr: number, spikes: number) => {
  const out = [pa('base', tube(pts)), sub(el('accent', cx, cy, cr * 1.12, cr, -20), 0.55)];
  out.push(
    lw(
      `M${r(cx + cr * 0.3)} ${r(cy - cr * 0.9)}Q${r(cx - cr * 0.2)} ${r(cy - cr * 0.1)} ${r(cx + cr * 0.2)} ${r(cy + cr * 0.95)}`,
      0.7,
    ),
  );
  out.push(sub(ci('extra', r(cx - cr * 0.4), r(cy - cr * 0.2), Math.max(7, cr * 0.26)), 0.4));
  if (spikes)
    out.push(
      ...scutes('second', cx, cy, cr * 1.12, cr, [100, 170, 240, 30].slice(0, spikes), cr * 0.75, cr * 0.32),
    );
  return out;
};

/** A blunt armoured head on a short thick neck, with a pale beak, cheek horn and brow plate. */
const head = (x: number, y: number, s: number, horn: number) => [
  ca('base', x - 38 * s, y + 12 * s, x - 6 * s, y + 4 * s, 22 * s, 20 * s),
  pa(
    'base',
    `M${r(x - 30 * s)} ${r(y - 6 * s)}Q${r(x - 10 * s)} ${r(y - 30 * s)} ${r(x + 20 * s)} ${r(y - 22 * s)}Q${r(x + 40 * s)} ${r(y - 14 * s)} ${r(x + 42 * s)} ${r(y + 6 * s)}Q${r(x + 36 * s)} ${r(y + 26 * s)} ${r(x + 4 * s)} ${r(y + 26 * s)}Q${r(x - 30 * s)} ${r(y + 26 * s)} ${r(x - 30 * s)} ${r(y - 6 * s)}Z`,
  ),
  ...muzzle('second', r(x + 30 * s), r(y + 10 * s), r(17 * s), r(14 * s), { rot: -6 }),
  sub(
    pa(
      'accent',
      `M${r(x - 22 * s)} ${r(y - 12 * s)}Q${r(x - 4 * s)} ${r(y - 32 * s)} ${r(x + 16 * s)} ${r(y - 22 * s)}Q${r(x + 2 * s)} ${r(y - 8 * s)} ${r(x - 22 * s)} ${r(y - 12 * s)}Z`,
    ),
    0.5,
  ),
  sub(
    po(
      'second',
      r(x - 16 * s),
      r(y + 10 * s),
      r(x - (28 + horn) * s),
      r(y + (22 + horn * 0.4) * s),
      r(x - 8 * s),
      r(y + 22 * s),
    ),
    0.5,
  ),
];

/** Wardnub: a chubby hatchling, big head held up, the round club tail resting on the ground behind. */
const wardnub = form({
  id: 'wardnub',
  family,
  plan: 'saurian',
  cls: 's',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([34, -40], [50, -28], [50, -12], 11, true),
      ...leg([-30, -40], [-46, -28], [-40, -12], 12, true),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      ...clubTail(
        [
          [-34, -44, 20],
          [-62, -38, 14],
          [-84, -30, 10],
        ],
        -98,
        -22,
        21,
        0,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.3 }, role: 'feature' },
      el('base', -2, -48, 50, 34, 0),
      ...scutes('accent', -2, -48, 50, 34, [134, 104, 74], 14, 9),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([24, -38], [42, -24], [40, -12], 13),
      ...leg([-38, -38], [-56, -24], [-48, -12], 14),
    ),
    pc('head', 'head', 6, ...head(64, -98, 1.3, 2)),
  ],
  eyes: {
    style: 'round',
    at: [
      [60, -106],
      [86, -108],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [64, -98],
  mouth: [110, -82],
  center: [-2, -48],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a chubby slate hatchling dragging a round ore club on the tip of its tail',
  batch: 'p15',
  k: 0.92,
  dx: -4,
  dy: -1,
});

/** Wardplate: long and low in mid-stride, head lowered to charge, the club held straight out behind. */
const wardplate = form({
  id: 'wardplate',
  family,
  plan: 'saurian',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([50, -58], [72, -38], [74, -12], 14, true),
      ...leg([-44, -60], [-66, -40], [-58, -12], 15, true),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      ...clubTail(
        [
          [-56, -70, 24],
          [-88, -82, 17],
          [-110, -94, 12],
        ],
        -120,
        -104,
        21,
        0,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.28 }, role: 'feature' },
      el('base', -2, -72, 72, 46, 4),
      ...scutes('accent', -2, -72, 72, 46, [152, 130, 108, 86, 64, 44], 18, 10),
      sub(el('base', -38, -94, 20, 12, -16), 0.5),
      sub(el('base', -4, -102, 22, 12, 2), 0.5),
      sub(el('base', 30, -94, 20, 12, 22), 0.5),
    ),
    px(
      'spikes',
      'body',
      4,
      { ...stone, role: 'feature' },
      ...scutes('second', -2, -66, 68, 34, [200, 228, 256, 290, 322], 20, 8),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([36, -58], [66, -46], [76, -30], 16, false, -16),
      ...leg([-54, -58], [-80, -34], [-72, -12], 17),
    ),
    pc('head', 'head', 6, ...head(96, -62, 1.06, 8)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [92, -68],
      [112, -70],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [96, -62],
  mouth: [132, -48],
  center: [-2, -72],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'an ore club held straight out on a level tail behind a back of rust-ore plates and steel side spikes',
  batch: 'p15',
  k: 0.8,
  dx: 0,
  dy: -1,
});

/**
 * Wardmace: a high plated dome raised on straight pillar legs, great steel shoulder spikes thrust
 * forward, the head held low, and the spiked mace swung up over the back on an arched tail.
 */
const wardmace = form({
  id: 'wardmace',
  family,
  plan: 'saurian',
  cls: 'l',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([58, -70], [62, -40], [62, -14], 16, true),
      ...leg([-46, -70], [-50, -40], [-48, -14], 17, true),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      ...clubTail(
        [
          [-60, -94, 28],
          [-92, -128, 20],
          [-92, -168, 14],
          [-70, -196, 11],
        ],
        -50,
        -208,
        26,
        4,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.22 }, role: 'feature' },
      pa(
        'base',
        'M-84 -74C-92 -122 -58 -158 0 -160C56 -162 90 -130 90 -94C90 -62 62 -52 0 -52C-54 -52 -80 -56 -84 -74Z',
      ),
      ...scutes('accent', 0, -96, 84, 60, [150, 124, 98, 72, 46], 20, 13),
      sub(el('base', -42, -116, 22, 13, -26), 0.5),
      sub(el('base', 0, -128, 24, 13, 0), 0.5),
      sub(el('base', 40, -118, 22, 13, 26), 0.5),
    ),
    px(
      'spikes',
      'body',
      4,
      { ...stone, role: 'feature' },
      ...scutes('second', 0, -84, 86, 34, [196, 226, 258, 292], 24, 10),
      sub(po('second', 40, -104, 98, -134, 64, -90), 0.5),
      sub(po('second', 56, -84, 104, -96, 70, -70), 0.5),
      lw('M50 -100L92 -130', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([42, -66], [46, -38], [46, -14], 19),
      ...leg([-58, -66], [-62, -38], [-60, -14], 20),
    ),
    pc('head', 'head', 6, ...head(116, -62, 1.04, 14)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [112, -68],
      [132, -70],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [116, -62],
  mouth: [152, -48],
  center: [0, -100],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a heavy spiked ore mace swung up over the back of a high plated dome on pillar legs',
  batch: 'p15',
  k: 0.86,
  dx: -20,
  dy: -1,
});

export default {
  provenance: provenance('content/families/wardnub/brief.ts', 'p15', 2),
  arts: [wardnub, wardplate, wardmace],
} satisfies FormArtModule;
