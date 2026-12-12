import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tubeBelly,
} from '../../art/plans/kit';

const family = 'crestwyrm';
/** Deep mangrove teal, pale jade throat and belly, gold plates and horns, rose frill webbing. */
const palette = { base: '#1E7568', second: '#C6E6C4', accent: '#EAB43E', extra: '#C2466E' };
const scaly = { surface: 'glossy' } as const;
const r1 = (v: number) => Math.round(v * 10) / 10;

type P = [number, number, number];

/**
 * Gold triangular plates along a centre line `pts` (x, y, radius), standing out of its left side
 * (up and back for a line running from head to tail). `at` lists [fraction along the line, base
 * half-width, height] per plate.
 */
function plates(pts: P[], at: [number, number, number][]): Prim[] {
  const seg: number[] = [0];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1] as P;
    const b = pts[i] as P;
    seg.push((seg[i - 1] as number) + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = seg[seg.length - 1] as number;
  return at.map(([f, bw, h]) => {
    const s = f * total;
    let i = 1;
    while (i < pts.length - 1 && (seg[i] as number) < s) i++;
    const a = pts[i - 1] as P;
    const b = pts[i] as P;
    const t = (s - (seg[i - 1] as number)) / ((seg[i] as number) - (seg[i - 1] as number));
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    const r = a[2] + (b[2] - a[2]) * t - 3;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / len;
    const dy = (b[1] - a[1]) / len;
    const nx = -dy;
    const ny = dx;
    const cx = x + nx * r;
    const cy = y + ny * r;
    return sub(
      po(
        'accent',
        r1(cx - dx * bw),
        r1(cy - dy * bw),
        r1(cx + nx * h + dx * h * 0.35),
        r1(cy + ny * h + dy * h * 0.35),
        r1(cx + dx * bw),
        r1(cy + dy * bw),
      ),
      0.5,
    );
  });
}

/** Neck from the head down to the shoulder; tail from the rump to the tip. */
const neck: P[] = [
  [84, -228, 16],
  [64, -200, 18],
  [48, -164, 24],
  [28, -126, 33],
];
const tail: P[] = [
  [-66, -116, 30],
  [-100, -92, 24],
  [-118, -56, 18],
  [-110, -24, 12],
  [-82, -12, 8],
];
const back: P[] = [
  [28, -126, 30],
  [-10, -142, 6],
  [-46, -140, 6],
  [-66, -128, 6],
];
const nb = tubeBelly([...neck].reverse(), 0.42, 2);

const leg = (hip: [number, number], knee: [number, number], ankle: [number, number], near: boolean) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: 15,
    shin: 11,
    fill: 'base',
    foot: 'paw',
    footFill: 'base',
    footLen: 34,
    toes: 3,
    ...(near ? { claws: 'accent' as const } : {}),
  });

const crestwyrm = form({
  id: 'crestwyrm',
  family,
  plan: 'longneck',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([30, -104], [42, -60], [38, -16], false),
      ...leg([-52, -104], [-36, -66], [-58, -16], false),
    ),
    px('tail', 'tail1', 2, scaly, pa('base', tube(tail))),
    px(
      'plates',
      'crest',
      3,
      { role: 'hook', surface: 'glossy' },
      ...plates(neck, [
        [0.12, 8, 16],
        [0.34, 9, 18],
        [0.56, 10, 20],
        [0.8, 11, 22],
      ]),
      ...plates(back, [
        [0.3, 12, 24],
        [0.58, 12, 22],
        [0.86, 11, 20],
      ]),
      ...plates(tail, [
        [0.12, 10, 18],
        [0.32, 9, 16],
        [0.52, 8, 13],
        [0.7, 7, 11],
      ]),
    ),
    px(
      'body',
      'body',
      4,
      { ...scaly, belly: { fill: 'second', depth: 0.34 } },
      el('base', -18, -112, 72, 42, -4),
      lw('M-60 -96Q-20 -84 30 -94', 0.6),
    ),
    px(
      'neck',
      'head',
      5,
      scaly,
      pa('base', tube(neck)),
      mk(pa('second', tube(nb.band))),
      ...nb.scutes.map((d) => lw(d, 0.6)),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([40, -100], [52, -58], [48, -14], true),
      ...leg([-40, -100], [-22, -64], [-44, -14], true),
    ),
    px(
      'frill',
      'earN',
      6,
      { surface: 'matte', role: 'feature' },
      pa('extra', 'M90 -214L48 -204L62 -222L36 -236L64 -240L52 -264L88 -246Z'),
      lw('M84 -226L58 -208', 0.6),
      lw('M84 -230L48 -234', 0.6),
      lw('M84 -236L62 -254', 0.6),
    ),
    px(
      'head',
      'head',
      7,
      { ...scaly, belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        'M72 -236C76 -256 106 -262 120 -248L148 -234C154 -228 152 -218 142 -216L106 -212C88 -212 72 -222 72 -236Z',
      ),
      lw('M150 -224Q126 -222 100 -226', 0.8),
      lw('M138 -236L144 -234', 0.7),
      lf('accent', 86, -248, 46, -276, 14, 8),
      sub(lf('accent', 98, -252, 66, -278, 13, 6), 0.45),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [100, -238],
      [118, -238],
    ],
    size: 23,
    iris: 'accent',
  },
  head: [100, -232],
  mouth: [140, -220],
  center: [-18, -112],
  motion: motion('sway', 'strike', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a row of gold triangular plates running from the frilled crest down the neck, back and tail',
  batch: 'P02',
  k: 0.8,
  dx: -4,
});

export default {
  provenance: provenance('content/families/crestwyrm/brief.ts', 'P02', 1),
  arts: growingStages([crestwyrm], ['ridgecoil', 18, 0.9495, 8, 0, 'm'], ['crestel', 0, 1, -2, 0, 'xs']),
} satisfies FormArtModule;
