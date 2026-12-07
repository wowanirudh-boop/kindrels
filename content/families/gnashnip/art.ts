import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { aLeg, type XY } from '../../art/plans/arachnid';
import { claws, el, form, lw, motion, pc, provenance, px, sub, tuft } from '../../art/plans/kit';

const family = 'gnashnip';
/** Red-brown head and legs, dark umber jaw fingers, pale lime pads, sand abdomen and leg bands. */
const palette = { base: '#A8442C', second: '#3A1E16', accent: '#C6E070', extra: '#EBCB94' };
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
    ...claws('second', [at(len * 0.5, -t * 0.4)], len * 0.6, a - gape, 0.5),
    ...claws('second', [at(len * 0.5, t * 0.45)], len * 0.46, a + gape, -0.5),
  ];
  if (near) {
    for (let i = 0; i < teeth; i++)
      out.push(...claws('extra', [at(len * (0.5 + 0.12 * i), -t * 0.1)], 12, a + 60, 0.1));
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
  return [...aLeg('base', pts, rad, { band: 'extra', at: 1 }), sub(el('accent', f[0], f[1], 11, 8, a), 0.45)];
}

/** The hairy, sand-coloured segmented abdomen with red-brown bands and a bristle tuft at the rear. */
function abdomen(x: number, y: number, rx: number, ry: number, tilt: number, bristle: number): Prim[] {
  const t = (tilt * Math.PI) / 180;
  const rear: XY = [r(x - rx * Math.cos(t) * 0.9), r(y - rx * Math.sin(t) * 0.9)];
  const dir: XY = [-Math.cos(t), -Math.sin(t)];
  return [
    el('extra', x, y, rx, ry, tilt),
    sub(tuft('extra', rear, [r(rear[0] + dir[0] * bristle), r(rear[1] + dir[1] * bristle - 6)], 3, 26), 0.45),
  ];
}

/** The domed head: a big brow dome over a red-brown face, with a fine groove to the thorax. */
function head(x: number, y: number, rx: number, ry: number, tilt: number): Prim[] {
  return [
    el('base', r(x - rx * 0.85), r(y + ry * 0.25), r(rx * 0.7), r(ry * 0.7), tilt),
    el('base', x, y, rx, ry, tilt),
    sub(el('extra', r(x + rx * 0.05), r(y - ry * 0.55), r(rx * 0.5), r(ry * 0.36), tilt), 0.45),
    lw(`M${r(x - rx * 0.62)} ${r(y - ry * 0.7)}Q${r(x - rx * 0.4)} ${r(y)} ${r(x - rx * 0.62)} ${r(y + ry * 0.7)}`, 0.6),
  ];
}

/** Gnashnip: a low sprint, three pairs of thick legs splayed wide, palps and jaws thrust forward. */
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
          [34, -34],
          [62, -62],
          [86, -26],
          [94, -4],
        ],
        7,
      ),
      ...aLeg(
        'base',
        [
          [14, -34],
          [22, -66],
          [44, -26],
          [50, -4],
        ],
        7,
      ),
      ...aLeg(
        'base',
        [
          [-4, -34],
          [-26, -64],
          [-52, -26],
          [-60, -4],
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
          [56, -50],
          [80, -84],
          [114, -82],
        ],
        7,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur', marking: { kind: 'bands', fill: 'base', n: 4, size: 0.14, angle: 78 } },
      ...abdomen(-46, -34, 42, 26, 4, 22),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...aLeg(
        'base',
        [
          [-2, -28],
          [-34, -62],
          [-70, -22],
          [-84, -4],
        ],
        8.6,
        { band: 'extra' },
      ),
      ...aLeg(
        'base',
        [
          [16, -26],
          [10, -66],
          [-4, -22],
          [-8, -4],
        ],
        8.6,
        { band: 'extra' },
      ),
      ...aLeg(
        'base',
        [
          [34, -28],
          [58, -64],
          [74, -22],
          [80, -4],
        ],
        8.6,
        { band: 'extra' },
      ),
    ),
    pc('jawF', 'jaw', 5, ...jaw(62, -46, 62, 12, -4, 14, false)),
    pc('head', 'head', 6, ...head(36, -48, 32, 26, -4)),
    pc(
      'palp',
      'armN',
      7,
      ...palp(
        [
          [58, -40],
          [92, -70],
          [126, -60],
        ],
        8,
      ),
    ),
    px('jaw', 'jaw', 8, { role: 'hook' }, ...jaw(62, -34, 70, 15, 6, 16, true)),
  ],
  eyes: {
    style: 'round',
    at: [
      [40, -62],
      [56, -58],
    ],
    size: 22,
  },
  head: [40, -52],
  mouth: [104, -36],
  center: [0, -36],
  dx: -18,
  motion: motion('breathe', 'pounce', 0.75, 0.025),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a huge two-part jaw thrust forward from the head, umber fingers with cream teeth; on the final the jaws gape and cross like shears',
});

