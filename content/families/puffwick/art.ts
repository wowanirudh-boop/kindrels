import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'puffwick';
/** Navy back, white face and chest, a gold bill with red lighthouse bands. */
const palette = { base: '#2D4C74', second: '#F7F3EA', accent: '#F6B92B', extra: '#E2482F' };
const down = { surface: 'fur' } as const;

/** A webbed foot: a fan of three toes from the ankle, with two toe seams. */
const foot = (x: number, y: number, w: number) => [
  sub(po('accent', x - 4, y - 9, x + w, y - 4, x + w - 3, y + 5, x - w * 0.35, y + 5), 0.5),
  lw(`M${x + 2} ${y - 5}L${x + w * 0.62} ${y + 3}`, 0.7),
  lw(`M${x + 2} ${y - 6}L${x + w * 0.85} ${y - 2}`, 0.7),
];

/** A folded wing: a covert leaf with primaries fanning past its tip, feather seams on top. */
const wing = (rx: number, ry: number, tx: number, ty: number, w: number) => {
  const a = (Math.atan2(ty - ry, tx - rx) * 180) / Math.PI;
  const len = Math.hypot(tx - rx, ty - ry);
  const mx = rx + (tx - rx) * 0.45;
  const my = ry + (ty - ry) * 0.45;
  return [
    lf('base', rx, ry, rx + (tx - rx) * 0.8, ry + (ty - ry) * 0.8, w, -6),
    ...feathers('base', [mx, my], a - 6, a + 10, 3, len * 0.62, w * 0.5),
    sub(lf('base', rx + 4, ry + 6, mx + (tx - rx) * 0.05, my + (ty - ry) * 0.05, w * 0.72, -4), 0.5),
  ];
};

const puffwick = form({
  id: 'puffwick',
  family,
  plan: 'avian',
  cls: 'xs',
  palette,
  pieces: [
    pc('feet', 'legFN', 1, ...foot(-34, -6, 40), ...foot(16, -6, 40)),
    pc('tail', 'tail1', 1, ...feathers('base', [-80, -94], 160, 200, 3, 40, 22)),
    px(
      'body',
      'body',
      2,
      down,
      pa(
        'base',
        'M-6 -214C50 -214 92 -170 92 -110C92 -50 50 -16 -6 -16C-66 -16 -102 -58 -100 -112C-98 -168 -60 -214 -6 -214Z',
      ),
      mk(el('second', 40, -96, 50, 72, -8)),
      mk(el('second', 40, -152, 40, 34)),
      ln('M70 -150Q86 -146 92 -134'),
    ),
    px('wing', 'wingN', 3, down, ...wing(-14, -136, -70, -50, 40)),
    px(
      'beak',
      'jaw',
      4,
      {
        surface: 'glossy',
        role: 'hook',
        marking: { kind: 'bands', fill: 'extra', n: 2, size: 0.2, angle: 8, area: [0.25, 0, 1, 1] },
      },
      pa('accent', 'M70 -170C106 -172 126 -140 122 -106C108 -98 88 -98 70 -104Z'),
      ln('M74 -128Q98 -122 120 -118'),
      lw('M78 -164Q74 -138 78 -108', 0.7),
      sub(el('accent', 72, -110, 8, 7), 0.45),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [30, -150],
      [54, -153],
    ],
    size: 30,
    iris: 'accent',
  },
  head: [20, -140],
  mouth: [118, -110],
  center: [-6, -112],
  motion: motion('bob', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'an oversized beak banded like a lighthouse',
  k: 0.98,
});

const beaconbill = form({
  id: 'beaconbill',
  family,
  plan: 'avian',
  cls: 'm',
  palette,
  pieces: [
    pc(
      'feet',
      'legFN',
      1,
      ca('accent', -26, -54, -30, -12, 8, 7),
      ca('accent', 14, -54, 18, -12, 8, 7),
      ...foot(-40, -6, 42),
      ...foot(6, -6, 42),
    ),
    pc('tail', 'tail1', 1, ...feathers('base', [-58, -58], 130, 160, 3, 50, 22)),
    px('body', 'body', 3, down, el('base', -6, -118, 60, 84, -8), mk(el('second', 28, -100, 36, 70, -8))),
    px('wing', 'wingN', 4, down, ...wing(-16, -150, -86, -36, 40)),
    px(
      'head',
      'head',
      5,
      down,
      ci('base', 10, -192, 46),
      mk(el('second', 34, -186, 30, 32)),
      lw('M38 -196Q30 -186 18 -184', 0.7),
    ),
    px(
      'beak',
      'jaw',
      6,
      {
        surface: 'glossy',
        role: 'hook',
        marking: { kind: 'bands', fill: 'extra', n: 3, size: 0.15, angle: 4, area: [0.25, 0, 0.95, 1] },
      },
      pa('accent', 'M46 -222C86 -228 114 -204 114 -168C98 -158 72 -156 50 -160Z'),
      ln('M54 -184Q80 -180 106 -176'),
      lw('M56 -216Q50 -190 56 -164', 0.7),
      sub(el('accent', 50, -164, 8, 7), 0.45),
    ),
    px(
      'lamp',
      'crest',
      7,
      { surface: 'gel', role: 'feature' },
      po('accent', 118, -216, 124, -194, 146, -186, 124, -178, 118, -156, 112, -178, 90, -186, 112, -194),
      sub(ci('second', 118, -186, 9), 0.4),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [22, -200],
      [42, -203],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [10, -190],
  mouth: [118, -166],
  center: [-6, -112],
  motion: motion('bob', 'swoop', 0.4, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a lighthouse-banded beak whose tip glows like a lamp',
  k: 0.95,
  dx: -12,
});

export default {
  provenance: provenance('content/families/puffwick/brief.ts', 'pilot-a-v3', 3),
  arts: growingStages([puffwick, beaconbill], ['puffflame', 4, 0.8694, -1, 0, 'm']),
} satisfies FormArtModule;
