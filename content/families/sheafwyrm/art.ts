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
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'sheafwyrm';
/** Deep viridian hide, ripe wheat gold, pale straw, husk brown claws and horns. */
const palette = { base: '#1F6E63', second: '#D9A93C', accent: '#F2DFA0', extra: '#7A5230' };
const r = Math.round;

type XY = [number, number];
const at = (o: XY, deg: number, len: number): XY => {
  const a = (deg * Math.PI) / 180;
  return [r(o[0] + Math.cos(a) * len), r(o[1] + Math.sin(a) * len)];
};

/**
 * A sheaf wing: a leading-edge arm from the shoulder to a high wrist, straw stalk ribs fanning
 * back from the wrist like fingers, a viridian membrane scalloped between them, and a fat ripe
 * grain head on every rib tip (with a kernel seam on the near wing).
 */
function sheaf(sh: XY, wr: XY, rays: [number, number][], back: XY, head: number, near = true) {
  const tips = rays.map(([a, l]) => at(wr, a, l));
  let d = `M${sh[0]} ${sh[1]}L${wr[0]} ${wr[1]}`;
  tips.forEach((t, i) => {
    if (i === 0) d += `L${t[0]} ${t[1]}`;
    else {
      const [a0, l0] = rays[i - 1] as [number, number];
      const [a1, l1] = rays[i] as [number, number];
      const mid = at(wr, (a0 + a1) / 2, ((l0 + l1) / 2) * 0.6);
      d += `Q${mid[0]} ${mid[1]} ${t[0]} ${t[1]}`;
    }
  });
  const last = tips[tips.length - 1] as XY;
  d += `Q${r((last[0] + back[0]) / 2 + 6)} ${r((last[1] + back[1]) / 2 - 8)} ${back[0]} ${back[1]}Z`;
  const out = [pa('base', d)];
  if (near) out.push(sub(ca('base', sh[0], sh[1], wr[0], wr[1], 13, 9), 0.75));
  rays.forEach(([a, l], i) => {
    const t = tips[i] as XY;
    if (near) out.push(sub(ca('accent', wr[0], wr[1], t[0], t[1], 5.6, 5.5), 0.45));
    const h = at(wr, a, l + head);
    const b = at(wr, a, l - head * 0.2);
    out.push(sub(lf('second', b[0], b[1], h[0], h[1], r(head * 0.6), 0), 0.5));
    if (near) {
      // Kernel seam: a zigzag down the grain head.
      const ax = Math.cos((a * Math.PI) / 180);
      const ay = Math.sin((a * Math.PI) / 180);
      const pts = [0.15, 0.35, 0.55, 0.75].map((f, j) => {
        const o = (j % 2 ? -1 : 1) * head * 0.16;
        const c = at(wr, a, l + head * f);
        return `${r(c[0] - ay * o)} ${r(c[1] + ax * o)}`;
      });
      out.push(lw(`M${pts.join('L')}`, 0.55));
    }
  });
  return out;
}

/** A triangular back plate as a sub-part with a fine seam. */
const plate = (x: number, y: number, w: number, h: number, lean = -4) =>
  sub(po('base', x - w / 2, y, x + lean, y - h, x + w / 2, y + 2), 0.5);

const leg = (hip: XY, knee: XY, ankle: XY, t: number, near = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.7,
    fill: 'base',
    foot: 'paw',
    toes: 2,
    ...(near ? { claws: 'extra' as const } : {}),
    footLen: t * 2.3,
  });

const sheafwyrm = form({
  id: 'sheafwyrm',
  family,
  plan: 'drake',
  cls: 'xl',
  palette,
  surface: 'matte',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      ...sheaf(
        [-2, -122],
        [4, -182],
        [
          [262, 46],
          [228, 66],
          [200, 76],
          [176, 72],
        ],
        [-30, -122],
        24,
        false,
      ),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ...leg([12, -80], [28, -50], [14, -14], 14, false),
      ...leg([-62, -82], [-44, -52], [-72, -14], 16, false),
    ),
    px(
      'tail',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        tube([
          [-56, -90, 24],
          [-88, -80, 18],
          [-110, -58, 13],
          [-118, -32, 9],
          [-106, -12, 7],
        ]),
      ),
      plate(-88, -94, 20, 20, -6),
      plate(-112, -70, 16, 18, -10),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.24 } },
      el('base', -16, -88, 62, 34, -6),
      pa(
        'base',
        tube([
          [24, -100, 24],
          [46, -128, 17],
          [54, -158, 14],
          [70, -186, 13],
        ]),
      ),
      plate(-60, -118, 22, 22),
      ln('M-52 -72Q-40 -62 -22 -60'),
    ),
    px(
      'mane',
      'head',
      5,
      { role: 'feature', surface: 'fur' },
      sub(tuft('second', [60, -194], [26, -212], 5, 30, false), 0.45),
      sub(tuft('second', [48, -160], [14, -170], 5, 30, false), 0.45),
      sub(tuft('second', [36, -128], [6, -128], 4, 24, false), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([28, -78], [46, -48], [32, -14], 17),
      ...leg([-46, -82], [-26, -50], [-56, -14], 19),
    ),
    px(
      'horns',
      'head',
      7,
      { role: 'feature', surface: 'glossy' },
      pa('extra', 'M64 -200C56 -220 42 -228 30 -228C40 -222 48 -212 52 -196Z'),
      pa('extra', 'M84 -204C82 -230 64 -248 36 -248C54 -238 66 -222 66 -200Z'),
      lw('M60 -232Q66 -226 68 -218', 0.6),
    ),
    px(
      'head',
      'head',
      8,
      {},
      el('base', 82, -192, 23, 17, -8),
      ca('base', 88, -188, 118, -178, 14, 10),
      sub(ca('accent', 86, -177, 114, -170, 7, 5.5), 0.45),
      ln('M96 -176Q108 -174 118 -176'),
      lw('M114 -186L118 -184', 0.6),
    ),
    px(
      'wing',
      'wingN',
      9,
      { role: 'hook' },
      ...sheaf(
        [-8, -112],
        [6, -182],
        [
          [240, 56],
          [212, 80],
          [186, 92],
          [162, 88],
          [140, 74],
        ],
        [-58, -100],
        26,
      ),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [84, -198],
      [98, -199],
    ],
    size: 20,
    iris: 'second',
  },
  head: [84, -192],
  mouth: [116, -176],
  center: [-16, -88],
  k: 0.92,
  dx: 2,
  motion: motion('breathe', 'swoop', 0.3, 0.025),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'wings fanned like wheat sheaves: straw stalk ribs, each tipped with a ripe gold grain head',
  batch: 'P13',
});

export default {
  provenance: provenance('content/families/sheafwyrm/brief.ts', 'P13', 1),
  arts: growingStages(
    [sheafwyrm],
    ['strawcoil', 22, 0.9609, 4, 0, 'm'],
    ['sheaflet', 18, 0.9474, 6, 0, 'xs'],
  ),
} satisfies FormArtModule;
