import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  feathers,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'whambud';
/** Brown-black plumage, white tail and belly, a bare red throat, a polished ivory casque and bill. */
const palette = { base: '#3B2F2B', second: '#F2EDE2', accent: '#C9412F', extra: '#E6C48A' };
const plume = { surface: 'fur' } as const;
type XY = [number, number];

/** A short grey-brown leg with three toes and dark claws. */
function leg(hip: XY, foot: XY, r: number, L: number) {
  const [x, y] = foot;
  return [
    ca('base', hip[0], hip[1], x, y, r, r * 0.8),
    sub(lf('base', x, y, x + L, y + 1, 13, 0), 0.5),
    sub(lf('base', x, y + 1, x + L * 0.7, y + 3, 13, 0), 0.5),
    sub(lf('base', x, y, x - L * 0.45, y + 2, 13, 0), 0.5),
    ...claws(
      'extra',
      [
        [x + L, y + 2],
        [x + L * 0.7, y + 5],
      ],
      9,
      30,
      0.3,
    ),
  ];
}

/** Bare wrinkled skin: a few short curved creases across a throat patch. */
const creases = (x: number, y: number, w: number, n: number, gap: number) =>
  Array.from({ length: n }, (_, i) =>
    lw(`M${x - w} ${y + i * gap}Q${x} ${y + i * gap + 6} ${x + w} ${y + i * gap - 2}`, 0.6),
  );

/** A bill with a casque on top, drawn along +x from `o` and turned `ang` degrees (down is positive). */
function billCasque(o: XY, ang: number, s: number, casque: 'nub' | 'block') {
  const a = (ang * Math.PI) / 180;
  const c = Math.cos(a);
  const n = Math.sin(a);
  const P = (u: number, v: number) =>
    `${Math.round(o[0] + (c * u - n * v) * s)} ${Math.round(o[1] + (n * u + c * v) * s)}`;
  const path = (pts: string) =>
    pts.replace(/\{(-?[\d.]+),(-?[\d.]+)\}/g, (_, u, v) => ` ${P(Number(u), Number(v))} `);
  // Toothed cutting edge: notches along the upper mandible's lower edge, tip to base.
  let teeth = '';
  for (let u = 88; u >= 4; u -= 14) teeth += `L{${u},${4 + u * 0.1}}L{${u - 7},${11 + u * 0.1}}`;
  // A biting gape: dark mouth between the toothed upper mandible and a dropped lower jaw.
  const gape = pa('base', path('M{-6,0}L{90,10}L{90,28}L{-6,28}Z'));
  const bill = pa('second', path(`M{-6,-16}C{40,-18}{82,-8}{108,16}${teeth}L{-6,4}Z`));
  const jaw = pa('second', path('M{-6,14}C{30,18}{62,22}{90,25}Q{100,30}{90,36}C{66,38}{30,38}{-6,32}Z'));
  const seam = lw(path('M{0,-6}Q{50,-6}{96,10}'), 0.7);
  if (casque === 'nub')
    return [
      gape,
      jaw,
      bill,
      seam,
      sub(
        pa(
          'extra',
          path('M{-6,-14}C{-6,-36}{8,-42}{28,-40}C{40,-38}{46,-28}{46,-16}C{26,-19}{10,-19}{-6,-14}Z'),
        ),
        0.5,
      ),
      mk(pa('accent', path('M{-12,-46}L{8,-46}L{8,-10}L{-12,-10}Z'))),
    ];
  return [
    gape,
    jaw,
    bill,
    seam,
    pa('extra', path('M{-8,-14}L{-6,-54}C{8,-62}{44,-62}{62,-54}L{66,-14}C{40,-20}{16,-20}{-8,-14}Z')),
    mk(pa('accent', path('M{-14,-70}L{22,-70}L{18,-10}L{-14,-10}Z'))),
    lw(path('M{30,-56}Q{30,-36}{30,-20}'), 0.6),
    lw(path('M{48,-54}Q{50,-36}{50,-18}'), 0.5),
  ];
}

const whambud = form({
  id: 'whambud',
  family,
  plan: 'avian',
  cls: 's',
  palette,
  pieces: [
    // Stubby white tail with one black band.
    px(
      'tail',
      'tail1',
      1,
      plume,
      ...feathers('second', [-58, -84], 166, 196, 3, 46, 22, { shrink: 0.1 }),
      mk(ca('base', -88, -110, -92, -64, 8)),
    ),
    pc('legs', 'legFN', 1, ...leg([-22, -46], [-26, -10], 9, 26), ...leg([16, -46], [16, -10], 9, 28)),
    // A plump, downy chick body, white under the tail.
    px('body', 'body', 2, { ...plume, belly: { fill: 'second', depth: 0.3 } }, el('base', -6, -90, 60, 54)),
    // Folded wing with a white trailing edge.
    px(
      'wing',
      'wingN',
      3,
      plume,
      ...feathers('second', [-6, -84], 150, 170, 3, 50, 18, { shrink: 0.2 }),
      lf('base', 24, -120, -58, -66, 46, -8),
      lw('M16 -116Q-12 -98 -40 -76', 0.6),
    ),
    // Big round head on a short neck, with a bare red wrinkled throat.
    px(
      'head',
      'head',
      4,
      plume,
      ci('base', 46, -146, 42),
      sub(el('accent', 58, -112, 26, 18, 10), 0.5),
      ...creases(58, -118, 16, 3, 7),
    ),
    // Hook: a heavy down-curved ivory bill topped by a bare stubby casque nub.
    px('bill', 'head', 5, { surface: 'glossy', role: 'hook' }, ...billCasque([76, -148], 22, 0.74, 'nub')),
  ],
  eyes: {
    style: 'round',
    at: [
      [48, -158],
      [68, -160],
    ],
    size: 26,
  },
  head: [46, -146],
  mouth: [140, -124],
  center: [-6, -90],
  motion: motion('bob', 'lunge', 0.5, 0.04),
  anatomy: ['beak', 'wings', 'legs', 'tail', 'jaws', 'claws'],
  hook: 'a dark downy chick with a heavy ivory bill and a bare stubby casque nub on top',
  k: 0.88,
  dx: -8,
  dy: -2,
});

