import type { FormArtModule } from '../../../src/contracts/art';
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
      ...grain(50, -194, 22, -240, 17, -4),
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
      ...leg([40, -144], [44, -82], [42, -18], 15, 11),
      ...leg([-60, -144], [-74, -84], [-62, -18], 19, 11),
    ),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -86, -168, -110, -126, 16, -4),
      sub(tuft('accent', [-104, -136], [-116, -106], 3, 20), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      {
        ...fur,
        belly: { fill: 'second', depth: 0.3 },
        marking: { kind: 'dapples', fill: 'extra', n: 4, size: 0.11, seed: 5, area: [0.05, 0, 0.75, 0.55] },
      },
      el('base', -10, -160, 82, 46, -12),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([54, -146], [62, -84], [60, -18], 16, 12),
      ...leg([-42, -146], [-56, -86], [-42, -18], 21, 12),
    ),
    px(
      'mane',
      'crest',
      5,
      { surface: 'glossy', role: 'hook' },
      lf('extra', 30, -198, -6, -214, 16, 6),
      ...grain(32, -196, -2, -232, 18, -4),
      ...grain(40, -224, 6, -262, 18, -4),
      ...grain(48, -252, 16, -290, 18, -4),
    ),
    px('neck', 'head', 6, fur, ca('base', 46, -170, 70, -276, 26, 17), ln('M60 -186Q72 -230 78 -262')),
    px(
      'horns',
      'earN',
      6,
      { role: 'feature' },
      ca('base', 86, -298, 84, -314, 7, 7),
      sub(tuft('extra', [84, -310], [84, -324], 3, 20), 0.45),
    ),
    pc('earF', 'earN', 6, ...earLeaf('base', 'second', [74, -292], [32, -306], 26, -6)),
    px(
      'head',
      'head',
      7,
      fur,
      el('base', 94, -282, 38, 25, 18),
      ...muzzle('second', 120, -266, 22, 21, { nose: 'extra', rot: 26 }),
      ...earLeaf('base', 'second', [80, -298], [48, -330], 30, 6),
      ...grain(62, -282, 32, -316, 18, -4),
    ),
  ],
  eyes: {
    style: 'oval',
    at: [
      [96, -290],
      [112, -287],
    ],
    size: 26,
  },
  head: [94, -282],
  mouth: [130, -258],
  center: [-10, -160],
  motion: motion('sway', 'strike', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a full mane of golden grain ears running up a long neck',
  k: 0.72,
  dx: -6,
});

export default {
  provenance: provenance('content/families/ryefawn/brief.ts', 'P12', 1),
  arts: [ryefawn, ryeloft],
} satisfies FormArtModule;