/**
 * Gnashfang: a threat display. The hairy abdomen swings up high behind with a bristle crest, the
 * head drops low and forward, the front legs lift and the palps fling wide; the jaws grow enormous
 * with a row of cream teeth, gaping and crossed like shears.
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
          [26, -50],
          [64, -96],
          [100, -92],
          [118, -74],
        ],
        7.4,
      ),
      ...aLeg(
        'base',
        [
          [8, -48],
          [20, -86],
          [44, -34],
          [52, -4],
        ],
        7.4,
      ),
      ...aLeg(
        'base',
        [
          [-12, -52],
          [-28, -92],
          [-50, -34],
          [-56, -4],
        ],
        7.4,
      ),
    ),
    pc(
      'palpF',
      'armF',
      2,
      ...palp(
        [
          [50, -66],
          [62, -124],
          [96, -150],
        ],
        7.4,
      ),
    ),
    px(
      'abdomen',
      'tail1',
      3,
      { surface: 'fur', marking: { kind: 'bands', fill: 'base', n: 5, size: 0.13, angle: 38 } },
      ...abdomen(-52, -100, 52, 32, -48, 30),
      // Bristle crest: three stiff tufts along the raised abdomen's back.
      sub(tuft('second', [-58, -128], [-84, -142], 3, 24, false), 0.45),
      sub(tuft('second', [-34, -144], [-50, -166], 3, 22, false), 0.45),
      sub(tuft('second', [-82, -100], [-110, -104], 3, 22, false), 0.45),
    ),
    pc(
      'legsN',
      'legBN',
      4,
      ...aLeg(
        'base',
        [
          [-10, -46],
          [-44, -86],
          [-82, -30],
          [-96, -4],
        ],
        9.4,
        { band: 'extra' },
      ),
      ...aLeg(
        'base',
        [
          [12, -40],
          [4, -84],
          [-6, -30],
          [-10, -4],
        ],
        9.4,
        { band: 'extra' },
      ),
      ...aLeg(
        'base',
        [
          [32, -44],
          [70, -86],
          [96, -40],
          [104, -4],
        ],
        9.4,
        { band: 'extra' },
      ),
    ),
    pc('jawF', 'jaw', 5, ...jaw(70, -52, 82, 14, -22, 26, false)),
    pc('head', 'head', 6, ...head(40, -56, 38, 30, 12)),
    pc(
      'palp',
      'armN',
      7,
      ...palp(
        [
          [58, -52],
          [100, -104],
          [142, -116],
        ],
        8.6,
      ),
    ),
    px('jaw', 'jaw', 8, { role: 'hook' }, ...jaw(66, -36, 92, 18, 18, 26, true, 3)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [46, -74],
      [64, -68],
    ],
    size: 24,
  },
  head: [44, -60],
  mouth: [130, -36],
  center: [-10, -70],
  dx: -14,
  motion: motion('breathe', 'lunge', 0.8, 0.03),
  anatomy: ['legs', 'jaws', 'claws'],
  hook: 'a huge two-part jaw thrust forward from the head, umber fingers with cream teeth; on the final the jaws gape and cross like shears',
});

export default {
  provenance: provenance('content/families/gnashnip/brief.ts', 'T23c', 2),
  arts: [gnashnip, gnashfang],
} satisfies FormArtModule;
