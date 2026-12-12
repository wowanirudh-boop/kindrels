import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  glowRim,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  po,
  provenance,
  px,
  rayFrill,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'ruckspur';
/** Orange scales, cream belly and snout, kiln-glow spurs, dark brown scutes and claws. */
const base = '#E07A2E';
const second = '#F6DDB0';
const kiln = { base, second, accent: '#FFD23C', extra: '#5A2E22' };
const r = Math.round;
type P = [number, number];
type S = 'extra' | 'second';
const scaly = { surface: 'glossy' } as const;
const chest = (x: number, y: number, rx: number, ry: number, rot: number) =>
  mk(el('second', x, y, rx, ry, rot));

/** A three-toed scaled leg: haunch, shin, long sole with toe seams and claws. */
const leg = (hip: P, knee: P, ankle: P, t: number, nail: S = 'extra', footLen?: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: Math.max(12, t * 0.6),
    fill: 'base',
    foot: 'sole',
    footFill: 'base',
    toes: 3,
    claws: nail,
    footLen: footLen ?? t * 2.3,
  });

/** A curved kiln-glowing spur hooking back from the shin (`len` long, pointing `deg`). */
const spur = (x: number, y: number, len: number, deg: number) => claws('accent', [[x, y]], len, deg, -0.3);

/** Back scutes: small pointed plates along the spine, each from a base point towards a tip. */
const scutes = (fill: S | 'accent', pts: [number, number, number, number][], w = 12) =>
  pts.map(([x, y, tx, ty]) => sub(lf(fill, x, y, tx, ty, w, fill === 'accent' ? 6 : 0), 0.45));

/** A scaled head on a neck: skull, upper snout, cream jaw, brow ridge, nostril, jaw line and a fang. */
function head(neck: [number, number, number, number], hx: number, hy: number, rot: number) {
  const [nx0, ny0, nx1, ny1] = neck;
  return [
    ca('base', nx0, ny0, nx1, ny1, 21, 18),
    mk(ca('second', nx0 + 16, ny0 + 8, nx1 + 20, ny1 + 14, 12, 10)),
    el('base', hx, hy, 36, 30, rot),
    sub(el('second', hx + 32, hy + 14, 24, 13, rot + 8), 0.5),
    sub(el('base', hx + 30, hy + 1, 28, 16, rot - 4), 0.5),
    sub(lf('base', hx - 12, hy - 20, hx + 22, hy - 22, 13, -3), 0.45),
    sub(ci('extra', hx + 50, hy - 6, 6), 0.4),
    lw(`M${hx + 54} ${hy + 6}Q${hx + 30} ${hy + 14} ${hx + 4} ${hy + 8}`, 0.9),
    sub(po('second', hx + 38, hy + 9, hx + 44, hy + 22, hx + 48, hy + 8), 0.4),
    lw(`M${hx - 22} ${hy + 18}Q${hx - 14} ${hy + 6} ${hx - 22} ${hy - 6}`, 0.6),
  ];
}

