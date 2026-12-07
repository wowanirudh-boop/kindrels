import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ci, el, form, lf, lw, motion, pa, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'ammonova';
/** Deep indigo shell with pale gold star dots, cream-pink body and tentacles, a teal-dusk hood. */
const palette = { base: '#36317A', second: '#F2C9C2', accent: '#F3E2A0', extra: '#5C7FB8' };
const rd = (v: number) => Math.round(v * 10) / 10;

/** A spiral line from the umbilicus outwards: `turns` turns, radius r0 → r1. */
function spiralLine(cx: number, cy: number, r0: number, r1: number, a0: number, turns: number): string {
  const n = Math.round(turns * 16);
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = ((a0 + turns * 360 * t) * Math.PI) / 180;
    const r = r0 + (r1 - r0) * t;
    d += `${i ? 'L' : 'M'}${rd(cx + Math.cos(a) * r)} ${rd(cy + Math.sin(a) * r)}`;
  }
  return d;
}

/** Ribs across the outer whorl: short radial seams between radii r0 and r1. */
const ribs = (cx: number, cy: number, r0: number, r1: number, angles: number[]): Prim[] =>
  angles.map((deg) => {
    const a = (deg * Math.PI) / 180;
    const c = Math.cos(a);
    const s = Math.sin(a);
    return lw(`M${rd(cx + c * r0)} ${rd(cy + s * r0)}Q${rd(cx + c * (r0 + r1) * 0.5 + s * 6)} ${rd(cy + s * (r0 + r1) * 0.5 - c * 6)} ${rd(cx + c * r1)} ${rd(cy + s * r1)}`, 0.7);
  });

/** The shell rim: a circle whose ribs swell into a scalloped keel (`n` scallops, `h` high). */
function scallopRim(cx: number, cy: number, r: number, n: number, h: number): Prim {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const p = `${rd(cx + Math.cos(a) * r)} ${rd(cy + Math.sin(a) * r)}`;
    if (i === 0) d = `M${p}`;
    else {
      const m = ((i - 0.5) / n) * Math.PI * 2;
      d += `Q${rd(cx + Math.cos(m) * (r + h * 2))} ${rd(cy + Math.sin(m) * (r + h * 2))} ${p}`;
    }
  }
  return pa('base', `${d}Z`);
}

/** Half of a ring of width `w` around (cx, cy), from angle a0 to a1 (degrees), as one closed band. */
function band(cx: number, cy: number, r: number, w: number, a0: number, a1: number): string {
  const o: string[] = [];
  const i: string[] = [];
  for (let k = 0; k <= 12; k++) {
    const a = ((a0 + ((a1 - a0) * k) / 12) * Math.PI) / 180;
    o.push(`${rd(cx + Math.cos(a) * r)} ${rd(cy + Math.sin(a) * r)}`);
    i.unshift(`${rd(cx + Math.cos(a) * (r - w))} ${rd(cy + Math.sin(a) * (r - w))}`);
  }
  return `M${o.join('L')}L${i.join('L')}Z`;
}

/** A tentacle: a tapering tube ending in a small curl. */
const tentacle = (pts: [number, number, number][]): Prim => sub(pa('second', tube(pts)), 0.45);

const ammonova = form({
  id: 'ammonova',
  family,
  batch: 'p16',
  plan: 'shelled',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: [
    px(
      'tentaclesF',
      'legFF',
      1,
      { surface: 'gel' },
      tentacle([
        [40, -58, 8],
        [56, -34, 7],
        [80, -24, 6],
        [100, -30, 5.5],
        [102, -44, 5.5],
      ]),
      tentacle([
        [56, -62, 8],
        [84, -54, 7],
        [110, -60, 6],
        [120, -76, 5.5],
      ]),
    ),
    px(
      'shell',
      'body',
      2,
      {
        role: 'hook',
        marking: { kind: 'spots', fill: 'accent', n: 14, size: 0.04, seed: 4, area: [0.02, 0.02, 0.98, 0.98] },
      },
      scallopRim(-36, -118, 82, 18, 5),
      ...ribs(-42, -114, 60, 84, [140, 165, 190, 215, 240, 265, 290, 315, 340, 5, 30]),
      sub(ci('base', -48, -112, 58), 0.55),
      ...ribs(-50, -110, 40, 58, [150, 190, 230, 270, 310, 350, 30]),
      sub(ci('base', -54, -108, 38), 0.55),
      sub(ci('base', -57, -106, 23), 0.5),
      sub(ci('extra', -59, -105, 11), 0.45),
    ),
    px(
      'fin',
      'head',
      3,
      { surface: 'gel' },
      sub(lf('extra', 50, -108, 96, -132, 18, -6), 0.45),
      lw('M56 -110Q76 -122 90 -128', 0.6),
    ),
    px(
      'body',
      'head',
      4,
      { surface: 'gel', belly: { fill: 'second', depth: 0.3 } },
      el('second', 62, -86, 54, 32, -6),
      sub(pa('extra', 'M14 -100Q40 -128 82 -118Q106 -112 114 -96Q90 -104 66 -104Q38 -104 14 -100Z'), 0.5),
      lw('M106 -76Q112 -72 116 -78', 0.7),
      lw('M28 -74Q40 -66 54 -68', 0.6),
    ),
    px(
      'tentacles',
      'legFN',
      5,
      { surface: 'gel', role: 'feature' },
      tentacle([
        [74, -64, 8.5],
        [100, -50, 7.5],
        [122, -54, 6.5],
        [126, -72, 5.5],
        [116, -78, 5.5],
      ]),
      tentacle([
        [64, -60, 8.5],
        [72, -34, 7.5],
        [96, -14, 6.5],
        [118, -14, 5.5],
      ]),
      tentacle([
        [48, -62, 8.5],
        [42, -36, 7.5],
        [56, -14, 6.5],
        [74, -8, 5.5],
      ]),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [72, -94],
      [96, -96],
    ],
    size: 26,
    iris: 'extra',
  },
  head: [70, -88],
  mouth: [110, -74],
  center: [-36, -118],
  motion: motion('swim', 'slam', 0.35, 0.03),
  anatomy: ['shell', 'tentacles', 'floating'],
  hook: 'a rib-keeled spiral shell of deep indigo, star-dotted, its whorl line circling like an orbit',
  k: 0.92,
  dx: 2,
});

export default {
  provenance: provenance('content/families/ammonova/brief.ts', 'p16', 1),
  arts: [ammonova],
} satisfies FormArtModule;
