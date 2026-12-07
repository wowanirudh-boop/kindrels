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
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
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

/** Humspire drops into a low drake's crouch: neck thrust forward, a spined back and a raised spade tail. */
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
      ...leg([30, -98], [58, -62], [64, -16], 17, 10.5),
      ...leg([-64, -104], [-90, -64], [-78, -16], 20, 10.5),
    ),
    px(
      'tail',
      'tail1',
      2,
      { role: 'feature' },
      pa(
        'base',
        tube([
          [-66, -112, 20],
          [-112, -130, 16],
          [-140, -166, 13],
          [-140, -204, 11],
          [-120, -226, 9],
        ]),
      ),
      po('accent', -128, -222, -132, -258, -96, -240, -108, -226),
      ...plates([
        [-126, -146, 18, -10],
        [-148, -192, 16, -12],
      ]),
    ),
    px(
      'hump',
      'crest',
      3,
      { role: 'hook', surface: 'glossy' },
      ...plates([
        [-58, -150, 24, -10],
        [-30, -166, 30, -8],
        [0, -160, 26, -6],
      ]),
      ...orb(-26, -128, 36, 1),
    ),
    px('body', 'body', 4, { belly: { fill: 'second', depth: 0.35 } }, el('base', -16, -106, 68, 44, 6)),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([42, -94], [76, -58], [84, -16], 18, 11),
      ...leg([-48, -102], [-72, -62], [-56, -16], 21, 11),
    ),
    px(
      'neck',
      'head',
      6,
      { role: 'feature' },
      ...plates([
        [54, -136, 22, -10],
        [88, -148, 20, -10],
      ]),
      ca('base', 30, -108, 76, -130, 28, 22),
      ca('base', 76, -130, 112, -142, 22, 18),
    ),
    pc('ear', 'earN', 7, ...ear(126, -146, 1.25)),
    px(
      'head',
      'head',
      8,
      {},
      lf('accent', 112, -162, 66, -206, 15, -6),
      lf('accent', 124, -166, 92, -222, 16, -6),
      ...head(126, -146, 1.25, false).filter((p) => p.fill !== 'extra'),
      sub(el('extra', 168, -142, 10, 8), 0.4),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [127, -155],
      [147, -153],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [126, -146],
  mouth: [164, -122],
  center: [-16, -102],
  motion: motion('sway', 'slam', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a ringed orb hump under triangular dragon plates, on a low drake crouch with a forward-thrust neck and a raised spade tail',
  k: 0.7,
  dx: -8,
});

export default {
  provenance: provenance('content/families/humdrom/brief.ts', 'P06', 1),
  arts: [humdrom, humseer, humspire],
} satisfies FormArtModule;
