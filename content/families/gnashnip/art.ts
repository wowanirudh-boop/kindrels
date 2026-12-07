import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, type XY } from '../../art/plans/arachnid';
import { claws, el, form, lw, motion, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'gnashnip';
/** Terracotta body, dark umber jaw fingers and bands, pale lime pads and eyes, cream teeth and leg bands. */
const palette = { base: '#E0622A', second: '#3B2620', accent: '#C6E070', extra: '#F3E3C2' };
const r = Math.round;

/**
 * One chelicera from the head front at (x, y), reaching forward at `a` degrees (+ is down): a
 * swollen terracotta base, a long umber upper finger hooking down, a shorter lower finger hooking
 * up (the gape opens by `gape` degrees each way) and a cream tooth in the gap.
 */
function jaw(x: number, y: number, len: number, t: number, a: number, gape: number, near: boolean): Prim[] {
  const c = Math.cos((a * Math.PI) / 180);
  const s = Math.sin((a * Math.PI) / 180);
  const at = (u: number, v: number): XY => [r(x + c * u - s * v), r(y + s * u + c * v)];
  const mid = at(len * 0.24, 0);
  const out: Prim[] = [
    el('base', mid[0], mid[1], len * 0.34, t, a),
    ...claws('second', [at(len * 0.46, -t * 0.4)], len * 0.62, a - gape, 0.5),
    ...claws('second', [at(len * 0.46, t * 0.45)], len * 0.46, a + gape, -0.5),
  ];
  if (near) {
    out.push(
      ...claws('extra', [at(len * 0.52, 0)], 11, a + 10, 0.15),
      lw(
        `M${at(len * 0.18, -t * 0.85).join(' ')}Q${at(len * 0.26, 0).join(' ')} ${at(len * 0.18, t * 0.85).join(' ')}`,
        0.55,
      ),
    );
  }
  return out;
}

/** A long leg-like pedipalp: bent forward, ending in a pale lime sticky pad. */
function palp(pts: XY[], rad: number): Prim[] {
  const f = pts[pts.length - 1] as XY;
  return [...aLeg('base', pts, rad), sub(el('accent', f[0] + 3, f[1], 10, 8, 0), 0.45)];
}

/** The hairy segmented abdomen with a bristle tuft at the rear. */
function abdomen(x: number, y: number, rx: number, ry: number, tilt: number): Prim[] {
  const t = (tilt * Math.PI) / 180;
  const rear: XY = [r(x - rx * Math.cos(t) * 0.92), r(y - rx * Math.sin(t) * 0.92)];
  return [el('base', x, y, rx, ry, tilt), sub(tuft('base', rear, [rear[0] - 16, rear[1] - 8], 3, 22), 0.45)];
}

/** Gnashnip: a low sprint, legs splayed wide from one thorax, palps and jaws thrust forward. */
const gnashnip = form({
  id: 'gnashnip',
  family,
  plan: 'arachnid',
  cls: 's',
  surface: 'chitin',
  batch: 'T23c',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [18, -48],
          [40, -80],
          [62, -50],
          [68, -18],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [10, -48],
          [6, -84],
          [10, -50],
          [10, -18],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [2, -48],
          [-26, -82],
          [-54, -50],
          [-62, -18],
        ],
        5.6,
      ),
      ...aLeg(
        'base',
        [
          [-6, -48],
          [-50, -78],
          [-82, -48],
          [-92, -20],
        ],
        5.6,
      ),
    ),
    pc(
      'palpF',
      'armF',
      2,
      ...palp(
        [
          [44, -58],
          [60, -104],
          [74, -134],
          [80, -150],
        ],
        6,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur', marking: { kind: 'bands', fill: 'second', n: 4, size: 0.16, angle: 80 } },
      ...abdomen(-32, -46, 36, 22, 6),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...aLeg(
        'base',
        [
          [-4, -38],
          [-44, -82],
          [-80, -40],
          [-100, -5],
        ],
        6.6,
        { band: 'extra' },
      ),
      ...aLeg(
        'base',
        [
          [4, -36],
          [-16, -88],
          [-38, -44],
          [-46, -5],
        ],
        6.6,
        { band: 'extra' },
      ),
      ...aLeg(
        'base',
        [
          [14, -36],
          [22, -88],
          [38, -44],
          [44, -5],
        ],
        6.6,
        { band: 'extra' },
      ),
      ...aLeg(
        'base',
        [
          [22, -38],
          [56, -84],
          [84, -44],
          [96, -5],
        ],
        6.6,
        { band: 'extra' },
      ),
    ),
    pc('jawF', 'jaw', 5, ...jaw(52, -62, 62, 12, -6, 14, false)),
    pc(
      'head',
      'head',
      6,
      el('base', 8, -46, 20, 16, 0),
      el('base', 38, -56, 25, 21, -6),
      sub(el('second', 38, -74, 12, 8, -6), 0.45),
    ),
    pc(
      'palp',
      'armN',
      7,
      ...palp(
        [
          [50, -46],
          [76, -88],
          [94, -122],
          [102, -142],
        ],
        7,
      ),
    ),
    px('jaw', 'jaw', 8, { role: 'hook' }, ...jaw(54, -52, 68, 14, 4, 16, true)),
  ],
  eyes: {
    style: 'bead',
    at: [
      [32, -78],
      [44, -76],
    ],
    size: 18,
  },
  head: [40, -64],
  mouth: [90, -50],
  center: [0, -55],
  dx: -12,
  motion: motion('breathe', 'pounce', 0.75, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a huge two-part jaw thrust forward from the head, umber fingers with cream teeth; on the final the jaws gape and cross like shears',
});

