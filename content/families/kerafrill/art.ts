import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { ca, ci, el, form, lf, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'kerafrill';
/** Cobalt body, orange cerata, violet venom tips (poison cue), cream frill and horn tips. */
const palette = { base: '#4C6FD6', second: '#F08A2C', accent: '#9447C8', extra: '#F4EBD6' };
const r1 = (v: number) => Math.round(v * 10) / 10;

/** The frilled foot edge: a cream band whose lower edge ripples in `n` scallops. */
function frill(x0: number, x1: number, top: number, n: number): Prim {
  const step = (x1 - x0) / n;
  let d = `M${x0} -8Q${x0 + 6} ${top} ${x0 + 24} ${top}L${x1 - 20} ${top}Q${x1 - 2} ${top} ${x1} -8`;
  for (let i = n - 1; i >= 0; i--) {
    const x = x0 + i * step;
    d += `Q${r1(x + step * 0.75)} 1 ${r1(x + step / 2)} -1Q${r1(x + step * 0.25)} 1 ${r1(x)} -8`;
  }
  return sub(pa('extra', `${d}Z`), 0.45);
}

/** Cerata: finger plumes from [x, y] leaning back to a violet venom bulb, longest mid-back. */
function cerata(at: [number, number, number][], lean: number, w: number): Prim[] {
  const out: Prim[] = [];
  for (const [x, y, len] of at) {
    const tx = x - lean * (len / 50);
    const ty = y - len;
    out.push(sub(lf('second', x, y + 6, r1(tx), r1(ty), w, -2), 0.45));
    out.push(sub(ci('accent', r1(tx + 1), r1(ty + 4), r1(w * 0.52)), 0.45));
  }
  return out;
}

/** A rhinophore: a cobalt club horn with a cream ringed tip. */
const rhino = (x: number, y: number, tx: number, ty: number, r: number): Prim[] => [
  ca('base', x, y, tx, ty, r, r * 0.9),
  sub(
    el('extra', tx, ty + r * 0.4, r * 0.95, r * 1.5, Math.atan2(ty - y, tx - x) * (180 / Math.PI) + 90),
    0.45,
  ),
  lw(`M${r1(tx - r)} ${r1(ty + r * 1.2)}L${r1(tx + r)} ${r1(ty + r * 0.7)}`, 0.6),
];

const kerafrill = form({
  id: 'kerafrill',
  family,
  batch: 'P07',
  plan: 'blob',
  cls: 'xs',
  palette,
  surface: 'gel',
  pieces: [
    pc('rhinoF', 'earF', 1, ...rhino(48, -80, 50, -116, 7)),
    pc(
      'tentF',
      'jaw',
      1,
      pa(
        'base',
        tube([
          [86, -32, 6.5],
          [98, -22, 6],
          [104, -6, 5.2],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      2,
      { marking: { kind: 'spots', fill: 'extra', n: 7, size: 0.05, seed: 3, area: [0.05, 0.2, 0.7, 0.8] } },
      pa(
        'base',
        'M-100 -2L70 -2C92 -2 104 -24 100 -48C96 -72 76 -86 50 -86C16 -86 -16 -70 -44 -52C-70 -34 -88 -16 -100 -2Z',
      ),
      frill(-86, 84, -14, 8),
    ),
    px(
      'cerata',
      'crest',
      3,
      { surface: 'glossy', role: 'hook' },
      ...cerata(
        [
          [-72, -24, 42],
          [-52, -38, 54],
          [-30, -52, 62],
          [-6, -64, 66],
          [18, -74, 62],
          [40, -80, 48],
        ],
        26,
        16,
      ),
    ),
    pc('rhino', 'earN', 4, ...rhino(64, -82, 72, -120, 7.5)),
    pc(
      'head',
      'head',
      5,
      pa(
        'base',
        tube([
          [90, -36, 7],
          [106, -30, 6.5],
          [114, -18, 5.5],
          [115, -6, 5.2],
        ]),
      ),
      lw('M84 -34Q94 -28 100 -34', 0.8),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [64, -56],
      [86, -58],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [74, -56],
  mouth: [98, -32],
  center: [-10, -40],
  motion: motion('pulse', 'slam', 0.5, 0.04),
  anatomy: ['noLegs', 'tentacles'],
  hook: 'rows of orange finger cerata, each tipped with a violet venom bulb',
});

/** A pinnate gill: a cream blade whose edges are cut into feathery lobes. */
function gill(x: number, y: number, tx: number, ty: number, w: number, n: number): Prim {
  const l = Math.hypot(tx - x, ty - y);
  const ux = (tx - x) / l;
  const uy = (ty - y) / l;
  const side = (sgn: number) => {
    const pts: string[] = [];
    for (let i = 1; i < 2 * n; i++) {
      const t = i / (2 * n);
      const half = (w / 2) * Math.sin(Math.PI * t) ** 0.6 * (i % 2 ? 1 : 0.62);
      pts.push(`${r1(x + ux * l * t - uy * half * sgn)} ${r1(y + uy * l * t + ux * half * sgn)}`);
    }
    return sgn > 0 ? pts : pts.reverse();
  };
  return sub(pa('extra', `M${x} ${y}L${side(1).join('L')}L${tx} ${ty}L${side(-1).join('L')}Z`), 0.45);
}

/** Gill plume: a crown of pinnate gills fanning up from the rear of the back, each with a rachis. */
function plume(x: number, y: number, len: number): Prim[] {
  const out: Prim[] = [];
  for (const a of [-162, -136, -110, -84, -58]) {
    const t = (a * Math.PI) / 180;
    const l = len * (a === -162 || a === -58 ? 0.78 : 1);
    const tx = r1(x + Math.cos(t) * l);
    const ty = r1(y + Math.sin(t) * l);
    out.push(gill(x, y, tx, ty, 30, 4));
    out.push(lw(`M${x} ${y}L${r1(x + Math.cos(t) * l * 0.85)} ${r1(y + Math.sin(t) * l * 0.85)}`, 0.6));
  }
  return out;
}

const keraplume = form({
  id: 'keraplume',
  family,
  batch: 'P07',
  plan: 'blob',
  cls: 'm',
  palette,
  surface: 'gel',
  pieces: [
    px('plume', 'tail1', 1, { surface: 'matte', role: 'feature' }, ...plume(-34, -92, 104)),
    pc('rhinoF', 'earF', 1, ...rhino(52, -116, 50, -158, 7.5)),
    pc(
      'tentF',
      'jaw',
      1,
      pa(
        'base',
        tube([
          [90, -50, 7],
          [104, -40, 6.5],
          [110, -22, 5.5],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      2,
      { marking: { kind: 'spots', fill: 'extra', n: 9, size: 0.05, seed: 5, area: [0.05, 0.2, 0.7, 0.8] } },
      pa(
        'base',
        'M-108 -2L66 -2C96 -2 112 -40 106 -76C100 -106 80 -122 52 -120C18 -116 -10 -96 -40 -66C-66 -40 -90 -16 -108 -2Z',
      ),
      frill(-94, 88, -16, 9),
    ),
    px(
      'cerata',
      'crest',
      3,
      { surface: 'glossy', role: 'hook' },
      ...cerata(
        [
          [-74, -22, 40],
          [-52, -38, 46],
          [-30, -54, 50],
          [-8, -72, 52],
          [16, -94, 50],
          [38, -108, 44],
        ],
        30,
        16,
      ),
    ),
    pc('rhino', 'earN', 4, ...rhino(70, -116, 78, -162, 8)),
    pc(
      'head',
      'head',
      5,
      pa(
        'base',
        tube([
          [94, -54, 7.5],
          [110, -46, 7],
          [120, -32, 6],
          [122, -16, 5.5],
        ]),
      ),
      lw('M88 -54Q98 -46 104 -54', 0.8),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [70, -84],
      [92, -86],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [80, -84],
  mouth: [102, -52],
  center: [-10, -60],
  motion: motion('pulse', 'slam', 0.4, 0.035),
  anatomy: ['noLegs', 'tentacles'],
  hook: 'rows of violet-tipped cerata, crowned by a feathery cream gill plume',
});

export default {
  provenance: provenance('content/families/kerafrill/brief.ts', 'P07', 1),
  arts: growingStages([kerafrill, keraplume], ['keracrest', 3, 1, -9, 0, 'm']),
} satisfies FormArtModule;
