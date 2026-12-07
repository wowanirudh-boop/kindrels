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
  muzzle,
  pa,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'dalafleece';
/** Cream fleece, fawn face and legs, a dusty-rose inner ear, dark nails and nose. */
const palette = { base: '#F3EEE4', second: '#B5804F', accent: '#D99088', extra: '#4A3A33' };
const fur = { surface: 'fur' } as const;
const r = Math.round;
type XY = [number, number];

/** A fleece mass: a back line, then long pointed locks hanging back along the belly line. */
function fleece(back: string, from: XY, to: XY, n: number, drop: number): string {
  let d = `M${to[0]} ${to[1]}${back}L${from[0]} ${from[1]}`;
  for (let i = 0; i < n; i++) {
    const a = i / n;
    const b = (i + 1) / n;
    const ax = from[0] + (to[0] - from[0]) * a;
    const ay = from[1] + (to[1] - from[1]) * a;
    const bx = from[0] + (to[0] - from[0]) * b;
    const by = from[1] + (to[1] - from[1]) * b;
    const dd = drop * (0.8 + 0.2 * Math.sin(Math.PI * (a + 0.5 / n)));
    d += `Q${r(ax + 1)} ${r(ay + dd * 0.8)} ${r((ax + bx) / 2 + 2)} ${r((ay + by) / 2 + dd)}Q${r(bx - 3)} ${r(by + dd * 0.4)} ${r(bx)} ${r(by)}`;
  }
  return `${d}Z`;
}

/** Lock seams: short wavy strands down the fleece. */
const locks = (pts: [number, number, number][]) =>
  pts.map(([x, y, l]) => lw(`M${x} ${y}Q${x - 5} ${y + l / 2} ${x + 1} ${y + l}`, 0.6));

/** A slender camelid leg on a padded two-toed foot with dark nails. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: 13,
    fill: 'second',
    foot: 'sole',
    footLen: 32,
    toes: 2,
    claws: 'extra',
  });

const dalafleece = form({
  id: 'dalafleece',
  family,
  plan: 'longneck',
  cls: 'xl',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([40, -102], [44, -58], [40, -14], 13),
      ...leg([-64, -102], [-74, -58], [-62, -14], 15),
    ),
    pc('tail', 'tail1', 2, sub(tuft('base', [-84, -136], [-108, -106], 3, 22), 0.45)),
    pc(
      'legs',
      'legFN',
      3,
      ...leg([58, -98], [64, -56], [62, -14], 14),
      ...leg([-46, -98], [-58, -56], [-44, -14], 16),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      pa(
        'base',
        fleece('C80 -136 56 -164 12 -166C-40 -168 -100 -158 -98 -114', [-94, -104], [74, -104], 7, 34),
      ),
      ...locks([
        [-60, -136, 24],
        [-28, -142, 26],
        [6, -140, 26],
        [-44, -108, 22],
        [-10, -112, 22],
        [26, -114, 22],
      ]),
    ),
    px(
      'neck',
      'head',
      6,
      fur,
      ca('base', 42, -126, 74, -214, 32, 22),
      sub(tuft('base', [66, -196], [84, -150], 4, 34), 0.45),
      sub(tuft('base', [56, -160], [80, -104], 5, 50), 0.45),
    ),
    px(
      'ruff',
      'body',
      5,
      { surface: 'fur', role: 'hook' },
      tuft('base', [50, -150], [74, -66], 6, 80),
      lw('M54 -128Q52 -104 58 -84', 0.6),
      lw('M72 -126Q74 -102 78 -80', 0.6),
      lw('M62 -196Q60 -180 64 -168', 0.6),
    ),
    px(
      'ears',
      'earN',
      7,
      { surface: 'fur', role: 'feature' },
      lf('second', 70, -232, 66, -272, 17, 9),
      lf('second', 82, -234, 96, -270, 17, -9),
      lw('M72 -240Q70 -254 70 -264', 0.6),
    ),
    px(
      'head',
      'head',
      8,
      fur,
      el('second', 88, -224, 26, 18, 18),
      sub(tuft('base', [74, -238], [70, -256], 3, 24), 0.45),
      ...muzzle('second', 106, -210, 13, 11, { nose: 'extra', rot: 24 }),
      lw('M116 -206L114 -198', 0.6),
      ln('M66 -214Q72 -206 82 -206'),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [84, -228],
      [98, -226],
    ],
    size: 22,
    iris: 'extra',
    lidFill: 'second',
  },
  head: [88, -224],
  mouth: [112, -204],
  center: [-10, -120],
  motion: motion('sway', 'strike', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a heavy cream ruff of long locks on her chest and neck, under a tall neck and banana ears',
  batch: 'p03',
  k: 0.86,
  dx: 4,
});

export default {
  provenance: provenance('content/families/dalafleece/brief.ts', 'p03', 1),
  arts: [dalafleece],
} satisfies FormArtModule;
