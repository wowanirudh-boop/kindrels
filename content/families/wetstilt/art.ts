import type { FormArtModule } from '../../../src/contracts/art';
import {
  ca,
  ci,
  el,
  feathers,
  form,
  lf,
  lw,
  motion,
  pa,
  po,
  provenance,
  px,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'wetstilt';
/** Slate blue-grey plumage, white plumes and belly, coral legs and eyes, charcoal bill. */
const palette = { base: '#6A8AA8', second: '#F2F4F0', accent: '#E8735A', extra: '#2E3644' };
const plume = { surface: 'fur' } as const;
type XY = [number, number];

/** A stilt leg: shin, a knobbly backward ankle, the tarsus and three long splayed toes. */
const stilt = (top: XY, ankle: XY, foot: XY, r: number) => [
  ca('accent', top[0], top[1], ankle[0], ankle[1], r + 1, r),
  sub(ca('accent', ankle[0], ankle[1], foot[0], foot[1], r, r), 0.45),
  sub(ci('accent', ankle[0], ankle[1], r + 2), 0.45),
  lf('accent', foot[0] - 18, foot[1] + 3, foot[0] + 26, foot[1] + 3, 12),
  lf('accent', foot[0] - 4, foot[1] + 1, foot[0] + 34, foot[1] - 2, 12, -2),
];

/** The spear bill: a straight charcoal upper and lower mandible with a gape line. */
const bill = (x: number, y: number, len: number, h: number) => [
  po('extra', x, y - h, x + len, y + 1, x, y + h * 0.15),
  sub(po('extra', x + 2, y + h * 0.1, x + len * 0.92, y + 2, x + 2, y + h), 0.45),
  lw(`M${x - 6} ${y + 1}L${x + len * 0.85} ${y + 2}`, 0.7),
];

/** A folded wing of layered slate feathers with charcoal primaries at the tip. */
const wing = (root: XY, len: number, w: number) => [
  ...feathers('base', root, 172, 188, 3, len, w, { shrink: 0.2, bend: 3 }),
  sub(lf('extra', root[0] - len * 0.62, root[1] + 8, root[0] - len * 1.08, root[1] + 20, w * 0.5, 2), 0.45),
];

/** The display fan: long white plumes over a slate under-fan, rising from the back. */
const fan = (root: XY, a0: number, a1: number, len: number, w: number) => [
  ...feathers('base', root, a0 - 6, a1 + 4, 4, len * 0.85, w, { shrink: 0.15, bend: 4 }),
  ...feathers('second', root, a0, a1, 4, len, w * 0.8, { shrink: 0.2, bend: 5 }),
];

const wetstilt = form({
  id: 'wetstilt',
  family,
  plan: 'wader',
  cls: 's',
  palette,
  pieces: [
    px('legsF', 'legFF', 1, {}, ...stilt([-12, -84], [-24, -46], [-14, -10], 6)),
    px('fan', 'tail1', 2, { ...plume, role: 'feature' }, ...fan([-40, -116], 200, 252, 62, 20)),
    px(
      'body',
      'body',
      3,
      { ...plume, belly: { fill: 'second', depth: 0.32 } },
      el('base', -6, -108, 58, 42, -10),
    ),
    px('wing', 'wingN', 4, plume, ...wing([34, -122], 70, 30)),
    px('legs', 'legFN', 4, {}, ...stilt([8, -84], [-2, -44], [10, -10], 7)),
    px(
      'neck',
      'head',
      5,
      plume,
      pa(
        'base',
        tube([
          [28, -124, 20],
          [44, -142, 14],
          [38, -160, 13],
          [48, -172, 17],
        ]),
      ),
      ci('base', 54, -176, 27),
      sub(tuft('base', [36, -192], [14, -200], 3, 16), 0.45),
    ),
    px('bill', 'head', 6, { surface: 'glossy', role: 'hook' }, ...bill(74, -178, 54, 9)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [50, -183],
      [66, -184],
    ],
    size: 24,
    iris: 'accent',
  },
  head: [54, -176],
  mouth: [110, -176],
  center: [-6, -108],
  k: 1.06,
  dx: -10,
  motion: motion('bob', 'strike', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a slate wader on coral stilts with a long straight spear bill and a fan of white plumes',
});

const wetlancer = form({
  id: 'wetlancer',
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  pieces: [
    px('legsF', 'legFF', 1, {}, ...stilt([-28, -130], [-46, -70], [-34, -10], 6)),
    px('fan', 'tail1', 2, { ...plume, role: 'feature' }, ...fan([-58, -164], 218, 276, 88, 22)),
    px(
      'body',
      'body',
      3,
      { ...plume, belly: { fill: 'second', depth: 0.3 } },
      el('base', -24, -156, 64, 38, -20),
    ),
    px('wing', 'wingN', 4, plume, ...wing([26, -172], 88, 34)),
    px('legs', 'legFN', 4, {}, ...stilt([-4, -132], [-18, -68], [-4, -10], 6)),
    px(
      'neck',
      'head',
      5,
      plume,
      pa(
        'base',
        tube([
          [14, -172, 20],
          [40, -196, 13],
          [28, -222, 12],
          [44, -240, 17],
        ]),
      ),
      ci('base', 50, -242, 21),
      sub(tuft('base', [34, -256], [8, -266], 3, 16), 0.45),
    ),
    px(
      'throat',
      'jaw',
      6,
      { ...plume, role: 'feature' },
      ...feathers('second', [36, -180], 72, 112, 3, 42, 13, { bend: 3 }),
      ...feathers('second', [42, -198], 66, 106, 3, 40, 13, { bend: 3 }),
      ...feathers('second', [38, -216], 60, 100, 3, 34, 12, { bend: 3 }),
      ...feathers('base', [34, -230], 56, 92, 2, 26, 12, { bend: 2 }),
    ),
    px('bill', 'head', 7, { surface: 'glossy', role: 'hook' }, ...bill(66, -242, 74, 10)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [46, -248],
      [60, -249],
    ],
    size: 22,
    iris: 'accent',
  },
  head: [50, -242],
  mouth: [130, -240],
  center: [-24, -156],
  k: 0.88,
  dx: -2,
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a tall slate heron-stilt with a lance-long bill, a shaggy white throat and a tall fan of plumes',
});

export default {
  provenance: provenance('content/families/wetstilt/brief.ts', 'p15', 1),
  arts: [wetstilt, wetlancer],
} satisfies FormArtModule;
