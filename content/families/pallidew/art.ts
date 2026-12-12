import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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

/**
 * Lacy breast plumes (stage 2): long pale aigrettes hanging from the lower neck in front of the
 * chest.
 */
const breastPlumes = (root: XY, n: number, len: number) => {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = ((96 - i * 14) * Math.PI) / 180;
    const tx = Math.round(root[0] + i * 8 + Math.cos(a) * len * (1 - i * 0.12));
    const ty = Math.round(root[1] + Math.sin(a) * len * (1 - i * 0.12));
    const x0 = root[0] + i * 8;
    out.push(sub(lf('base', x0, root[1], tx, ty, 20, i % 2 ? 4 : -4), 0.45));
  }
  return out;
};

/* Stage 1: a young heron hunched against the dawn chill: neck sunk into the shoulders, a short
 * bill, a downy round body on short stilts and a small fan of three gold plumes. */
const pallidew = form({
  id: 'pallidew',
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    px('legF', 'legFF', 1, horn, ...leg([-22, -100], [-32, -56], [-26, 0], 6)),
    px(
      'plumes',
      'wingF',
      2,
      { role: 'hook' },
      ...ray([-28, -140], -170, 64, 13, 5, 10),
      ...ray([-24, -144], -140, 72, 13, 4, 10),
      ...ray([-18, -146], -110, 62, 13, 2, 10),
    ),
    px('tail', 'tail1', 2, down, ...feathers('base', [-60, -118], 160, 186, 3, 34, 16)),
    px(
      'body',
      'body',
      3,
      down,
      el('base', -8, -126, 58, 38, -8),
      glowRim('accent', -8, -126, 58, 38, 9, 190, 330),
      tuft('base', [26, -110], [34, -86], 3, 26),
      sub(tuft('base', [-14, -110], [-10, -84], 3, 36), 0.5),
    ),
    px('legN', 'legFN', 4, horn, ...leg([0, -100], [-8, -56], [2, 0], 6)),
    px('wing', 'wingN', 5, down, ...wing(26, -144, -64, -116, 38)),
    px(
      'head',
      'head',
      6,
      down,
      el('base', 30, -152, 30, 22, -20),
      el('base', 46, -176, 27, 23, -6),
      tuft('base', [32, -192], [12, -206], 3, 22),
      sub(el('extra', 66, -176, 8, 6.5), 0.45),
      ln('M30 -140Q42 -136 52 -146'),
    ),
    px('bill', 'jaw', 7, horn, pa('second', 'M62 -184L104 -174L62 -167Z'), lw('M68 -175L96 -174', 0.7)),
  ],
  eyes: {
    style: 'round',
    at: [
      [42, -180],
      [56, -182],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [46, -176],
  mouth: [100, -174],
  center: [-8, -126],
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a hunched young heron with a small fan of three gold plumes raised from the back',
  batch: 'ART2-C',
});

/* Stage 2: grown tall. New: the neck stretches up into a long S, lacy gold-tipped breast plumes hang
 * from it, a radiant star crest rises from the nape, the bill becomes a long dagger and the back fan
 * widens to five plumes. */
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
      ...ray([-32, -162], -168, 92, 13, 5, 10),
      ...ray([-28, -164], -144, 96, 13, 4, 10),
      ...ray([-24, -166], -120, 88, 13, 3, 10),
      ...ray([-18, -168], -98, 70, 13, 2),
    ),
    px('tail', 'tail1', 2, down, ...feathers('base', [-70, -146], 162, 190, 4, 46, 17)),
    px(
      'crest',
      'crest',
      3,
      { role: 'feature' },
      ...ray([48, -246], -168, 48, 13, 4, 10),
      ...ray([52, -250], -140, 50, 13, 3, 10),
      ...ray([58, -252], -112, 36, 13, 2),
    ),
    px(
      'body',
      'body',
      4,
      down,
      el('base', -14, -150, 70, 36, -10),
      glowRim('accent', -14, -150, 70, 36, 9, 190, 330),
      sub(tuft('base', [-20, -136], [-16, -104], 3, 46), 0.5),
    ),
    px('legN', 'legFN', 5, horn, ...leg([0, -130], [-12, -70], [0, 0], 6.5)),
    px('wing', 'wingN', 6, down, ...wing(22, -166, -80, -138, 40)),
    px(
      'neck',
      'head',
      7,
      down,
      pa(
        'base',
        tube([
          [22, -164, 16],
          [64, -188, 12],
          [38, -214, 11],
          [56, -232, 12],
        ]),
      ),
      ln('M52 -206Q60 -198 60 -188'),
    ),
    px('breast', 'head', 8, { role: 'feature' }, ...breastPlumes([46, -182], 3, 70)),
    px('head', 'head', 9, down, el('base', 64, -238, 23, 18, -4), sub(el('extra', 81, -238, 9, 7), 0.45)),
    px('bill', 'jaw', 10, horn, pa('second', 'M76 -246L156 -230L76 -229Z'), lw('M84 -238L146 -232', 0.7)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [60, -242],
      [73, -244],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [64, -238],
  mouth: [150, -232],
  center: [-14, -152],
  motion: motion('bob', 'strike', 0.3, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a long S-neck hung with lacy breast plumes, a wide fan of gold plumes and a radiant star crest over a long dagger bill',
  batch: 'ART2-C',
  k: 0.8,
  dx: -8,
});

export default {
  provenance: provenance('content/families/pallidew/brief.ts', 'ART2-C', 1),
  arts: growingStages([pallidew, pallimorn], ['pallimist', 0, 0.9919, -1, 0, 'm']),
} satisfies FormArtModule;
