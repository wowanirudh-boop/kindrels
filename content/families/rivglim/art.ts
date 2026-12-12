import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, lf, lw, motion, pa, provenance, px, sub } from '../../art/plans/kit';

const family = 'rivglim';
/** Brass gold shell, slate-teal skin, lamp glow, bronze rivets; the branch swaps glow for crystal and flame. */
const base = '#D9B23A';
const second = '#4F6E80';
const lamp = { base, second, accent: '#FFF0A0', extra: '#8A5A24' };
const r = Math.round;
const at = (cx: number, cy: number, R: number, a: number): [number, number] => [
  r(cx + Math.cos((a * Math.PI) / 180) * R),
  r(cy + Math.sin((a * Math.PI) / 180) * R),
];
const metal = { surface: 'metal' } as const;
const skin = { surface: 'glossy' } as const;
const rivet = (x: number, y: number) => sub(ci('extra', x, y, 6), 0.4);

/** Radius of the suture spiral at angle a (degrees, screen): 1.25 turns from the rim to the lens. */
const sp = (R: number, a: number) => R * (0.98 - (0.6 * (a - 30)) / 420);

/**
 * A riveted brass whorl: a disc with a suture spiral winding in from the rim; the last turn is cut
 * into plates by radial seams, a rivet on each plate.
 */
function whorl(cx: number, cy: number, R: number, seams: number[]) {
  let d = '';
  for (let a = 30; a <= 450; a += 15) {
    const [x, y] = at(cx, cy, sp(R, a), a);
    d += `${d ? 'L' : 'M'}${x} ${y}`;
  }
  const out = [ci('base', cx, cy, R), lw(d, 0.9)];
  seams.forEach((a, i) => {
    const [x0, y0] = at(cx, cy, sp(R, a) + 2, a);
    const [x1, y1] = at(cx, cy, R * 0.97, a);
    out.push(lw(`M${x0} ${y0}L${x1} ${y1}`, 0.7));
    const next = seams[i + 1];
    if (next !== undefined) {
      const m = (a + next) / 2;
      out.push(rivet(...at(cx, cy, (sp(R, m) + R) / 2, m)));
    }
  });
  return out;
}

/** A lens window: bronze bezel, glowing glass and a cross of mullions. */
const lens = (x: number, y: number, R: number) => [
  ci('extra', x, y, R),
  sub(ci('accent', x, y, r(R * 0.72)), 0.45),
  lw(`M${x - r(R * 0.6)} ${y}L${x + r(R * 0.6)} ${y}`, 0.6),
  lw(`M${x} ${y - r(R * 0.6)}L${x} ${y + r(R * 0.6)}`, 0.6),
];

/**
 * The soft body: a long foot tapering to a tail tip at x0, rising at the front into a neck that ends
 * under the head at (nx, ny), half-width nw; soft wrinkles along the foot and across the neck.
 */
function foot(x0: number, x1: number, top: number, nx: number, ny: number, nw: number) {
  const d = `M${x0} -4Q${x0 + 28} ${top + 8} ${x0 + 68} ${top}L${nx - nw - 30} ${top - 2}C${nx - nw - 6} ${top - 6} ${nx - nw - 6} ${ny + 30} ${nx - nw} ${ny}L${nx + nw} ${ny + 6}C${nx + nw + 4} ${ny + 34} ${x1 - 10} -34 ${x1} -16Q${x1 + 6} -2 ${x1 - 8} 0L${x0 + 20} 0Z`;
  const out = [pa('second', d)];
  for (let i = 1; i < 5; i++) {
    const x = r(x0 + 24 + ((nx - nw - x0 - 40) * i) / 5);
    out.push(lw(`M${x} -6Q${x + 8} -14 ${x + 18} -8`, 0.6));
  }
  for (const f of [0.35, 0.6]) {
    const y = r(ny + (top - ny) * f);
    out.push(lw(`M${nx - nw + 4} ${y}Q${nx} ${y + 8} ${nx + nw - 2} ${y + 2}`, 0.6));
  }
  return out;
}

