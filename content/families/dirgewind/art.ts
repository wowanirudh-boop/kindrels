import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  form,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'dirgewind';
/** Rust breast and neck, slate wings and tail, pale cream head and streamers, red eyes. */
const palette = { base: '#D9783F', second: '#3E4552', accent: '#EFE7D4', extra: '#D8352E' };
const plume = { surface: 'fur' } as const;
type XY = [number, number];
const r = Math.round;
const P = (p: XY) => `${r(p[0])} ${r(p[1])}`;
const mid = (a: XY, b: XY, t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/**
 * A raised soaring wing: a bowed leading edge from the shoulder S over the wrist W to the hand,
 * splayed finger primaries (tips), a scalloped trailing edge of secondaries back to the root B;
 * two rows of coverts as layered sub-parts and finger shafts as seams.
 */
function wing(S: XY, W: XY, tips: XY[], B: XY, c: XY) {
  const t0 = tips[0] as XY;
  const tn = tips[tips.length - 1] as XY;
  let d = `M${P(S)}Q${P([W[0] + 10, W[1] - 14])} ${P(W)}Q${P(mid(W, t0, 0.5))} ${P(mid(W, t0, 0.8))}`;
  const shafts = [];
  for (let i = 0; i < tips.length; i++) {
    const t = tips[i] as XY;
    d += `L${P(t)}`;
    const n = tips[i + 1];
    if (n) {
      const notch = mid(mid(t, n, 0.5), c, 0.32);
      d += `L${P(notch)}`;
      if (i < 3) shafts.push(lw(`M${P(mid(notch, c, 0.3))}L${P(mid(t, c, 0.12))}`, 0.55));
    }
  }
  const e0 = mid(tn, c, 0.25);
  d += `L${P(e0)}`;
  for (let i = 1; i <= 4; i++) {
    const a = mid(e0, B, (i - 0.5) / 4);
    d += `Q${P(mid(a, c, -0.18))} ${P(mid(e0, B, i / 4))}`;
  }
  const k1 = mid(W, c, 0.45);
  const k2 = mid(mid(W, t0, 0.6), c, 0.35);
  return [
    pa('second', `${d}Z`),
    sub(pa('second', `M${P(S)}Q${P([W[0] + 10, W[1] - 14])} ${P(W)}L${P(mid(W, t0, 0.6))}Q${P(mid(k2, c, -0.1))} ${P(k2)}Q${P(mid(k1, B, 0.2))} ${P(k1)}Q${P(mid(k1, S, 0.5))} ${P(mid(S, B, 0.35))}Z`), 0.5),
    sub(pa('second', `M${P(k1)}Q${P(mid(k2, c, 0.1))} ${P(k2)}L${P(mid(k2, c, 0.45))}Q${P(mid(c, B, 0.3))} ${P(mid(B, S, 0.3))}Z`), 0.45),
    ...shafts,
  ];
}

/** A pale wind-torn feather streamer flowing back from a trailing edge in an S curve. */
const streamer = (o: XY, dx: number, dy: number) =>
  pa(
    'accent',
    tube([
      [o[0], o[1], 7],
      [o[0] + dx * 0.33, o[1] + dy * 0.33 - 9, 6.5],
      [o[0] + dx * 0.66, o[1] + dy * 0.66 + 7, 6.5],
      [o[0] + dx, o[1] + dy - 2, 6],
    ]),
  );

const dirgewind = form({
  id: 'dirgewind',
  family,
  plan: 'avian',
  cls: 'xl',
  palette,
  pieces: [
    px(
      'wingF',
      'wingN',
      1,
      plume,
      ...wing(
        [26, -140],
        [44, -196],
        [
          [66, -252],
          [84, -250],
          [98, -240],
          [108, -226],
          [112, -210],
        ],
        [8, -136],
        [62, -200],
      ),
      streamer([60, -186], -54, 8),
      streamer([36, -164], -50, 14),
    ),
    px(
      'tail',
      'tail1',
      2,
      plume,
      pa('second', 'M-26 -136L-84 -158L-112 -140L-128 -126L-114 -120L-126 -108L-86 -94L-26 -116Z'),
      lw('M-36 -126L-104 -132', 0.6),
      lw('M-40 -120L-100 -108', 0.6),
      lw('M-40 -132L-92 -150', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      3,
      sub(el('base', 2, -112, 18, 11, -10), 0.5),
      ...claws(
        'second',
        [
          [-8, -104],
          [2, -102],
        ],
        16,
        150,
        -0.3,
      ),
    ),
    px(
      'body',
      'body',
      4,
      plume,
      el('base', 16, -128, 60, 32, -10),
      lw('M30 -120Q40 -112 50 -118', 0.6),
      lw('M10 -114Q20 -106 30 -112', 0.6),
      sub(tuft('base', [52, -136], [64, -116], 3, 22), 0.45),
    ),
    px(
      'wing',
      'wingN',
      5,
      { ...plume, role: 'hook' },
      ...wing(
        [22, -124],
        [-20, -178],
        [
          [-98, -228],
          [-114, -222],
          [-124, -210],
          [-128, -194],
          [-126, -178],
        ],
        [-40, -118],
        [-74, -170],
      ),
      streamer([-112, -170], -12, 56),
      streamer([-84, -148], -30, 50),
      streamer([-58, -130], -40, 40),
    ),
    px(
      'head',
      'head',
      6,
      plume,
      ca('base', 52, -136, 74, -144, 16, 14),
      ci('accent', 84, -146, 20),
      mk(pa('second', 'M70 -152L104 -150L104 -140L70 -142Z')),
      sub(tuft('second', [100, -136], [102, -112], 3, 14), 0.45),
      sub(pa('second', 'M96 -156C112 -160 124 -150 122 -134C118 -138 112 -140 106 -138L96 -138Z'), 0.45),
      ln('M100 -142L118 -140'),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [80, -149],
      [94, -150],
    ],
    size: 20,
    iris: 'extra',
  },
  head: [84, -146],
  mouth: [118, -138],
  center: [6, -128],
  motion: motion('hover', 'swoop', 0.3, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
  hook: 'vast slate wings spread in a glide, their trailing edges torn into long flowing pale streamers',
  batch: 'p03',
  k: 0.94,
  dx: 4,
  dy: 8,
});

export default {
  provenance: provenance('content/families/dirgewind/brief.ts', 'p03', 1),
  arts: [dirgewind],
} satisfies FormArtModule;
