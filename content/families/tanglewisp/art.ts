import type { FormArtModule } from '../../../src/contracts/art';
import { ca, claws, el, form, lw, mk, motion, pa, pc, provenance, px, sub, tube } from '../../art/plans/kit';

const family = 'tanglewisp';
/** Pale sea-glass bell, near-white frills, spark yellow, slate canals; Tanglemurk goes deep teal. */
const palette = { base: '#97DCCF', second: '#F2FFF9', accent: '#F5E04A', extra: '#4B5D8A' };
const murk = { base: '#1E3E44', second: '#9EE2D6', accent: '#F5E04A', extra: '#4B5D8A' };
const gel = { surface: 'gel' } as const;
const r1 = (v: number) => Math.round(v * 10) / 10;
type T = [number, number, number];

/** The bell: a dome from `top` down to a scalloped margin at top + h, half-width rx. */
function bellPath(cx: number, top: number, rx: number, h: number, n: number, drop = 12) {
  const b = top + h;
  let d = `M${cx - rx} ${b}C${cx - rx} ${r1(b - h * 0.9)} ${r1(cx - rx * 0.55)} ${top} ${cx} ${top}C${r1(cx + rx * 0.55)} ${top} ${cx + rx} ${r1(b - h * 0.9)} ${cx + rx} ${b}`;
  const step = (2 * rx) / n;
  for (let i = 1; i <= n; i++)
    d += `Q${r1(cx + rx - step * (i - 0.5))} ${b + drop} ${r1(cx + rx - step * i)} ${b}`;
  return `${d}Z`;
}

/** Bell with radial canals and the pale horseshoe pattern near the crown. */
function bell(cx: number, top: number, rx: number, h: number, n: number, fill: 'base' | 'second' = 'base') {
  const b = top + h;
  const out = [
    pa('base', bellPath(cx, top, rx, h, n)),
    mk(el(fill === 'base' ? 'second' : 'extra', cx - rx * 0.22, top + h * 0.3, rx * 0.2, h * 0.14, -20)),
    mk(el(fill === 'base' ? 'second' : 'extra', cx + rx * 0.22, top + h * 0.3, rx * 0.2, h * 0.14, 20)),
  ];
  for (const f of [-0.75, -0.3, 0.75])
    out.push(
      lw(
        `M${r1(cx + rx * f * 0.25)} ${r1(top + h * 0.2)}Q${r1(cx + rx * f * 0.7)} ${r1(top + h * 0.45)} ${r1(cx + rx * f * 0.9)} ${b - 6}`,
        0.6,
      ),
    );
  return out;
}

/** The velum: a pale frill peeking under the bell margin. */
const velum = (cx: number, y: number, rx: number, fill: 'second' | 'extra' = 'second') =>
  sub(el(fill, cx, y, rx, 13), 0.5);

/** A trailing tentacle: a thin wavy strand (start, length, wave amplitude, radius). */
function tentacle(x: number, y: number, len: number, sway: number, r = 6, fill: 'base' | 'second' = 'base') {
  const pts: T[] = [];
  for (let i = 0; i <= 5; i++) {
    const t = i / 5;
    pts.push([
      r1(x + Math.sin(t * Math.PI * 2.2) * sway * (0.4 + t)),
      r1(y + len * t),
      r1(r * (1.15 - t * 0.15)),
    ]);
  }
  return pa(fill, tube(pts));
}

/** A crackling spark strand: zigzag capsules in spark yellow from (x, y) down `n` legs. */
function spark(x: number, y: number, n: number, step: number, amp: number) {
  const out = [];
  let px0 = x;
  let py0 = y;
  for (let i = 0; i < n; i++) {
    const x1 = x + (i % 2 ? -amp : amp) * (i === n - 1 ? 0.5 : 1);
    const y1 = py0 + step;
    out.push(sub(ca('accent', r1(px0), r1(py0), r1(x1), r1(y1), 6.2, 5.8), 0.45));
    px0 = x1;
    py0 = y1;
  }
  return out;
}

/** A ruffled oral arm: a tube whose radius alternates, so its edge frills. */
function oralArm(
  x: number,
  y: number,
  len: number,
  sway: number,
  r: number,
  fill: 'base' | 'second' = 'second',
) {
  const pts: T[] = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    pts.push([
      r1(x + Math.sin(t * Math.PI * 1.5) * sway),
      r1(y + len * t),
      r1(r * (1 - t * 0.35) * (i % 2 ? 1.25 : 0.85)),
    ]);
  }
  return sub(pa(fill, tube(pts)), 0.5);
}

/** A tentacle whose lower end becomes a crackling spark strand. */
function strand(x: number, y: number, len: number, sway: number, n: number, step: number, amp: number) {
  return [tentacle(x, y, len + 4, sway), ...spark(r1(x + 0.82 * sway), y + len, n, step, amp)];
}

/** A hooked arm curling forward (dir 1 = right) and ending in a pale crescent hook. */
function curl(x: number, y: number, len: number, dir: 1 | -1, r = 6.5) {
  const pts: T[] = [
    [x, y, r + 1],
    [x - dir * 6, y + len * 0.45, r],
    [x + dir * 4, y + len * 0.82, r],
    [x + dir * 24, y + len, r],
    [x + dir * 42, y + len * 0.86, r],
  ];
  const e = pts[pts.length - 1] as T;
  return [
    pa('base', tube(pts)),
    ...claws('second', [[e[0] - dir * 2, e[1] + 2]], 20, dir === 1 ? -70 : -110, dir * 0.7),
  ];
}

