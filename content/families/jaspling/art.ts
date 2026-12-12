import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  claws,
  el,
  form,
  lf,
  limb,
  ln,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'jaspling';
type XY = [number, number];
type S = 'base' | 'second' | 'accent' | 'extra';
/** Dusky plum-grey canyon hide, jasper red, ochre horn, cream belly. */
const palette = { base: '#58465E', second: '#D2562E', accent: '#F0C77A', extra: '#F3E3C8' };
const strata = { kind: 'bands', fill: 'second', n: 3, size: 0.12, angle: 84 } as const;
const tailStrata = { kind: 'bands', fill: 'second', n: 3, size: 0.24, angle: 84 } as const;
const r = Math.round;

const leg = (hip: XY, knee: XY, ankle: XY, t: number, toes = 3, cl = true) =>
  limb({
    hip,
    knee,
    ankle,
    thigh: t,
    shin: t * 0.75,
    fill: 'base',
    foot: 'paw',
    footLen: t * 2.3,
    toes,
    ...(cl ? { claws: 'accent' as const } : {}),
  });

/** Triangular back plates along a spine line, each leaning back, as sub-parts. */
const plates = (pts: [number, number, number][], fill: S = 'second') =>
  pts.map(([x, y, h]) => sub(po(fill, x - h * 0.55, y + 4, x + h * 0.55, y + 4, x - h * 0.3, y - h), 0.45));

/**
 * A membrane wing: an arm bone from the shoulder to the wrist, finger bones to each tip, and a
 * membrane scalloping between the tips back to the body at `root`.
 */
function wing(
  sh: XY,
  wr: XY,
  tips: XY[],
  root: XY,
  arm: S = 'base',
  mem: S = 'second',
  bones = true,
  thumb = false,
  br = 1,
) {
  let d = `M${root[0]} ${root[1]}L${sh[0]} ${sh[1]}L${wr[0]} ${wr[1]}`;
  let prev = wr;
  tips.forEach((t, i) => {
    if (i === 0) d += `L${t[0]} ${t[1]}`;
    else d += `Q${r((prev[0] + t[0]) / 2 + 8)} ${r((prev[1] + t[1]) / 2 + 2)} ${t[0]} ${t[1]}`;
    prev = t;
  });
  d += `Q${r((prev[0] + root[0]) / 2 + 6)} ${r((prev[1] + root[1]) / 2 + 4)} ${root[0]} ${root[1]}Z`;
  const out = [pa(mem, d)];
  if (bones) out.push(sub(ca(arm, sh[0], sh[1], wr[0], wr[1], 8.5 * br, 7 * br), 0.5));
  if (bones)
    for (const t of tips.slice(1))
      out.push(
        lw(`M${wr[0]} ${wr[1]}L${r(t[0] * 0.92 + wr[0] * 0.08)} ${r(t[1] * 0.92 + wr[1] * 0.08)}`, 0.7),
      );
  if (thumb) out.push(...claws('accent', [[wr[0] + 2, wr[1] - 2]], 11, -60, -0.3));
  return out;
}

/**
 * A frilled-lizard neck frill: one umbrella of skin fanned round `root` between angles a0 and a1
 * (degrees, y down), from the neck out to radius `len`, its rim scalloped into `n` lobes between
 * rib tips, with a rib seam to each tip and a pale inner ring round the neck.
 */
function frill(root: XY, a0: number, a1: number, n: number, len: number, _w: number, fill: S = 'second') {
  const at = (a: number, k: number): string =>
    `${r(root[0] + Math.cos((a * Math.PI) / 180) * len * k)} ${r(root[1] + Math.sin((a * Math.PI) / 180) * len * k)}`;
  const step = (a1 - a0) / n;
  let d = `M${root[0]} ${root[1]}L${at(a0, 0.92)}`;
  for (let i = 0; i < n; i++) {
    const a = a0 + step * i;
    d += `Q${at(a + step * 0.5, 1.12)} ${at(a + step, i === n - 1 ? 0.92 : 1)}`;
  }
  d += 'Z';
  const out = [pa(fill, d)];
  for (let i = 1; i < n; i++) out.push(lw(`M${at(a0 + step * i, 0.3)}L${at(a0 + step * i, 0.94)}`, 0.7));
  return out;
}

/** A drake head: two horns, skull, snout with a nostril and a jaw seam. */
function head(x: number, y: number, s: number, hornFill: S = 'accent') {
  return [
    lf(hornFill, x - 10 * s, y - 20 * s, x - 34 * s, y - 44 * s, 12 * s, -3),
    lf(hornFill, x + 2 * s, y - 24 * s, x - 14 * s, y - 52 * s, 13 * s, -3),
    el('base', x, y, 32 * s, 26 * s, -8),
    sub(el('base', x + 28 * s, y + 8 * s, 22 * s, 15 * s, -6), 0.5),
    ln(
      `M${r(x + 4 * s)} ${r(y + 15 * s)}Q${r(x + 28 * s)} ${r(y + 18 * s)} ${r(x + 48 * s)} ${r(y + 10 * s)}`,
    ),
    lw(`M${r(x + 40 * s)} ${r(y + 1 * s)}l${r(4 * s)} ${r(-2 * s)}`, 0.8),
  ];
}