/** Gnashfang: rears the front half high, palps flung up, enormous jaws gaping and crossed like shears. */
const gnashfang = form({
  id: 'gnashfang',
  family,
  plan: 'arachnid',
  cls: 'm',
  surface: 'chitin',
  batch: 'T23c',
  palette,
  pieces: [
    pc(
      'legsF',
      'legBF',
      1,
      ...aLeg(
        'base',
        [
          [6, -76],
          [40, -124],
          [72, -120],
          [90, -102],
        ],
        5.8,
      ),
      ...aLeg(
        'base',
        [
          [0, -66],
          [30, -100],
          [56, -60],
          [64, -18],
        ],
        5.8,
      ),
      ...aLeg(
        'base',
        [
          [-8, -60],
          [-20, -104],
          [-24, -60],
          [-20, -18],
        ],
        5.8,
      ),
      ...aLeg(
        'base',
        [
          [-14, -58],
          [-58, -90],
          [-80, -50],
          [-84, -18],
        ],
        5.8,
      ),
    ),
    pc(
      'palpF',
      'armF',
      2,
      ...palp(
        [
          [20, -100],
          [22, -150],
          [6, -178],
          [-6, -190],
        ],
        6.4,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur', marking: { kind: 'bands', fill: 'second', n: 4, size: 0.16, angle: 64 } },
      ...abdomen(-42, -40, 38, 23, 18),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...aLeg(
        'base',
        [
          [-14, -50],
          [-56, -86],
          [-90, -44],
          [-106, -5],
        ],
        7,
        { band: 'extra' },
      ),
      ...aLeg(
        'base',
        [
          [-8, -54],
          [-30, -100],
          [-46, -48],
          [-52, -5],
        ],
        7,
        { band: 'extra' },
      ),
      ...aLeg(
        'base',
        [
          [0, -60],
          [22, -104],
          [42, -52],
          [48, -5],
        ],
        7,
        { band: 'extra' },
      ),
      ...aLeg(
        'base',
        [
          [6, -70],
          [44, -110],
          [80, -94],
          [100, -72],
        ],
        7,
        { band: 'extra' },
      ),
    ),
    pc('jawF', 'jaw', 5, ...jaw(28, -114, 78, 13, 24, 22, false)),
    pc(
      'head',
      'head',
      6,
      el('base', -6, -62, 21, 17, -40),
      el('base', 14, -94, 26, 22, -40),
      sub(el('second', 2, -110, 13, 8, -40), 0.45),
    ),
    pc(
      'palp',
      'armN',
      7,
      ...palp(
        [
          [22, -96],
          [44, -142],
          [56, -174],
          [60, -194],
        ],
        7.4,
      ),
    ),
    px('jaw', 'jaw', 8, { role: 'hook' }, ...jaw(34, -92, 82, 16, -16, 26, true)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [0, -116],
      [12, -114],
    ],
    size: 19,
  },
  head: [14, -96],
  mouth: [90, -90],
  center: [-10, -80],
  dx: -6,
  motion: motion('breathe', 'lunge', 0.8, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a huge two-part jaw thrust forward from the head, umber fingers with cream teeth; on the final the jaws gape and cross like shears',
});

export default {
  provenance: provenance('content/families/gnashnip/brief.ts', 'T23c', 2),
  arts: [gnashnip, gnashfang],
} satisfies FormArtModule;
