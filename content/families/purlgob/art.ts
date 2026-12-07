import type { ArtPiece, FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, lw, mk, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'purlgob';
/** Teal body, cream belly and disc, pale aqua fins, coral spots and eyespot. */
const palette = { base: '#2E9C9A', second: '#F1E6C8', accent: '#A6E6DC', extra: '#EE8748' };
const r = (v: number) => Math.round(v * 10) / 10;
type XY = [number, number];

/** Rotates a whole drawing by `deg` about (px, py): the climbing tilt (negative = head up). */
function tilt(pieces: ArtPiece[], deg: number, px0: number, py0: number): ArtPiece[] {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const T = (x: number, y: number): XY => [
    r(px0 + (x - px0) * c - (y - py0) * s),
    r(py0 + (x - px0) * s + (y - py0) * c),
  ];
  const one = (p: Prim): Prim => {
    if (typeof p.d === 'string') {
      const nums = p.d.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? [];
      const out: number[] = [];
      for (let i = 0; i + 1 < nums.length; i += 2) out.push(...T(Number(nums[i]), Number(nums[i + 1])));
      let j = 0;
      return { ...p, d: p.d.replace(/-?(?:\d+\.?\d*|\.\d+)/g, () => String(out[j++])) };
    }
    const d = [...p.d];
    if (p.k === 'circle' || p.k === 'ellipse') {
      const [x, y] = T(d[0] as number, d[1] as number);
      d[0] = x;
      d[1] = y;
      if (p.k === 'ellipse') d[4] = (d[4] ?? 0) + deg;
    } else {
      const pairs = p.k === 'poly' ? d.length / 2 : 2;
      for (let i = 0; i < pairs; i++) {
        const [x, y] = T(d[2 * i] as number, d[2 * i + 1] as number);
        d[2 * i] = x;
        d[2 * i + 1] = y;
      }
    }
    return { ...p, d };
  };
  return pieces.map((p) => ({ ...p, prims: p.prims.map(one) }));
}
const tiltPt = (p: XY, deg: number, px0: number, py0: number): XY => {
  const a = (deg * Math.PI) / 180;
  return [
    r(px0 + (p[0] - px0) * Math.cos(a) - (p[1] - py0) * Math.sin(a)),
    r(py0 + (p[0] - px0) * Math.sin(a) + (p[1] - py0) * Math.cos(a)),
  ];
};

/** A fan fin from `root` between angles a0 and a1 (degrees, 0 = right, 90 = down): scalloped rim and rays. */
function fan(fill: 'accent' | 'base', root: XY, a0: number, a1: number, len: number, n: number, rays = true) {
  const P = (a: number, l: number): XY => [
    r(root[0] + Math.cos((a * Math.PI) / 180) * l),
    r(root[1] + Math.sin((a * Math.PI) / 180) * l),
  ];
  const tips: XY[] = [];
  for (let i = 0; i <= n; i++) tips.push(P(a0 + ((a1 - a0) * i) / n, len));
  let d = `M${root[0]} ${root[1]}L${tips[0]?.join(' ')}`;
  for (let i = 1; i <= n; i++) {
    const mid = P(a0 + ((a1 - a0) * (i - 0.5)) / n, len * 0.86);
    d += `Q${mid.join(' ')} ${tips[i]?.join(' ')}`;
  }
  const out: Prim[] = [pa(fill, `${d}Z`)];
  if (rays)
    for (let i = 1; i < n; i++) {
      const t = P(a0 + ((a1 - a0) * i) / n, len * 0.8);
      out.push(lw(`M${root[0]} ${root[1]}L${t[0]} ${t[1]}`, 0.6));
    }
  return out;
}

/**
 * The sucker disc: the fused pelvic fins grown from the belly into a shallow cup that presses on
 * the stone. Its root hides behind the belly; the rim is scalloped by the fin rays, with ray seams.
 */
const disc = (x: number, w: number, top: number) => {
  let rim = '';
  for (let i = 0; i < 4; i++) {
    const a = x - w * 0.78 + (w * 1.56 * (i + 1)) / 4;
    const m = x - w * 0.78 + (w * 1.56 * (i + 0.5)) / 4;
    rim += `Q${r(m)} -5 ${r(a)} 0`;
  }
  return [
    pa(
      'accent',
      `M${r(x - w * 0.55)} ${top}Q${r(x - w * 1.02)} ${r(top * 0.35)} ${r(x - w * 0.78)} 0${rim}Q${r(x + w * 1.02)} ${r(top * 0.35)} ${r(x + w * 0.55)} ${top}Z`,
    ),
    lw(`M${r(x - w * 0.3)} ${top + 4}L${r(x - w * 0.5)} -4`, 0.6),
    lw(`M${x} ${top + 4}L${x} -4`, 0.6),
    lw(`M${r(x + w * 0.3)} ${top + 4}L${r(x + w * 0.5)} -4`, 0.6),
  ];
};

const purlgob = form({
  id: 'purlgob',
  family,
  batch: 'P11',
  plan: 'swimmer',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc('fluke', 'tail2', 1, ...fan('base', [-88, -54], 145, 215, 38, 4)),
    pc('dorsal2', 'tail1', 2, pa('base', 'M-86 -64Q-80 -92 -48 -98L-36 -88Z'), lw('M-76 -70L-64 -90', 0.6)),
    px(
      'sail',
      'crest',
      2,
      { role: 'hook' },
      pa('accent', 'M-44 -92C-56 -128 -38 -156 -10 -152C10 -148 16 -124 8 -100Z'),
      lw('M-34 -96L-34 -140', 0.6),
      lw('M-18 -98L-12 -146', 0.6),
      lw('M-2 -100L4 -136', 0.6),
      mk(ci('extra', -20, -128, 9)),
    ),
    pc('disc', 'legFN', 3, ...disc(26, 30, -28)),
    px(
      'body',
      'body',
      4,
      {
        belly: { fill: 'second', depth: 0.28 },
        marking: { kind: 'spots', fill: 'extra', n: 5, size: 0.07, seed: 3, area: [0.05, 0.15, 0.6, 0.55] },
      },
      pa(
        'base',
        tube([
          [-92, -52, 12],
          [-66, -56, 26],
          [-30, -60, 38],
          [6, -62, 44],
        ]),
      ),
      el('base', 40, -64, 52, 44),
      ci('base', 34, -100, 16),
      ci('base', 58, -102, 16),
      lw('M18 -96Q4 -66 20 -34', 0.8),
      sub(ca('second', 92, -54, 66, -42, 7, 5.5), 0.45),
      lw('M96 -55Q82 -46 62 -44', 0.9),
      lw('M-82 -56Q-40 -74 12 -70', 0.6),
      lw('M10 -88Q2 -66 12 -42', 0.6),
    ),
    pc('fin', 'wingN', 5, ...fan('accent', [14, -54], 105, 165, 42, 4)),
  ],
  eyes: {
    style: 'round',
    at: [
      [34, -104],
      [58, -106],
    ],
    size: 24,
    iris: 'extra',
  },
  head: [44, -70],
  mouth: [94, -50],
  center: [-10, -60],
  motion: motion('swim', 'lunge', 0.4, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a rounded rayed sail fin with a coral eyespot on a stout goby gripping the stone with its sucker disc',
});

/** Frilled gill fan: a ruffle of short rayed lobes behind the cheek. */
const gillFrill = (x: number, y: number, h: number) =>
  [188, 214, 240].flatMap((a, i) => {
    const t = (a * Math.PI) / 180;
    const l = h * (1 - i * 0.12);
    const ex = r(x + Math.cos(t) * l);
    const ey = r(y + Math.sin(t) * l);
    return [
      sub(lf('extra', x, y, ex, ey, 13, i === 1 ? 0 : 3), 0.45),
      lw(`M${x} ${y}L${r(x + Math.cos(t) * l * 0.8)} ${r(y + Math.sin(t) * l * 0.8)}`, 0.6),
    ];
  });

const T2 = -12;
const P2: XY = [20, -6];
const purlgill = form({
  id: 'purlgill',
  family,
  batch: 'P11',
  plan: 'swimmer',
  cls: 'm',
  palette,
  surface: 'glossy',
  pieces: tilt(
    [
      pc('fluke', 'tail2', 1, ...fan('base', [-96, -46], 145, 215, 32, 5)),
      pc(
        'dorsal2',
        'tail1',
        2,
        pa('base', 'M-92 -54Q-88 -84 -56 -94L-44 -84Z'),
        lw('M-82 -60L-72 -84', 0.6),
      ),
      px(
        'sail',
        'crest',
        2,
        { role: 'hook' },
        pa(
          'accent',
          'M-50 -90L-58 -150Q-50 -152 -42 -166Q-34 -160 -26 -178Q-18 -170 -8 -184Q2 -172 12 -170Q22 -150 16 -102Z',
        ),
        lw('M-42 -94L-42 -160', 0.6),
        lw('M-26 -96L-24 -172', 0.6),
        lw('M-8 -98L-8 -178', 0.6),
        lw('M6 -100L10 -166', 0.6),
        mk(ci('extra', -16, -140, 10)),
      ),
      pc('disc', 'legFN', 3, ...disc(28, 34, -28)),
      px(
        'body',
        'body',
        5,
        {
          belly: { fill: 'second', depth: 0.28 },
          marking: { kind: 'spots', fill: 'extra', n: 6, size: 0.06, seed: 5, area: [0.05, 0.15, 0.6, 0.55] },
        },
        pa(
          'base',
          tube([
            [-100, -44, 12],
            [-74, -50, 28],
            [-36, -56, 42],
            [4, -60, 48],
          ]),
        ),
        el('base', 42, -64, 56, 46),
        ci('base', 34, -104, 17),
        ci('base', 60, -106, 17),
        lw('M22 -98Q8 -66 24 -32', 0.8),
        sub(ca('second', 98, -54, 70, -42, 7.5, 6), 0.45),
        lw('M102 -55Q88 -46 66 -44', 0.9),
        lw('M-90 -48Q-44 -70 12 -70', 0.6),
      ),
      px('gill', 'earN', 6, { role: 'feature' }, ...gillFrill(12, -86, 44)),
      pc('fin', 'wingN', 7, ...fan('accent', [16, -50], 100, 160, 46, 5)),
    ],
    T2,
    P2[0],
    P2[1],
  ),
  eyes: {
    style: 'round',
    at: [tiltPt([34, -108], T2, P2[0], P2[1]), tiltPt([60, -110], T2, P2[0], P2[1])],
    size: 24,
    iris: 'extra',
  },
  head: tiltPt([46, -72], T2, P2[0], P2[1]),
  mouth: tiltPt([100, -50], T2, P2[0], P2[1]),
  center: tiltPt([-10, -60], T2, P2[0], P2[1]),
  dx: 8,
  dy: -4,
  motion: motion('swim', 'lunge', 0.38, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a tall spined sail with a coral eyespot on a goby climbing head-up, with frilled gill fans',
});

/** A pectoral fin used as a prop: a short fleshy base and a wide rayed fan planted on the stone. */
const prop = (x: number, y: number, len: number) => [
  ...fan('accent', [x, y], 50, 118, len, 4),
  sub(el('base', x, y + 4, 14, 11, 60), 0.5),
];

const T3 = -18;
const P3: XY = [-110, -20];
const purlspout = form({
  id: 'purlspout',
  family,
  batch: 'P11',
  plan: 'swimmer',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: tilt(
    [
      pc(
        'fluke',
        'tail2',
        1,
        pa('base', 'M-84 -74Q-112 -58 -132 -30Q-104 -20 -80 -18Z'),
        lw('M-96 -40L-124 -32', 0.6),
        lw('M-92 -58L-118 -40', 0.6),
      ),
      px(
        'sail',
        'crest',
        2,
        { role: 'hook' },
        pa(
          'accent',
          'M-96 -60Q-92 -92 -74 -104Q-66 -118 -58 -132Q-48 -130 -38 -154Q-26 -148 -16 -174Q-2 -162 8 -180Q18 -164 28 -160Q42 -140 40 -100Z',
        ),
        lw('M-80 -74L-76 -102', 0.6),
        lw('M-58 -82L-56 -136', 0.6),
        lw('M-36 -90L-30 -158', 0.6),
        lw('M-12 -96L-6 -170', 0.6),
        lw('M12 -100L18 -160', 0.6),
        mk(ci('extra', -14, -140, 11)),
      ),
      px(
        'body',
        'body',
        5,
        {
          surface: 'glossy',
          belly: { fill: 'second', depth: 0.28 },
          marking: {
            kind: 'spots',
            fill: 'extra',
            n: 7,
            size: 0.05,
            seed: 8,
            area: [0.05, 0.15, 0.62, 0.55],
          },
        },
        pa(
          'base',
          tube([
            [-118, -30, 8],
            [-90, -40, 26],
            [-44, -54, 48],
            [6, -64, 56],
          ]),
        ),
        el('base', 50, -66, 56, 50),
        ci('base', 44, -110, 16),
        ci('base', 68, -112, 16),
        lw('M34 -104Q20 -70 36 -30', 0.8),
        sub(ca('second', 106, -56, 76, -42, 8, 6.5), 0.45),
        lw('M110 -57Q96 -47 72 -44', 0.9),
        lw('M-104 -38Q-50 -66 16 -74', 0.6),
      ),
      px('gill', 'earN', 6, { role: 'feature' }, ...gillFrill(22, -92, 48)),
    ],
    T3,
    P3[0],
    P3[1],
  ).concat([
    pc('lobeF', 'legFF', 0, ...prop(6, -62, 64)),
    pc('disc', 'legFN', 0, ...disc(-34, 34, -34)),
    px('lobe', 'wingN', 7, { role: 'feature' }, ...prop(30, -66, 68)),
  ]),
  eyes: {
    style: 'round',
    at: [tiltPt([44, -114], T3, P3[0], P3[1]), tiltPt([68, -116], T3, P3[0], P3[1])],
    size: 24,
    iris: 'extra',
    lid: 0.2,
  },
  head: tiltPt([54, -72], T3, P3[0], P3[1]),
  mouth: tiltPt([108, -52], T3, P3[0], P3[1]),
  center: tiltPt([-10, -60], T3, P3[0], P3[1]),
  dx: 14,
  motion: motion('breathe', 'slam', 0.32, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
  hook: 'a tall rayed sail along the whole back of a heavy goby braced on fan-tipped pectoral fins and its sucker disc',
});

export default {
  provenance: provenance('content/families/purlgob/brief.ts', 'P11', 1),
  arts: [purlgob, purlgill, purlspout],
} satisfies FormArtModule;