const jaspling = form({
  id: 'jaspling',
  legacyOffset: true,
  family,
  plan: 'drake',
  cls: 's',
  palette,
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [0, -96],
        [-28, -128],
        [
          [-70, -132],
          [-74, -112],
          [-54, -100],
        ],
        [-22, -94],
        'base',
        'base',
        false,
      ),
    ),
    pc('legsF', 'legFF', 2, ...leg([12, -54], [18, -30], [14, -12], 12)),
    pc('legBF', 'legBF', 2, ...leg([-58, -52], [-72, -30], [-64, -12], 13)),
    px(
      'tail',
      'tail1',
      3,
      { marking: tailStrata },
      pa(
        'base',
        tube([
          [-52, -62, 18],
          [-88, -48, 13],
          [-116, -48, 10],
          [-132, -64, 7],
        ]),
      ),
    ),
    pc(
      'plates',
      'body',
      4,
      ...plates([
        [-48, -94, 18],
        [-24, -100, 20],
        [0, -100, 18],
        [-90, -60, 14],
        [-116, -58, 12],
      ]),
    ),
    px(
      'body',
      'body',
      5,
      { belly: { fill: 'extra', depth: 0.3 }, marking: strata },
      el('base', -12, -64, 52, 36, -6),
    ),
    pc('legBN', 'legBN', 6, ...leg([-42, -50], [-56, -28], [-46, -12], 15)),
    pc('legs', 'legFN', 6, ...leg([26, -52], [36, -30], [34, -12], 13)),
    pc(
      'wing',
      'wingN',
      7,
      ...wing(
        [-8, -90],
        [-46, -118],
        [
          [-92, -108],
          [-86, -88],
          [-64, -80],
        ],
        [-36, -82],
        'base',
        'base',
      ),
    ),
    px('frill', 'crest', 8, { role: 'hook' }, ...frill([44, -108], 110, 300, 8, 60, 26)),
    pc('neck', 'head', 9, ca('base', 18, -76, 44, -104, 22, 18)),
    px('head', 'head', 10, {}, ...head(64, -116, 1)),
  ],
  eyes: {
    style: 'round',
    at: [
      [66, -122],
      [84, -124],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [70, -116],
  mouth: [108, -104],
  center: [-12, -64],
  motion: motion('breathe', 'swoop', 0.4, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a half-open ribbed jasper frill behind a big-eyed head',
  k: 0.92,
  dx: 4,
  dy: -1,
});

/** Back plates down an upright spine: triangles pointing back (−x) from each [x, y, h]. */
const backPlates = (pts: [number, number, number][]) =>
  pts.map(([x, y, h]) =>
    sub(po('second', x + 4, y - h * 0.55, x + 4, y + h * 0.55, x - h, y + h * 0.3), 0.45),
  );

/**
 * Jaspermaw rears up on its hind legs like a frilled lizard in full display: tail braced on the
 * ground, small clawed forelegs raised, the frill flared into a great jasper umbrella round an
 * open maw, and banded membrane wings half-spread low behind.
 */
const jaspermaw = form({
  id: 'jaspermaw',
  legacyOffset: true,
  family,
  plan: 'drake',
  cls: 'l',
  palette,
  pieces: [
    pc(
      'wingF',
      'wingF',
      1,
      ...wing(
        [-4, -214],
        [-50, -262],
        [
          [-112, -268],
          [-120, -226],
          [-92, -196],
        ],
        [-10, -196],
        'base',
        'base',
        false,
      ),
    ),
    pc('legBF', 'legBF', 2, ...leg([-30, -118], [-56, -70], [-40, -16], 22, 2, false)),
    px(
      'tail',
      'tail1',
      3,
      { marking: tailStrata },
      pa(
        'base',
        tube([
          [-20, -120, 30],
          [-70, -84, 24],
          [-112, -50, 17],
          [-150, -26, 11],
          [-176, -20, 8],
        ]),
      ),
    ),
    pc(
      'plates',
      'body',
      4,
      ...backPlates([
        [-38, -150, 24],
        [-42, -186, 26],
        [-34, -220, 22],
      ]),
    ),
    px(
      'body',
      'body',
      5,
      { marking: { kind: 'bands', fill: 'second', n: 3, size: 0.12, angle: 10 } },
      el('base', 0, -162, 82, 50, -74),
      sub(el('extra', 30, -158, 60, 22, -74), 0.4),
    ),
    pc('legBN', 'legBN', 6, ...leg([-8, -114], [22, -70], [6, -16], 25, 2)),
    pc('neck', 'head', 7, ca('base', 12, -214, 40, -262, 30, 24)),
    px('frill', 'crest', 8, { role: 'hook' }, ...frill([46, -262], 95, 335, 9, 100, 32)),
    pc(
      'wing',
      'wingN',
      4,
      ...wing(
        [-20, -200],
        [-92, -222],
        [
          [-170, -196],
          [-160, -150],
          [-126, -124],
          [-86, -126],
        ],
        [-40, -150],
        'base',
        'base',
        true,
        true,
        1.3,
      ),
    ),
    pc('legsF', 'legFF', 9, ...leg([30, -196], [52, -170], [72, -186], 17, 2, true)),
    pc('legs', 'legFN', 11, ...leg([40, -184], [66, -156], [88, -168], 17, 2, true)),
    px(
      'head',
      'head',
      12,
      {},
      ...head(70, -282, 1.3),
      sub(pa('extra', 'M84 -262Q120 -262 142 -256Q136 -246 116 -242Q96 -240 84 -262Z'), 0.5),
      sub(pa('base', 'M80 -256Q116 -240 140 -226Q130 -212 108 -216Q88 -224 80 -256Z'), 0.5),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [74, -290],
      [95, -292],
    ],
    size: 29,
    iris: 'accent',
  },
  head: [76, -282],
  mouth: [128, -250],
  center: [-6, -160],
  motion: motion('breathe', 'swoop', 0.35, 0.03),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a great jasper frill flared like an umbrella round an open maw, reared up on its hind legs',
  k: 0.64,
  dx: 0,
  dy: 0,
});

/** The same dusky plum-grey hide; only the accents darken: deep jasper, dusk-gold horn, shadowed cream belly. */
const nightPal = { base: '#58465E', second: '#8A2E28', accent: '#C9A465', extra: '#C8B898' };

/** A crescent horn from (x, y): an outer arc to the tip and an inner arc back, as a moon crescent. */
const crescent = (x: number, y: number, tx: number, ty: number, w: number) =>
  pa(
    'accent',
    `M${x} ${y}Q${r((x + tx) / 2 - w)} ${r((y + ty) / 2 + w * 0.2)} ${tx} ${ty}Q${r((x + tx) / 2 + w * 0.2)} ${r((y + ty) / 2 + w * 0.5)} ${x + w} ${y + 4}Z`,
  );

const jaspernight = form({
  id: 'jaspernight',
  legacyOffset: true,
  family,
  plan: 'drake',
  cls: 'l',
  palette: nightPal,
  pieces: [
    pc('legsF', 'legFF', 1, ...leg([40, -58], [64, -40], [62, -14], 16, 2, false)),
    pc('legBF', 'legBF', 1, ...leg([-70, -60], [-94, -38], [-84, -14], 18, 2, false)),
    px(
      'tail',
      'tail1',
      2,
      { role: 'hook' },
      pa(
        'base',
        tube([
          [-64, -70, 22],
          [-98, -66, 16],
          [-120, -90, 12],
          [-122, -124, 9],
          [-108, -150, 7],
        ]),
      ),
      sub(
        pa(
          'accent',
          'M-116 -146C-118 -182 -78 -194 -58 -170C-74 -174 -88 -168 -96 -154C-100 -146 -106 -142 -116 -146Z',
        ),
        0.5,
      ),
      ...plates(
        [
          [-94, -78, 16],
          [-116, -96, 14],
        ],
        'second',
      ),
    ),
    px(
      'body',
      'body',
      3,
      { belly: { fill: 'extra', depth: 0.28 }, marking: { ...strata, n: 2 } },
      el('base', -10, -70, 64, 34, -4),
    ),
    pc(
      'wingF',
      'wingF',
      4,
      ...wing(
        [12, -94],
        [-24, -118],
        [
          [-104, -124],
          [-86, -102],
          [-60, -96],
        ],
        [-10, -92],
        'second',
        'second',
        false,
      ),
    ),
    pc('legBN', 'legBN', 5, ...leg([-52, -56], [-80, -34], [-66, -12], 21, 2)),
    pc(
      'wing',
      'wingN',
      6,
      ...wing(
        [14, -86],
        [-24, -110],
        [
          [-118, -102],
          [-96, -80],
          [-62, -76],
        ],
        [-6, -80],
        'base',
        'second',
        true,
      ),
    ),
    pc('legs', 'legFN', 7, ...leg([30, -52], [58, -34], [62, -12], 19, 2)),
    px('frill', 'crest', 8, { role: 'feature' }, ...frill([64, -94], 110, 290, 8, 60, 26)),
    pc('neck', 'head', 9, ca('base', 30, -70, 70, -88, 26, 22)),
    px(
      'head',
      'head',
      10,
      { role: 'feature' },
      crescent(74, -104, 44, -146, 30),
      crescent(86, -108, 68, -156, 30),
      ...head(92, -92, 1.15, 'second').slice(2),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [96, -98],
      [116, -100],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [96, -92],
  mouth: [142, -82],
  center: [-14, -70],
  motion: motion('breathe', 'pounce', 0.35, 0.025),
  anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'horns'],
  hook: 'a tail raised into a pale scythe hook over a crouched teal body, a dark jasper frill and crescent horns',
  k: 0.84,
  dx: -6,
  dy: -1,
});

export default {
  provenance: provenance('content/families/jaspling/brief.ts', 'P06', 1),
  arts: growingStages([jaspling, jaspermaw, jaspernight], ['jasprout', 18, 1, 7, 0, 'm']),
} satisfies FormArtModule;
