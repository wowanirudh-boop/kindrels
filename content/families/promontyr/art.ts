import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  form,
  lf,
  limb,
  ln,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'promontyr';
/** Slate-indigo hide and membranes, sandstone crag and plates, cyan Astra water, moss on the ledges. */
const palette = { base: '#5A5F8C', second: '#CDBFA4', accent: '#5CD0E4', extra: '#6E9A4C' };
const stone = { surface: 'stone' } as const;
type XY = [number, number];

/** A triangular sandstone spine plate as a sub-part: base (x0, y0)–(x1, y1), tip (tx, ty). */
const plate = (x0: number, y0: number, tx: number, ty: number, x1: number, y1: number) =>
  sub(po('second', x0, y0, tx, ty, x1, y1), 0.5);

/** A heavy dragon leg with a clawed foot. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number, toes: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.72,
    fill: 'base',
    foot: 'paw',
    footLen: t * 2.3,
    toes,
    claws: 'second',
  });

/**
 * A half-spread wing: the arm from shoulder to a raised wrist, membrane between finger bones
 * (sandstone, like veins of stone) with the trailing edge scalloped back to the flank.
 */
function wing(sh: XY, wr: XY, tips: XY[], flank: XY, near: boolean) {
  const P = (p: XY) => `${p[0]} ${p[1]}`;
  let d = `M${P(sh)}L${P(wr)}`;
  let prev: XY = wr;
  for (const t of [...tips, flank]) {
    const mx = (prev[0] + t[0]) / 2 + (sh[0] - (prev[0] + t[0]) / 2) * 0.25;
    const my = (prev[1] + t[1]) / 2 + (sh[1] - (prev[1] + t[1]) / 2) * 0.25;
    d += prev === wr ? `L${P(t)}` : `Q${Math.round(mx)} ${Math.round(my)} ${P(t)}`;
    prev = t;
  }
  const out = [pa('base', `${d}Z`)];
  for (const t of tips.slice(1)) out.push(lw(`M${P(wr)}L${P(t)}`, 1.2));
  out.push(ca('base', sh[0], sh[1], wr[0], wr[1], 15, 11));
  if (near) out.push(...claws('second', [[wr[0] + 4, wr[1] - 4]], 18, -30, -0.3));
  return out;
}

