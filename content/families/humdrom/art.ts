import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  earLeaf,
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
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'humdrom';
type XY = [number, number];
/** Dusty rose coat, cream orb and muzzle, violet rings, dark mauve hooves. */
const palette = { base: '#D59AAE', second: '#F6E6D8', accent: '#8E5BB5', extra: '#6E4B5C' };

/** A long leg with a knobbed knee and a two-toed hoof. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, shin: number) => [
  ...limb({ hip, knee, ankle, thigh: t, shin, fill: 'base', foot: 'hoof', footFill: 'extra' }),
  sub(ci('base', knee[0], knee[1], shin * 1.1), 0.45),
];

/** The orb hump: a cream sphere with a violet ring band and a cream core (concentric circles). */
const orb = (x: number, y: number, rr: number, rings = 2, core = true) => {
  const out = [ci('base', x, y, rr), mk(ci('second', x + rr * 0.06, y - rr * 0.04, rr * 0.84))];
  for (let i = 0; i < rings; i++) {
    const o = rr * (0.64 - i * 0.3);
    out.push(
      mk(ci('accent', x + rr * 0.06, y - rr * 0.04, o)),
      ...(o > 14 && core ? [mk(ci('second', x + rr * 0.06, y - rr * 0.04, o - 6))] : []),
    );
  }
  return out;
};

/** A camel-giraffid head: two ossicone knobs, skull and a cream muzzle with nostril and smile. */
const ear = (x: number, y: number, s: number) =>
  earLeaf('base', 'second', [x - 18 * s, y - 8 * s], [x - 48 * s, y - 16 * s], 22 * s, 2);

function head(x: number, y: number, s: number, knobs = true) {
  const out = [
    ...(knobs
      ? [
          ca('base', x - 12 * s, y - 16 * s, x - 18 * s, y - 38 * s, 6, 6),
          sub(ci('extra', x - 18 * s, y - 40 * s, 8), 0.45),
          ca('base', x - 2 * s, y - 18 * s, x - 2 * s, y - 40 * s, 6, 6),
          sub(ci('extra', x - 2 * s, y - 42 * s, 8), 0.45),
        ]
      : []),
    el('base', x, y, 28 * s, 22 * s, 14),
    ...muzzle('second', x + 22 * s, y + 10 * s, 18 * s, 14 * s, { nose: 'extra', rot: 20 }),
  ];
  return out;
}

const humdrom = form({
  id: 'humdrom',
  family,
  plan: 'longneck',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([12, -84], [16, -46], [12, -16], 11, 7.5),
      ...leg([-62, -86], [-72, -46], [-64, -16], 14, 7.5),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -64, -104, -80, -80, 6, 5.5),
      sub(tuft('extra', [-80, -84], [-86, -60], 3, 14), 0.45),
    ),
    px('hump', 'crest', 3, { role: 'hook', surface: 'glossy' }, ...orb(-20, -118, 34)),
    px('body', 'body', 4, { belly: { fill: 'second', depth: 0.3 } }, el('base', -16, -92, 54, 30, -3)),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([28, -82], [34, -44], [30, -16], 12, 8),
      ...leg([-44, -84], [-56, -44], [-46, -16], 15, 8),
    ),
    pc('neck', 'head', 6, ca('base', 22, -96, 50, -150, 20, 15)),
    pc('ear', 'earN', 7, ...ear(62, -166, 1)),
    px('head', 'head', 8, {}, ...head(62, -166, 1)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [62, -172],
      [76, -170],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [62, -166],
  mouth: [92, -150],
  center: [-16, -92],
  motion: motion('sway', 'strike', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a pale orb hump ringed with a violet circle on a long-legged calf',
  k: 1.1,
  dx: 2,
});

/** A round crest lobe: a violet disc with a cream core (a small ring). */
const lobe = (x: number, y: number, rr: number) => [
  ci('accent', x, y, rr),
  sub(ci('second', x, y, rr * 0.5), 0.4),
];

