import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import type { PieceOpts } from '../../art/plans/kit';
import {
  ca,
  ci,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  mk,
  motion,
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'boilcalf';
/** Slate-violet hide, clay mud, ember orange, ash-grey horn. */
const palette = { base: '#4A4250', second: '#B88A7C', accent: '#FF8A2A', extra: '#9A8C9C' };
const fur = { surface: 'fur' } as const;
const horny = (n: number, size = 0.22): PieceOpts => ({
  surface: 'glossy',
  role: 'hook',
  marking: { kind: 'bands', fill: 'accent', n, size, angle: 70, area: [0.15, 0, 1, 1] },
});

type XY = [number, number];
/** A leg with a hoof and a clay-mud sock caked over the lower shin. */
const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, sock = true) => {
  const out = limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'hoof', footFill: 'extra' });
  if (sock) {
    const sy = knee[1] + (ankle[1] - knee[1]) * 0.45;
    const sx = knee[0] + (ankle[0] - knee[0]) * 0.45;
    out.splice(1, 0, sub(ca('second', sx, sy, ankle[0], ankle[1] - 2, shin + 2, shin + 1), 0.5));
  }
  return out;
};

const boilcalf = form({
  id: 'boilcalf',
  family,
  batch: 'P01',
  plan: 'ungulate',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'hornF',
      'earF',
      0,
      horny(1, 0.3),
      pa('extra', 'M78 -174C92 -178 100 -192 96 -210C108 -196 108 -174 88 -162Z'),
    ),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([20, -96], [22, -56], [20, -18], 14, 10, false),
      ...leg([-70, -100], [-82, -58], [-72, -18], 16, 10, false),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -74, -124, -98, -82, 8, 6),
      sub(tuft('accent', [-98, -88], [-106, -62], 3, 18), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.26 } },
      el('base', -18, -112, 62, 38, -6),
      ci('base', 24, -116, 34),
      ca('base', 28, -118, 56, -146, 28, 22),
      lw('M10 -90Q22 -100 18 -122', 0.7),
      lw('M-56 -96Q-48 -114 -58 -130', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([36, -96], [40, -56], [38, -18], 15, 11),
      ...leg([-50, -100], [-62, -58], [-52, -18], 18, 11),
    ),
    pc('ear', 'earN', 5, lf('base', 58, -160, 28, -148, 22, 4), mk(lf('second', 52, -158, 34, -151, 12, 3))),
    px(
      'head',
      'head',
      6,
      fur,
      ca('base', 62, -160, 84, -136, 27, 21),
      ...muzzle('second', 94, -128, 19, 16, { nose: 'base', rot: 26 }),
      lw('M60 -138Q68 -130 80 -130', 0.7),
    ),
    px(
      'horn',
      'crest',
      7,
      horny(1),
      pa('extra', 'M60 -168C42 -168 28 -180 28 -204C40 -190 52 -186 72 -182Z'),
      sub(el('extra', 66, -176, 11, 9), 0.5),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [72, -162],
      [88, -158],
    ],
    size: 21,
    iris: 'accent',
  },
  head: [74, -154],
  mouth: [104, -120],
  center: [-14, -110],
  motion: motion('breathe', 'lunge', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'two short ember-banded horns curving out and back from a broad calf head',
});

const boilhorn = form({
  id: 'boilhorn',
  family,
  batch: 'P01',
  plan: 'ungulate',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    px(
      'hornF',
      'earF',
      0,
      horny(2),
      pa('extra', 'M96 -150C116 -150 128 -170 120 -204C134 -182 138 -150 108 -132Z'),
    ),
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([26, -96], [30, -52], [28, -18], 18, 13, false),
      ...leg([-80, -100], [-94, -56], [-82, -18], 20, 13, false),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -96, -128, -116, -76, 8, 6),
      sub(tuft('accent', [-116, -82], [-122, -54], 3, 20), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { ...fur, belly: { fill: 'second', depth: 0.24 } },
      el('base', -18, -118, 86, 50, -4),
      ci('base', 30, -128, 50),
      lw('M-70 -98Q-60 -122 -72 -146', 0.7),
    ),
    px(
      'mud',
      'body',
      4,
      { surface: 'stone', role: 'feature' },
      pa(
        'second',
        'M-96 -132C-88 -164 -48 -176 -8 -166L-12 -148L-22 -154L-28 -136L-40 -148L-50 -128L-60 -144L-74 -130L-84 -138Z',
      ),
      mk(pa('accent', 'M-64 -162L-46 -148L-54 -144L-44 -130L-66 -144L-72 -154Z')),
      lw('M-26 -170L-22 -156L-14 -154', 0.6),
      lw('M-86 -150L-74 -146', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([46, -96], [52, -54], [48, -18], 19, 14),
      ...leg([-56, -100], [-70, -56], [-58, -18], 22, 14),
    ),
    pc('ear', 'earN', 6, lf('base', 82, -142, 50, -134, 22, 4), mk(lf('second', 76, -140, 56, -136, 12, 3))),
    px(
      'head',
      'head',
      7,
      fur,
      ca('base', 84, -136, 108, -92, 32, 26),
      ...muzzle('second', 116, -80, 21, 18, { nose: 'base', rot: 36 }),
      lw('M80 -104Q88 -94 100 -94', 0.7),
      ln('M86 -158Q98 -162 108 -154'),
    ),
    px(
      'horn',
      'crest',
      8,
      horny(3),
      pa(
        'extra',
        'M88 -146C50 -140 6 -148 -6 -184C-10 -198 -6 -208 4 -218C12 -198 16 -182 32 -172C52 -162 72 -166 92 -168Z',
      ),
      sub(el('extra', 86, -156, 14, 12), 0.5),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [96, -136],
      [112, -132],
    ],
    size: 22,
    iris: 'accent',
    lid: 0.2,
  },
  head: [98, -128],
  mouth: [124, -70],
  center: [-18, -118],
  motion: motion('breathe', 'lunge', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a huge crescent of ember-banded horns swept back over a low, mud-plated bull',
  k: 0.86,
  dx: -4,
});

export default {
  provenance: provenance('content/families/boilcalf/brief.ts', 'P01', 1),
  arts: growingStages([boilcalf, boilhorn], ['boilbuck', 18, 0.9719, 7, 0, 'm']),
} satisfies FormArtModule;
