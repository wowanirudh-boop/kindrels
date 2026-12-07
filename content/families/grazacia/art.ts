import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'grazacia';
/** Sage hide, cream muzzle and belly, ochre bark (patches, horns, hooves), acacia-yellow blossom. */
const palette = { base: '#7E9A52', second: '#F1E6C4', accent: '#8C7A3E', extra: '#F4C83A' };
const hide = { kind: 'dapples', fill: 'accent', n: 8, size: 0.1, seed: 3 } as const;

/** A long bark-ridged leg on a dark hoof. */
const leg = (hip: [number, number], knee: [number, number], ankle: [number, number], t: number, sh: number) =>
  limb({ hip, knee, ankle, thigh: t, shin: sh, fill: 'base', foot: 'hoof', footFill: 'accent' });

/** Bark ridges: short curved seams across a limb or the neck. */
const ridges = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) => lw(`M${x - r} ${y - 2}Q${x} ${y + 4} ${x + r} ${y - 2}`, 0.7));

/** A flat-topped acacia tier: a gently lobed top, a scalloped leafy underside. */
function canopy(x0: number, x1: number, top: number, bot: number, n: number): string {
  const step = (x1 - x0) / n;
  let d = `M${x0} ${bot - 8}C${x0} ${top + 4} ${x0 + 10} ${top} ${x0 + 30} ${top}`;
  for (let i = 1; i < 4; i++)
    d += `Q${x0 + 30 + ((x1 - x0 - 60) * (i - 0.5)) / 3} ${top - 5} ${x0 + 30 + ((x1 - x0 - 60) * i) / 3} ${top}`;
  d += `C${x1 - 10} ${top} ${x1} ${top + 4} ${x1} ${bot - 8}`;
  for (let i = n - 1; i >= 0; i--) d += `Q${x0 + step * (i + 0.5)} ${bot + 10} ${x0 + step * i} ${bot - 6}`;
  return `${d}Z`;
}

const neck: [number, number, number][] = [
  [20, -196, 40],
  [62, -242, 29],
  [100, -270, 24],
  [132, -282, 22],
];

const grazacia = form({
  id: 'grazacia',
  family,
  plan: 'longneck',
  cls: 'xl',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([14, -170], [10, -96], [18, -20], 13, 13),
      ...leg([-96, -164], [-86, -96], [-100, -20], 16, 13),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -96, -196, -112, -130, 12, 10),
      sub(tuft('accent', [-112, -138], [-116, -100], 3, 24), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.3 }, marking: hide },
      el('base', -28, -186, 88, 62, -10),
      pa('base', tube(neck)),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([40, -170], [44, -96], [44, -20], 13, 13),
      ...leg([-70, -166], [-56, -96], [-72, -20], 17, 13),
      ...ridges([
        [44, -130, 9],
        [44, -64, 8],
        [-58, -130, 10],
        [-64, -60, 8],
      ]),
    ),
    pc(
      'ear',
      'earN',
      5,
      lf('base', 132, -290, 96, -302, 28, -4),
      sub(lf('second', 128, -291, 102, -300, 18, -3), 0.4),
    ),
    px(
      'head',
      'head',
      6,
      {},
      el('base', 158, -270, 48, 26, 26),
      sub(el('second', 184, -248, 24, 15, 44), 0.5),
      ln('M194 -236Q182 -230 172 -240'),
      ...ridges([
        [56, -238, 16],
        [78, -272, 13],
        [36, -208, 18],
      ]),
    ),
    px(
      'crown',
      'crest',
      5,
      {
        role: 'hook',
        marking: { kind: 'spots', fill: 'extra', n: 11, size: 0.1, seed: 5, area: [0.04, 0, 0.96, 0.55] },
      },
      ca('accent', 154, -290, 150, -384, 12, 11),
      ca('accent', 146, -292, 122, -352, 13, 11),
      ca('accent', 132, -328, 94, -354, 11, 10),
      ca('accent', 164, -290, 188, -352, 13, 11),
      ca('accent', 178, -326, 216, -352, 11, 10),
      pa('base', canopy(70, 226, -408, -382, 6)),
      pa('base', canopy(12, 256, -370, -340, 11)),
      ln('M38 -362Q140 -356 240 -364'),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [150, -282],
      [178, -272],
    ],
    size: 32,
    iris: 'extra',
  },
  head: [158, -270],
  mouth: [194, -238],
  center: [-30, -184],
  motion: motion('sway', 'strike', 0.25, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a wide flat-topped acacia canopy in yellow bloom, carried on branching ossicone horns',
  k: 0.58,
  dx: -38,
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/grazacia/brief.ts', 'P05', 1),
  arts: [grazacia],
} satisfies FormArtModule;
