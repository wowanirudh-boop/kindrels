import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  lf,
  claws,
  form,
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
} from '../../art/plans/kit';

const family = 'promontyr';
/** Slate-indigo hide, sandstone crag and plates, cyan Astra water, dark indigo membranes. */
const palette = { base: '#5A5F8C', second: '#CDBFA4', accent: '#5CD0E4', extra: '#363A62' };
const stone = { surface: 'stone' } as const;

/** A triangular sandstone spine plate as a sub-part: base (x0, y0)–(x1, y1), tip (tx, ty). */
const plate = (x0: number, y0: number, tx: number, ty: number, x1: number, y1: number) =>
  sub(po('second', x0, y0, tx, ty, x1, y1), 0.5);

/** A heavy clawed dragon leg (far legs get no toe seams). */
const leg = (hip: [number, number], knee: [number, number], ankle: [number, number], t: number, near = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: Math.max(8.5, t * 0.66),
    fill: 'base',
    foot: 'paw',
    footLen: t * 2,
    toes: near ? 3 : 1,
    ...(near ? { claws: 'second' as const } : {}),
  });

const promontyr = form({
  id: 'promontyr',
  family,
  plan: 'drake',
  cls: 'colossal',
  batch: 'P11',
  palette,
  pieces: [
    // The headland: the back ramps up from the shoulders in strata to a cliff lip over the hips.
    px(
      'crag',
      'crest',
      1,
      { ...stone, role: 'hook' },
      po('second', 44, -92, 50, -116, 34, -122, 30, -140, 10, -146, 4, -168, -18, -172, -24, -196, -46, -200, -50, -222, -70, -232, -88, -228, -92, -210, -86, -196, -98, -180, -94, -150, -104, -128, -108, -110),
      sub(po('second', 30, -140, 10, -146, 8, -124, 28, -122), 0.45),
      sub(po('second', -24, -196, -46, -200, -44, -176, -22, -172), 0.45),
      sub(po('second', -70, -232, -88, -228, -92, -210, -86, -196, -66, -200), 0.45),
      lw('M42 -114L2 -112L-48 -118L-102 -124', 0.8),
      lw('M6 -146L-38 -150L-96 -152', 0.8),
      lw('M-20 -172L-94 -176', 0.8),
      lw('M-48 -198L-84 -198', 0.7),
      // The up-falling waterfall: a stream rising from the ledge past the lip into a spray.
      pa('accent', 'M-100 -140C-98 -180 -108 -210 -104 -236L-118 -250L-101 -247L-98 -272L-91 -247L-76 -254L-90 -236C-92 -210 -82 -180 -86 -140Q-93 -134 -100 -140Z'),
      lw('M-93 -148C-92 -180 -99 -210 -97 -236', 0.6),
    ),
    pc('legsF', 'legFF', 2, ...leg([14, -90], [26, -52], [20, -16], 16, false), ...leg([-84, -88], [-66, -50], [-78, -16], 18, false)),
    pc(
      'tail',
      'tail1',
      3,
      pa('base', tube([[-84, -96, 26], [-104, -78, 19], [-114, -50, 13], [-106, -24, 9], [-86, -12, 7]])),
      plate(-104, -94, -124, -96, -112, -78),
      plate(-112, -66, -128, -56, -116, -44),
      sub(po('second', -90, -20, -78, -30, -62, -14, -78, -2, -92, -6), 0.5),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.24 } },
      pa('base', 'M-96 -84C-104 -112 -70 -124 -30 -124C10 -124 46 -124 60 -104C72 -86 62 -66 40 -62L-60 -62C-84 -62 -94 -70 -96 -84Z'),
      pa('base', tube([[28, -100, 32], [60, -136, 26], [84, -172, 22], [100, -196, 20]])),
      plate(52, -146, 52, -172, 68, -158),
      plate(70, -174, 70, -200, 84, -186),
      lw('M64 -102Q76 -116 84 -134', 0.7),
      lw('M84 -128Q96 -142 102 -160', 0.7),
    ),
    pc('legBN', 'legBN', 5, ...leg([-60, -88], [-40, -50], [-54, -16], 19)),
    px(
      'wing',
      'wingN',
      6,
      { role: 'feature' },
      pa('extra', 'M30 -112L-50 -124L-62 -72Q-30 -80 2 -84Z'),
      sub(lf('extra', -48, -122, -108, -80, 34, -4), 0.45),
      sub(lf('extra', -40, -120, -88, -58, 34, -4), 0.45),
      sub(lf('extra', -24, -116, -58, -58, 30, -4), 0.45),
      lw('M-48 -120L-100 -84', 0.8),
      lw('M-42 -118L-84 -64', 0.8),
      lw('M-26 -114L-56 -64', 0.8),
      ca('base', 30, -112, -50, -124, 14, 10),
      ...claws('second', [[-52, -130]], 18, -130, -0.3),
    ),
    pc('legFN', 'legFN', 7, ...leg([38, -90], [52, -52], [46, -16], 17)),
    px(
      'head',
      'head',
      8,
      { role: 'feature' },
      pa('second', 'M96 -222C84 -246 64 -258 42 -258C60 -248 72 -232 80 -212Z'),
      pa('second', 'M110 -228C98 -258 74 -274 46 -276C68 -262 84 -244 92 -216Z'),
      pa('base', 'M86 -214C94 -234 122 -240 142 -228L166 -208C170 -200 166 -194 158 -192L114 -184C96 -184 84 -196 86 -214Z'),
      sub(po('base', 110, -186, 160, -192, 152, -174, 116, -172), 0.5),
      sub(po('second', 96, -224, 132, -236, 142, -222, 106, -214), 0.5),
      sub(po('second', 150, -218, 158, -238, 166, -210), 0.45),
      sub(po('second', 92, -198, 68, -190, 90, -180), 0.45),
      sub(po('second', 144, -190, 152, -191, 148, -178), 0.4),
      ln('M116 -185L158 -192'),
      lw('M72 -266Q80 -260 80 -252', 0.7),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [120, -212],
      [140, -215],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [124, -206],
  mouth: [162, -190],
  center: [-20, -100],
  k: 0.78,
  dx: -20,
  motion: motion('breathe', 'swoop', 0.28, 0.025),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a stepped sandstone crag rising out of the spine plates, a thread of water falling upwards from its peak',
});

export default {
  provenance: provenance('content/families/promontyr/brief.ts', 'P11', 1),
  arts: [promontyr],
} satisfies FormArtModule;
