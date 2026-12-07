import { ca, ci, el, ln, motion, pa, pc, px, tube } from './kit';
import { planFrom } from './yard';

/** Arboreal: a hunched body on long arms that reach the ground, short legs, a curling tail. */
export const plan = planFrom({
  id: 'climber',
  summary: 'Arboreal: a hunched body on long arms that reach the ground, short legs, a curling tail.',
  cls: 'm',
  motion: motion('sway', 'pounce', 0.45, 0.03),
  baseAnatomy: ['legs', 'tail', 'hands', 'jaws'],
  surface: 'fur',
  pieces: [
    pc(
      'armF',
      'armF',
      1,
      ca('second', 44, -132, 58, -62, 13, 10),
      ca('second', 58, -62, 56, -14, 10, 9),
      el('second', 60, -8, 14, 8),
    ),
    pc(
      'legsF',
      'legBF',
      1,
      ca('second', -48, -80, -56, -40, 16, 11),
      ca('second', -56, -40, -44, -12, 11, 9),
      el('second', -38, -7, 16, 7),
    ),
    pc(
      'tail',
      'tail1',
      2,
      pa(
        'base',
        tube([
          [-58, -104, 10],
          [-94, -120, 9],
          [-104, -158, 8],
          [-86, -180, 7],
          [-68, -166, 7],
        ]),
      ),
    ),
    px('body', 'body', 3, { belly: { fill: 'second', depth: 0.3 } }, el('base', -4, -110, 62, 52, -22)),
    pc(
      'legs',
      'legBN',
      4,
      ca('base', -34, -84, -42, -40, 18, 12),
      ca('base', -42, -40, -28, -12, 12, 10),
      el('base', -20, -7, 18, 8),
    ),
    pc(
      'arm',
      'armN',
      5,
      ca('base', 58, -134, 76, -64, 14, 11),
      ca('base', 76, -64, 74, -14, 11, 10),
      el('base', 80, -8, 16, 8),
    ),
    pc(
      'head',
      'head',
      6,
      ci('base', 62, -162, 34),
      el('second', 82, -150, 22, 18),
      ci('second', 36, -170, 12),
      ln('M84 -138Q92 -136 98 -140'),
    ),
  ],
  eyes: {
    style: 'round',
    at: [
      [68, -170],
      [84, -172],
    ],
    size: 18,
    iris: 'accent',
  },
  head: [62, -162],
  mouth: [98, -140],
  center: [-4, -110],
});
