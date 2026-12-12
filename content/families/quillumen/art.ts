import type { FormArtModule } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  claws,
  feathers,
  form,
  lw,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  rayFrill,
  rayMarks,
  sub,
  tube,
  tuft,
} from '../../art/plans/kit';

const family = 'quillumen';
/** Ivory-gold plumage, slate legs, bill and flight feathers, gold light in the crest, a navy bill tip. */
const palette = { base: '#F1E3B0', second: '#56688A', accent: '#FFC23A', extra: '#2E3A56' };

type XY = [number, number];

/**
 * A stilt leg: the tibia slanting down and back to a backward-bending heel joint, the scaled
 * tarsus down and forward to the foot, long spread toes and a hind toe; claws on the near foot.
 */
const leg = (hip: XY, heel: XY, foot: XY, near: boolean) => {
  const [fx, fy] = foot;
  const out = [
    ca('second', hip[0], hip[1], heel[0], heel[1], 8, 7),
    ca('second', heel[0], heel[1], fx, fy, 7, 6.6),
    ca('second', fx, fy, fx + 52, fy + 2, 6.8, 6.8),
    ca('second', fx, fy, fx + 34, fy + 6, 6.8, 6.8),
    ca('second', fx, fy, fx - 26, fy + 3, 6.8, 6.8),
  ];
  if (near) {
    out.push(sub(ci('second', heel[0], heel[1], 8.2), 0.45));
    out.push(
      ...claws(
        'extra',
        [
          [fx + 52, fy + 1],
          [fx + 34, fy + 5],
        ],
        13,
        20,
        0.3,
      ),
    );
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      const x = heel[0] + (fx - heel[0]) * t;
      const y = heel[1] + (fy - heel[1]) * t;
      out.push(lw(`M${x - 7} ${y - 2}L${x + 7} ${y}`, 0.6));
    }
  }
  return out;
};

const quillumen = form({
  id: 'quillumen',
  family,
  plan: 'wader',
  cls: 'colossal',
  palette,
  pieces: [
    px(
      'crest',
      'crest',
      0,
      { surface: 'glossy', role: 'hook' },
      rayFrill('accent', [40, -232], 56, 92, 118, 252, 7),
      ci('base', 40, -232, 58),
      ci('accent', 40, -232, 51),
      ...feathers('accent', [40, -232], 122, 244, 7, 92, 14, { line: 0.4 }),
      ...feathers('base', [40, -232], 114, 252, 7, 78, 14, { line: 0.4 }),
      lw('M4 -196Q-14 -236 6 -270', 0.6),
      lw('M-12 -188Q-34 -238 -8 -290', 0.6),
    ),
    pc('legsF', 'legFF', 1, ...leg([-14, -150], [-30, -90], [-24, -12], false)),
    pc('plumes', 'tail1', 2, ...feathers('base', [-50, -150], 100, 120, 4, 134, 14, { line: 0.4 })),
    pc('legs', 'legFN', 3, ...leg([10, -150], [-4, -88], [14, -12], true)),
    px(
      'body',
      'body',
      4,
      { surface: 'fur' },
      pa(
        'base',
        'M40 -180C42 -206 16 -216 -12 -206C-42 -194 -78 -168 -96 -142C-62 -136 -14 -138 16 -152C32 -160 40 -168 40 -180Z',
      ),
      sub(tuft('base', [32, -188], [42, -142], 5, 24), 0.45),
    ),
    px(
      'wing',
      'wingN',
      5,
      { surface: 'fur', role: 'feature' },
      ...feathers('second', [-6, -184], 152, 166, 4, 124, 20, { line: 0.4 }),
      ...feathers('base', [6, -190], 150, 170, 4, 92, 22, { line: 0.45 }),
      ...feathers('base', [18, -194], 148, 174, 3, 58, 24, { line: 0.45 }),
      ...rayMarks('accent', [-6, -184], 72, 120, 153, 167, 2, 22),
      lw('M20 -194Q0 -182 -26 -178', 0.6),
    ),
    px(
      'head',
      'head',
      6,
      { surface: 'fur' },
      pa(
        'base',
        tube([
          [30, -186, 11],
          [52, -204, 8],
          [54, -226, 7],
          [40, -244, 7],
          [42, -260, 8],
          [56, -268, 10],
        ]),
      ),
      ci('base', 62, -266, 15),
      po('second', 70, -276, 152, -264, 70, -256),
      sub(po('extra', 124, -270, 152, -264, 124, -260), 0.45),
      lw('M76 -265L144 -264', 0.8),
    ),
  ],
  eyes: {
    style: 'keen',
    at: [
      [60, -270],
      [72, -271],
    ],
    size: 25,
    iris: 'accent',
  },
  head: [62, -266],
  mouth: [146, -264],
  center: [-20, -180],
  motion: motion('bob', 'strike', 0.2, 0.015),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'a crest of long plumes fanned like a lighthouse lens, with gold light rays between them',
  k: 0.76,
  dx: -8,
});

export default {
  provenance: provenance('content/families/quillumen/brief.ts', 'P07', 1),
  arts: growingStages([quillumen], ['gleamquill', 16, 0.9917, 4, -1, 'm'], ['quillip', 0, 1, -2, -1, 'xs']),
} satisfies FormArtModule;
