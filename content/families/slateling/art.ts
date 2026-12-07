import type { FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  form,
  lf,
  limb,
  ln,
  lw,
  motion,
  muzzle,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'slateling';
/** Oat wool, a charcoal face and legs, slate ledges, amber horn and hooves. */
const palette = { base: '#E8DBC0', second: '#4A3F3C', accent: '#5D7697', extra: '#C99A52' };
const mo = motion('breathe', 'lunge', 0.4, 0.03);
const fur = { surface: 'fur' } as const;
const hoofLeg = (
  hip: [number, number],
  knee: [number, number],
  ankle: [number, number],
  thigh: number,
  shin: number,
  haunch = true,
) => limb({ hip, knee, ankle, thigh, shin, fill: 'second', foot: 'hoof', footFill: 'extra', haunch });

/** Wool body: a back line from tail to shoulder, then a scalloped fringe back along the belly. */
function wool(back: string, x0: number, x1: number, y: number, tufts: number, drop = 24): string {
  const step = (x1 - x0) / tufts;
  let d = `M${x0} ${y}${back}`;
  for (let i = tufts - 1; i >= 0; i--) {
    const x = x0 + i * step;
    d += `Q${x + step / 2} ${y + drop} ${x} ${y}`;
  }
  return `${d}Z`;
}

/** Wool curl seams: short arcs across the fleece. */
const curls = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) => lw(`M${x - r} ${y}Q${x} ${y - r * 0.9} ${x + r} ${y}`, 0.7));

/** A slate ridge: a staircase rising towards the head, with a seam under each tread. */
function ridge(x0: number, yBase: number, yTop0: number, steps: number, w: number, h: number) {
  const d: number[] = [x0, yBase];
  for (let i = 0; i < steps; i++) d.push(x0 + i * w, yTop0 - i * h, x0 + (i + 1) * w, yTop0 - i * h);
  d.push(x0 + steps * w, yBase);
  const seams = [];
  for (let i = 0; i < steps; i++)
    seams.push(
      lw(`M${x0 + i * w + 6} ${yTop0 - i * h + 9}L${x0 + (i + 1) * w - 6} ${yTop0 - i * h + 9}`, 0.7),
    );
  return [po('accent', ...d), ...seams];
}

/** A curled amber horn from the poll, with growth rings. */
const horn = (d: string, rings: string[]) => [pa('extra', d), ...rings.map((r) => lw(r, 0.7))];

const slateling = form({
  id: 'slateling',
  family,
  plan: 'ungulate',
  cls: 's',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hoofLeg([30, -62], [32, -36], [32, -16], 12, 9),
      ...hoofLeg([-60, -62], [-66, -36], [-62, -16], 13, 9),
    ),
    px('ridge', 'crest', 2, { surface: 'stone', role: 'hook' }, ...ridge(-58, -100, -140, 2, 42, 22)),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -92, -96, -118, -72, 24, -4),
      sub(tuft('base', [-108, -84], [-124, -66], 3, 18), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      3,
      ...hoofLeg([48, -62], [50, -36], [50, -16], 13, 10),
      ...hoofLeg([-42, -62], [-48, -36], [-44, -16], 14, 10),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      pa('base', wool('C-104 -88 -84 -122 -36 -124C6 -128 44 -126 62 -92L68 -42', -96, 68, -42, 6)),
      ...curls([
        [-58, -96, 10],
        [-24, -104, 11],
        [12, -100, 10],
        [-40, -72, 10],
        [0, -76, 11],
      ]),
    ),
    pc('ear', 'earN', 5, lf('second', 36, -126, 4, -112, 22, 6), lf('accent', 30, -123, 12, -117, 12, 4)),
    px(
      'head',
      'head',
      6,
      fur,
      ci('second', 66, -98, 46),
      sub(tuft('base', [48, -134], [84, -128], 4, 34), 0.5),
      ...muzzle('base', 102, -74, 24, 18, { nose: 'second', rot: -12 }),
      ln('M42 -70Q50 -60 62 -60'),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [76, -102],
      [98, -104],
    ],
    size: 24,
    iris: 'extra',
    lidFill: 'second',
  },
  head: [68, -104],
  mouth: [112, -66],
  center: [-14, -86],
  motion: mo,
  anatomy: ['legs', 'tail', 'jaws'],
  hook: 'a small two-step slate ridge growing out of the wool',
  k: 0.94,
  dx: -4,
});

