import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  glowRim,
  lf,
  ln,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  rayFrill,
  rayMarks,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'pallidew';
/** Pale gold-white plumage, dawn-slate legs and bill, sunrise-gold plumes, coral lores. */
const palette = { base: '#F4E7B5', second: '#6F86A6', accent: '#F2B23A', extra: '#E9785C' };
const down = { surface: 'fur' } as const;
const horn = { surface: 'glossy' } as const;

type XY = [number, number];

/** A stilt leg: tibia, a heel knob that bends back, a long tarsus and a spread foot with toe seams. */
const leg = (hip: XY, heel: XY, ankle: XY, r: number) => {
  const [x] = ankle;
  return [
    ca('second', hip[0], hip[1], heel[0], heel[1], r + 1, r),
    sub(ci('second', heel[0], heel[1], r + 2), 0.5),
    sub(ca('second', heel[0], heel[1], x, -10, r, r), 0.45),
    sub(po('second', x - 20, 0, x - 16, -8, x - 2, -12, x + 10, -12, x + 32, -6, x + 32, 0), 0.5),
    lw(`M${x + 6} -10L${x + 22} -1`, 0.7),
  ];
};

/** A four-point light star (a plume tip glint). */
const star = (x: number, y: number, r: number) =>
  sub(
    po(
      'accent',
      x,
      y - r,
      x + r * 0.3,
      y - r * 0.3,
      x + r,
      y,
      x + r * 0.3,
      y + r * 0.3,
      x,
      y + r,
      x - r * 0.3,
      y + r * 0.3,
      x - r,
      y,
      x - r * 0.3,
      y - r * 0.3,
    ),
    0.4,
  );

/** One plume: a long gold leaf from the root to an angle (degrees, 0 = right, -90 = up), star tip. */
const ray = (root: XY, a: number, len: number, w: number, bend = 0, tip = 0) => {
  const r = (a * Math.PI) / 180;
  const tx = Math.round(root[0] + Math.cos(r) * len);
  const ty = Math.round(root[1] + Math.sin(r) * len);
  const p = lf('accent', root[0], root[1], tx, ty, w, bend);
  // The pale root of the plume: only the outer half lights up gold.
  const mx = Math.round(root[0] + Math.cos(r) * len * 0.5);
  const my = Math.round(root[1] + Math.sin(r) * len * 0.5);
  const q = sub(lf('base', root[0], root[1], mx, my, w, bend * 0.5), 0.45);
  return tip ? [p, q, star(tx, ty, tip)] : [p, q];
};

/** A folded wing: covert leaf, slate primaries fanning past its tip, a covert seam. */
const wing = (rx: number, ry: number, tx: number, ty: number, w: number) => {
  const a = (Math.atan2(ty - ry, tx - rx) * 180) / Math.PI;
  const len = Math.hypot(tx - rx, ty - ry);
  const mx = rx + (tx - rx) * 0.55;
  const my = ry + (ty - ry) * 0.55;
  return [
    ...feathers('second', [mx, my], a - 4, a + 10, 3, len * 0.55, w * 0.42),
    lf('base', rx, ry, rx + (tx - rx) * 0.78, ry + (ty - ry) * 0.78, w, -6),
    sub(lf('base', rx - 2, ry + 4, rx + (tx - rx) * 0.45, ry + (ty - ry) * 0.45, w * 0.7, -4), 0.5),
  ];
};

