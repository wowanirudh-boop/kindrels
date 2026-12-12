import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, type XY } from '../../art/plans/arachnid';
import { growingStages } from '../../art/plans/growth';
import { claws, el, form, lw, motion, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'gnashnip';
/** Red-brown head and legs, sand abdomen and leg bands, pale lime pads, dark umber jaw fingers and bristles. */
const palette = { base: '#93402C', second: '#EBCB94', accent: '#C6E070', extra: '#3A1E16' };
const r = Math.round;

/**
 * One chelicera from the head front at (x, y), reaching forward at `a` degrees (+ is down): a
 * swollen red-brown base, a long umber upper finger hooking down, a shorter lower finger hooking
 * up (the gape opens by `gape` degrees each way) and cream teeth in the gap.
 */
function jaw(
  x: number,
  y: number,
  len: number,
  t: number,
  a: number,
  gape: number,
  near: boolean,
  teeth = 1,
): Prim[] {
  const c = Math.cos((a * Math.PI) / 180);
  const s = Math.sin((a * Math.PI) / 180);
  const at = (u: number, v: number): XY => [r(x + c * u - s * v), r(y + s * u + c * v)];
  const mid = at(len * 0.26, 0);
  const out: Prim[] = [
    el('base', mid[0], mid[1], len * 0.36, t, a),
    ...claws('extra', [at(len * 0.5, -t * 0.4)], len * 0.6, a - gape, 0.5),
    ...claws('extra', [at(len * 0.5, t * 0.45)], len * 0.46, a + gape, -0.5),
  ];
  if (near) {
    for (let i = 0; i < teeth; i++)
      out.push(...claws('second', [at(len * (0.5 + 0.12 * i), -t * 0.1)], 12, a + 60, 0.1));
    out.push(
      lw(
        `M${at(len * 0.18, -t * 0.85).join(' ')}Q${at(len * 0.28, 0).join(' ')} ${at(len * 0.18, t * 0.85).join(' ')}`,
        0.6,
      ),
    );
  }
  return out;
}

/** A long leg-like pedipalp held out ahead, ending in a pale lime sticky pad. */
function palp(pts: XY[], rad: number): Prim[] {
  const f = pts[pts.length - 1] as XY;
  const p = pts[pts.length - 2] as XY;
  const a = (Math.atan2(f[1] - p[1], f[0] - p[0]) * 180) / Math.PI;
  return [...aLeg('base', pts, rad), sub(el('accent', f[0], f[1], 11, 8, a), 0.45)];
}

/** The hairy, sand-coloured segmented abdomen with red-brown bands and a bristle tuft at the rear. */
function abdomen(x: number, y: number, rx: number, ry: number, tilt: number, bristle: number): Prim[] {
  const t = (tilt * Math.PI) / 180;
  const rear: XY = [r(x - rx * Math.cos(t) * 0.9), r(y - rx * Math.sin(t) * 0.9)];
  const dir: XY = [-Math.cos(t), -Math.sin(t)];
  return [
    el('second', x, y, rx, ry, tilt),
    sub(
      tuft('second', rear, [r(rear[0] + dir[0] * bristle), r(rear[1] + dir[1] * bristle - 6)], 3, 26),
      0.45,
    ),
  ];
}

/** The domed head: a big brow dome over a red-brown face, with a fine groove to the thorax. */
function head(x: number, y: number, rx: number, ry: number, tilt: number): Prim[] {
  return [
    el('base', r(x - rx * 0.85), r(y + ry * 0.25), r(rx * 0.7), r(ry * 0.7), tilt),
    el('base', x, y, rx, ry, tilt),
    sub(el('second', r(x + rx * 0.05), r(y - ry * 0.55), r(rx * 0.5), r(ry * 0.36), tilt), 0.45),
    lw(
      `M${r(x - rx * 0.62)} ${r(y - ry * 0.7)}Q${r(x - rx * 0.4)} ${r(y)} ${r(x - rx * 0.62)} ${r(y + ry * 0.7)}`,
      0.6,
    ),
  ];
}

/** Gnashnip: a low sprint, three pairs of thick legs splayed wide, palps raised ahead, jaws thrust forward. */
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
          [40, -40],
          [64, -96],
          [90, -40],
          [98, -5.5],
        ],
        7,
      ),
      ...aLeg(
        'base',
        [
          [18, -40],
          [24, -100],
          [44, -40],
          [50, -5.5],
        ],
        7,
      ),
      ...aLeg(
        'base',
        [
          [-2, -40],
          [-22, -98],
          [-50, -40],
          [-58, -5.5],
        ],
        7,
      ),
    ),
    pc(
      'palpF',
      'armF',
      2,
      ...palp(
        [
          [52, -58],
          [74, -122],
          [104, -134],
        ],
        7,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur', marking: { kind: 'bands', fill: 'base', n: 4, size: 0.14, angle: 78 } },
      ...abdomen(-44, -40, 38, 26, 4, 14),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...aLeg(
        'base',
        [
          [-4, -34],
          [-34, -92],
          [-72, -32],
          [-82, -5.5],
        ],
        8.6,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [14, -32],
          [6, -96],
          [-8, -32],
          [-12, -5.5],
        ],
        8.6,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [34, -34],
          [56, -94],
          [78, -32],
          [84, -5.5],
        ],
        8.6,
        { band: 'second' },
      ),
    ),
    pc('jawF', 'jaw', 5, ...jaw(56, -54, 56, 11, -4, 14, false)),
    pc('head', 'head', 6, ...head(30, -54, 30, 25, -4)),
    pc(
      'palp',
      'armN',
      7,
      ...palp(
        [
          [58, -42],
          [90, -94],
          [118, -108],
        ],
        8,
      ),
    ),
    px('jaw', 'jaw', 8, { role: 'hook' }, ...jaw(56, -42, 62, 14, 6, 16, true)),
  ],
  eyes: {
    style: 'round',
    at: [
      [28, -70],
      [43, -67],
    ],
    size: 21,
  },
  head: [30, -58],
  mouth: [96, -42],
  center: [0, -44],
  dx: -14,
  motion: motion('breathe', 'pounce', 0.75, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a huge two-part jaw thrust forward from the head, umber fingers with cream teeth; on the final the jaws gape and cross like shears',
});

