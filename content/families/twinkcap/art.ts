import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, lf, lw, mk, motion, pa, pc, po, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'twinkcap';
/** Indigo cap, pale lavender stem and gills, gold star-pores, moss green sprouts and rootlets. */
const palette = { base: '#3F3F8F', second: '#E8E4F4', accent: '#F6D25A', extra: '#7EA85A' };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** A four-point star-pore of radius r at (x, y), as a mark on the cap. */
const pore = (x: number, y: number, r: number, rot = 0) => {
  const d: number[] = [];
  for (let i = 0; i < 8; i++) {
    const a = ((i * 45 + rot) * Math.PI) / 180;
    const q = i % 2 ? r * 0.42 : r;
    d.push(r1(x + Math.cos(a) * q), r1(y + Math.sin(a) * q));
  }
  return mk(po('accent', ...d));
};

/** A mycelium arm: a thread tube from the stem with three rootlet fingers at the end. */
function arm(pts: [number, number, number][], dir: 1 | -1) {
  const [x, y] = pts[pts.length - 1] as [number, number, number];
  return [
    pa('second', tube(pts)),
    sub(ca('second', x, y, x + dir * 16, y + 10, 6, 6), 0.45),
    sub(ca('second', x, y, x + dir * 6, y + 18, 6, 6), 0.45),
    sub(ca('second', x, y, x + dir * 18, y - 4, 6, 6), 0.45),
  ];
}

/** A root-toed foot: a stubby pad splitting into three rootlets that grip the ground. */
const foot = (x: number, dir: 1 | -1) => [
  el('second', x, -14, 22, 14),
  sub(ca('extra', x + dir * 8, -8, x + dir * 30, -5, 6, 6), 0.45),
  sub(ca('extra', x, -6, x + dir * 4, -5, 6, 6), 0.45),
  sub(ca('extra', x - dir * 8, -8, x - dir * 26, -5, 6, 6), 0.45),
];

const twinkcap = form({
  id: 'twinkcap',
  family,
  plan: 'fungus',
  cls: 's',
  palette,
  pieces: [
    pc('feetF', 'legFF', 1, ...foot(-30, -1)),
    pc(
      'armF',
      'armF',
      1,
      ...arm(
        [
          [-30, -88, 8],
          [-56, -82, 7],
          [-74, -62, 6],
        ],
        -1,
      ),
    ),
    px(
      'stem',
      'body',
      2,
      { surface: 'matte' },
      pa(
        'second',
        'M-34 -22C-48 -60 -38 -110 -28 -132L28 -132C38 -110 48 -60 34 -22C14 -14 -14 -14 -34 -22Z',
      ),
      lw('M-22 -36C-28 -56 -26 -80 -24 -96', 0.6),
      lw('M24 -36C28 -56 26 -80 24 -96', 0.6),
      lw('M4 -56Q12 -50 20 -56', 0.8),
      sub(
        pa(
          'second',
          'M-34 -124Q0 -116 34 -124L44 -104Q36 -96 28 -102Q20 -94 10 -102Q0 -94 -10 -102Q-20 -94 -28 -102Q-36 -96 -44 -104Z',
        ),
        0.5,
      ),
    ),
    pc('feet', 'legFN', 3, ...foot(26, 1)),
    pc(
      'arm',
      'armN',
      4,
      ...arm(
        [
          [30, -86, 8],
          [58, -80, 7],
          [78, -58, 6],
        ],
        1,
      ),
    ),
    px(
      'gills',
      'crest',
      5,
      { surface: 'matte' },
      el('second', 0, -130, 102, 16),
      lw('M-60 -128L-50 -120', 0.5),
      lw('M-24 -130L-20 -118', 0.5),
      lw('M20 -130L18 -118', 0.5),
      lw('M58 -128L48 -120', 0.5),
    ),
    px(
      'cap',
      'crest',
      6,
      { surface: 'glossy', role: 'hook' },
      pa(
        'base',
        'M-112 -128C-118 -170 -80 -222 -10 -232C50 -238 108 -196 114 -132Q100 -142 86 -132Q72 -146 56 -136Q40 -148 22 -140Q4 -150 -14 -140Q-32 -150 -50 -138Q-66 -148 -82 -134Q-98 -144 -112 -128Z',
      ),
      pore(-54, -196, 17, 10),
      pore(-4, -210, 20),
      pore(48, -190, 16, 20),
      pore(-80, -158, 13),
      pore(14, -166, 14, 15),
      pore(78, -156, 13, 5),
      lf('extra', -20, -228, -40, -256, 14, -4),
      sub(lf('extra', -12, -228, 4, -254, 12, 4), 0.45),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [-2, -76],
      [24, -76],
    ],
    size: 28,
    iris: 'accent',
  },
  head: [0, -76],
  mouth: [12, -54],
  center: [0, -90],
  motion: motion('sway', 'slam', 0.35, 0.03),
  anatomy: ['legs', 'hands', 'roots'],
  hook: 'a broad indigo cap freckled with gold star-pores over a frilled gill rim',
  k: 0.92,
  dy: 0,
  batch: 'P14',
});

export default {
  provenance: provenance('content/families/twinkcap/brief.ts', 'P14', 1),
  arts: [twinkcap],
} satisfies FormArtModule;