const pallidew = form({
  id: 'pallidew',
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px('legF', 'legFF', 1, horn, ...leg([-22, -114], [-32, -60], [-26, 0], 5)),
    px(
      'plumes',
      'wingF',
      2,
      { role: 'hook' },
      ...ray([-26, -150], -176, 64, 11, 5, 9),
      ...ray([-24, -152], -152, 72, 11, 4, 9),
      ...ray([-20, -154], -128, 74, 11, 3, 9),
      ...ray([-16, -156], -104, 62, 11, 2),
    ),
    px('tail', 'tail1', 2, down, ...feathers('base', [-54, -130], 160, 186, 3, 40, 16)),
    px(
      'body',
      'body',
      3,
      down,
      el('base', -6, -138, 54, 29, -16),
      glowRim('accent', -6, -138, 54, 29, 9, 190, 330),
      tuft('base', [28, -130], [38, -100], 3, 24),
      sub(tuft('base', [-12, -128], [-8, -100], 3, 34), 0.5),
    ),
    px('legN', 'legFN', 4, horn, ...leg([0, -114], [-8, -60], [2, 0], 5)),
    px(
      'wing',
      'wingN',
      5,
      down,
      ...wing(28, -152, -62, -122, 34),
      ...rayMarks('accent', [30, -150], 50, 92, 164, 186, 2, 20),
    ),
    px(
      'head',
      'head',
      6,
      down,
      pa(
        'base',
        tube([
          [26, -150, 14],
          [52, -170, 11],
          [30, -194, 11],
          [42, -210, 13],
        ]),
      ),
      el('base', 54, -214, 23, 19, -6),
      tuft('base', [36, -220], [14, -212], 2, 12),
      sub(el('extra', 71, -214, 8, 6), 0.45),
      ln('M42 -184Q50 -178 48 -166'),
    ),
    px('bill', 'jaw', 7, horn, pa('second', 'M68 -222L116 -211L68 -206Z'), lw('M74 -213L108 -211', 0.7)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [50, -218],
      [63, -220],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [54, -214],
  mouth: [112, -211],
  center: [-6, -138],
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a radial fan of gold breeding plumes raised from the back like sunrise rays',
  batch: 'P11',
});

const pallimorn = form({
  id: 'pallimorn',
  family,
  plan: 'wader',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px('legF', 'legFF', 1, horn, ...leg([-26, -130], [-40, -70], [-34, 0], 6.5)),
    px(
      'plumes',
      'wingF',
      2,
      { role: 'hook' },
      ...ray([-34, -160], -192, 80, 13, 6, 10),
      ...ray([-32, -162], -170, 90, 13, 5, 10),
      ...ray([-28, -164], -148, 94, 13, 4, 10),
      ...ray([-24, -166], -126, 90, 13, 3, 10),
      ...ray([-18, -168], -104, 72, 13, 2),
    ),
    px('tail', 'tail1', 2, down, ...feathers('base', [-62, -142], 162, 190, 4, 46, 17)),
    px(
      'crest',
      'crest',
      3,
      { role: 'feature' },
      ...ray([42, -238], -162, 52, 13, 4, 10),
      ...ray([46, -242], -138, 58, 13, 3, 10),
      ...ray([52, -244], -114, 44, 13, 2),
      rayFrill('accent', [44, -232], 30, 62, 185, 300, 4),
    ),
    px(
      'body',
      'body',
      4,
      down,
      el('base', -10, -150, 64, 34, -12),
      glowRim('accent', -10, -150, 64, 34, 10, 190, 330),
      tuft('base', [28, -142], [40, -108], 4, 30),
      sub(tuft('base', [-16, -136], [-12, -100], 3, 46), 0.5),
    ),
    px('legN', 'legFN', 5, horn, ...leg([0, -130], [-12, -70], [0, 0], 6.5)),
    px(
      'wing',
      'wingN',
      6,
      down,
      ...wing(26, -166, -74, -132, 44),
      ...rayMarks('accent', [28, -164], 56, 106, 162, 188, 2, 22),
    ),
    px(
      'head',
      'head',
      7,
      down,
      pa(
        'base',
        tube([
          [24, -164, 15],
          [58, -186, 12],
          [30, -208, 12],
          [46, -226, 13],
        ]),
      ),
      el('base', 58, -228, 23, 18, -4),
      sub(el('extra', 75, -228, 9, 7), 0.45),
      ln('M46 -200Q54 -192 50 -180'),
    ),
    px('bill', 'jaw', 8, horn, pa('second', 'M70 -236L146 -220L70 -220Z'), lw('M78 -228L136 -222', 0.7)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [54, -232],
      [67, -234],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [58, -228],
  mouth: [140, -222],
  center: [-10, -152],
  motion: motion('bob', 'strike', 0.3, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a wide fan of gold plumes and a radiant star crest over a long dagger bill',
  batch: 'P11',
  k: 0.8,
});

export default {
  provenance: provenance('content/families/pallidew/brief.ts', 'P11', 1),
  arts: [pallidew, pallimorn],
} satisfies FormArtModule;