const ledgehorn = form({
  id: 'ledgehorn',
  family,
  plan: 'ungulate',
  cls: 'm',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hoofLeg([36, -104], [40, -56], [38, -16], 14, 10),
      ...hoofLeg([-74, -104], [-86, -58], [-74, -16], 16, 10),
    ),
    px('ridge', 'crest', 2, { surface: 'stone', role: 'hook' }, ...ridge(-98, -124, -156, 3, 44, 24)),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -104, -126, -122, -100, 22, -4),
      sub(tuft('base', [-114, -110], [-124, -94], 3, 16), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      3,
      ...hoofLeg([56, -110], [86, -78], [98, -52], 14, 10, false),
      ...hoofLeg([-52, -104], [-64, -58], [-54, -16], 17, 11),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      pa('base', wool('C-112 -116 -100 -142 -60 -150C-14 -160 36 -190 70 -160L72 -84', -108, 72, -84, 7)),
      ...curls([
        [-70, -128, 11],
        [-30, -136, 12],
        [10, -150, 11],
        [-48, -106, 11],
        [-6, -112, 12],
        [36, -124, 11],
      ]),
    ),
    px(
      'horn',
      'earN',
      5,
      { surface: 'glossy', role: 'feature' },
      ...horn('M74 -192C62 -232 96 -254 130 -244C106 -236 94 -220 98 -188Z', [
        'M80 -210Q86 -206 96 -208',
        'M86 -228Q94 -222 104 -228',
      ]),
    ),
    pc('ear', 'earN', 5, lf('second', 74, -172, 44, -160, 22, 6), lf('accent', 69, -170, 50, -164, 12, 4)),
    px(
      'head',
      'head',
      6,
      fur,
      ci('second', 94, -166, 34),
      sub(tuft('base', [80, -192], [108, -186], 3, 26), 0.5),
      ...muzzle('base', 122, -146, 18, 14, { nose: 'second', rot: -24 }),
      sub(tuft('base', [70, -142], [62, -120], 3, 22), 0.45),
      sub(tuft('base', [112, -134], [106, -112], 3, 16), 0.45),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [100, -172],
      [118, -174],
    ],
    size: 21,
    iris: 'extra',
    lidFill: 'second',
  },
  head: [94, -170],
  mouth: [130, -136],
  center: [-14, -120],
  motion: mo,
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a three-step slate ridge and back-swept horns, rearing up to climb',
  k: 0.88,
  dx: -6,
});

const tierback = form({
  id: 'tierback',
  family,
  plan: 'ungulate',
  cls: 'l',
  palette,
  surface: 'fur',
  pieces: [
    pc(
      'legsF',
      'legFF',
      1,
      ...hoofLeg([40, -96], [44, -50], [40, -18], 18, 14),
      ...hoofLeg([-82, -96], [-92, -52], [-82, -18], 20, 14),
    ),
    px('ridge', 'crest', 2, { surface: 'stone', role: 'hook' }, ...ridge(-116, -110, -140, 4, 44, 30)),
    pc(
      'tail',
      'tail1',
      2,
      lf('base', -112, -118, -126, -88, 24, -4),
      sub(tuft('base', [-120, -102], [-130, -84], 3, 18), 0.45),
    ),
    pc(
      'legs',
      'legFN',
      3,
      ...hoofLeg([62, -96], [66, -50], [62, -18], 19, 15),
      ...hoofLeg([-58, -96], [-70, -52], [-60, -18], 21, 15),
    ),
    px(
      'body',
      'body',
      4,
      fur,
      pa('base', wool('C-124 -116 -110 -136 -84 -142C-34 -156 30 -170 76 -128L90 -70', -118, 90, -70, 8, 26)),
      ...curls([
        [-90, -118, 12],
        [-50, -128, 13],
        [-8, -136, 12],
        [32, -128, 12],
        [-66, -96, 12],
        [-22, -102, 13],
        [20, -100, 12],
      ]),
    ),
    px(
      'head',
      'head',
      6,
      fur,
      ci('second', 108, -74, 34),
      sub(tuft('base', [94, -102], [122, -98], 3, 28), 0.5),
      ...muzzle('base', 134, -50, 18, 14, { nose: 'second', rot: -40 }),
      sub(tuft('base', [124, -38], [114, -18], 3, 16), 0.45),
    ),
    px(
      'horn',
      'earN',
      7,
      { surface: 'glossy', role: 'feature' },
      ...horn('M104 -112C56 -124 38 -58 84 -36C92 -50 82 -60 82 -72C82 -88 94 -96 108 -94Z', [
        'M70 -104Q76 -96 86 -100',
        'M60 -80Q68 -76 76 -82',
        'M66 -58Q74 -58 80 -64',
      ]),
    ),
  ],
  eyes: {
    style: 'sleepy',
    at: [
      [112, -80],
      [130, -82],
    ],
    size: 23,
    iris: 'extra',
    lidFill: 'second',
  },
  head: [110, -72],
  mouth: [142, -38],
  center: [-14, -120],
  motion: motion('breathe', 'slam', 0.3, 0.03),
  anatomy: ['legs', 'tail', 'jaws', 'horns'],
  hook: 'a four-step slate staircase forms the whole back; head lowered behind hooked horns',
  k: 0.82,
  dx: -8,
});

export default {
  provenance: provenance('content/families/slateling/brief.ts', 'pilot-a-v3', 4),
  arts: [slateling, ledgehorn, tierback],
} satisfies FormArtModule;
