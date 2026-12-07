import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, earLeaf, el, form, lf, limb, ln, mk, motion, muzzle, pc, po, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'humdrom';
type XY = [number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
/** Dusty rose coat, cream orb and muzzle, violet rings, dark mauve hooves. */
const palette = { base: '#D59AAE', second: '#F6E6D8', accent: '#8E5BB5', extra: '#6E4B5C' };

/** A long leg with a knobbed knee and a two-toed hoof. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, shin: number) => [
  ...limb({ hip, knee, ankle, thigh: t, shin, fill: 'base', foot: 'hoof', footFill: 'extra' }),
  sub(ci('base', knee[0], knee[1], shin * 1.1), 0.45),
];

/** The orb hump: a cream sphere with a violet ring band and a cream core (concentric circles). */
const orb = (x: number, y: number, rr: number, rings = 2) => {
  const out = [ci('base', x, y, rr), mk(ci('second', x + rr * 0.06, y - rr * 0.04, rr * 0.84))];
  for (let i = 0; i < rings; i++) {
    const o = rr * (0.64 - i * 0.3);
    out.push(mk(ci('accent', x + rr * 0.06, y - rr * 0.04, o)), ...(o > 14 ? [mk(ci('second', x + rr * 0.06, y - rr * 0.04, o - 6))] : []));
  }
  return out;
};

/** A camel-giraffid head: two ossicone knobs, skull and a cream muzzle with nostril and smile. */
const ear = (x: number, y: number, s: number) => earLeaf('base', 'second', [x - 18 * s, y - 8 * s], [x - 48 * s, y - 16 * s], 18 * s, 2);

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
    pc('legsF', 'legFF', 1, ...leg([12, -84], [16, -46], [12, -16], 11, 7.5), ...leg([-62, -86], [-72, -46], [-64, -16], 14, 7.5)),
    pc('tail', 'tail1', 2, ca('base', -64, -104, -80, -80, 6, 5.5), sub(tuft('extra', [-80, -84], [-86, -60], 3, 14), 0.45)),
    px('hump', 'crest', 3, { role: 'hook', surface: 'glossy' }, ...orb(-20, -118, 34)),
    px('body', 'body', 4, { belly: { fill: 'second', depth: 0.3 } }, el('base', -16, -92, 54, 30, -3)),
    pc('legs', 'legFN', 5, ...leg([28, -82], [34, -44], [30, -16], 12, 8), ...leg([-44, -84], [-56, -44], [-46, -16], 15, 8)),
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

export default {
  provenance: provenance('content/families/humdrom/brief.ts', 'P06', 1),
  arts: [humdrom],
} satisfies FormArtModule;
