import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  earLeaf,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  motion,
  muzzle,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'ryefawn';
/** Leaf green, cream belly and muzzle, golden grain, dark green hooves, dapples and leaf blades. */
const palette = { base: '#8DBF5A', second: '#F2E8C4', accent: '#D9A53A', extra: '#4E6B33' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];
const r = Math.round;

const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number, haunch = true) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'hoof', footFill: 'extra', haunch });

/** A grain ear: a slim golden spike from (x, y) to (tx, ty), a kernel chevron and two awns past the tip. */
const grain = (x: number, y: number, tx: number, ty: number, w: number, bend = 0) => {
  const L = Math.hypot(tx - x, ty - y);
  const ux = (tx - x) / L;
  const uy = (ty - y) / L;
  const at = (t: number, o: number) => `${r(x + (tx - x) * t - uy * o)} ${r(y + (ty - y) * t + ux * o)}`;
  return [
    sub(lf('accent', x, y, tx, ty, w, bend), 0.5),
    lw(`M${at(0.45, w * 0.4)}L${at(0.6, 0)}L${at(0.45, -w * 0.4)}`, 0.6),
    lw(`M${at(0.9, w * 0.2)}L${r(tx + ux * 16 - uy * 9)} ${r(ty + uy * 16 + ux * 9)}`, 0.6),
    lw(`M${at(0.9, -w * 0.2)}L${r(tx + ux * 18 + uy * 6)} ${r(ty + uy * 18 - ux * 6)}`, 0.6),
  ];
};

const ryefawn = form({
  id: 'ryefawn',
  family,
  plan: 'longneck',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([34, -104], [40, -60], [38, -16], 11, 8),
      ...leg([-60, -104], [-72, -62], [-62, -16], 13, 8),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -80, -124, -100, -96, 14, -4),
      sub(tuft('accent', [-96, -104], [-108, -82], 3, 16), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      {
        ...fur,
        belly: { fill: 'second', depth: 0.32 },
        marking: { kind: 'dapples', fill: 'extra', n: 4, size: 0.12, seed: 3, area: [0.1, 0, 0.7, 0.55] },
      },
      el('base', -16, -120, 70, 36, -4),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([46, -110], [52, -62], [50, -16], 12, 9),
      ...leg([-44, -110], [-54, -62], [-44, -16], 15, 9),
    ),
    px(
      'mane',
      'crest',
      5,
      { surface: 'glossy', role: 'hook' },
      lf('extra', 30, -150, -4, -168, 14, 6),
      ...grain(28, -150, -6, -186, 17, -4),
      ...grain(38, -172, 8, -214, 17, -4),
    ),
    px('neck', 'head', 6, fur, ca('base', 32, -122, 56, -180, 22, 16), ln('M44 -130Q56 -152 64 -170')),
    pc('earF', 'earN', 6, ...earLeaf('base', 'second', [62, -212], [22, -232], 24, -6)),
    px(
      'head',
      'head',
      7,
      fur,
      el('base', 80, -198, 34, 24, 22),
      ...muzzle('second', 104, -180, 17, 13, { nose: 'extra', rot: 30 }),
      ...earLeaf('base', 'second', [68, -216], [40, -256], 28, 6),
      ...grain(50, -194, 28, -232, 17, -4),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [82, -206],
      [97, -202],
    ],
    size: 22,
  },
  head: [80, -198],
  mouth: [112, -174],
  center: [-16, -120],
  motion: motion('sway', 'strike', 0.4, 0.03),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'three golden grain ears sprouting along a short neck',
  k: 0.92,
  dx: -2,
});

/** Grain ears along the back edge of a neck from (x0, y0) to (x1, y1), at the given fractions. */
const mane = (x0: number, y0: number, x1: number, y1: number, at: number[]) => {
  const L = Math.hypot(x1 - x0, y1 - y0);
  const dx = (x1 - x0) / L;
  const dy = (y1 - y0) / L;
  return at.flatMap((t) => {
    const px = x0 + (x1 - x0) * t + dy * 16;
    const py = y0 + (y1 - y0) * t - dx * 16;
    return grain(r(px), r(py), r(px + dy * 40 - dx * 16), r(py - dx * 40 - dy * 16), 22, -4);
  });
};

const ryeloft = form({
  id: 'ryeloft',
  family,
  plan: 'longneck',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([24, -150], [28, -84], [26, -18], 16, 10.5),
      ...leg([-62, -146], [-76, -86], [-66, -18], 19, 10.5),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -76, -162, -100, -98, 18, -6),
      sub(tuft('accent', [-98, -112], [-100, -62], 4, 30), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      {
        ...fur,
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'dapples', fill: 'extra', n: 4, size: 0.12, seed: 5, area: [0.05, 0, 0.75, 0.55] },
      },
      el('base', -14, -156, 74, 44, -14),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([38, -154], [44, -86], [44, -18], 17, 11),
      ...leg([-46, -150], [-60, -88], [-48, -18], 21, 11),
    ),
    px(
      'mane',
      'crest',
      5,
      { surface: 'glossy', role: 'hook' },
      ...mane(26, -166, 82, -270, [0.08, 0.3, 0.52, 0.74, 0.94]),
    ),
    px('neck', 'head', 6, fur, ca('base', 30, -166, 84, -270, 28, 17), ln('M46 -176Q70 -220 86 -256')),
    px(
      'horns',
      'earN',
      6,
      { role: 'feature' },
      ca('base', 98, -296, 100, -318, 7.5, 7.5),
      ca('base', 112, -294, 120, -314, 7.5, 7.5),
      sub(tuft('extra', [99, -312], [96, -336], 3, 22), 0.45),
      sub(tuft('extra', [119, -308], [126, -330], 3, 22), 0.45),
    ),
    pc('earF', 'earN', 6, ...earLeaf('base', 'second', [92, -290], [52, -300], 26, -6)),
    px(
      'head',
      'head',
      7,
      fur,
      el('base', 108, -280, 36, 23, 14),
      ...muzzle('second', 134, -266, 19, 15, { rot: 22 }),
      sub(el('extra', 147, -273, 10, 7.5), 0.4),
      ...earLeaf('base', 'second', [92, -296], [64, -326], 30, 6),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [110, -288],
      [126, -285],
    ],
    size: 26,
  },
  head: [108, -280],
  mouth: [144, -258],
  center: [-18, -152],
  motion: motion('sway', 'strike', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a full mane of golden grain ears running up a long neck',
  k: 0.71,
  dx: -12,
});

export default {
  provenance: provenance('content/families/ryefawn/brief.ts', 'P12', 1),
  arts: growingStages([ryefawn, ryeloft], ['ryebuck', 2, 0.9674, -4, 0, 'm']),
} satisfies FormArtModule;
