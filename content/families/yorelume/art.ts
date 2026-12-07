import type { FormArtModule } from '../../../src/contracts/art';
import {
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
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
} from '../../art/plans/kit';

const family = 'yorelume';
/** Ivory hide, a pale dawn-rose chest and toe pads, sunrise-gold bands, a halo of pale light. */
const palette = { base: '#E8D9A8', second: '#EEBFAA', accent: '#EFA93A', extra: '#FFF8DC' };
const r = Math.round;
type XY = [number, number];
type T3 = [number, number, number];

/** An elephantine leg: a deep haunch, a thick shin and a broad padded foot with three toe pads. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.78,
    fill: 'base',
    foot: 'paw',
    footFill: 'second',
    footLen: t * 1.9,
    toes: 3,
  });

/**
 * The antler-halo: a beam of pale living antler grows from the back of the skull and curls round a
 * centre `c` into an almost-closed ring; tines ray outward like sunrise, alternately gold and ivory.
 */
function halo(c: XY, rad: number) {
  const pt = (deg: number, k = 1): XY => {
    const t = (deg * Math.PI) / 180;
    return [r(c[0] + rad * k * Math.cos(t)), r(c[1] - rad * k * Math.sin(t))];
  };
  const arc = [-62, -20, 25, 70, 115, 160, 205, 236];
  const out = [pa('extra', tube(arc.map((d, i) => [...pt(d), Math.max(10, 17 - i)] as T3)))];
  [-6, 30, 64, 98, 132, 166, 200].forEach((d, i) => {
    const a = pt(d);
    const b = pt(d + 3, i % 2 ? 1.48 : 1.64);
    out.push(sub(lf(i % 2 ? 'extra' : 'accent', a[0], a[1], b[0], b[1], 20, 0), 0.45));
  });
  return out;
}

const neckPts: T3[] = [
  [30, -176, 56],
  [92, -230, 40],
  [116, -270, 30],
  [126, -308, 24],
];
const throat = tubeBelly(neckPts, 0.42, 9);

const yorelume = form({
  id: 'yorelume',
  family,
  plan: 'longneck',
  cls: 'colossal',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([72, -140], [80, -82], [76, -20], 27),
      ...leg([-96, -150], [-84, -86], [-94, -20], 30),
    ),
    px(
      'tail',
      'tail1',
      2,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'bands', fill: 'accent', n: 2, size: 0.12, angle: 35, area: [0.1, 0, 0.5, 0.5] },
      },
      pa(
        'base',
        tube([
          [-108, -168, 46],
          [-168, -138, 32],
          [-208, -88, 19],
          [-222, -30, 11],
          [-210, -8, 9],
        ]),
      ),
    ),
    px(
      'neck',
      'head',
      2,
      {},
      pa('base', tube(neckPts)),
      mk(pa('second', tube(throat.band))),
      lw('M66 -250Q84 -238 100 -238', 0.6),
      lw('M88 -282Q102 -272 114 -274', 0.6),
    ),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'bands', fill: 'accent', n: 4, size: 0.08, angle: 22, area: [0.12, 0, 0.88, 0.55] },
      },
      pa(
        'base',
        'M96 -150C100 -196 54 -232 -20 -234C-100 -236 -142 -196 -138 -146C-134 -98 -98 -72 -20 -70C52 -70 92 -100 96 -150Z',
      ),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([52, -140], [60, -82], [56, -20], 30),
      ...leg([-74, -150], [-62, -86], [-70, -20], 34),
      lw('M-20 -80Q20 -76 44 -88', 0.7),
    ),
    px('halo', 'crest', 5, { role: 'hook' }, ...halo([122, -362], 52)),
    pc(
      'head',
      'head',
      6,
      el('base', 146, -320, 38, 25, 16),
      ...muzzle('base', 174, -300, 20, 15, { rot: 30 }),
      sub(el('second', 148, -302, 22, 10, 20), 0.45),
      lw('M126 -338Q142 -346 158 -340', 0.7),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [142, -326],
      [160, -322],
    ],
    size: 34,
    iris: 'accent',
    lid: 0.3,
  },
  head: [146, -320],
  mouth: [188, -288],
  center: [-20, -150],
  motion: motion('sway', 'strike', 0.25, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a radiant halo of pale and gold living antler crowning the small head atop a vast curved neck',
  batch: 'p15',
  k: 0.53,
  dx: 8,
  dy: -2,
});

export default {
  provenance: provenance('content/families/yorelume/brief.ts', 'p15', 1),
  arts: [yorelume],
} satisfies FormArtModule;
