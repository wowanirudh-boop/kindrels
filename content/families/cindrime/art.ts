import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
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

const family = 'cindrime';
/** Frosted pale-cyan skin, ember-orange belly, ice-white plates, red-hot glow at their roots. */
const palette = { base: '#A6D8E6', second: '#F08A36', accent: '#EEFBFF', extra: '#C2402E' };

/** A tall hexagonal ice plate standing on the spine at (x, y), `w` wide and `h` tall, with a facet seam. */
function plate(x: number, y: number, w: number, h: number, lean = 0): Prim[] {
  const hw = w / 2;
  const t = y - h;
  return [
    sub(
      po(
        'accent',
        x - hw,
        y,
        x - hw + lean * 0.3,
        y - h * 0.7,
        x + lean,
        t,
        x + hw + lean * 0.3,
        y - h * 0.7,
        x + hw,
        y,
        x,
        y + h * 0.18,
      ),
      0.5,
    ),
    lw(`M${x + lean * 0.9} ${t + 6}L${x} ${y - 8}`, 0.6),
    sub(
      po(
        'second',
        x - hw,
        y,
        x - hw + lean * 0.1,
        y - h * 0.34,
        x + hw + lean * 0.1,
        y - h * 0.34,
        x + hw,
        y,
        x,
        y + h * 0.18,
      ),
      0.4,
    ),
  ];
}

const tailPts: [number, number, number][] = [
  [-50, -58, 22],
  [-82, -46, 17],
  [-106, -40, 12],
  [-122, -50, 8],
  [-124, -70, 6],
];
const tb = tubeBelly(tailPts, 0.4, 2);

const leg = (hip: [number, number], knee: [number, number], ankle: [number, number], fill: 'base') =>
  limb({ hip, knee, ankle, thigh: 11, shin: 10, fill, foot: 'paw', toes: 4, footLen: 30 });

const cindrime = form({
  id: 'cindrime',
  family,
  plan: 'saurian',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([52, -54], [74, -60], [80, -12], 'base'),
      ...leg([-36, -52], [-58, -56], [-56, -12], 'base'),
    ),
    px(
      'tail',
      'tail1',
      2,
      { surface: 'glossy' },
      pa('base', tube(tailPts)),
      mk(pa('second', tube(tb.band))),
      ...tb.scutes.map((d) => lw(d, 0.6)),
    ),
    px(
      'crest',
      'crest',
      4.5,
      { role: 'hook', surface: 'glossy' },
      ...plate(-44, -82, 20, 26, -4),
      ...plate(-18, -88, 24, 36, -4),
      ...plate(10, -90, 26, 44, -2),
      ...plate(38, -86, 24, 36, 2),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.42 } },
      pa(
        'base',
        'M-62 -60C-60 -84 -20 -94 20 -92C56 -90 80 -80 82 -60C84 -36 56 -28 14 -28C-30 -28 -64 -36 -62 -60Z',
      ),
      mk(lf('second', -36, -62, -16, -66, 13, 3)),
      mk(lf('second', -2, -66, 18, -70, 14, 3)),
      mk(lf('second', 34, -66, 52, -68, 12, 3)),
      lw('M-50 -44Q-10 -36 40 -40', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([60, -46], [90, -52], [98, -10], 'base'),
      ...leg([-30, -44], [-62, -50], [-68, -10], 'base'),
    ),
    px(
      'head',
      'head',
      6,
      { belly: { fill: 'second', depth: 0.32 } },
      ca('base', 64, -64, 92, -82, 21, 19),
      el('base', 106, -86, 40, 19, -8),
      sub(el('base', 98, -102, 14, 12), 0.5),
      sub(el('base', 122, -104, 13, 11), 0.5),
      lw('M142 -88Q122 -74 92 -76', 0.9),
      lw('M72 -92Q80 -102 86 -104', 0.6),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [98, -104],
      [122, -106],
    ],
    size: 23,
    iris: 'extra',
  },
  head: [104, -90],
  mouth: [134, -84],
  center: [6, -60],
  motion: motion('breathe', 'lunge', 0.35, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a crest of hexagonal ice plates down the spine, each glowing orange at its root',
  batch: 'P02',
  k: 0.84,
  dx: -4,
});

export default {
  provenance: provenance('content/families/cindrime/brief.ts', 'P02', 1),
  arts: growingStages([cindrime], ['rimeflare', 0, 1, -2, -1, 'm'], ['frostcoal', 0, 1, -2, -4, 'xs']),
} satisfies FormArtModule;
