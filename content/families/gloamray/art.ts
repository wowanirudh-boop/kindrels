import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ci,
  el,
  form,
  hemBand,
  hollowEyes,
  ln,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
  wispTrail,
} from '../../art/plans/kit';

const family = 'gloamray';
const palette = { base: '#9FD8CC', second: '#2F5A5C', accent: '#A68AF0', extra: '#EFE6D2' };
const gel = { surface: 'gel' } as const;
type P = [number, number];

/** Dorsal thorns: small rounded bone nubs spaced along the midline, each with a shadow seam. */
const nubs = (pts: [number, number, number][]) =>
  pts.flatMap(([x, y, s]) => [
    sub(ci('extra', x, y, s), 0.4),
    lw(`M${x - s} ${y + s + 2}Q${x} ${y + s + 5} ${x + s} ${y + s + 2}`, 0.5),
  ]);

/** Faint cartilage fin rays fanning from the wing root. */
const rays = (root: P, tips: P[]) =>
  tips.map(([x, y]) =>
    lw(`M${root[0]} ${root[1]}Q${(root[0] + x) / 2} ${(root[1] + y) / 2 + 4} ${x} ${y}`, 0.5),
  );

/** A slate whip tail with bone vertebrae and a violet wisp at the tip. */
const tail = (pts: [number, number, number][]) => {
  const out = [pa('second', tube(pts))];
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y, w] = pts[i] as [number, number, number];
    out.push(sub(ci('extra', x, y, Math.max(6.5, w * 0.75)), 0.4));
  }
  // The tip frays into a violet ghost wisp, drifting back and down.
  const [x, y, w] = pts[pts.length - 1] as [number, number, number];
  out.unshift(
    wispTrail('accent', [x - w * 1.8, y - 10], [x + w * 2.4, y - 4], w * 5.6, {
      angle: 92,
      lobes: 2,
      curl: -0.7,
    }),
  );
  return out;
};

/** The head: a raised crown behind the rostrum, spiracles behind the eyes and a mouth line under the snout. */
const head = (x: number, y: number, s: number) => [
  sub(el('base', x, y, 26 * s, 15 * s, -6), 0.45),
  lw(`M${x - 18 * s} ${y - 12 * s}Q${x - 24 * s} ${y - 6 * s} ${x - 18 * s} ${y}`, 0.8),
  lw(`M${x - 6 * s} ${y + 2 * s}Q${x - 12 * s} ${y + 8 * s} ${x - 6 * s} ${y + 14 * s}`, 0.8),
  ln(`M${x + 2 * s} ${y + 22 * s}Q${x + 16 * s} ${y + 24 * s} ${x + 28 * s} ${y + 16 * s}`),
];

const gloamray = form({
  id: 'gloamray',
  family,
  plan: 'ray',
  cls: 's',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      pa('base', 'M34 -128Q-8 -166 -84 -200Q-78 -160 -62 -116Z'),
      ...rays(
        [16, -128],
        [
          [-74, -186],
          [-66, -160],
          [-52, -134],
        ],
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...gel, role: 'hook' },
      ...tail([
        [-60, -108, 9],
        [-90, -102, 7],
        [-112, -84, 6.5],
        [-118, -58, 6],
      ]),
    ),
    px(
      'body',
      'body',
      3,
      { ...gel, role: 'hook', belly: { fill: 'second', depth: 0.3 } },
      pa('base', 'M-70 -108Q-30 -138 40 -136Q98 -132 128 -110Q100 -88 40 -84Q-30 -80 -70 -108Z'),
      ...nubs([
        [52, -116, 6.5],
        [26, -114, 6.5],
        [0, -113, 6],
        [-24, -111, 6],
        [-46, -109, 6],
      ]),
    ),
    px(
      'wing',
      'wingN',
      4,
      gel,
      pa('base', 'M50 -96Q12 -58 -78 -26Q-58 -62 -62 -100Z'),
      ...rays(
        [36, -94],
        [
          [-66, -36],
          [-60, -58],
          [-54, -80],
          [-14, -54],
        ],
      ),
      hemBand('extra', -90, 20, -52, 40, { n: 3, h: 7 }),
    ),
    px('head', 'head', 5, gel, ...head(96, -118, 1)),
  ],
  eyes: hollowEyes({
    style: 'glow',
    at: [
      [92, -124],
      [108, -116],
    ],
    size: 21,
    iris: 'accent',
  }),
  head: [96, -116],
  mouth: [118, -98],
  center: [10, -108],
  k: 0.88,
  motion: motion('hover', 'swoop', 0.4, 0.04),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a pale see-through skate with bone thorn nubs down its back and a vertebrae-chain tail',
  batch: 'P05',
});

/**
 * Tilts a stage drawn level: every prim and socket turns by `deg` degrees about `pivot`
 * (negative lifts the nose). Paths here use only absolute M, L, Q, C and Z commands.
 */
