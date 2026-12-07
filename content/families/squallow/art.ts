import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
  form,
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
  tube,
} from '../../art/plans/kit';

const family = 'squallow';
/** Slate-blue storm back, cloud-white breast, sky-cyan rain, rust throat. */
const palette = { base: '#3E5C8A', second: '#F4F1EA', accent: '#86D4F2', extra: '#C2552E' };
const plume = { surface: 'glossy' } as const;

/** A falling rain drop: round below, pointed towards the streamer above it. */
const drop = (x: number, y: number, r: number, ax = 0.6) =>
  sub(
    pa(
      'accent',
      `M${x + r * ax * 1.6} ${y - r * 2.2}C${x + r * 1.1} ${y - r * 0.8} ${x + r} ${y + r} ${x} ${y + r}C${x - r} ${y + r} ${x - r * 1.05} ${y - r * 0.2} ${x + r * ax * 1.6} ${y - r * 2.2}Z`,
    ),
    0.45,
  );

const squallow = form({
  id: 'squallow',
  family,
  plan: 'avian',
  cls: 'l',
  palette,
  pieces: [
    // Far wing: a tall swept crescent raised behind the body.
    px(
      'wingF',
      'wingF',
      0,
      plume,
      pa('base', 'M20 -330C10 -420 -30 -480 -100 -520C-80 -450 -80 -390 -60 -310Z'),
      sub(lf('base', -30, -330, -92, -480, 40, 6), 0.45),
      sub(lf('base', -50, -400, -112, -528, 32, 6), 0.45),
    ),
    // Hook: the forked tail, two long rain-sheet streamers ending in falling drops.
    px(
      'tail',
      'tail1',
      1,
      { surface: 'glossy', role: 'hook' },
      ...feathers('base', [-50, -150], 160, 196, 3, 80, 34),
      pa(
        'base',
        tube([
          [-56, -160, 26],
          [-130, -176, 22],
          [-210, -160, 18],
          [-270, -120, 14],
          [-296, -80, 12],
        ]),
      ),
      pa(
        'base',
        tube([
          [-50, -130, 26],
          [-100, -96, 22],
          [-140, -56, 18],
          [-160, -18, 13],
        ]),
      ),
      sub(
        pa(
          'accent',
          tube([
            [-100, -170, 11],
            [-170, -170, 10],
            [-240, -140, 10],
            [-280, -96, 9],
          ]),
        ),
        0.4,
      ),
      sub(
        pa(
          'accent',
          tube([
            [-86, -110, 11],
            [-122, -74, 10],
            [-150, -26, 9],
          ]),
        ),
        0.4,
      ),
      pa(
        'base',
        tube([
          [-70, -146, 18],
          [-150, -128, 14],
          [-210, -94, 12],
        ]),
      ),
      drop(-222, -66, 18, 0.3),
      drop(-300, -36, 24, 0.2),
      drop(-176, -24, 22, 0.35),
    ),
    pc(
      'feet',
      'legFN',
      1,
      ca('base', 14, -130, 24, -90, 14, 12),
      ca('base', 50, -136, 64, -98, 14, 12),
      ...claws(
        'second',
        [
          [24, -88],
          [64, -96],
        ],
        22,
        70,
        0.3,
      ),
    ),
    // Upright, deep-chested body with a cloud-white breast.
    px(
      'body',
      'body',
      2,
      { surface: 'glossy' },
      el('base', 4, -232, 88, 128, 26),
      mk(
        pa(
          'second',
          'M64 -356Q30 -336 46 -304Q10 -292 26 -258Q-10 -246 6 -212Q-28 -198 -12 -166Q-44 -150 -28 -116L140 -116L140 -356Z',
        ),
      ),
      lw('M44 -160Q56 -148 70 -160', 0.6),
      lw('M70 -204Q82 -192 96 -204', 0.6),
      lw('M34 -196Q46 -184 60 -196', 0.6),
      lw('M84 -250Q96 -238 108 -252', 0.6),
    ),
    // Head: slate cap, rust forehead and throat, a short wide beak.
    px(
      'head',
      'head',
      3,
      { surface: 'glossy' },
      ci('base', 92, -350, 66),
      mk(el('extra', 112, -306, 56, 34, -16)),
      mk(el('extra', 146, -376, 22, 24, 20)),
      sub(po('base', 142, -366, 204, -346, 146, -328), 0.5),
      lw('M152 -346L196 -346', 0.8),
    ),
    // Near wing: a swept sickle crescent with layered feathers along its trailing edge.
    px(
      'wing',
      'wingN',
      4,
      { surface: 'glossy', role: 'feature' },
      pa(
        'base',
        'M26 -330C-20 -420 -120 -480 -270 -494C-200 -456 -160 -410 -140 -356C-118 -304 -64 -276 -6 -262Z',
      ),
      sub(lf('base', -20, -290, -170, -396, 52, 8), 0.45),
      sub(lf('base', -80, -330, -232, -452, 44, 8), 0.45),
      sub(lf('base', -150, -400, -292, -496, 34, 6), 0.45),
      sub(pa('base', 'M20 -328C-6 -380 -60 -420 -124 -440C-90 -400 -60 -350 -16 -306Z'), 0.5),
      sub(lf('base', 6, -300, -90, -360, 40, 6), 0.45),
      lw('M-40 -300Q-60 -330 -70 -370', 0.6),
      lw('M-6 -316Q-80 -410 -246 -482', 0.7),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [106, -362],
      [134, -364],
    ],
    size: 40,
    iris: 'accent',
  },
  head: [92, -350],
  mouth: [196, -346],
  center: [4, -232],
  motion: motion('hover', 'swoop', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a forked tail of long rain-sheet streamers ending in falling drops',
  k: 0.45,
  dx: 16,
  batch: 'P13',
});

export default {
  provenance: provenance('content/families/squallow/brief.ts', 'P13', 1),
  arts: [squallow],
} satisfies FormArtModule;
