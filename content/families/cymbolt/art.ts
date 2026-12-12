import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
  limb,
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
} from '../../art/plans/kit';

const family = 'cymbolt';
/** Storm-teal scales, sea-mist belly and membranes, brass-yellow frill and lightning, pale horn. */
const palette = { base: '#2A6B70', second: '#CFE6E0', accent: '#F2C230', extra: '#F3EBD3' };
const r = (v: number) => Math.round(v);
type XY = [number, number];

/** A zigzag bolt from `a` to `b` with `n` kinks of `amp` units, `w` thick, tapering to a point. */
function bolt(a: XY, b: XY, n: number, amp: number, w: number): Prim {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const mid: XY[] = [a];
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const s = i % 2 ? amp : -amp;
    mid.push([a[0] + dx * t + nx * s, a[1] + dy * t + ny * s]);
  }
  const left: number[] = [];
  const right: number[] = [];
  mid.forEach(([x, y], i) => {
    const h = (w / 2) * (1 - (0.5 * i) / (n + 1));
    left.push(r(x + nx * h), r(y + ny * h));
    right.unshift(r(y - ny * h));
    right.unshift(r(x - nx * h));
  });
  return po('accent', ...left, r(b[0]), r(b[1]), ...right);
}

/**
 * A rib-wing (patagium, as on a gliding lizard): ribs fan from points along the flank to `tips`,
 * the membrane scallops between the tips; heavy rib seams and, if `veins`, lightning in the web.
 */
/** The point at `i` (always present in these tables). */
const at = (a: XY[], i: number): XY => a[i] ?? [0, 0];

function patagium(base: XY[], tips: XY[], veins: boolean): Prim[] {
  let d = `M${at(base, 0)[0]} ${at(base, 0)[1]}`;
  tips.forEach((t, i) => {
    if (i === 0) d += `L${t[0]} ${t[1]}`;
    else {
      const p = at(tips, i - 1);
      const b = at(base, i);
      d += `Q${r((p[0] + t[0]) / 2 + (b[0] - (p[0] + t[0]) / 2) * 0.18)} ${r((p[1] + t[1]) / 2 + (b[1] - (p[1] + t[1]) / 2) * 0.18)} ${t[0]} ${t[1]}`;
    }
  });
  const last = at(base, base.length - 1);
  d += `L${last[0]} ${last[1]}Z`;
  const out: Prim[] = [pa('second', d)];
  if (veins)
    for (let i = 2; i < tips.length; i += 3) {
      const b = at(base, i);
      const t = at(tips, i);
      const p = at(tips, i - 1);
      const m: XY = [(t[0] + p[0]) / 2, (t[1] + p[1]) / 2];
      out.push(
        mk(
          bolt(
            [b[0] + (m[0] - b[0]) * 0.2, b[1] + (m[1] - b[1]) * 0.2],
            [b[0] + (m[0] - b[0]) * 0.92, b[1] + (m[1] - b[1]) * 0.92],
            2,
            9,
            24,
          ),
        ),
      );
    }
  base.forEach((b, i) => {
    const t = at(tips, i);
    out.push(lw(`M${b[0]} ${b[1]}L${r(b[0] + (t[0] - b[0]) * 0.96)} ${r(b[1] + (t[1] - b[1]) * 0.96)}`, 1.3));
  });
  return out;
}

/**
 * The cymbal frill, open: a brass disc behind the head (cx, cy, rx, ry) with a hammered ring, a
 * centre boss, spines radiating to a scalloped rim and a forked spark across it.
 */
