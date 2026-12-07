import type { FormArtModule } from '../../../src/contracts/art';
import { form, lf, ln, lw, mk, motion, pa, provenance, px, rr } from '../../art/plans/kit';

const family = 'raggard';
const palette = { base: '#C7BCEA', second: '#F5F2FF', accent: '#5B5FC7', extra: '#5EB6EC' };

const raggard = form({
  id: 'raggard',
  family,
  plan: 'floater',
  cls: 's',
  palette,
  pieces: [
    px(
      'streamer',
      'tail1',
      1,
      { role: 'feature' },
      pa('base', 'M-60 -118C-100 -110 -96 -60 -122 -36C-90 -48 -76 -86 -50 -96Z'),
    ),
    px(
      'body',
      'body',
      2,
      { role: 'hook' },
      pa(
        'base',
        'M-70 -206C-24 -222 34 -190 84 -204L90 -98C46 -84 8 -108 -30 -90L-44 -56L-58 -86L-76 -60L-72 -100Z',
      ),
      mk(rr('accent', 10, -136, 220, 26, 4, -4)),
      mk(rr('second', -70, -150, 30, 140, 4)),
      lw('M-34 -198Q-42 -164 -32 -120', 0.7),
      lw('M0 -196Q-8 -160 2 -112', 0.7),
      ln('M38 -112Q46 -106 54 -112'),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [22, -168],
      [54, -170],
    ],
    size: 34,
    iris: 'accent',
  },
  head: [40, -166],
  mouth: [46, -110],
  center: [10, -150],
  motion: motion('hover', 'swoop', 0.4, 0.05),
  anatomy: ['floating', 'noLegs'],
  hook: 'a tattered flag body with a striped band and an eye-slit',
});

const pennantom = form({
  id: 'pennantom',
  family,
  plan: 'floater',
  cls: 'm',
  palette,
  pieces: [
    px(
      'streamers',
      'tail1',
      1,
      { role: 'feature' },
      lf('extra', -100, -200, -170, -146, 24, -12),
      lf('extra', -96, -130, -160, -62, 24, 12),
    ),
    px(
      'body',
      'body',
      2,
      { role: 'hook' },
      pa('base', 'M70 -236C20 -212 -20 -250 -76 -222L-122 -206L-76 -172L-120 -124C-60 -100 0 -140 78 -108Z'),
      mk(rr('accent', 0, -168, 260, 26, 4, -4)),
      mk(rr('second', 66, -172, 24, 170, 4)),
      lw('M-40 -228Q-48 -190 -40 -150', 0.7),
      lw('M-2 -226Q-10 -186 0 -140', 0.7),
      ln('M36 -134Q44 -128 52 -134'),
    ),
  ],
  eyes: {
    style: 'wide',
    at: [
      [22, -196],
      [52, -198],
    ],
    size: 32,
    iris: 'accent',
  },
  head: [40, -190],
  mouth: [44, -132],
  center: [0, -170],
  motion: motion('hover', 'swoop', 0.35, 0.05),
  anatomy: ['floating', 'noLegs'],
  hook: 'a swallow-tailed banner rippling in the wind, with sky-blue swept streamers',
  dx: 38,
  k: 0.9,
});

export default {
  provenance: provenance('content/families/raggard/brief.ts'),
  arts: [raggard, pennantom],
} satisfies FormArtModule;
