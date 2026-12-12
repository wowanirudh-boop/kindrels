import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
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

const family = 'wetwader';
/** Slate blue-grey plumage, white plumes and belly, coral legs and eyes, charcoal bill. */
const palette = { base: '#6A8AA8', second: '#F2F4F0', accent: '#E8735A', extra: '#2E3644' };
const plume = { surface: 'fur' } as const;
type XY = [number, number];

/** A stilt leg: shin, a knobbly backward ankle, the tarsus and three long splayed toes. */
const stilt = (top: XY, ankle: XY, foot: XY, r: number) => [
  ca('accent', top[0], top[1], ankle[0], ankle[1], r + 1, r),
  sub(ca('accent', ankle[0], ankle[1], foot[0], foot[1], r, r), 0.45),
  sub(ci('accent', ankle[0], ankle[1], r + 2), 0.45),
  lf('accent', foot[0] - 18, foot[1] + 3, foot[0] + 26, foot[1] + 3, 14),
  lf('accent', foot[0] - 4, foot[1] + 1, foot[0] + 34, foot[1] - 2, 14, -2),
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

/** A raised stilt leg: the shin swung forward, the tarsus folded back and the toes hanging. */
const stiltUp = (top: XY, ankle: XY, foot: XY, r: number) => [
  ca('accent', top[0], top[1], ankle[0], ankle[1], r + 1, r),
  sub(ca('accent', ankle[0], ankle[1], foot[0], foot[1], r, r), 0.45),
  sub(ci('accent', ankle[0], ankle[1], r + 2), 0.45),
  lf('accent', foot[0], foot[1], foot[0] - 14, foot[1] + 30, 14, 3),
  lf('accent', foot[0], foot[1], foot[0] + 6, foot[1] + 32, 14, -3),
];

/** Stage 1: a hunched juvenile, neck folded down into the shoulders, big head, short legs. */
const wetwader = form({
  id: 'wetwader',
  family,
  plan: 'wader',
  cls: 's',
  palette,
  pieces: [
    px('legsF', 'legFF', 1, {}, ...stilt([-16, -66], [-28, -36], [-18, -10], 6)),
    px('fan', 'tail1', 2, { ...plume, role: 'feature' }, ...fan([-48, -100], 186, 226, 48, 18)),
    px(
      'body',
      'body',
      3,
      { ...plume, belly: { fill: 'second', depth: 0.34 } },
      el('base', -4, -96, 56, 46, -4),
    ),
    px('wing', 'wingN', 4, plume, ...wing([30, -108], 62, 30)),
    px('legs', 'legFN', 4, {}, ...stilt([6, -64], [-6, -36], [6, -10], 7)),
    px(
      'neck',
      'head',
      5,
      plume,
      pa(
        'base',
        tube([
          [26, -114, 22],
          [40, -128, 19],
          [46, -138, 19],
        ]),
      ),
      ci('base', 50, -146, 30),
      sub(tuft('base', [30, -164], [10, -170], 3, 14), 0.45),
    ),
    px('bill', 'head', 6, { surface: 'glossy', role: 'hook' }, ...bill(72, -146, 54, 11)),
  ],
  eyes: {
    style: 'keen',
    at: [
      [46, -153],
      [64, -154],
    ],
    size: 26,
    iris: 'accent',
  },
  head: [50, -146],
  mouth: [124, -146],
  center: [-4, -96],
  k: 1.03,
  dx: -14,
  motion: motion('bob', 'strike', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a slate wader on coral stilts with a long straight spear bill and a fan of white plumes',
});

/**
 * Stage 2: a spear-strike lunge. The body tips forward, the neck shoots out level with the lance
 * bill, the far leg lifts and folds, the half-raised wing and the tall plume fan balance it.
 */
const wetlancer = form({
  id: 'wetlancer',
  family,
  plan: 'wader',
  cls: 'm',
  palette,
  pieces: [
    px('legsF', 'legFF', 1, {}, ...stiltUp([-24, -174], [10, -134], [-18, -110], 7)),
    px('fan', 'tail1', 2, { ...plume, role: 'feature' }, ...fan([-72, -198], 240, 288, 100, 24)),
    px(
      'body',
      'body',
      3,
      { ...plume, belly: { fill: 'second', depth: 0.3 } },
      el('base', -20, -192, 70, 38, 8),
    ),
    px(
      'wing',
      'wingN',
      4,
      plume,
      ...feathers('extra', [-26, -250], 204, 258, 5, 66, 24, { shrink: 0.25, bend: 4 }),
      ...feathers('base', [10, -208], 200, 240, 4, 90, 30, { shrink: 0.3, bend: 4 }),
      lf('base', 16, -206, -36, -262, 42, 6),
    ),
    px('legs', 'legFN', 4, {}, ...stilt([-2, -172], [-28, -94], [-8, -10], 8)),
    px(
      'neck',
      'head',
      5,
      plume,
      pa(
        'base',
        tube([
          [22, -196, 23],
          [50, -210, 16],
          [76, -218, 14],
          [96, -222, 16],
        ]),
      ),
      ci('base', 104, -224, 23),
      sub(tuft('base', [92, -242], [60, -254], 3, 16), 0.45),
    ),
    px(
      'throat',
      'jaw',
      6,
      { ...plume, role: 'feature' },
      ...feathers('second', [40, -200], 102, 132, 3, 50, 16, { bend: 5 }),
      ...feathers('second', [64, -208], 98, 126, 3, 44, 16, { bend: 5 }),
      ...feathers('second', [86, -212], 94, 118, 2, 34, 15, { bend: 4 }),
    ),
    px('bill', 'head', 7, { surface: 'glossy', role: 'hook' }, ...bill(122, -224, 74, 12)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [102, -232],
      [118, -233],
    ],
    size: 27,
    iris: 'accent',
  },
  head: [104, -224],
  mouth: [196, -223],
  center: [-20, -192],
  k: 0.75,
  dx: -26,
  motion: motion('bob', 'strike', 0.35, 0.025),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a tall slate heron-stilt with a lance-long bill, a shaggy white throat and a tall fan of plumes',
});

export default {
  provenance: provenance('content/families/wetwader/brief.ts', 'p15', 1),
  arts: growingStages([wetwader, wetlancer], ['wetstride', 0, 1, -2, 0, 'm']),
} satisfies FormArtModule;
