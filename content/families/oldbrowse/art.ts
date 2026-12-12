import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import { el, form, lf, limb, ln, lw, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

type XY = [number, number];
const family = 'oldbrowse';
/** Mustard-gold hide, dark umber bands, deep teal plates and frill, cream belly, nails and horns. */
const palette = { base: '#D8C24A', second: '#5E4A2E', accent: '#2F7F86', extra: '#F2E6C2' };

/** A pillar leg: haunch, straight shin and a broad round foot with cream nails. */
const pillar = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number) =>
  limb({
    hip,
    knee,
    ankle,
    thigh,
    shin,
    fill: 'base',
    foot: 'paw',
    footLen: shin * 2.4,
    toes: 3,
    haunch: false,
    claws: 'extra',
  });

/** A ribbed fan frill behind the head: scalloped lobes between angles a0 and a1 (degrees). */
const frill = (cx: number, cy: number, r: number, a0: number, a1: number, n: number) => {
  const P = (a: number, k: number) => {
    const t = (a * Math.PI) / 180;
    return `${Math.round(cx + Math.cos(t) * r * k)} ${Math.round(cy + Math.sin(t) * r * k)}`;
  };
  let d = `M${P(a0, 0.3)}L${P(a0, 1)}`;
  const ribs = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * (i + 1)) / n;
    const m = a0 + ((a1 - a0) * (i + 0.5)) / n;
    d += `Q${P(m, 1.32)} ${P(a, 1)}`;
    ribs.push(lw(`M${P(m, 0.35)}L${P(m, 1.05)}`, 0.6));
  }
  return [pa('accent', `${d}L${P(a1, 0.3)}Z`), ...ribs];
};

const oldbrowse = form({
  id: 'oldbrowse',
  family,
  plan: 'longneck',
  cls: 'l',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...pillar([38, -84], [42, -54], [42, -24], 11, 13),
      ...pillar([-40, -88], [-44, -54], [-42, -24], 13, 14),
    ),
    px(
      'tail',
      'tail1',
      2,
      { marking: { kind: 'bands', fill: 'second', n: 3, size: 0.14, angle: 40, area: [0, 0, 0.8, 1] } },
      pa(
        'base',
        tube([
          [-66, -112, 26],
          [-96, -104, 17],
          [-114, -86, 11],
          [-124, -62, 7.5],
          [-122, -46, 6],
        ]),
      ),
    ),
    px(
      'plates',
      'body',
      1,
      { surface: 'stone', role: 'feature' },
      sub(el('accent', -76, -126, 10, 13, -50), 0.45),
      sub(el('accent', -56, -140, 12, 15, -30), 0.45),
      sub(el('accent', -32, -148, 13, 17, -10), 0.45),
      sub(el('accent', -6, -148, 13, 17, 10), 0.45),
      sub(el('accent', 16, -140, 12, 15, 28), 0.45),
      sub(el('accent', 34, -150, 11, 14, 32), 0.45),
      sub(el('accent', 24, -170, 10, 13, -20), 0.45),
      sub(el('accent', 34, -194, 9, 12, -30), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      {
        belly: { fill: 'extra', depth: 0.24 },
        marking: { kind: 'stripes', fill: 'second', n: 4, size: 0.13, angle: -8, area: [0.12, 0, 0.88, 0.7] },
      },
      el('base', -20, -104, 66, 42, -4),
      lw('M-64 -82Q-50 -70 -36 -80', 0.6),
    ),
    px(
      'neck',
      'head',
      2,
      {
        role: 'hook',
        marking: { kind: 'bands', fill: 'second', n: 3, size: 0.12, angle: -30, area: [0, 0.25, 1, 1] },
      },
      pa(
        'base',
        tube([
          [-4, -104, 36],
          [24, -134, 27],
          [44, -166, 18],
          [54, -196, 14],
          [68, -218, 13],
        ]),
      ),
      lw('M46 -118Q56 -148 60 -184', 0.6),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...pillar([28, -84], [30, -54], [30, -24], 12, 14),
      ...pillar([-52, -88], [-56, -54], [-54, -24], 15, 15),
    ),
    px('frill', 'crest', 5, { role: 'feature' }, ...frill(70, -218, 30, 110, 250, 4)),
    px(
      'head',
      'head',
      6,
      { surface: 'matte' },
      sub(lf('extra', 78, -232, 52, -252, 12, 4), 0.45),
      el('base', 86, -220, 30, 18, 12),
      sub(el('base', 106, -210, 14, 10, 22), 0.5),
      sub(lf('base', 70, -232, 104, -230, 11, -3), 0.5),
      ln('M116 -202Q100 -198 80 -206'),
      lw('M66 -212Q72 -204 82 -202', 0.6),
      sub(el('second', 112, -216, 6, 6), 0.4),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [80, -224],
      [93, -226],
    ],
    size: 20,
    iris: 'accent',
  },
  head: [84, -220],
  mouth: [108, -206],
  center: [-20, -104],
  motion: motion('sway', 'strike', 0.3, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a long banded neck lifting a small horned head with a ribbed teal fan frill',
  batch: 'P10',
  k: 0.94,
  dx: 8,
});

export default {
  provenance: provenance('content/families/oldbrowse/brief.ts', 'P10', 1),
  arts: growingStages([oldbrowse], ['elderbranch', 3, 0.945, -2, -1, 'm'], ['twigcalf', 4, 1, -2, -1, 'xs']),
} satisfies FormArtModule;
