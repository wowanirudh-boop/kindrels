import type { FormArtModule } from '../../../src/contracts/art';
import { ca, ci, el, form, lf, ln, mk, motion, pc, po, provenance } from '../../art/plans/kit';

const family = 'echolet';
const base = '#8C7A6A';
const second = '#F0D9C0';

/** A huge rounded ear pointing `deg` degrees (0 = forward, 90 = up), with a cream inner ear. */
const ear = (cx: number, cy: number, len: number, wid: number, deg: number, inner = true) => {
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  const out = [el('base', cx, cy, len, wid, -deg)];
  if (inner)
    out.push(mk(el('second', cx + c * len * 0.12, cy - s * len * 0.12, len * 0.72, wid * 0.58, -deg)));
  return out;
};

const echolet = form({
  id: 'echolet',
  family,
  plan: 'round',
  cls: 'xs',
  palette: { base, second, accent: '#E07F6A' },
  pieces: [
    pc('earF', 'earF', 1, ...ear(-56, -170, 60, 44, 132, false)),
    pc('feet', 'legFN', 2, el('second', -34, -12, 24, 10), el('second', 34, -12, 24, 10)),
    pc(
      'body',
      'body',
      3,
      ci('base', 0, -84, 80),
      mk(el('second', 18, -46, 46, 30)),
      lf('base', 0, -160, -18, -188, 22, -6),
    ),
    pc('face', 'head', 4, el('accent', 58, -66, 10, 8), ln('M48 -54Q58 -46 68 -54')),
    pc('ear', 'earN', 5, ...ear(64, -178, 60, 44, 50)),
  ],
  eyes: {
    style: 'round',
    at: [
      [4, -98],
      [54, -100],
    ],
    size: 44,
  },
  head: [10, -90],
  mouth: [60, -56],
  center: [0, -84],
  motion: motion('bob', 'pounce', 0.55, 0.05),
  anatomy: ['legs'],
  hook: 'huge ears with cream inner ears on a round little body',
});

const choirwing = form({
  id: 'choirwing',
  family,
  plan: 'round',
  cls: 'm',
  palette: { base, second, accent: '#B07AD8' },
  pieces: [
    pc('earF', 'earF', 1, ...ear(-56, -188, 66, 38, 158, false)),
    pc('wisp', 'legFN', 2, lf('accent', 6, -54, -12, 0, 30, 8)),
    pc(
      'body',
      'body',
      3,
      el('base', 4, -96, 56, 62),
      mk(el('second', 14, -78, 32, 38)),
      mk(po('accent', 14, -96, 28, -76, 14, -56, 0, -76)),
    ),
    pc(
      'head',
      'head',
      4,
      ci('base', 16, -152, 46),
      lf('accent', 10, -192, 0, -226, 20, -8),
      ln('M44 -130Q52 -125 60 -131'),
    ),
    pc('ear', 'earN', 5, ...ear(88, -192, 66, 38, 22)),
  ],
  eyes: {
    style: 'round',
    at: [
      [16, -156],
      [48, -158],
    ],
    size: 28,
  },
  head: [16, -152],
  mouth: [52, -128],
  center: [4, -110],
  k: 0.88,
  dx: -10,
  motion: motion('hover', 'swoop', 0.4, 0.05),
  anatomy: ['floating'],
  hook: 'huge ears spread like wings with violet tips, hovering on a violet wisp',
});

const hushfang = form({
  id: 'hushfang',
  family,
  plan: 'round',
  cls: 'm',
  palette: { base, second, accent: '#2A2233' },
  pieces: [
    pc('earF', 'earF', 1, ...ear(4, -168, 66, 30, 158, false)),
    pc('legsF', 'legBN', 2, ca('base', -50, -50, -54, -16, 16, 11), ca('base', 26, -50, 28, -16, 16, 11)),
    pc(
      'body',
      'body',
      3,
      el('base', -10, -72, 84, 52),
      mk(el('accent', -24, -122, 80, 36)),
      ca('base', -84, -80, -116, -118, 15, 10),
    ),
    pc(
      'legs',
      'legFN',
      4,
      ca('base', -36, -50, -40, -16, 18, 13),
      ca('base', 44, -50, 48, -16, 18, 13),
      el('second', 54, -11, 18, 9),
    ),
    pc(
      'head',
      'head',
      5,
      ci('base', 74, -104, 54),
      mk(el('accent', 88, -114, 50, 18)),
      ln('M84 -80Q104 -72 126 -82'),
      po('second', 90, -79, 104, -76, 98, -54),
      po('second', 110, -77, 122, -80, 117, -58),
    ),
    pc('ear', 'earN', 6, ...ear(-14, -160, 70, 32, 170)),
  ],
  eyes: {
    style: 'oval',
    at: [
      [80, -114],
      [112, -116],
    ],
    size: 26,
    iris: 'second',
  },
  head: [74, -104],
  mouth: [104, -76],
  center: [-10, -80],
  k: 0.92,
  dx: 4,
  motion: motion('breathe', 'pounce', 0.45, 0.03),
  anatomy: ['legs', 'jaws', 'tail'],
  hook: 'huge ears swept flat along a dark-saddled back, with a dark mask and two cream fangs',
});

export default {
  provenance: provenance('content/families/echolet/brief.ts'),
  arts: [echolet, choirwing, hushfang],
} satisfies FormArtModule;
