import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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

/** The normal-type cue: a pale rosette of curled locks on the flank, six short curls in a ring. */
const rosette = (cx: number, cy: number, rad: number) =>
  [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (i * Math.PI) / 3;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    const t = a + Math.PI / 2;
    return lw(
      `M${r(x - Math.cos(t) * 8)} ${r(y - Math.sin(t) * 8)}Q${r(x + Math.cos(a) * 6)} ${r(y + Math.sin(a) * 6)} ${r(x + Math.cos(t) * 8)} ${r(y + Math.sin(t) * 8)}`,
      0.6,
    );
  });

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
      ...leg([40, -122], [44, -68], [40, -14], 13),
      ...leg([-58, -122], [-68, -68], [-56, -14], 15),
    ),
    pc('tail', 'tail1', 2, sub(tuft('base', [-78, -156], [-104, -122], 3, 22), 0.45)),
    pc(
      'legs',
      'legFN',
      3,
      ...leg([58, -118], [64, -66], [62, -14], 14),
      ...leg([-40, -118], [-52, -66], [-38, -14], 16),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      pa(
        'base',
        fleece('C78 -156 56 -184 12 -186C-36 -188 -94 -178 -92 -134', [-88, -124], [72, -124], 6, 32),
      ),
      ...locks([
        [-60, -160, 24],
        [-58, -130, 22],
        [30, -160, 24],
        [26, -132, 22],
      ]),
      ...rosette(-16, -150, 20),
    ),
    px(
      'train',
      'body',
      5,
      { surface: 'fur', role: 'hook' },
      tuft('base', [48, -176], [72, -26], 5, 86),
      sub(tuft('base', [58, -136], [86, -20], 4, 60), 0.45),
      lw('M52 -120Q48 -90 54 -60', 0.6),
      lw('M90 -92Q92 -70 94 -50', 0.6),
    ),
    px(
      'neck',
      'head',
      6,
      fur,
      ca('base', 42, -146, 76, -232, 32, 22),
      sub(tuft('base', [68, -216], [88, -164], 4, 34), 0.45),
      sub(tuft('base', [58, -180], [84, -118], 5, 50), 0.45),
    ),
    px(
      'ears',
      'earN',
      7,
      { surface: 'fur', role: 'feature' },
      lf('second', 72, -250, 68, -290, 17, 9),
      lf('second', 84, -252, 98, -288, 17, -9),
      lw('M74 -258Q72 -272 72 -282', 0.6),
    ),
    px(
      'head',
      'head',
      8,
      fur,
      el('second', 90, -242, 26, 18, 18),
      ...muzzle('second', 108, -228, 13, 11, { nose: 'extra', rot: 24 }),
      sub(tuft('base', [80, -252], [104, -278], 3, 22), 0.45),
      lw('M118 -224L116 -216', 0.6),
      ln('M68 -232Q74 -224 84 -224'),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [86, -246],
      [100, -244],
    ],
    size: 23,
    iris: 'extra',
    lidFill: 'second',
  },
  head: [90, -242],
  mouth: [114, -222],
  center: [-10, -140],
  motion: motion('sway', 'strike', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a long flowing train of layered cream locks from neck and chest almost to the ground',
  batch: 'p03',
  k: 0.82,
  dx: 0,
});

export default {
  provenance: provenance('content/families/dalafleece/brief.ts', 'p03', 1),
  arts: growingStages([dalafleece], ['fleecurl', 0, 0.982, -8, 0, 'm'], ['dalatuft', 1, 1, -5, 0, 'xs']),
} satisfies FormArtModule;
