import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  dustKick,
  el,
  form,
  hemBand,
  lf,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  strata,
  sub,
} from '../../art/plans/kit';

const family = 'wallowmud';
/** Olive mud skin, pale clay belly, clay-red warts, brows and plates, dark horn spades. */
const palette = { base: '#8C8A48', second: '#E6DDB4', accent: '#B5533A', extra: '#45422A' };
const r = Math.round;
type XY = [number, number];

/**
 * A folded frog hind leg: a big thigh, the shin folded forward under it, a long webbed foot flat
 * on the ground with toe seams, and a dark horn spade at the heel for digging.
 */
function hindLeg(hip: XY, knee: XY, heel: XY, toe: number, t: number) {
  const fy = -t * 0.45;
  return [
    el(
      'base',
      r((hip[0] + knee[0]) / 2),
      r((hip[1] + knee[1]) / 2),
      r(Math.hypot(knee[0] - hip[0], knee[1] - hip[1]) / 2 + t * 0.4),
      t,
      r((Math.atan2(knee[1] - hip[1], knee[0] - hip[0]) * 180) / Math.PI),
    ),
    sub(ca('base', knee[0], knee[1], heel[0], heel[1] - t * 0.3, t * 0.62, t * 0.5), 0.5),
    sub(lf('base', heel[0] - 4, fy, toe, fy + 2, t * 0.9, 2), 0.5),
    lw(`M${r(toe - 22)} ${r(fy - t * 0.3)}L${r(toe - 6)} ${r(fy)}`, 0.6),
    lw(`M${r(toe - 24)} ${r(fy + t * 0.25)}L${r(toe - 8)} ${r(fy + 2)}`, 0.6),
    sub(
      pa(
        'extra',
        `M${r(heel[0] + 2)} ${r(fy - t * 0.4)}Q${r(heel[0] - t * 0.9)} ${r(fy - t * 0.2)} ${r(heel[0] - t * 0.7)} ${r(fy + t * 0.45)}Q${r(heel[0] - t * 0.1)} ${r(fy + t * 0.4)} ${r(heel[0] + 2)} ${r(fy - t * 0.4)}Z`,
      ),
      0.45,
    ),
  ];
}

/** A short straight arm with a splayed three-fingered hand on the ground. */
function arm(sh: XY, wr: XY, t: number, fill: 'base' | 'second' = 'base') {
  return [
    ca(fill, sh[0], sh[1], wr[0], wr[1], t, t * 0.8),
    sub(lf(fill, wr[0], -6, wr[0] + t * 2.4, -7, 12, 1), 0.45),
    sub(lf(fill, wr[0], -6, wr[0] + t * 1.6, -5, 11, -1), 0.45),
    sub(lf(fill, wr[0], -6, wr[0] - t * 1.4, -6, 11, 1), 0.45),
  ];
}

/** A broad flat frog head with eye bumps, a wide mouth seam and a pale throat. */
function head(x: number, y: number, w: number, h: number) {
  return [
    el('base', x, y, w, h, -6),
    ci('base', r(x - w * 0.32), r(y - h * 0.82), r(h * 0.55)),
    ci('base', r(x + w * 0.28), r(y - h * 0.88), r(h * 0.55)),
    lw(
      `M${r(x - w * 0.62)} ${r(y + h * 0.2)}Q${r(x + w * 0.2)} ${r(y + h * 0.48)} ${r(x + w * 0.98)} ${r(y - h * 0.05)}`,
      1,
    ),
    lw(`M${r(x + w * 0.7)} ${r(y - h * 0.32)}L${r(x + w * 0.78)} ${r(y - h * 0.26)}`, 0.7),
  ];
}

/**
 * Terra cue for the body ellipse (cx, cy, rx, ry): a jagged crust of red clay mud caked over
 * the lower body, and a band of pale dried clay across the flank.
 */
const caked = (cx: number, cy: number, rx: number, ry: number, clay: number) => [
  hemBand('accent', cx - rx, cx + rx * 0.7, cy + ry * 0.46, ry, { n: 6, h: ry * 0.32, jag: true }),
  ...strata('second', cx - rx, cx + rx * 0.5, [clay], Math.max(11, ry * 0.2), 5),
];

/** Brow horns: a pointed fleshy horn rising up and back from the top of each eye bump. */
function brows(x: number, y: number, w: number, h: number, len: number, bw: number) {
  const horn = (bx: number, by: number) =>
    sub(
      po(
        'base',
        r(bx - bw * 0.6),
        r(by + 8),
        r(bx - len * 0.8),
        r(by - len * 0.75),
        r(bx + bw * 0.7),
        r(by + 4),
      ),
      0.5,
    );
  return [horn(x - w * 0.32, y - h * 1.3), horn(x + w * 0.28, y - h * 1.36)];
}