function tilt(deg: number, pivot: P) {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const rd = (v: number) => Math.round(v * 10) / 10;
  const T = ([x, y]: P): P => {
    const dx = x - pivot[0];
    const dy = y - pivot[1];
    return [rd(pivot[0] + dx * c - dy * s), rd(pivot[1] + dx * s + dy * c)];
  };
  const prim = (p: Prim): Prim => {
    if (typeof p.d === 'string') {
      const nums = p.d.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? [];
      let i = 0;
      const d = p.d.replace(/-?(?:\d+\.?\d*|\.\d+)/g, () => {
        const k = i++;
        const even = k % 2 === 0;
        const x = Number(nums[even ? k : k - 1]);
        const y = Number(nums[even ? k + 1 : k]);
        const q = T([x, y]);
        return String(even ? q[0] : q[1]);
      });
      return { ...p, d };
    }
    const d = [...p.d];
    const n = p.k === 'poly' ? d.length / 2 : p.k === 'capsule' || p.k === 'leaf' ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const q = T([d[2 * i] as number, d[2 * i + 1] as number]);
      d[2 * i] = q[0];
      d[2 * i + 1] = q[1];
    }
    if (p.k === 'ellipse') d[4] = ((d[4] as number | undefined) ?? 0) + deg;
    return { ...p, d };
  };
  return { T, piece: (q: ArtPiece): ArtPiece => ({ ...q, prims: q.prims.map(prim) }) };
}

/** The lure: a slender slate stalk arching forward off the crown to a glowing violet bulb. */
const lure = (pts: [number, number, number][], r: number) => {
  const [x, y] = pts[pts.length - 1] as [number, number, number];
  return [
    pa('second', tube(pts)),
    ci('accent', x, y, r),
    sub(ci('extra', x - r * 0.3, y - r * 0.3, r * 0.45), 0.4),
  ];
};

/**
 * Gloamtide: drawn level, then banked nose-up as it rises. Its pectoral wings have grown into long
 * scythes raised high in an upstroke, their trailing edges torn into fog, and a glowing lure arches
 * off its crown in front of the snout.
 */
const climb = tilt(-10, [10, -126]);

const gloamtide = form({
  id: 'gloamtide',
  family,
  plan: 'ray',
  cls: 'l',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      pa(
        'base',
        'M60 -146Q24 -222 -46 -292Q-40 -268 -56 -256L-40 -244L-60 -232L-40 -218L-58 -202L-34 -192L-48 -172L-22 -166L-20 -146Z',
      ),
      ...rays(
        [40, -150],
        [
          [-44, -278],
          [-46, -240],
          [-42, -206],
          [-30, -172],
        ],
      ),
    ),
    px(
      'tail',
      'tail1',
      2,
      { ...gel, role: 'hook' },
      ...tail([
        [-66, -124, 11],
        [-92, -116, 9],
        [-102, -94, 8],
        [-98, -70, 7.5],
        [-82, -56, 7],
      ]),
    ),
    px(
      'wing',
      'wingN',
      2,
      gel,
      pa(
        'base',
        'M40 -140Q-16 -212 -106 -276Q-98 -252 -110 -240L-90 -230L-110 -214L-86 -202L-102 -184L-78 -176L-92 -156L-66 -150L-70 -130Z',
      ),
      ...rays(
        [16, -144],
        [
          [-98, -262],
          [-98, -222],
          [-90, -190],
          [-78, -160],
        ],
      ),
    ),
    px(
      'lure',
      'crest',
      2,
      { surface: 'glossy' },
      ...lure(
        [
          [96, -150, 6.5],
          [104, -186, 6.4],
          [126, -206, 6.2],
          [146, -200, 6],
          [151, -182, 6],
        ],
        14,
      ),
    ),
    px(
      'body',
      'body',
      3,
      { ...gel, role: 'hook', belly: { fill: 'second', depth: 0.3 } },
      pa('base', 'M-78 -124Q-34 -160 46 -158Q110 -152 132 -128Q106 -102 46 -98Q-34 -94 -78 -124Z'),
      pa('base', 'M44 -104Q14 -60 -44 -46Q-30 -74 -34 -100Z'),
      lw('M34 -100Q6 -70 -34 -56', 0.5),
      mk(pa('accent', 'M74 -140Q0 -146 -66 -134Q0 -120 74 -124Z')),
      ...nubs([
        [60, -132, 7],
        [34, -131, 7],
        [8, -130, 6.5],
        [-18, -128, 6.5],
        [-42, -126, 6],
        [-62, -124, 6],
      ]),
    ),
    px('head', 'head', 5, gel, ...head(102, -136, 1.1)),
  ].map(climb.piece),
  eyes: hollowEyes({
    style: 'glow',
    at: [climb.T([98, -144]), climb.T([116, -134])],
    size: 22,
    iris: 'accent',
  }),
  head: climb.T([102, -134]),
  mouth: climb.T([126, -114]),
  center: [10, -150],
  k: 0.84,
  dx: -8,
  dy: 6,
  motion: motion('hover', 'swoop', 0.3, 0.035),
  anatomy: ['fins', 'tail', 'floating'],
  hook: 'a vast ghost skate rising on long fog-torn scythe wings raised high, a glowing lure arched off its crown above the bone-thorn row',
  batch: 'P05',
});

export default {
  provenance: provenance('content/families/gloamray/brief.ts', 'P05', 1),
  arts: growingStages([gloamray, gloamtide], ['gloamfin', 0, 1, 0, 22, 'm']),
} satisfies FormArtModule;