const humseer = form({
  id: 'humseer',
  family,
  plan: 'longneck',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([18, -118], [22, -64], [18, -16], 13, 9.5),
      ...leg([-62, -120], [-74, -64], [-64, -16], 16, 9.5),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -68, -140, -86, -112, 7.5, 7),
      sub(tuft('extra', [-86, -116], [-92, -88], 3, 16), 0.45),
    ),
    px(
      'hump',
      'crest',
      3,
      { role: 'hook', surface: 'glossy' },
      ...orb(-48, -152, 32, 1, false),
      ...orb(4, -160, 35, 1),
    ),
    px('body', 'body', 4, { belly: { fill: 'second', depth: 0.3 } }, el('base', -18, -126, 60, 32, -3)),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([30, -116], [38, -64], [32, -16], 14, 9),
      ...leg([-44, -118], [-58, -64], [-46, -16], 17, 9),
    ),
    pc('neck', 'head', 6, ca('base', 26, -128, 62, -228, 23, 17), lw('M42 -152Q50 -186 58 -214', 0.6)),
    pc('ear', 'earN', 7, ...ear(80, -244, 1.3)),
    px(
      'crestH',
      'head',
      8,
      { role: 'feature' },
      ...lobe(60, -280, 13),
      ...lobe(76, -290, 16),
      ...lobe(92, -282, 13),
    ),
    px('head', 'head', 9, {}, ...head(80, -244, 1.3, false)),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [82, -252],
      [100, -250],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [80, -244],
  mouth: [116, -222],
  center: [-18, -126],
  motion: motion('sway', 'strike', 0.25, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a double orb hump ringed in violet under a tall upright neck and a three-lobed crest',
  k: 0.77,
  dx: 2,
});

/** Deeper rose, cream, dragon violet, dark hooves. */
const spirePal = { base: '#C47E96', second: '#F3E2D4', accent: '#5B3C8F', extra: '#4E3442' };

/** Triangular plates along a line of [x, y, h, lean] points, as sub-parts. */
const plates = (pts: [number, number, number, number][]) =>
  pts.map(([x, y, h, a]) => sub(po('accent', x - h * 0.5, y + 4, x + h * 0.5, y + 4, x + a, y - h), 0.45));

const humspire = form({
  id: 'humspire',
  family,
  plan: 'longneck',
  cls: 'l',
  palette: spirePal,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([18, -110], [24, -60], [18, -16], 14, 9),
      ...leg([-64, -112], [-78, -60], [-66, -16], 17, 9),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -72, -126, -102, -96, 8, 6.5),
      sub(lf('extra', -96, -102, -124, -80, 18, 4), 0.45),
    ),
    px(
      'hump',
      'crest',
      3,
      { role: 'hook', surface: 'glossy' },
      ...plates([
        [-50, -168, 22, -8],
        [-28, -184, 26, -6],
        [-2, -180, 24, -4],
      ]),
      ...orb(-24, -142, 38, 1),
    ),
    px('body', 'body', 4, { belly: { fill: 'second', depth: 0.3 } }, el('base', -20, -118, 64, 34, -3)),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([32, -108], [44, -60], [36, -16], 15, 9.5),
      ...leg([-46, -110], [-62, -60], [-48, -16], 18, 9.5),
    ),
    px(
      'neck',
      'head',
      6,
      { role: 'feature' },
      ...plates([
        [20, -148, 20, -8],
        [38, -170, 20, -8],
        [58, -186, 17, -8],
      ]),
      ca('base', 26, -120, 50, -160, 24, 19),
      ca('base', 50, -160, 82, -184, 19, 16),
    ),
    pc('ear', 'earN', 7, ...ear(98, -190, 1.05)),
    px(
      'head',
      'head',
      8,
      {},
      lf('accent', 84, -204, 30, -230, 14, -6),
      lf('accent', 94, -208, 48, -246, 15, -6),
      ...head(98, -190, 1.05, false),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [98, -196],
      [113, -194],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [98, -190],
  mouth: [128, -172],
  center: [-20, -118],
  motion: motion('sway', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a ringed orb hump crowned by triangular dragon plates, the plated neck arched forward under swept horns',
  k: 0.88,
  dx: -8,
});

export default {
  provenance: provenance('content/families/humdrom/brief.ts', 'P06', 1),
  arts: [humdrom, humseer, humspire],
} satisfies FormArtModule;