const promontyr = form({
  id: 'promontyr',
  family,
  plan: 'drake',
  cls: 'colossal',
  batch: 'P11',
  palette,
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      {},
      ...wing(
        [34, -118],
        [44, -238],
        [
          [0, -312],
          [-50, -300],
          [-96, -282],
        ],
        [-30, -130],
        false,
      ),
    ),
    // The headland: an irregular jagged peak that grows out of the spine, overhanging at the rear.
    px(
      'crag',
      'crest',
      2,
      { ...stone, role: 'hook' },
      po(
        'second',
        -112,
        -80,
        -118,
        -112,
        -108,
        -138,
        -122,
        -164,
        -110,
        -188,
        -124,
        -222,
        -102,
        -238,
        -82,
        -268,
        -68,
        -244,
        -54,
        -254,
        -44,
        -222,
        -30,
        -206,
        -26,
        -176,
        -12,
        -160,
        -6,
        -128,
        4,
        -112,
      ),
      sub(po('second', -102, -238, -82, -268, -68, -244, -76, -214, -96, -210), 0.45),
      sub(po('second', -44, -222, -30, -206, -26, -176, -42, -182), 0.45),
      lw('M-112 -136L-70 -142L-30 -136L-6 -140', 0.8),
      lw('M-110 -186L-74 -192L-40 -184', 0.8),
      sub(tuft('extra', [-108, -190], [-110, -206], 3, 26), 0.4),
      sub(tuft('extra', [-32, -206], [-28, -222], 3, 26), 0.4),
      // Water falling upwards: a ribbon curving up the rear cliff face, breaking into rising drops.
      pa(
        'accent',
        tube([
          [-112, -96, 7.5],
          [-124, -130, 8],
          [-116, -166, 8],
          [-128, -200, 8],
          [-120, -236, 7.5],
          [-128, -258, 7.5],
        ]),
      ),
      lf('accent', -146, -262, -152, -288, 16, 0),
      lf('accent', -126, -276, -126, -306, 16, 0),
      lf('accent', -106, -272, -100, -298, 15, 0),
    ),
    pc(
      'legsF',
      'legFF',
      3,
      ...leg([30, -88], [50, -52], [46, -16], 18, 1),
      ...leg([-92, -84], [-74, -48], [-94, -16], 20, 1),
    ),
    pc(
      'tail',
      'tail1',
      3,
      pa(
        'base',
        tube([
          [-96, -92, 26],
          [-124, -76, 19],
          [-142, -48, 13],
          [-136, -20, 10],
          [-112, -10, 8],
        ]),
      ),
      plate(-118, -90, -138, -100, -128, -76),
      plate(-136, -62, -152, -54, -140, -42),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.18 } },
      pa(
        'base',
        'M-116 -80C-120 -108 -90 -122 -50 -122C0 -124 52 -128 76 -104C92 -86 80 -60 54 -56L-80 -56C-102 -58 -114 -64 -116 -80Z',
      ),
      pa(
        'base',
        tube([
          [46, -104, 38],
          [86, -146, 30],
          [112, -186, 25],
          [126, -206, 23],
        ]),
      ),
      plate(70, -150, 70, -180, 88, -164),
      plate(92, -180, 94, -210, 108, -194),
      plate(20, -122, 28, -146, 42, -124),
      lw('M84 -104Q98 -120 108 -140', 0.7),
      lw('M106 -132Q118 -148 124 -166', 0.7),
    ),
    pc('legBN', 'legBN', 5, ...leg([-66, -86], [-40, -50], [-60, -16], 22, 2)),
    px(
      'wing',
      'wingN',
      6,
      { role: 'feature' },
      ...wing(
        [44, -112],
        [-14, -156],
        [
          [-84, -134],
          [-92, -92],
          [-62, -66],
        ],
        [16, -78],
        true,
      ),
    ),
    pc('legFN', 'legFN', 7, ...leg([62, -90], [88, -52], [80, -16], 20, 2)),
    px(
      'head',
      'head',
      8,
      { role: 'feature' },
      pa('second', 'M118 -226C104 -254 80 -268 50 -268C72 -256 88 -238 98 -214Z'),
      pa('second', 'M108 -222C96 -244 78 -254 58 -256C74 -244 84 -228 90 -210Z'),
      pa(
        'base',
        'M108 -212C116 -234 146 -240 168 -228L194 -208C198 -200 194 -194 186 -192L138 -186C118 -186 106 -196 108 -212Z',
      ),
      sub(po('base', 128, -190, 188, -194, 178, -170, 134, -166), 0.5),
      sub(po('second', 140, -191, 146, -180, 152, -191, 158, -180, 164, -192, 170, -181, 176, -193), 0.4),
      sub(po('second', 118, -224, 156, -238, 168, -224, 128, -214), 0.5),
      sub(po('second', 176, -218, 186, -240, 194, -210), 0.45),
      sub(po('second', 120, -194, 94, -186, 118, -176), 0.45),
      ln('M136 -186L186 -193'),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [144, -214],
      [164, -217],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [148, -208],
  mouth: [190, -192],
  center: [-30, -100],
  k: 0.68,
  dx: -10,
  motion: motion('breathe', 'swoop', 0.28, 0.025),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a jagged, overhanging sandstone peak growing out of the spine plates, with a ribbon of water falling upwards up its cliff into rising drops',
});

export default {
  provenance: provenance('content/families/promontyr/brief.ts', 'P11', 1),
  arts: growingStages([promontyr], ['bluffjaw', 18, 0.8863, 10, 0, 'm'], ['promlet', 2, 0.9457, 3, 0, 'xs']),
} satisfies FormArtModule;
