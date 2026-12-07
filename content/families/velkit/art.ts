import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  claws,
  el,
  form,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pc,
  provenance,
  px,
  sub,
} from '../../art/plans/kit';

const family = 'velkit';
/** Deep indigo hide, a pale dusk-grey muzzle and fangs, dusk-violet rump stripes, amber eyes. */
const palette = { base: '#3E3A5C', second: '#D8D0E2', accent: '#8A62B4', extra: '#E8A33C' };
type XY = [number, number];

interface Stalker {
  id: string;
  cls: 's' | 'm' | 'l';
  /** Body centre, half length, half height and tilt. */
  b: [number, number, number, number, number];
  /** Head centre and size. */
  h: [number, number, number];
  fang: number;
  tail: number;
  stripes: number;
  /** Shoulder hump (stage 3). */
  hump?: number;
  /** A cub: round head, short muzzle, big round eyes, no brow. */
  young?: boolean;
  k: number;
  dx?: number;
  eye: number;
  hook: string;
  idle?: 'breathe' | 'sway';
}

const leg = (hip: XY, knee: XY, ankle: XY, thigh: number, shin: number) =>
  limb({ hip, knee, ankle, thigh, shin, fill: 'base', foot: 'paw', claws: 'second', toes: 3 });

function stalker(o: Stalker) {
  const [bx, by, L, H, tilt] = o.b;
  const [hx, hy, hr] = o.h;
  const y = !!o.young;
  const fx = bx + L * 0.58;
  const rx = bx - L * 0.6;
  const s = H / 30;
  const fore = (x: number, d = 0) =>
    leg([x, by + H * 0.3], [x + 4 + d, by * 0.42], [x + 6 + d, -14], 13 * s, 10 * s);
  const hind = (x: number) => leg([x, by + 2], [x + 18 * s, by * 0.5], [x - 6, -14], 17 * s, 10 * s);
  const tx = bx - L * 0.92;
  const ty = by - H * 0.25;
  return form({
    id: o.id,
    family,
    plan: 'quadruped',
    batch: 'p15',
    cls: o.cls,
    palette,
    surface: 'fur',
    pieces: [
      pc('earF', 'earF', 1, el('base', hx - hr * 0.1, hy - hr * 0.86, hr * 0.3, hr * 0.36, 20)),
      pc('legsF', 'legFF', 1, ...fore(fx - 16, 4), ...hind(rx - 12)),
      px(
        'tail',
        'tail1',
        2,
        { role: 'hook' },
        ca('base', tx + 14, ty, tx - o.tail, ty + 8, H * 0.5, 6.5),
        lw(`M${tx + 4} ${ty - H * 0.42}Q${tx - 6} ${ty} ${tx + 2} ${ty + H * 0.46}`, 0.7),
      ),
      px(
        'body',
        'body',
        3,
        {
          belly: { fill: 'second', depth: 0.22 },
          marking: { kind: 'stripes', fill: 'accent', n: o.stripes, size: 0.14, area: [0, 0, 0.42, 1] },
        },
        el('base', bx, by, L, H, tilt),
        sub(
          el(
            'base',
            fx + 2,
            by - H * 0.08 - (o.hump ?? 0) * 0.6,
            L * 0.4,
            H * 0.82 + (o.hump ?? 0) * 0.5,
            -18,
          ),
          0.5,
        ),
        ca('base', fx + 6, by - H * 0.2, hx - hr * 0.3, hy + hr * 0.2, H * 0.72, hr * 0.62),
      ),
      pc('legs', 'legFN', 4, ...fore(fx), ...hind(rx)),
      px(
        'head',
        'head',
        5,
        {},
        el('base', hx, hy, hr * (y ? 0.98 : 1.06), hr * (y ? 0.9 : 0.78), y ? 0 : 8),
        sub(el('base', hx - hr * 0.2, hy + hr * 0.42, hr * 0.7, hr * 0.42, 8), 0.45),
        ...(y
          ? muzzle('second', hx + hr * 0.78, hy + hr * 0.34, hr * 0.46, hr * 0.32, { nose: 'base', rot: 6 })
          : muzzle('second', hx + hr * 0.96, hy + hr * 0.26, hr * 0.64, hr * 0.36, {
              nose: 'base',
              rot: 12,
            })),
        ...(y ? [] : [sub(el('base', hx + hr * 0.18, hy - hr * 0.5, hr * 0.62, hr * 0.22, -6), 0.4)]),
      ),
      px(
        'fangs',
        'jaw',
        6,
        { surface: 'glossy', role: 'feature' },
        ...claws(
          'second',
          [
            [hx + hr * (y ? 0.98 : 1.12), hy + hr * (y ? 0.56 : 0.52)],
            [hx + hr * (y ? 0.72 : 0.78), hy + hr * (y ? 0.6 : 0.56)],
          ],
          o.fang,
          96,
          -0.12,
        ),
      ),
      pc(
        'ear',
        'earN',
        7,
        el('base', hx - hr * 0.42, hy - hr * 0.8, hr * 0.32, hr * 0.38, -20),
        mk(el('accent', hx - hr * 0.4, hy - hr * 0.76, hr * 0.2, hr * 0.24, -20)),
      ),
    ],
    eyes: {
      style: y ? 'round' : 'keen',
      at: [
        [hx + hr * (y ? 0.04 : 0.12), hy - hr * (y ? 0.08 : 0.14)],
        [hx + hr * (y ? 0.5 : 0.54), hy - hr * (y ? 0.06 : 0.1)],
      ],
      size: o.eye,
      iris: 'extra',
      tilt: y ? 0 : 0.2,
    },
    head: [hx, hy],
    mouth: [hx + hr * 1.3, hy + hr * 0.4],
    center: [bx, by],
    k: o.k,
    dx: o.dx ?? 0,
    motion: motion(o.idle ?? 'breathe', 'pounce', 0.45, 0.03),
    anatomy: ['legs', 'tail', 'jaws', 'claws'],
    hook: o.hook,
  });
}

const velkit = stalker({
  id: 'velkit',
  cls: 's',
  b: [-12, -60, 46, 28, -4],
  h: [56, -104, 46],
  fang: 11,
  young: true,
  tail: 44,
  stripes: 3,
  k: 0.93,
  dx: 2,
  eye: 34,
  hook: 'a low striped-rump cub with a stiff straight tail and two small fangs',
});

const velshade = stalker({
  id: 'velshade',
  cls: 'm',
  b: [-10, -108, 64, 30, 2],
  h: [88, -128, 30],
  fang: 24,
  tail: 44,
  stripes: 4,
  k: 0.88,
  dx: -4,
  eye: 22,
  hook: 'a lean night stalker, head low, stiff tail level, fangs past the chin',
  idle: 'sway',
});

const velsabre = stalker({
  id: 'velsabre',
  cls: 'l',
  b: [-16, -104, 72, 40, -8],
  h: [90, -150, 34],
  fang: 46,
  tail: 52,
  stripes: 5,
  hump: 10,
  k: 0.82,
  dx: 0,
  eye: 22,
  hook: 'a deep-chested sabre stalker: true sabre fangs, a striped rump and a stiff tail',
});

export default {
  provenance: provenance('content/families/velkit/brief.ts', 'p15', 1),
  arts: [velkit, velshade, velsabre],
} satisfies FormArtModule;