function cymbal(cx: number, cy: number, rx: number, ry: number): Prim[] {
  const out: Prim[] = [el('accent', cx, cy, rx, ry, -10)];
  out.push(sub(el('accent', cx, cy, rx * 0.62, ry * 0.62, -10), 0.45));
  out.push(sub(el('accent', cx + rx * 0.08, cy + ry * 0.04, rx * 0.24, ry * 0.24, -10), 0.45));
  for (const a of [-150, -110, -70, -30, 10, 150, 190]) {
    const t = (a * Math.PI) / 180;
    out.push(
      lw(
        `M${r(cx + Math.cos(t) * rx * 0.66)} ${r(cy + Math.sin(t) * ry * 0.66)}L${r(cx + Math.cos(t) * rx * 0.97)} ${r(cy + Math.sin(t) * ry * 0.97)}`,
        0.8,
      ),
    );
  }
  return out;
}

/**
 * The cymbal frill, half raised: a fan of brass webbing behind the head from (x, y), `s` across,
 * with three spines; on a hatchling it stays half open like a raised collar.
 */
const ruff = (x: number, y: number, s: number): Prim[] => [
  pa(
    'accent',
    `M${x + 8} ${y + s * 1.1}C${x - s * 0.9} ${y + s * 0.9} ${x - s * 1.1} ${y - s * 0.5} ${x - s * 0.2} ${y - s * 0.75}C${x + 4} ${y - s * 0.8} ${x + 10} ${y - s * 0.4} ${x + 10} ${y}Z`,
  ),
  lw(`M${x + 4} ${y + 2}L${r(x - s * 0.6)} ${r(y - s * 0.45)}`, 0.8),
  lw(`M${x + 4} ${y + 8}L${r(x - s * 0.85)} ${r(y + s * 0.2)}`, 0.8),
  lw(`M${x + 4} ${y + 14}L${r(x - s * 0.6)} ${r(y + s * 0.8)}`, 0.8),
];

/** A short swept-back horn from (x, y) of length `len`. */
const horn = (x: number, y: number, len: number, w: number, rise: number) =>
  pa(
    'extra',
    `M${x} ${r(y - w * 0.6)}Q${r(x - len * 0.5)} ${r(y - w * 0.4 - rise)} ${r(x - len)} ${r(y - rise * 1.6)}Q${r(x - len * 0.4)} ${r(y + w * 0.3 - rise * 0.6)} ${r(x + w * 0.4)} ${r(y + w * 0.5)}Z`,
  );

const leg = (hip: XY, knee: XY, ankle: XY, t: number, near = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.72,
    fill: 'base',
    foot: 'paw',
    toes: near ? 3 : 0,
    ...(near ? { claws: 'extra' as const } : {}),
    footLen: t * 2.1,
  });

/** A lizard head: cranium, a long snout, a mouth line and a nostril. */
const head = (x: number, y: number, s: number, tilt: number): Prim[] => [
  el('base', x, y, s, s * 0.74, tilt),
  sub(el('base', r(x + s * 1.0), r(y + s * 0.22), s * 0.72, s * 0.46, tilt + 4), 0.5),
  lw(
    `M${r(x + s * 0.3)} ${r(y + s * 0.5)}Q${r(x + s)} ${r(y + s * 0.62)} ${r(x + s * 1.66)} ${r(y + s * 0.3)}`,
    0.8,
  ),
];

/* Cymbolt: a hatchling crouched on all fours, its brass frill folded back like a collar and the
 * rib-wings still folded along its flanks as short ribbed buds. */