/**
 * Gnashfang: a threat display. The hairy abdomen swings up high behind under a dark bristle
 * crest, the head drops low and forward, a front leg lifts and the palps fling wide; the jaws grow
 * enormous with a row of cream teeth, gaping and crossed like shears.
 */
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
          [18, -56],
          [30, -128],
          [58, -172],
          [74, -170],
        ],
        7.6,
      ),
      ...aLeg(
        'base',
        [
          [0, -46],
          [8, -92],
          [30, -34],
          [36, -5.5],
        ],
        7.6,
      ),
      ...aLeg(
        'base',
        [
          [-18, -48],
          [-30, -96],
          [-52, -34],
          [-58, -5.5],
        ],
        7.6,
      ),
    ),
    pc(
      'palpF',
      'armF',
      2,
      ...palp(
        [
          [56, -50],
          [86, -82],
          [114, -84],
        ],
        7.4,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur', marking: { kind: 'bands', fill: 'base', n: 5, size: 0.13, angle: 8 } },
      ...abdomen(-44, -132, 62, 34, 80, 18),
      // Bristle crest: two stiff dark tufts down the raised abdomen's back.
      sub(tuft('extra', [-72, -150], [-96, -156], 3, 20, false), 0.45),
      sub(tuft('extra', [-70, -112], [-98, -112], 3, 18, false), 0.45),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...aLeg(
        'base',
        [
          [-12, -44],
          [-42, -94],
          [-80, -32],
          [-90, -5.5],
        ],
        9.4,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [8, -40],
          [0, -94],
          [-10, -32],
          [-14, -5.5],
        ],
        9.4,
        { band: 'second' },
      ),
      ...aLeg(
        'base',
        [
          [26, -50],
          [48, -124],
          [80, -160],
          [92, -154],
        ],
        9.4,
        { band: 'second' },
      ),
    ),
    pc('jawF', 'jaw', 5, ...jaw(64, -48, 60, 13, -8, 24, false)),
    pc('head', 'head', 6, ...head(40, -48, 34, 27, 14)),
    pc(
      'palp',
      'armN',
      7,
      ...palp(
        [
          [62, -40],
          [92, -70],
          [116, -74],
        ],
        8.6,
      ),
    ),
    px('jaw', 'jaw', 8, { role: 'hook' }, ...jaw(62, -34, 68, 16, 10, 22, true, 3)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [36, -66],
      [52, -62],
    ],
    size: 23,
  },
  head: [40, -52],
  mouth: [124, -22],
  center: [-6, -90],
  dx: -14,
  motion: motion('breathe', 'lunge', 0.8, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a huge two-part jaw thrust forward from the head, umber fingers with cream teeth; on the final the jaws gape and cross like shears',
});

export default {
  provenance: provenance('content/families/gnashnip/brief.ts', 'T23c', 2),
  arts: growingStages([gnashnip, gnashfang], ['gnashbite', 0, 1, -3, 0, 'm']),
} satisfies FormArtModule;
