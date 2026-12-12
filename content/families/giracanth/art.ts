import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  mk,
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

const family = 'giracanth';
/** Sage hide, straw-cream mane and belly, ochre bark (plates, branches, hooves), acacia-yellow blossom. */
const palette = { base: '#7E9A52', second: '#F1E6C4', accent: '#8C7A3E', extra: '#F4C83A' };
type P3 = [number, number, number];
type XY = [number, number];

/** A long leg: haunch, a jointed shin with a bark ridge, an ochre hoof. */
const leg = (hip: XY, knee: XY, ankle: XY, t: number) => [
  ...limb({ hip, knee, ankle, thigh: t, shin: 7, fill: 'base', foot: 'hoof', footFill: 'accent' }),
  lw(`M${knee[0] - 6} ${knee[1] + 12}Q${knee[0]} ${knee[1] + 16} ${knee[0] + 6} ${knee[1] + 12}`, 0.7),
];

/** A flat acacia tier: a gently lobed top and a scalloped leafy underside. */
function tier(x0: number, x1: number, top: number, bot: number, n: number): string {
  const step = (x1 - x0) / n;
  let d = `M${x0} ${bot - 4}C${x0} ${top + 3} ${x0 + 8} ${top} ${x0 + 22} ${top}`;
  for (let i = 1; i <= 4; i++)
    d += `Q${x0 + 22 + ((x1 - x0 - 44) * (i - 0.5)) / 4} ${top - 5} ${x0 + 22 + ((x1 - x0 - 44) * i) / 4} ${top}`;
  d += `C${x1 - 8} ${top} ${x1} ${top + 3} ${x1} ${bot - 4}`;
  for (let i = n - 1; i >= 0; i--) d += `Q${x0 + step * (i + 0.5)} ${bot + 7} ${x0 + step * i} ${bot - 3}`;
  return `${d}Z`;
}

/** A puffball blossom cluster: three yellow balls. */
const puff = (x: number, y: number) => [
  sub(ci('extra', x - 6, y, 5.5), 0.4),
  sub(ci('extra', x + 6, y, 5.5), 0.4),
  sub(ci('extra', x, y - 6, 5.5), 0.4),
];

/** A gnarled bark branch. */
const branch = (pts: P3[]) => pa('accent', tube(pts));

const neck: P3[] = [
  [6, -106, 19],
  [28, -128, 14],
  [48, -146, 11.5],
  [60, -156, 11],
];

const giracanth = form({
  id: 'giracanth',
  family,
  plan: 'longneck',
  cls: 'xl',
  palette,
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([4, -82], [0, -46], [6, -12], 7),
      ...leg([-72, -80], [-62, -46], [-74, -12], 9),
    ),
    pc(
      'tail',
      'tail1',
      2,
      ca('base', -70, -108, -88, -66, 6, 5.5),
      sub(tuft('second', [-88, -72], [-92, -48], 3, 14), 0.45),
    ),
    px(
      'mane',
      'earN',
      2,
      { surface: 'fur', role: 'feature' },
      sub(tuft('second', [12, -124], [-6, -144], 4, 24), 0.5),
      sub(tuft('second', [34, -144], [22, -164], 3, 18), 0.5),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'second', depth: 0.28 } },
      el('base', -22, -100, 54, 28, -12),
      pa('base', tube(neck)),
      mk(po('accent', -70, -120, -46, -132, -36, -112, -58, -98)),
      mk(po('accent', -30, -132, -2, -132, 4, -112, -26, -106)),
      mk(po('accent', -54, -92, -36, -98, -26, -86, -46, -80)),
      lw('M18 -114Q28 -120 32 -130', 0.7),
      lw('M40 -134Q46 -140 46 -150', 0.7),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ...leg([18, -82], [22, -46], [20, -12], 7.5),
      ...leg([-56, -82], [-44, -46], [-58, -12], 10),
    ),
    px(
      'crown',
      'crest',
      5,
      { role: 'hook' },
      branch([
        [66, -164, 6.5],
        [46, -178, 6],
        [16, -188, 5.5],
        [-24, -194, 5.2],
        [-56, -204, 5.2],
      ]),
      branch([
        [46, -178, 5.5],
        [32, -206, 5.2],
      ]),
      branch([
        [16, -188, 5.5],
        [-6, -214, 5.2],
      ]),
      branch([
        [-24, -194, 5.2],
        [-42, -216, 5.2],
      ]),
      branch([
        [78, -164, 6.5],
        [94, -180, 6],
        [112, -196, 5.2],
      ]),
      branch([
        [94, -180, 5.5],
        [86, -212, 5.2],
      ]),
      branch([
        [72, -166, 6],
        [64, -200, 5.5],
        [58, -232, 5.2],
      ]),
      lw('M40 -183L48 -172', 0.7),
      lw('M6 -193L12 -182', 0.7),
      lw('M88 -183L98 -176', 0.7),
      pa('base', tier(-50, 58, -240, -230, 6)),
      pa('base', tier(-86, 92, -226, -214, 9)),
      pa('base', tier(-116, 120, -210, -198, 12)),
      ...puff(-84, -206),
      ...puff(-14, -208),
      ...puff(78, -206),
      ...puff(30, -224),
    ),
    pc(
      'ear',
      'earN',
      6,
      lf('base', 62, -164, 42, -172, 16, -3),
      sub(lf('second', 60, -165, 46, -171, 11, -2), 0.4),
    ),
    px(
      'head',
      'head',
      7,
      {},
      el('base', 74, -156, 26, 15, 16),
      sub(el('second', 92, -146, 13, 8.5, 28), 0.5),
      ln('M101 -139Q94 -136 86 -141'),
    ),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [70, -161],
      [84, -157],
    ],
    size: 19,
    iris: 'extra',
  },
  head: [74, -156],
  mouth: [100, -140],
  center: [-22, -100],
  motion: motion('sway', 'strike', 0.25, 0.02),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'gnarled forking acacia branches grow from its horns into a broad flat canopy in three tiers, wider than its body',
  k: 0.98,
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/giracanth/brief.ts', 'P05', 1),
  arts: growingStages([giracanth], ['spirethorn', 16, 1, -1, 0, 'm'], ['giraspur', 0, 1.0324, -3, 0, 'xs']),
} satisfies FormArtModule;
