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
const leg = (hip: XY, knee: XY, ankle: XY, t: number, far = false) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.75,
    fill: 'base',
    footLen: t * 2.4,
    ...(far ? {} : { claws: 'second' as const }),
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
      ...leg([40, -44], [58, -30], [58, -12], 11, true),
      ...leg([-34, -44], [-50, -30], [-44, -12], 12, true),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      ...clubTail(
        [
          [-40, -50, 22],
          [-68, -60, 15],
          [-82, -80, 10],
        ],
        -88,
        -96,
        20,
        0,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.3 }, role: 'feature' },
      el('base', -4, -52, 56, 36, -4),
      ...scutes('accent', -4, -52, 56, 36, [140, 112, 84, 58], 16, 9),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([28, -40], [48, -26], [46, -12], 13),
      ...leg([-44, -40], [-64, -26], [-56, -12], 14),
    ),
    pc('head', 'head', 6, ...head(80, -86, 1.1, 4)),
  ],
  eyes: {
    style: 'round',
    at: [
      [76, -93],
      [98, -95],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [80, -86],
  mouth: [118, -72],
  center: [-4, -52],
  motion: motion('breathe', 'slam', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a stubby slate lizard holding up a round ore club on its tail',
  batch: 'p15',
  k: 0.96,
  dx: -2,
  dy: -1,
});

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
      ...leg([46, -52], [68, -36], [68, -12], 13, true),
      ...leg([-40, -52], [-60, -36], [-52, -12], 14, true),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      ...clubTail(
        [
          [-52, -60, 26],
          [-86, -66, 18],
          [-104, -86, 12],
        ],
        -106,
        -110,
        23,
        0,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.28 }, role: 'feature' },
      el('base', -6, -64, 70, 42, -3),
      ...scutes('accent', -6, -64, 70, 42, [150, 128, 106, 84, 62, 42], 18, 10),
      sub(el('base', -40, -76, 20, 12, -20), 0.5),
      sub(el('base', -6, -84, 22, 12, 0), 0.5),
      sub(el('base', 28, -78, 20, 12, 20), 0.5),
    ),
    px(
      'spikes',
      'body',
      4,
      { ...stone, role: 'feature' },
      ...scutes('second', -6, -60, 64, 30, [196, 224, 252, 290, 322], 20, 8),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([32, -50], [56, -32], [54, -12], 15),
      ...leg([-52, -50], [-76, -32], [-66, -12], 16),
    ),
    pc('head', 'head', 6, ...head(98, -80, 1.04, 8)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [94, -86],
      [114, -88],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [98, -80],
  mouth: [134, -66],
  center: [-6, -64],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'an ore club tail held behind a back of rust-ore plates and pale steel side spikes',
  batch: 'p15',
  k: 0.83,
  dx: -2,
  dy: -1,
});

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
      ...leg([52, -56], [76, -40], [76, -14], 16, true),
      ...leg([-40, -56], [-62, -40], [-54, -14], 17, true),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      ...clubTail(
        [
          [-56, -76, 30],
          [-92, -92, 20],
          [-104, -122, 13],
        ],
        -106,
        -144,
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
        'M-80 -58C-90 -96 -60 -128 -4 -130C52 -132 86 -106 86 -74C86 -48 60 -38 0 -38C-52 -38 -76 -42 -80 -58Z',
      ),
      ...scutes('accent', 0, -76, 82, 54, [156, 132, 108, 84, 60, 38], 19, 12),
      sub(el('base', -40, -92, 22, 13, -24), 0.5),
      sub(el('base', -2, -102, 24, 13, 0), 0.5),
      sub(el('base', 36, -94, 22, 13, 24), 0.5),
    ),
    px(
      'spikes',
      'body',
      4,
      { ...stone, role: 'feature' },
      ...scutes('second', 0, -66, 84, 32, [192, 222, 256, 292, 324], 26, 10),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([36, -54], [62, -34], [60, -14], 18),
      ...leg([-52, -54], [-80, -34], [-68, -14], 19),
    ),
    pc('head', 'head', 6, ...head(112, -78, 1.08, 14)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [108, -84],
      [128, -86],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [112, -78],
  mouth: [150, -64],
  center: [0, -76],
  motion: motion('breathe', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a heavy spiked ore mace raised on the tail of a broad iron-plated tank',
  batch: 'p15',
  k: 0.75,
  dx: -6,
  dy: -1,
});

export default {
  provenance: provenance('content/families/wardnub/brief.ts', 'p15', 1),
  arts: [wardnub, wardplate, wardmace],
} satisfies FormArtModule;