const cymbolt = form({
  id: 'cymbolt',
  family,
  batch: 'T23d',
  plan: 'drake',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...leg([30, -44], [48, -34], [42, -14], 13, false),
      ...leg([-40, -44], [-22, -34], [-34, -14], 14, false),
    ),
    px(
      'tail',
      'tail1',
      2,
      { belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        tube([
          [-40, -42, 18],
          [-66, -32, 13],
          [-86, -42, 10],
          [-88, -66, 8],
        ]),
      ),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.38 } }, el('base', -4, -50, 50, 30, -4)),
    px(
      'wing',
      'wingN',
      4,
      { role: 'feature' },
      ...patagium(
        [
          [16, -62],
          [0, -64],
          [-16, -64],
          [-32, -60],
        ],
        [
          [-6, -96],
          [-24, -100],
          [-40, -94],
          [-54, -78],
        ],
        false,
      ),
    ),
    pc(
      'legs',
      'legFN',
      5,
      ...leg([26, -42], [44, -28], [38, -12], 15),
      ...leg([-30, -40], [-8, -30], [-22, -12], 17),
    ),
    px('frill', 'head', 6, { role: 'hook', surface: 'glossy' }, ...ruff(54, -110, 42)),
    px(
      'head',
      'head',
      7,
      {},
      ca('base', 22, -56, 52, -98, 23, 20),
      horn(66, -130, 26, 14, 6),
      ...head(72, -112, 31, -8),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [72, -120],
      [88, -122],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [72, -112],
  mouth: [118, -104],
  center: [-4, -50],
  motion: motion('breathe', 'swoop', 0.45, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a crouched teal hatchling with a brass cymbal frill folded back like a collar',
  k: 0.92,
  dx: -6,
});

/* Cymbastorm: reared up and running on its hind legs, the brass frill flung open into a round
 * cymbal disc around the head and the rib-wings spread like sails, lightning in the web. */
const cymbastorm = form({
  id: 'cymbastorm',
  family,
  batch: 'T23d',
  plan: 'drake',
  cls: 'l',
  palette,
  surface: 'glossy',
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      ...patagium(
        [
          [24, -132],
          [10, -118],
          [-4, -104],
        ],
        [
          [-6, -224],
          [-40, -226],
          [-62, -198],
        ],
        false,
      ),
    ),
    pc(
      'legsF',
      'legFF',
      2,
      ...leg([-30, -66], [-52, -40], [-74, -18], 22, false),
      ca('base', 36, -126, 58, -116, 10, 9),
    ),
    px(
      'tail',
      'tail1',
      3,
      { belly: { fill: 'second', depth: 0.3 } },
      pa(
        'base',
        tube([
          [-24, -58, 26],
          [-84, -36, 18],
          [-134, -34, 13],
          [-170, -58, 9],
        ]),
      ),
    ),
    px(
      'body',
      'body',
      4,
      { belly: { fill: 'second', depth: 0.32 } },
      pa(
        'base',
        tube([
          [-30, -60, 30],
          [-4, -96, 30],
          [24, -130, 26],
          [42, -158, 20],
        ]),
      ),
    ),
    px(
      'wing',
      'wingN',
      5,
      { role: 'feature' },
      ...patagium(
        [
          [8, -112],
          [-4, -100],
          [-16, -88],
          [-26, -76],
          [-34, -66],
        ],
        [
          [-30, -196],
          [-68, -190],
          [-100, -164],
          [-114, -130],
          [-100, -94],
        ],
        true,
      ),
    ),
    pc(
      'legs',
      'legFN',
      6,
      ...leg([-12, -62], [18, -40], [0, -14], 25),
      ca('base', 30, -118, 54, -102, 11, 10),
      sub(ca('base', 54, -102, 66, -116, 10, 9), 0.5),
      ...claws(
        'extra',
        [
          [70, -122],
          [72, -114],
        ],
        13,
        -40,
        0.3,
      ),
    ),
    px('frill', 'head', 7, { role: 'hook', surface: 'glossy' }, ...cymbal(60, -182, 48, 56)),
    px('head', 'head', 8, {}, horn(70, -204, 40, 16, 10), ...head(80, -184, 30, -10)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [80, -192],
      [96, -194],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [80, -184],
  mouth: [128, -180],
  center: [-4, -100],
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'reared and running on its hind legs, a round brass cymbal frill flung open around the head and rib-wings spread wide with lightning in the web',
  k: 0.74,
  dx: 20,
});

export default {
  provenance: provenance('content/families/cymbolt/brief.ts', 'T23d', 2),
  arts: growingStages([cymbolt, cymbastorm], ['cymcharge', 18, 1, 8, -1, 'm']),
} satisfies FormArtModule;