const ruckspur = form({
  id: 'ruckspur',
  family,
  plan: 'theropod',
  cls: 's',
  palette: kiln,
  surface: 'glossy',
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      { role: 'hook' },
      ...leg([-22, -74], [-4, -48], [-22, -16], 15),
      ...spur(-14, -38, 30, 196),
    ),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'glossy' },
      pa(
        'base',
        tube([
          [-28, -88, 22],
          [-66, -80, 16],
          [-100, -60, 10],
          [-122, -36, 5],
        ]),
      ),
      ...scutes('extra', [
        [-56, -94, -62, -108],
        [-84, -82, -94, -94],
      ]),
      lw('M-60 -88Q-56 -78 -60 -70', 0.6),
      lw('M-88 -72Q-82 -62 -88 -56', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      scaly,
      ...scutes('extra', [
        [-30, -108, -34, -126],
        [-8, -116, -8, -136],
        [14, -120, 18, -140],
      ]),
      el('base', -4, -86, 42, 34, -20),
      chest(22, -74, 24, 30, -30),
      lw('M-26 -92Q-18 -80 -24 -66', 0.6),
    ),
    px(
      'legs',
      'legBN',
      4,
      { role: 'hook' },
      ...leg([2, -76], [28, -52], [12, -16], 19),
      ...spur(14, -38, 36, 196),
    ),
    px(
      'arm',
      'armN',
      5,
      { surface: 'glossy' },
      ca('base', 28, -100, 46, -82, 9, 7),
      ...claws(
        'extra',
        [
          [48, -80],
          [44, -76],
        ],
        11,
        70,
        0.3,
      ),
    ),
    px('head', 'head', 6, { surface: 'glossy' }, ...head([24, -100, 42, -124], 60, -140, -8)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [62, -148],
      [84, -150],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [60, -140],
  mouth: [112, -130],
  center: [-4, -86],
  k: 0.92,
  dx: 4,
  motion: motion('breathe', 'lunge', 0.5, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a big-headed little dinosaur on big feet, with a kiln-glowing spur on each shin',
});

/** Ember-plated shin: a glowing sleeve of plates over the shin, split by dark seams. */
function plates(k: P, a: P, t: number, n: number) {
  const out = [sub(ca('accent', k[0], k[1], a[0], a[1], t, t * 0.8), 0.5)];
  const dx = a[0] - k[0];
  const dy = a[1] - k[1];
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * t;
  const ny = (dx / len) * t;
  for (let i = 1; i <= n; i++) {
    const f = i / (n + 1);
    const x = k[0] + dx * f;
    const y = k[1] + dy * f;
    out.push(
      lw(`M${r(x + nx)} ${r(y + ny)}Q${r(x + dx * 0.08)} ${r(y + dy * 0.08)} ${r(x - nx)} ${r(y - ny)}`, 0.8),
    );
  }
  return out;
}

const ruckblaze = form({
  id: 'ruckblaze',
  family,
  plan: 'theropod',
  cls: 'm',
  palette: kiln,
  surface: 'glossy',
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      { role: 'feature' },
      ...leg([-26, -102], [-4, -64], [-24, -16], 24),
      ...plates([-4, -62], [-22, -24], 12, 2),
      ...spur(-14, -36, 32, 196),
    ),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'glossy' },
      ...scutes(
        'accent',
        [
          [-90, -92, -98, -128],
          [-108, -70, -130, -98],
          [-118, -46, -142, -64],
        ],
        20,
      ),
      pa(
        'base',
        tube([
          [-44, -112, 30],
          [-82, -92, 22],
          [-110, -64, 14],
          [-126, -30, 7],
        ]),
      ),
      ...scutes('extra', [
        [-60, -120, -66, -136],
        [-80, -106, -90, -120],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      scaly,
      ...scutes('extra', [
        [-36, -144, -44, -160],
        [-12, -154, -14, -172],
        [12, -158, 14, -178],
      ]),
      el('base', -14, -120, 56, 42, -30),
      chest(18, -112, 26, 32, -40),
      lw('M-40 -130Q-30 -116 -36 -100', 0.6),
    ),
    px(
      'legs',
      'legBN',
      4,
      { role: 'hook' },
      ...leg([-2, -110], [48, -128], [92, -102], 23, 'extra', 46),
      ...plates([50, -126], [88, -104], 13, 2),
      ...spur(70, -108, 36, 110),
    ),
    px(
      'arm',
      'armN',
      5,
      { surface: 'glossy' },
      ca('base', 34, -146, 56, -146, 10, 9),
      sub(ca('base', 56, -146, 66, -166, 9, 8), 0.45),
      ...claws(
        'extra',
        [
          [68, -170],
          [62, -172],
        ],
        12,
        -60,
        0.3,
      ),
    ),
    px('head', 'head', 6, { surface: 'glossy' }, ...head([20, -150, 46, -174], 70, -188, -12)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [72, -196],
      [94, -200],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [70, -188],
  mouth: [120, -182],
  center: [-14, -122],
  k: 0.86,
  dx: 2,
  motion: motion('breathe', 'lunge', 0.55, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a lean kick-fighter caught mid-kick, knee high, its shins plated with glowing ember scales and flame-tip scales on the tail',
});

/**
 * A sun-petal frill rooted behind the head and neck: a gold radiant ray fan, with broad petals
 * between angles a0 and a1 (degrees) laid over it, and a pale inner fan at the root.
 */
function frill(x: number, y: number, R0: number, R1: number, n: number, a0: number, a1: number) {
  const out = [rayFrill('accent', [x, y], R0 * 1.55, R1 * 1.08, a0 - 10, a1 + 10, n - 2)];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    out.push(
      sub(
        lf(
          'accent',
          r(x + Math.cos(a) * R0),
          r(y + Math.sin(a) * R0),
          r(x + Math.cos(a) * R1),
          r(y + Math.sin(a) * R1),
          22,
          0,
        ),
        0.45,
      ),
    );
  }
  out.push(sub(rayFrill('second', [x, y], R0 * 0.6, R0 * 1.5, a0, a1, n - 2), 0.4));
  return out;
}