/** A tail band: a black stripe across a white feather, clipped to the tail piece. */
const band = (a: XY, b: XY, r: number) => mk(ca('base', a[0], a[1], b[0], b[1], r));

const whamdome = form({
  id: 'whamdome',
  family,
  plan: 'avian',
  cls: 'l',
  palette,
  pieces: [
    // Far wing, raised high and back for the ramming dive, white along the trailing edge.
    px(
      'wingF',
      'wingF',
      0,
      plume,
      ...feathers('second', [-70, -250], 150, 196, 4, 74, 24, { shrink: 0.15 }),
      pa('base', 'M6 -204C-26 -258 -90 -306 -164 -334C-156 -280 -126 -224 -60 -186Z'),
      ...feathers('base', [-120, -300], 196, 230, 3, 60, 20, { shrink: 0.2 }),
      lw('M-10 -206Q-70 -262 -150 -320', 0.6),
    ),
    // Long white tail with black bands, two very long central feathers trailing behind.
    px(
      'tail',
      'tail1',
      1,
      plume,
      ...feathers('second', [-70, -196], 168, 200, 4, 104, 32, { shrink: 0.12 }),
      pa(
        'second',
        tube([
          [-80, -204, 14],
          [-160, -226, 12],
          [-214, -238, 10],
          [-246, -244, 8],
        ]),
      ),
      pa(
        'second',
        tube([
          [-80, -190, 14],
          [-160, -200, 12],
          [-210, -204, 10],
          [-240, -202, 8],
        ]),
      ),
      band([-136, -236], [-128, -172], 12),
      band([-212, -254], [-210, -192], 11),
    ),
    pc(
      'legs',
      'legFN',
      1,
      ca('base', -4, -136, -30, -120, 14, 12),
      ca('base', 18, -128, -8, -110, 14, 12),
      ...claws(
        'extra',
        [
          [-34, -116],
          [-12, -106],
        ],
        14,
        150,
        -0.3,
      ),
    ),
    // Heavy body tipped forward and down in the charge, white below.
    px(
      'body',
      'body',
      2,
      { ...plume, belly: { fill: 'second', depth: 0.28 } },
      el('base', 0, -170, 104, 72, 24),
    ),
    // Near wing, broad and raised high in a V over the back, white trailing edge.
    px(
      'wing',
      'wingN',
      3,
      { ...plume, role: 'feature' },
      ...feathers('second', [-34, -260], 140, 186, 4, 80, 26, { shrink: 0.15 }),
      pa('base', 'M56 -196C46 -262 4 -324 -60 -362C-90 -310 -96 -250 -40 -180Z'),
      ...feathers('base', [-40, -326], 218, 262, 3, 56, 20, { shrink: 0.2 }),
      sub(pa('base', 'M36 -204C26 -240 6 -270 -24 -296C-34 -262 -38 -228 -12 -196Z'), 0.5),
      lw('M36 -210Q16 -290 -52 -350', 0.6),
    ),
    // Head driven forward and down, with the bare red wrinkled throat pouch.
    px(
      'head',
      'head',
      4,
      plume,
      ci('base', 96, -116, 50),
      sub(el('accent', 76, -74, 32, 24, 30), 0.5),
      ...creases(76, -82, 22, 3, 9),
    ),
    // Hook: a solid block casque on the bill, polished ivory with a red crown, aimed like a ram.
    px(
      'casque',
      'crest',
      5,
      { surface: 'glossy', role: 'hook' },
      ...billCasque([118, -108], 54, 1.05, 'block'),
    ),
  ],
  eyes: {
    style: 'stern',
    at: [
      [88, -128],
      [108, -122],
    ],
    size: 40,
  },
  head: [94, -114],
  mouth: [176, -26],
  center: [0, -168],
  motion: motion('hover', 'slam', 0.35, 0.03),
  anatomy: ['beak', 'wings', 'legs', 'tail', 'jaws', 'claws'],
  hook: 'dives head-down behind a solid ivory-and-red block casque, its long banded tail streaming behind',
  k: 0.52,
  dx: 12,
  dy: 2,
});

export default {
  provenance: provenance('content/families/whambud/brief.ts', 'p15', 2),
  arts: growingStages([whambud, whamdome], ['whamstem', 2, 1, -11, 0, 'm']),
} satisfies FormArtModule;