/** Clay warts along the back ridge of the body ellipse, standing half out of it. */
function warts(cx: number, cy: number, rx: number, ry: number, at: number[], size: number) {
  return at.map((a, i) => {
    const t = (a * Math.PI) / 180;
    return sub(
      ci('accent', r(cx + (rx - 4) * Math.cos(t)), r(cy - (ry - 4) * Math.sin(t)), size - (i % 2) * 2),
      0.5,
    );
  });
}

/**
 * The cracked earth crust: the top of the body ellipse (cx, cy, rx, ry) between angles a0 and a1
 * (degrees, 90 = top), standing `up` past it and `deep` into it, split into `n` slabs by cracks.
 */
function crust(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  a0: number,
  a1: number,
  n: number,
  up: number,
  deep: number,
) {
  const at = (a: number, d: number) => {
    const t = (a * Math.PI) / 180;
    return [r(cx + (rx + d) * Math.cos(t)), r(cy - (ry + d) * Math.sin(t))];
  };
  const out = [];
  for (let i = 0; i < n; i++) {
    const s0 = a0 + ((a1 - a0) * i) / n + 2;
    const s1 = a0 + ((a1 - a0) * (i + 1)) / n - 2;
    const m = (s0 + s1) / 2;
    const jag = i % 2 ? 4 : -4;
    out.push(
      sub(
        po(
          'accent',
          ...at(s0, up),
          ...at(m, up + 3),
          ...at(s1, up),
          ...at(s1 + jag, -deep * 0.6),
          ...at(m, -deep),
          ...at(s0 - jag, -deep * 0.5),
        ),
        0.5,
      ),
    );
  }
  return out;
}

const wallowmud = form({
  id: 'wallowmud',
  family,
  plan: 'hopper',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc('legsF', 'legBF', 1, ...hindLeg([-30, -60], [6, -40], [-26, -14], 34, 22).slice(0, 3)),
    pc('armF', 'legFF', 2, ...arm([46, -52], [60, -14], 10)),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.38 } },
      el('base', -14, -66, 78, 46, -12),
      ...caked(-14, -66, 78, 46, -84),
    ),
    px('warts', 'body', 3, { role: 'hook' }, ...warts(-14, -66, 78, 46, [156, 136, 116, 96, 78], 11)),
    pc('legs', 'legBN', 4, ...hindLeg([-46, -58], [-4, -30], [-50, -12], 30, 26)),
    pc('arm', 'legFN', 5, ...arm([60, -58], [76, -14], 12)),
    px('head', 'head', 6, { belly: { fill: 'second', depth: 0.3 } }, ...head(66, -96, 56, 32)),
  ],
  eyes: {
    style: 'round',
    at: [
      [46, -126],
      [80, -128],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [66, -96],
  mouth: [120, -98],
  center: [-14, -66],
  motion: motion('breathe', 'pounce', 0.5, 0.035),
  anatomy: ['legs', 'jaws'],
  hook: 'a broad mud frog with a ridge of big clay-red warts along its back',
  batch: 'p15',
  k: 1.0,
  dx: 2,
  dy: -2,
});

const wallowquake = form({
  id: 'wallowquake',
  family,
  plan: 'hopper',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc('legsF', 'legBF', 1, ...hindLeg([-30, -74], [10, -48], [-24, -16], 44, 26).slice(0, 3)),
    pc('armF', 'legFF', 2, ...arm([54, -84], [66, -16], 13)),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.34 } },
      el('base', -12, -86, 86, 60, -20),
      ...caked(-12, -86, 86, 60, -104),
    ),
    px(
      'plates',
      'body',
      4,
      { surface: 'stone', role: 'hook' },
      ...crust(-12, -86, 84, 62, 176, 70, 5, 6, 24),
      ...crust(-12, -86, 60, 38, 160, 90, 3, -2, 16),
    ),
    pc('legs', 'legBN', 5, ...hindLeg([-50, -72], [0, -38], [-54, -14], 38, 32)),
    // Terra cue: a kick of dried mud dust behind the heel spades as it braces to slam.
    pc('dust', 'legBN', 0, ...dustKick('second', [-62, -4], 19, -1, 3)),
    pc('arm', 'legFN', 6, ...arm([70, -90], [86, -16], 15)),
    px('head', 'head', 7, { belly: { fill: 'second', depth: 0.3 } }, ...head(80, -130, 58, 36)),
    px('brows', 'crest', 8, { role: 'feature' }, ...brows(80, -130, 58, 36, 30, 18)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [58, -162],
      [94, -165],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [80, -130],
  mouth: [136, -132],
  center: [-12, -82],
  motion: motion('breathe', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'jaws', 'horns'],
  hook: 'a huge frog whose back warts have crusted into cracked clay-red earth plates, with horned brows',
  batch: 'p15',
  k: 0.92,
  dx: -2,
  dy: -2,
});

export default {
  provenance: provenance('content/families/wallowmud/brief.ts', 'p15', 1),
  arts: growingStages([wallowmud, wallowquake], ['wallowbank', 3, 1, -16, 0, 'm']),
} satisfies FormArtModule;