/** A frilled mantle where the body meets the shell. */
function mantle(x0: number, x1: number, y: number, n: number) {
  const step = (x1 - x0) / n;
  let d = `M${x0 - 6} ${y + 2}`;
  for (let i = 0; i < n; i++)
    d += `Q${r(x0 + step * (i + 0.5))} ${y - 16} ${r(x0 + step * (i + 1) + (i === n - 1 ? 6 : 0))} ${i === n - 1 ? y + 2 : y - 2}`;
  d += `Q${r((x0 + x1) / 2)} ${y + 8} ${x0 - 6} ${y + 2}Z`;
  return [sub(pa('second', d), 0.5)];
}

type P = [number, number];
/** The head: two eye-stalks with bulb tips, two short lower feelers and a mouth seam. */
function head(hx: number, hy: number, rot: number, eyeF: P, eyeN: P) {
  const stalk = (x: number, e: P) => [
    ca('second', x, hy - 16, e[0], e[1] + 6, 7.5, 6.5),
    ci('second', e[0], e[1], 15),
  ];
  return [
    ...stalk(hx - 8, eyeF),
    el('second', hx, hy, 34, 27, rot),
    sub(ca('second', hx + 26, hy + 12, hx + 38, hy + 18, 6.5, 6), 0.45),
    lw(`M${hx + 24} ${hy + 18}Q${hx + 16} ${hy + 22} ${hx + 6} ${hy + 18}`, 0.8),
    ...stalk(hx + 8, eyeN),
  ];
}

const rivglim = form({
  id: 'rivglim',
  family,
  plan: 'shelled',
  cls: 's',
  palette: lamp,
  surface: 'glossy',
  pieces: [
    px('foot', 'legFN', 1, skin, ...foot(-126, 116, -42, 74, -70, 20)),
    px(
      'shell',
      'body',
      2,
      { ...metal, role: 'hook' },
      ...whorl(-28, -104, 72, [140, 190, 240, 290, 340, 380]),
    ),
    px('lens', 'body', 3, { surface: 'gel', role: 'feature' }, ...lens(-28, -104, 20)),
    px('mantle', 'body', 4, { surface: 'glossy' }, ...mantle(-92, 52, -40, 6)),
    px('head', 'head', 5, { surface: 'glossy' }, ...head(90, -78, -10, [70, -136], [112, -128])),
  ],
  eyes: {
    style: 'round',
    at: [
      [70, -138],
      [112, -130],
    ],
    size: 24,
  },
  head: [90, -78],
  mouth: [118, -72],
  center: [-20, -90],
  k: 0.9,
  dx: -2,
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'noLegs'],
  hook: 'a soft slate snail carrying a riveted brass coil with one glowing lens window',
});

/** Short light rays fanning out around (x, y), between radii R0 and R1. */
const rays = (x: number, y: number, R0: number, R1: number, angles: number[]) =>
  angles.map((a) => ({
    k: 'poly' as const,
    d: [...at(x, y, R0, a - 9), ...at(x, y, R1, a), ...at(x, y, R0, a + 9)],
    fill: 'accent' as const,
  }));

const rivlantern = form({
  id: 'rivlantern',
  family,
  plan: 'shelled',
  cls: 'm',
  palette: lamp,
  surface: 'glossy',
  pieces: [
    px('foot', 'legFN', 1, skin, ...foot(-126, 116, -44, 92, -128, 20)),
    px(
      'shell',
      'body',
      2,
      { ...metal, role: 'hook' },
      ...rays(-78, -218, 22, 38, [-180, -135, -90, -45, 0, 135]),
      pa('base', 'M-106 -100L-90 -206Q-80 -226 -68 -208L12 -116Z'),
      lw('M-100 -150Q-62 -140 -26 -158', 0.9),
      lw('M-94 -186Q-74 -180 -60 -192', 0.9),
      ...whorl(-44, -86, 62, [140, 190, 240, 290, 340, 380]),
    ),
    px(
      'lens',
      'body',
      3,
      { surface: 'gel', role: 'feature' },
      ...lens(-44, -86, 18),
      ...lens(-62, -160, 11),
      ...lens(-78, -218, 14),
    ),
    px('mantle', 'body', 4, { surface: 'glossy' }, ...mantle(-102, 24, -42, 6)),
    px('head', 'head', 5, { surface: 'glossy' }, ...head(106, -146, -16, [86, -204], [130, -198])),
  ],
  eyes: {
    style: 'round',
    at: [
      [86, -206],
      [130, -200],
    ],
    size: 24,
  },
  head: [106, -146],
  mouth: [134, -142],
  center: [-30, -100],
  k: 0.86,
  dx: -4,
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'noLegs'],
  hook: 'a tall riveted brass spire with two lens windows and star rays at the tip, the head reared high',
});

