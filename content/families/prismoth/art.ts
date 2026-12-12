import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'prismoth';
/** Pale pink-violet wings, violet rings and antennae, gold light points and halo, cream fur. */
const palette = { base: '#E7C6EE', second: '#8A5BB8', accent: '#FFD45C', extra: '#FBF4E6' };
const r = Math.round;

/** An ellipse as four cubic arcs (clockwise, or anticlockwise for a hole). */
function oval(cx: number, cy: number, rx: number, ry: number, ccw = false) {
  const k = 0.5523;
  const s = ccw ? -1 : 1;
  const P = (x: number, y: number) => `${r(cx + x)} ${r(cy + y)}`;
  return (
    `M${P(rx, 0)}C${P(rx, s * ry * k)} ${P(rx * k, s * ry)} ${P(0, s * ry)}` +
    `C${P(-rx * k, s * ry)} ${P(-rx, s * ry * k)} ${P(-rx, 0)}` +
    `C${P(-rx, -s * ry * k)} ${P(-rx * k, -s * ry)} ${P(0, -s * ry)}` +
    `C${P(rx * k, -s * ry)} ${P(rx, -s * ry * k)} ${P(rx, 0)}Z`
  );
}

/**
 * One side's wings, mirrored by `dir` (-1 spreads left, 1 right) and scaled by `s` about x = 0:
 * a broad forewing with a concentric ring eyespot, and a hindwing whose tail splits into radial
 * star points tipped with gold.
 */
function wings(dir: 1 | -1, s: number) {
  const X = (x: number) => r(dir * x * s);
  const Y = (y: number) => r(-140 + (y + 140) * s);
  const fore = `M${X(6)} ${Y(-146)}C${X(40)} ${Y(-204)} ${X(92)} ${Y(-240)} ${X(126)} ${Y(-232)}C${X(136)} ${Y(-202)} ${X(132)} ${Y(-170)} ${X(118)} ${Y(-146)}C${X(80)} ${Y(-138)} ${X(40)} ${Y(-128)} ${X(8)} ${Y(-122)}Z`;
  const hind = `M${X(8)} ${Y(-120)}C${X(50)} ${Y(-130)} ${X(96)} ${Y(-132)} ${X(110)} ${Y(-114)}C${X(114)} ${Y(-94)} ${X(104)} ${Y(-76)} ${X(94)} ${Y(-64)}L${X(106)} ${Y(-30)}L${X(80)} ${Y(-50)}L${X(76)} ${Y(-10)}L${X(62)} ${Y(-48)}L${X(38)} ${Y(-34)}L${X(46)} ${Y(-66)}C${X(30)} ${Y(-86)} ${X(16)} ${Y(-102)} ${X(8)} ${Y(-112)}Z`;
  const ex = X(80);
  const ey = Y(-186);
  return {
    hind: [
      pa('base', hind),
      mk(po('accent', X(30), Y(-40), X(120), Y(-70), X(120), Y(0), X(30), Y(0))),
      lw(`M${X(10)} ${Y(-116)}L${X(76)} ${Y(-36)}`, 0.6),
      lw(`M${X(12)} ${Y(-118)}L${X(96)} ${Y(-100)}`, 0.6),
      sub(ci('second', X(66), Y(-96), r(13 * s)), 0.45),
      sub(ci('extra', X(66), Y(-96), 6), 0.4),
    ],
    fore: [
      pa('base', fore),
      sub(lf('second', X(8), Y(-140), X(126), Y(-228), r(18 * s), 0), 0.4),
      lw(`M${X(10)} ${Y(-136)}L${X(120)} ${Y(-160)}`, 0.6),
      lw(`M${X(12)} ${Y(-130)}L${X(110)} ${Y(-146)}`, 0.6),
      sub(ci('second', ex, ey, r(27 * s)), 0.5),
      sub(ci('base', ex, ey, r(18 * s)), 0.45),
      sub(ci('accent', ex, ey, r(9 * s)), 0.4),
    ],
  };
}

const near = wings(-1, 1);
const far = wings(1, 0.9);

const prismoth = form({
  id: 'prismoth',
  family,
  plan: 'moth',
  cls: 'xl',
  batch: 'P11',
  palette,
  pieces: [
    // The halo: one simple ring floating over the head.
    px(
      'halo',
      'crest',
      1,
      { surface: 'gel', role: 'feature' },
      pa('accent', `${oval(14, -240, 40, 18)}${oval(14, -240, 26, 5, true)}`),
    ),
    pc('hindF', 'wingF', 2, ...far.hind),
    px('wingF', 'wingF', 3, { role: 'hook' }, ...far.fore),
    pc('hindN', 'wingN', 4, ...near.hind),
    px('wing', 'wingN', 5, { role: 'hook' }, ...near.fore),
    pc(
      'legs',
      'legFN',
      6,
      ...jointLeg(
        'base',
        [
          [12, -108],
          [32, -98],
          [36, -78],
        ],
        7,
        { hook: 'second' },
      ),
      ...jointLeg(
        'base',
        [
          [-8, -106],
          [-26, -92],
          [-24, -72],
        ],
        7,
        { hook: 'second' },
      ),
    ),
    px(
      'body',
      'body',
      7,
      { surface: 'fur' },
      ca('base', 2, -110, -4, -50, 20, 11),
      lw('M-16 -92Q0 -86 18 -94', 0.7),
      lw('M-14 -76Q-2 -72 12 -78', 0.7),
      el('base', 4, -128, 24, 22),
      sub(tuft('extra', [4, -122], [6, -96], 5, 56), 0.45),
    ),
    px(
      'head',
      'head',
      8,
      { surface: 'fur' },
      ci('base', 12, -158, 21),
      sub(tuft('extra', [0, -176], [-6, -196], 3, 22), 0.4),
      lf('second', 2, -174, -34, -220, 20, 6),
      lf('second', 20, -174, 56, -216, 20, -6),
      lw('M2 -176L-30 -216', 0.6),
      lw('M20 -176L52 -212', 0.6),
    ),
  ],
  eyes: {
    style: 'compound',
    at: [
      [6, -158],
      [24, -158],
    ],
    size: 20,
    iris: 'second',
  },
  head: [12, -158],
  mouth: [20, -142],
  center: [2, -130],
  k: 0.92,
  dx: 6,
  dy: 8,
  motion: motion('hover', 'swoop', 0.35, 0.04),
  anatomy: ['wings', 'floating', 'legs'],
  hook: 'broad forewings with concentric violet ring eyespots and gold star-pointed tails, under a single halo ring',
});

export default {
  provenance: provenance('content/families/prismoth/brief.ts', 'P11', 1),
  arts: growingStages([prismoth], ['glasswing', 2, 0.9674, 0, 1, 'm'], ['prismite', 18, 1, 0, 1, 'xs']),
} satisfies FormArtModule;
