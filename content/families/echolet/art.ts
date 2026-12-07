import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, lw, mk, motion, pa, pc, po, provenance, px } from '../../art/plans/kit';

const family = 'echolet';
/** Mauve-grey fur, pale rose cream, dusky plum membranes; the accent is the branch's type colour. */
const base = '#8A7484';
const second = '#F2DCCB';
const extra = '#5A4658';
const fur = { surface: 'fur' } as const;

/** A huge rounded ear pointing `deg` degrees (0 = forward, 90 = up), with a cream inner ear. */
const ear = (cx: number, cy: number, len: number, wid: number, deg: number, inner = true) => {
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  const out = [el('base', cx, cy, len, wid, -deg)];
  if (inner)
    out.push(mk(el('second', cx + c * len * 0.12, cy - s * len * 0.12, len * 0.72, wid * 0.58, -deg)));
  return out;
};

/**
 * A scalloped membrane wing from the wrist (x0, y0) to three finger tips, with the trailing edge
 * scalloping back to the body at (x1, y1). `dir` is 1 for a wing reaching right, -1 for left.
 */
function membrane(x0: number, y0: number, x1: number, y1: number, span: number, lift: number, dir: 1 | -1) {
  const tx = x0 + dir * span;
  const ty = y0 - lift;
  const f2x = x0 + dir * span * 0.92;
  const f2y = y0 + span * 0.3;
  const f3x = x0 + dir * span * 0.55;
  const f3y = y0 + span * 0.5;
  const r = Math.round;
  return pa(
    'extra',
    `M${x0} ${y0}L${r(tx)} ${r(ty)}Q${r(tx - dir * span * 0.14)} ${r((ty + f2y) / 2)} ${r(f2x)} ${r(f2y)}Q${r(f2x - dir * span * 0.24)} ${r(f2y)} ${r(f3x)} ${r(f3y)}Q${r((f3x + x1) / 2)} ${r((f3y + y1) / 2 - 6)} ${x1} ${y1}Z`,
  );
}

const echolet = form({
  id: 'echolet',
  family,
  plan: 'chiropter',
  cls: 'xs',
  palette: { base, second, accent: '#E07F6A', extra },
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear(-50, -172, 60, 44, 122, false)),
    pc('wingF', 'wingF', 1, membrane(-50, -98, -30, -70, 62, 30, -1)),
    px('wing', 'wingN', 2, { role: 'feature' }, membrane(56, -104, 52, -70, 70, 30, 1)),
    pc('feet', 'legFN', 2, el('second', -30, -12, 22, 10), el('second', 30, -12, 22, 10)),
    px('body', 'body', 3, fur, ci('base', 0, -84, 78), mk(el('second', 16, -48, 46, 30))),
    pc('face', 'head', 5, el('accent', 50, -70, 11, 8), ln('M40 -56Q50 -49 60 -56')),
    px('ear', 'earN', 6, { role: 'hook' }, ...ear(56, -180, 60, 44, 58)),
  ],
  eyes: {
    style: 'round',
    at: [
      [0, -100],
      [44, -102],
    ],
    size: 40,
  },
  head: [10, -92],
  mouth: [50, -58],
  center: [0, -84],
  k: 0.95,
  motion: motion('bob', 'pounce', 0.55, 0.05),
  anatomy: ['legs', 'wings'],
  hook: 'huge cream-lined ears on a round furry ball, with two small scalloped bat wings',
});

const choirwing = form({
  id: 'choirwing',
  family,
  plan: 'chiropter',
  cls: 'm',
  palette: { base, second, accent: '#B07AD8', extra },
  surface: 'fur',
  pieces: [
    px(
      'wingF',
      'wingF',
      1,
      { role: 'hook' },
      membrane(-14, -128, -10, -86, 104, 52, -1),
      mk(po('accent', -118, -180, -96, -150, -104, -124)),
    ),
    pc('earF', 'earF', 1, ...ear(-18, -220, 52, 30, 112, false)),
    pc('wisp', 'legFN', 2, lf('accent', 4, -58, -10, -8, 28, 8)),
    px('body', 'body', 3, fur, el('base', 2, -100, 42, 52), mk(el('second', 10, -84, 26, 32))),
    px(
      'wing',
      'wingN',
      4,
      { role: 'hook' },
      membrane(20, -122, 14, -82, 104, 50, 1),
      mk(po('accent', 124, -172, 104, -144, 114, -120)),
      lw('M22 -122L110 -150', 0.8),
      lw('M22 -118L94 -86', 0.8),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 10, -156, 42),
      lf('accent', 4, -194, -6, -226, 20, -8),
      ln('M30 -136Q38 -131 46 -137'),
    ),
    px('ear', 'earN', 6, { role: 'feature' }, ...ear(38, -222, 52, 30, 72)),
  ],
  eyes: {
    style: 'gentle',
    at: [
      [6, -160],
      [36, -162],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [10, -156],
  mouth: [38, -136],
  center: [4, -110],
  k: 0.9,
  motion: motion('hover', 'swoop', 0.4, 0.05),
  anatomy: ['floating', 'wings'],
  hook: 'wide scalloped wings with violet tips spread under two huge ears, hovering on a violet wisp',
});

const hushfang = form({
  id: 'hushfang',
  family,
  plan: 'chiropter',
  cls: 'm',
  palette: { base, second, accent: '#2A2233', extra },
  surface: 'fur',
  pieces: [
    pc('earF', 'earF', 1, ...ear(10, -154, 58, 24, 160, false)),
    pc('legsF', 'legBN', 2, ca('base', -54, -50, -60, -14, 15, 11), ca('base', 24, -60, 30, -14, 15, 11)),
    px('body', 'body', 3, fur, el('base', -16, -70, 72, 44)),
    px(
      'cloak',
      'wingN',
      4,
      { role: 'hook' },
      pa(
        'extra',
        'M50 -100Q0 -148 -80 -132Q-104 -124 -112 -100Q-92 -98 -88 -80Q-66 -86 -56 -66Q-30 -78 -4 -62Q30 -72 50 -100Z',
      ),
      lw('M40 -104Q-20 -128 -100 -106', 0.8),
    ),
    px(
      'legs',
      'legFN',
      4,
      fur,
      ca('base', -40, -50, -44, -14, 17, 12),
      ca('base', 48, -80, 58, -16, 16, 12),
      lf('second', 58, -16, 74, -8, 14, 3),
    ),
    px(
      'head',
      'head',
      5,
      { ...fur, role: 'feature' },
      ci('base', 78, -98, 50),
      mk(el('accent', 92, -108, 50, 18)),
      ln('M88 -76Q106 -68 126 -78'),
      po('second', 94, -75, 106, -72, 100, -52),
      po('second', 112, -74, 122, -77, 118, -56),
    ),
    pc('ear', 'earN', 6, ...ear(-2, -146, 58, 26, 172)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [84, -108],
      [114, -110],
    ],
    size: 26,
    iris: 'second',
  },
  head: [78, -98],
  mouth: [106, -72],
  center: [-10, -80],
  k: 0.92,
  dx: 4,
  motion: motion('breathe', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'wings'],
  hook: 'a low stalker cloaked in its folded plum wings, ears swept flat, a dark mask and two cream fangs',
});

export default {
  provenance: provenance('content/families/echolet/brief.ts'),
  arts: [echolet, choirwing, hushfang],
} satisfies FormArtModule;