/** A teardrop flame with a gold core. */
const flame = (x: number, y: number, h: number) => [
  pa(
    'extra',
    `M${x} ${y - h}Q${x + h * 0.5} ${y - h * 0.3} ${x + h * 0.3} ${y}Q${x} ${y + h * 0.16} ${x - h * 0.3} ${y}Q${x - h * 0.5} ${y - h * 0.4} ${x} ${y - h}Z`,
  ),
  sub(lf('base', x, r(y - h * 0.08), x, r(y - h * 0.62), r(h * 0.28), 0), 0.4),
];

const rivscry = form({
  id: 'rivscry',
  family,
  plan: 'shelled',
  cls: 'm',
  palette: { base, second, accent: '#B58CF2', extra: '#F0742A' },
  surface: 'glossy',
  pieces: [
    px('foot', 'legFN', 1, skin, ...foot(-120, 128, -40, 94, -54, 20)),
    px(
      'coil',
      'tail1',
      2,
      metal,
      ...whorl(-92, -70, 34, [200, 260, 320]),
      pa('base', 'M-99 -106Q-107 -150 -70 -175L-63 -166Q-94 -144 -87 -108Z'),
      sub(ci('base', -62, -174, 11), 0.5),
    ),
    px(
      'sphere',
      'body',
      3,
      { surface: 'gel', role: 'feature' },
      ci('accent', -30, -118, 58),
      ...flame(-30, -98, 62),
      lw('M-74 -158Q-50 -178 -20 -180', 0.6),
    ),
    px(
      'shell',
      'body',
      4,
      { ...metal, role: 'hook' },
      pa('base', 'M-102 -112Q-108 -40 -30 -38Q46 -40 42 -112Q-30 -88 -102 -112Z'),
      lw('M-76 -90Q-82 -66 -64 -46', 0.7),
      lw('M14 -92Q20 -66 4 -46', 0.7),
      sub(pa('base', 'M-102 -112Q-30 -88 42 -112L40 -98Q-30 -74 -100 -98Z'), 0.5),
    ),
    px(
      'orbs',
      'body',
      5,
      { surface: 'gel' },
      ci('accent', 66, -176, 10),
      ci('accent', -122, -176, 9),
      ci('accent', 46, -208, 7),
    ),
    px('mantle', 'body', 5, { surface: 'glossy' }, ...mantle(-98, 46, -38, 6)),
    px('head', 'head', 6, { surface: 'glossy' }, ...head(108, -62, 4, [104, -114], [140, -100])),
  ],
  eyes: {
    style: 'oval',
    at: [
      [104, -116],
      [140, -102],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [108, -62],
  mouth: [136, -56],
  center: [-30, -100],
  k: 0.83,
  dx: -6,
  motion: motion('breathe', 'slam', 0.3, 0.02),
  anatomy: ['shell', 'noLegs'],
  hook: 'a violet crystal sphere holding a flame, cradled in a brass cup with a coiled brass tip and tendril',
});

export default {
  provenance: provenance('content/families/rivglim/brief.ts', 'P12', 1),
  arts: growingStages([rivglim, rivlantern, rivscry], ['rivgleam', 18, 0.9379, 8, 0, 'm']),
} satisfies FormArtModule;
