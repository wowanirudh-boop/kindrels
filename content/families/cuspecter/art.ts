import type { FormArt, FormArtModule, Prim } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  form,
  jointLeg,
  lf,
  lw,
  mk,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'cuspecter';
/** Fog silver-lavender, dark dusk steel, bright blade steel, pale ghost wisp. */
const palette = { base: '#C4C3DA', second: '#575978', accent: '#A9BED2', extra: '#F1EEFB' };

type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * A steel blade segment from a to b, `w` wide, with serrated teeth along one edge (side +1 or -1
 * of the a→b direction) and a bevel seam along its length.
 */
function blade(
  a: XY,
  b: XY,
  w: number,
  teeth: number,
  side: 1 | -1,
  fill: 'accent' | 'second' = 'accent',
): Prim[] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const nx = (-dy / l) * side;
  const ny = (dx / l) * side;
  const at = (t: number, o: number): XY => [r1(a[0] + dx * t + nx * o), r1(a[1] + dy * t + ny * o)];
  const d: number[] = [...at(0, -w * 0.5), ...at(0.84, -w * 0.4), ...at(1, 0)];
  for (let i = teeth; i >= 0; i--) {
    const t = 0.12 + (0.76 * i) / teeth;
    d.push(...at(t, w * 0.5));
    if (i > 0) d.push(...at(t - 0.38 / teeth, w * 0.5 + 8));
  }
  const s0 = at(0.08, -w * 0.1);
  const s1 = at(0.84, -w * 0.1);
  return [sub(po(fill, ...d), 0.55), lw(`M${s0[0]} ${s0[1]}L${s1[0]} ${s1[1]}`, 0.7)];
}

/** A raptorial foreleg in the prayer guard: coxa down from the chest, femur blade up, tibia folded. */
const raptor = (o: XY, fill: 'accent' | 'second', w: number): Prim[] => {
  const [x, y] = o;
  return [
    ca(fill === 'accent' ? 'base' : 'second', x, y, x + 26, y + 40, 11, 9),
    ...blade([x + 24, y + 40], [x + 104, y - 22], w, 5, 1, fill),
    ...blade([x + 104, y - 20], [x + 70, y + 50], w * 0.66, 4, 1, fill),
  ];
};

/** A ghost wisp: a long tapering leaf curling away at its end. */
const wisp = (x: number, y: number, tx: number, ty: number, w: number, bend: number) =>
  sub(lf('extra', x, y, tx, ty, w, bend), 0.45);

const cuspecter = form({
  id: 'cuspecter',
  family,
  plan: 'mantid',
  surface: 'chitin',
  cls: 'm',
  palette,
  pieces: [
    px(
      'legsF',
      'legBF',
      1,
      {},
      ...jointLeg(
        'second',
        [
          [-6, -98],
          [-44, -130],
          [-80, -6],
        ],
        8,
        { knees: true, hook: 'second' },
      ),
      ...jointLeg(
        'second',
        [
          [8, -100],
          [44, -126],
          [70, -6],
        ],
        8,
        { knees: true, hook: 'second' },
      ),
    ),
    px('armF', 'armF', 2, { surface: 'metal' }, ...raptor([8, -170], 'second', 18)),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'gel' },
      pa(
        'base',
        tube([
          [-4, -98, 18],
          [-46, -108, 25],
          [-90, -102, 22],
          [-124, -88, 14],
          [-138, -80, 8],
        ]),
      ),
      ...[-40, -66, -92].map((x) => lw(`M${x} -128Q${x - 8} -104 ${x} -82`, 0.55)),
      wisp(-120, -92, -166, -118, 17, -10),
      wisp(-128, -84, -170, -74, 16, 8),
      wisp(-116, -78, -148, -42, 16, 8),
    ),
    px(
      'legs',
      'legFN',
      5,
      {},
      ...jointLeg(
        'base',
        [
          [-14, -96],
          [-58, -128],
          [-100, -6],
        ],
        8,
        { knees: true, hook: 'base' },
      ),
      ...jointLeg(
        'base',
        [
          [2, -98],
          [32, -124],
          [50, -6],
        ],
        8,
        { knees: true, hook: 'base' },
      ),
    ),
    px(
      'body',
      'body',
      6,
      { belly: { fill: 'second', depth: 0.3 } },
      ca('base', -6, -96, 22, -182, 17, 11),
      sub(ca('base', -8, -100, 6, -128, 19, 16), 0.45),
      lw('M2 -134L18 -172', 0.6),
    ),
    // The folded wings drape over its back as a dusk-dark cloak, raised behind the head as a
    // hood, the hem fraying into wisps.
    px(
      'wings',
      'wingF',
      7,
      { surface: 'gel', role: 'feature' },
      pa(
        'base',
        'M92 -222Q90 -266 40 -272Q-8 -276 -34 -240Q-50 -210 -58 -176Q-68 -146 -90 -126Q-74 -132 -68 -114Q-56 -136 -44 -112Q-36 -134 -22 -110Q-14 -132 -2 -118Q-2 -150 8 -176Q30 -210 92 -222Z',
      ),
      // The dark opening of the hood around the face.
      mk(el('second', 40, -204, 54, 44, -6)),
      lw('M-4 -258Q-30 -224 -50 -150', 0.7),
      lw('M-4 -236Q-16 -190 -28 -134', 0.6),
    ),
    px(
      'head',
      'head',
      8,
      {},
      po('base', -8, -214, 98, -226, 56, -156),
      sub(po('second', 42, -184, 66, -188, 56, -156), 0.45),
      lw('M20 -200L50 -178', 0.6),
    ),
    px('arm', 'armN', 9, { surface: 'metal', role: 'hook' }, ...raptor([22, -170], 'accent', 30)),
  ],
  eyes: {
    style: 'compound',
    at: [
      [10, -206],
      [80, -214],
    ],
    size: 40,
    iris: 'accent',
  },
  head: [40, -200],
  mouth: [50, -172],
  center: [-30, -110],
  k: 0.78,
  dx: 12,
  motion: motion('sway', 'strike', 0.4, 0.025),
  anatomy: ['legs', 'claws', 'jaws', 'wings'],
  hook: 'serrated steel-blade raptorial forelegs folded in the praying pose under a triangular head',
});

/**
 * Rig frame fix: a small cap behind the top of each eye. The eyes are this form's highest point,
 * and the frame counts an eye as `size / 2` while its outline reaches a little further.
 */
function eyeCap(a: FormArt): FormArt {
  const h = a.eyes.size / 2;
  const caps = a.eyes.at.map(([x, y]) => ci('base', x, y - h + 1, 6));
  const i = Math.max(
    0,
    a.pieces.findIndex((p) => p.bone === 'head'),
  );
  return { ...a, pieces: a.pieces.map((p, j) => (j === i ? { ...p, prims: [...p.prims, ...caps] } : p)) };
}

export default {
  provenance: provenance('content/families/cuspecter/brief.ts', 'T23d', 2),
  arts: [eyeCap(cuspecter)],
} satisfies FormArtModule;
