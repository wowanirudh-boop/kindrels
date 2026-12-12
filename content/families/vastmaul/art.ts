import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  el,
  form,
  lf,
  limb,
  lw,
  mk,
  motion,
  muzzle,
  pc,
  provenance,
  px,
  sub,
  tuft,
} from '../../art/plans/kit';

const family = 'vastmaul';
/** Shaggy rust-red fur, dark umber face and knuckle pads, bone claws, pale scar tissue. */
const palette = { base: '#A4453A', second: '#5A3530', accent: '#EFE2C4', extra: '#E9A383' };
const fur = { surface: 'fur' } as const;
type XY = [number, number];

/**
 * A huge knuckle-walking forearm: upper arm, a massive shaggy forearm, a fist resting on its dark
 * knuckle pad and three great hooked claws folded back along the ground; scars on the pad.
 */
function arm(sh: XY, el0: XY, fist: XY, t: number, near: boolean) {
  const out = [
    ca('base', sh[0], sh[1], el0[0], el0[1], t, t * 0.9),
    sub(ca('base', el0[0], el0[1], fist[0], fist[1] - t * 0.5, t * 1.05, t * 0.8), 0.5),
    sub(el('second', fist[0] + t * 0.2, fist[1] - t * 0.45, t * 1.1, t * 0.62, 0), 0.5),
    ...claws('accent', [[fist[0] + t * 0.8, fist[1] - t * 0.95]], t * 2.0, -18, 0.5),
    ...claws('accent', [[fist[0] + t * 1.0, fist[1] - t * 0.65]], t * 1.65, -10, 0.5),
    ...claws('accent', [[fist[0] + t * 1.1, fist[1] - t * 0.35]], t * 1.25, -2, 0.45),
  ];
  if (near) {
    out.push(
      sub(
        tuft('base', [el0[0] - t * 0.7, el0[1] + t * 0.2], [el0[0] - t * 2.2, el0[1] + t * 1.2], 3, t * 1.4),
        0.45,
      ),
    );
    out.push(
      mk(lf('extra', fist[0] + t * 0.6, fist[1] - t * 0.8, fist[0] + t * 1.0, fist[1] - t * 0.2, 15, 0)),
    );
  }
  return out;
}

const vastmaul = form({
  id: 'vastmaul',
  family,
  plan: 'heavy',
  cls: 'xl',
  palette,
  surface: 'fur',
  pieces: [
    px('armF', 'legFF', 1, fur, ...arm([22, -140], [58, -100], [78, -6], 22, false)),
    pc(
      'legsF',
      'legBF',
      1,
      ...limb({
        hip: [-78, -86],
        knee: [-96, -50],
        ankle: [-86, -16],
        thigh: 24,
        shin: 17,
        fill: 'base',
        foot: 'sole',
        footFill: 'second',
        footLen: 48,
        haunch: false,
      }),
    ),
    px(
      'tail',
      'tail1',
      2,
      fur,
      ca('base', -108, -88, -130, -18, 26, 18),
      sub(tuft('base', [-128, -40], [-146, -14], 3, 24), 0.45),
    ),
    px(
      'body',
      'body',
      3,
      fur,
      el('base', -36, -110, 90, 66, -10),
      ci('base', 8, -150, 58),
      sub(tuft('base', [-80, -146], [-116, -136], 4, 40), 0.45),
      sub(tuft('base', [-36, -180], [-74, -180], 4, 40), 0.45),
      sub(tuft('base', [-72, -56], [-84, -36], 4, 44), 0.45),
      lw('M-90 -126Q-80 -112 -84 -96', 0.7),
      lw('M-40 -150Q-30 -136 -34 -120', 0.7),
    ),
    pc(
      'legs',
      'legBN',
      4,
      ...limb({
        hip: [-62, -84],
        knee: [-76, -46],
        ankle: [-64, -16],
        thigh: 28,
        shin: 19,
        fill: 'base',
        foot: 'sole',
        footFill: 'second',
        footLen: 52,
        claws: 'accent',
      }),
    ),
    px(
      'head',
      'head',
      5,
      fur,
      ci('base', 84, -134, 38),
      ...muzzle('second', 120, -120, 32, 22, { nose: 'second', rot: 10 }),
      sub(tuft('base', [56, -112], [46, -86], 3, 30), 0.45),
      lf('base', 62, -164, 46, -178, 20, 4),
      lw('M72 -154Q86 -158 98 -154', 0.8),
    ),
    px('arm', 'legFN', 6, { ...fur, role: 'hook' }, ...arm([28, -134], [66, -92], [88, -8], 26, true)),
  ],
  eyes: {
    style: 'stern',
    at: [
      [86, -142],
      [104, -144],
    ],
    size: 27,
    iris: 'extra',
  },
  head: [86, -134],
  mouth: [138, -108],
  center: [-30, -112],
  motion: motion('breathe', 'slam', 0.28, 0.025),
  anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
  hook: 'huge shaggy forearms walking on scarred knuckles, three great bone claws folded back',
  batch: 'p15',
  k: 0.74,
  dx: 0,
});

export default {
  provenance: provenance('content/families/vastmaul/brief.ts', 'p15', 1),
  arts: growingStages([vastmaul], ['hammerpaw', 3, 1, -6, -1, 'm'], ['vastcub', 2, 0.9769, -1, -1, 'xs']),
} satisfies FormArtModule;