const ruckpetal = form({
  id: 'ruckpetal',
  family,
  plan: 'theropod',
  cls: 'm',
  palette: { base, second, accent: '#FFD23C', extra: '#4E8F3A' },
  surface: 'glossy',
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      { surface: 'glossy' },
      ...leg([-26, -88], [-10, -56], [-30, -16], 21, 'second'),
      sub(lf('extra', -22, -40, -50, -50, 14, 3), 0.45),
    ),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'glossy' },
      pa(
        'base',
        tube([
          [-34, -92, 26],
          [-72, -62, 18],
          [-102, -34, 11],
          [-118, -18, 6],
        ]),
      ),
      sub(lf('extra', -114, -20, -132, -46, 16, 4), 0.45),
      ...scutes('extra', [
        [-62, -84, -74, -98],
        [-88, -58, -102, -70],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      scaly,
      ...scutes('extra', [
        [-44, -126, -60, -136],
        [-30, -148, -46, -160],
      ]),
      el('base', -8, -110, 48, 38, -52),
      glowRim('accent', -8, -110, 48, 38, 10, 190, 300),
      chest(18, -110, 24, 36, -40),
    ),
    px(
      'legs',
      'legBN',
      4,
      { surface: 'glossy' },
      ...leg([4, -90], [30, -60], [20, -16], 23, 'second'),
      sub(lf('extra', 24, -42, -4, -54, 15, 3), 0.45),
    ),
    px('frill', 'head', 5, { surface: 'glossy', role: 'hook' }, ...frill(28, -164, 26, 72, 8, 135, 330)),
    px(
      'arm',
      'armN',
      6,
      { surface: 'glossy' },
      ca('base', 24, -118, 40, -100, 9, 8),
      ...claws(
        'second',
        [
          [42, -96],
          [36, -94],
        ],
        11,
        80,
        0.3,
      ),
    ),
    px('head', 'head', 7, { surface: 'glossy' }, ...head([14, -136, 36, -162], 54, -176, -6)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [56, -184],
      [78, -186],
    ],
    size: 22,
    iris: 'extra',
  },
  head: [54, -176],
  mouth: [106, -166],
  center: [-8, -110],
  k: 0.9,
  dx: 2,
  motion: motion('breathe', 'lunge', 0.35, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'claws'],
  hook: 'a sunflower frill of radiating petals spread around its neck, leaf blades on its shins and tail tip',
});

export default {
  provenance: provenance('content/families/ruckspur/brief.ts', 'P12', 1),
  arts: growingStages([ruckspur, ruckblaze, ruckpetal], ['rucktalon', 0, 1, 0, -1, 'm']),
} satisfies FormArtModule;