const tanglewisp = form({
  id: 'tanglewisp',
  family,
  plan: 'tentacled',
  cls: 's',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'armsF',
      'armF',
      1,
      tentacle(-44, -140, 128, 8),
      tentacle(38, -140, 120, -8),
      tentacle(4, -140, 134, 7, 6, 'second'),
      velum(0, -138, 56),
    ),
    px('oral', 'armN', 2, gel, oralArm(-12, -140, 84, 8, 10), oralArm(12, -140, 92, -8, 10)),
    px(
      'tentacles',
      'tail1',
      3,
      { ...gel, role: 'hook' },
      tentacle(20, -140, 128, -9),
      ...strand(-26, -140, 66, 10, 3, 18, 9),
      ...strand(50, -140, 58, -10, 3, 18, 9),
    ),
    px('bell', 'body', 4, gel, ...bell(0, -236, 64, 96, 7)),
  ],
  eyes: {
    style: 'oval',
    at: [
      [10, -170],
      [36, -172],
    ],
    size: 24,
  },
  head: [10, -180],
  mouth: [10, -130],
  center: [0, -150],
  motion: motion('hover', 'strike', 0.35, 0.04),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'long trailing tentacles whose ends crackle into zigzag yellow sparks',
  dy: -6,
  batch: 'P14',
});

const tanglevolt = form({
  id: 'tanglevolt',
  family,
  plan: 'tentacled',
  cls: 'l',
  palette,
  surface: 'gel',
  pieces: [
    pc(
      'armsF',
      'armF',
      1,
      tentacle(-66, -146, 134, -12),
      tentacle(70, -146, 128, 12),
      tentacle(8, -146, 140, 8, 6, 'second'),
      velum(0, -144, 80),
    ),
    px('oral', 'armN', 2, gel, oralArm(-16, -146, 96, 10, 12), oralArm(16, -146, 104, -10, 12)),
    px(
      'tentacles',
      'tail1',
      3,
      { ...gel, role: 'hook' },
      ...strand(-94, -148, 54, -16, 4, 18, 10),
      ...strand(-42, -146, 66, 10, 4, 17, 10),
      ...strand(46, -146, 60, -10, 4, 18, 10),
      ...strand(98, -148, 50, 16, 4, 18, 10),
    ),
    px(
      'crown',
      'crest',
      4,
      { surface: 'glossy', role: 'feature' },
      ...spark(-44, -214, 2, -18, 8),
      ...spark(0, -226, 2, -20, 8),
      ...spark(44, -214, 2, -18, 8),
    ),
    px('bell', 'body', 5, gel, ...bell(0, -232, 90, 86, 9)),
  ],
  eyes: {
    style: 'oval',
    at: [
      [14, -172],
      [44, -174],
    ],
    size: 26,
  },
  head: [14, -180],
  mouth: [14, -140],
  center: [0, -160],
  motion: motion('hover', 'strike', 0.3, 0.04),
  anatomy: ['tentacles', 'noLegs', 'floating'],
  hook: 'wide-fanning tentacles whose ends crackle into zigzag yellow sparks',
  k: 0.88,
  dy: -6,
  batch: 'P14',
});

const tanglemurk = form({
  id: 'tanglemurk',
  family,
  plan: 'tentacled',
  cls: 'l',
  palette: murk,
  surface: 'gel',
  pieces: [
    pc('armsF', 'armF', 1, ...curl(-66, -130, 96, 1), ...curl(48, -130, 92, 1), velum(0, -128, 88, 'extra')),
    px('oral', 'armN', 2, gel, oralArm(-14, -128, 76, 10, 9, 'base'), oralArm(16, -128, 84, -10, 9, 'base')),
    px(
      'tentacles',
      'tail1',
      3,
      { ...gel, role: 'hook' },
      ...curl(-96, -132, 86, 1),
      ...curl(-34, -128, 108, 1),
      ...curl(72, -132, 92, 1),
    ),
    px(
      'lure',
      'crest',
      4,
      { surface: 'glossy', role: 'feature' },
      pa(
        'extra',
        tube([
          [40, -200, 7],
          [80, -226, 6],
          [112, -214, 6],
          [118, -188, 6],
        ]),
      ),
      sub(el('accent', 118, -170, 15, 17), 0.5),
      sub(el('second', 114, -174, 6, 7), 0.4),
    ),
    px(
      'bell',
      'body',
      5,
      gel,
      ...bell(0, -214, 100, 84, 9, 'second'),
      sub(pa('base', 'M-98 -168L-86 -156C-40 -200 60 -196 88 -158L100 -168C40 -238 -80 -232 -98 -168Z'), 0.5),
      mk(el('second', -70, -144, 6, 6)),
      mk(el('second', -40, -140, 6, 6)),
      mk(el('second', 78, -146, 6, 6)),
      lw('M-80 -150Q0 -170 80 -150', 0.8),
    ),
  ],
  eyes: {
    style: 'slit',
    at: [
      [20, -158],
      [52, -160],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [20, -164],
  mouth: [20, -124],
  center: [0, -150],
  motion: motion('hover', 'strike', 0.25, 0.04),
  anatomy: ['tentacles', 'noLegs', 'floating', 'claws'],
  hook: 'arms curling forward into pale crescent hooks under a hooded dark bell, a lure glowing ahead',
  k: 0.92,
  dy: -10,
  batch: 'P14',
});

export default {
  provenance: provenance('content/families/tanglewisp/brief.ts', 'P14', 1),
  arts: [tanglewisp, tanglevolt, tanglemurk],
} satisfies FormArtModule;
