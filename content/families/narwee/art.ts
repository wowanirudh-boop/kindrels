import type { FormArtModule } from '../../../src/contracts/art';
import { ca, el, form, lf, ln, mk, motion, pa, pc, po, provenance } from '../../art/plans/kit';

const family = 'narwee';
const palette = { base: '#7FA7B8', second: '#E9F1F2', accent: '#6CC7E0' };

const narwee = form({
  id: 'narwee',
  family,
  plan: 'swimmer',
  cls: 's',
  palette,
  pieces: [
    pc('fluke', 'tail2', 1, po('base', -76, -62, -122, -104, -104, -60, -122, -18)),
    pc(
      'tusk',
      'crest',
      2,
      ca('accent', 58, -86, 116, -128, 12, 5),
      ln('M78 -110L86 -96'),
      ln('M95 -121L101 -109'),
    ),
    pc(
      'body',
      'body',
      3,
      pa(
        'base',
        'M-90 -60C-90 -106 -40 -122 10 -122C62 -122 84 -94 84 -60C84 -22 50 -4 0 -4C-50 -4 -90 -22 -90 -60Z',
      ),
      mk(el('second', 14, -22, 74, 30)),
    ),
    pc('fin', 'wingN', 4, lf('base', -2, -46, -40, -12, 28, 6)),
  ],
  eyes: {
    style: 'round',
    at: [
      [38, -78],
      [60, -80],
    ],
    size: 22,
  },
  head: [40, -76],
  mouth: [80, -52],
  center: [-4, -62],
  motion: motion('swim', 'lunge', 0.5, 0.04),
  anatomy: ['fins', 'tail', 'noLegs', 'horns'],
  hook: 'a short spiral tusk on a round whale calf',
  k: 0.96,
  dx: 0,
});

const spirewhal = form({
  id: 'spirewhal',
  family,
  plan: 'swimmer',
  cls: 'xl',
  palette,
  pieces: [
    pc('fluke', 'tail2', 1, po('base', -90, -72, -128, -122, -110, -70, -128, -20)),
    pc(
      'spire',
      'crest',
      2,
      po('accent', 88, -110, 102.9, -117, 120.3, -195.9, 114, -228, 94.9, -201.5, 77.5, -122.6),
      ln('M88 -110L108 -199'),
    ),
    pc(
      'body',
      'body',
      3,
      pa(
        'base',
        'M-98 -70C-98 -116 -36 -132 30 -132C92 -132 114 -100 114 -68C114 -26 72 -6 2 -6C-60 -6 -98 -30 -98 -70Z',
      ),
      mk(el('second', 24, -30, 92, 32)),
    ),
    pc('fin', 'wingN', 4, lf('base', 10, -54, -36, -8, 32, 8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [62, -94],
      [82, -96],
    ],
    size: 19,
  },
  head: [60, -100],
  mouth: [110, -70],
  center: [0, -76],
  motion: motion('swim', 'slam', 0.3, 0.03),
  anatomy: ['fins', 'tail', 'noLegs', 'horns'],
  hook: 'a tall faceted ice spire in place of the tusk',
  k: 0.96,
  dx: -4,
});

export default {
  provenance: provenance('content/families/narwee/brief.ts'),
  arts: [narwee, spirewhal],
} satisfies FormArtModule;
