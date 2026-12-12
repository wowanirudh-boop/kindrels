import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { growingStages } from '../../art/plans/growth';
import {
  ca,
  ci,
  el,
  form,
  glowRim,
  lf,
  lw,
  motion,
  po,
  provenance,
  px,
  rayMarks,
  sub,
} from '../../art/plans/kit';

const family = 'aurapuff';
const R = (v: number) => Math.round(v);
/** Sun gold, cream belly and spines, coral fins and lips, deep amber spots. */
const palette = { base: '#F2C14E', second: '#FFF8E4', accent: '#EE7A3C', extra: '#B87A1C' };
const cx = 0;
const cy = -122;

/** Radial sun-ray spines around the inflated body: long and short alternating, skipping face and tail. */
function rays(): Prim[] {
  const out: Prim[] = [];
  for (let i = 0; i < 18; i++) {
    const deg = i * 20 - 90;
    const n = ((deg % 360) + 360) % 360;
    if (n < 40 || n > 330 || (n > 160 && n < 200)) continue;
    const a = (deg * Math.PI) / 180;
    const h = (9 * Math.PI) / 180;
    const tip = i % 2 ? 96 : 110;
    out.push(
      po(
        'second',
        R(cx + 64 * Math.cos(a - h)),
        R(cy + 64 * Math.sin(a - h)),
        R(cx + tip * Math.cos(a)),
        R(cy + tip * Math.sin(a)),
        R(cx + 64 * Math.cos(a + h)),
        R(cy + 64 * Math.sin(a + h)),
      ),
    );
  }
  return out;
}

/** A fin: a coral leaf with fin-ray seams. */
const fin = (
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  w: number,
  bend: number,
  inner = true,
): Prim[] => {
  const f = lf('accent', x0, y0, x1, y1, w, bend);
  const rr = [0.35, 0.65].map((t) =>
    lw(
      `M${x0} ${y0}L${R(x0 + (x1 - x0) * 0.8 + (y1 - y0) * (t - 0.5) * 0.4)} ${R(y0 + (y1 - y0) * 0.8 - (x1 - x0) * (t - 0.5) * 0.4)}`,
      0.55,
    ),
  );
  return [inner ? sub(f, 0.5) : f, ...rr];
};

const aurapuff = form({
  id: 'aurapuff',
  family,
  plan: 'round',
  cls: 's',
  palette,
  surface: 'glossy',
  pieces: [
    px('rays', 'crest', 1, { role: 'hook', surface: 'gel' }, ...rays()),
    px(
      'tail',
      'tail1',
      1,
      {},
      ca('base', -60, -122, -84, -122, 16, 12),
      ...fin(-84, -122, -120, -158, 22, -6, false),
      ...fin(-84, -122, -120, -88, 22, 6, false),
    ),
    px('finF', 'wingF', 1, {}, ...fin(-6, -54, -26, -24, 16, 4, false)),
    px(
      'body',
      'body',
      2,
      {
        belly: { fill: 'second', depth: 0.24 },
      },
      ci('base', cx, cy, 72),
      // Light: a warm lit rim along the top and broad sunburst stripes fanning back from the face.
      glowRim('second', cx, cy, 72, 72, 11, 200, 325),
      ...rayMarks('extra', [cx + 24, cy - 6], 30, 86, 150, 250, 4, 15),
    ),
    px(
      'face',
      'head',
      3,
      {},
      sub(el('accent', 72, -104, 13, 12, 0), 0.5),
      lw('M80 -104L72 -104', 0.8),
      lw('M14 -88Q2 -118 16 -154', 0.6),
    ),
    px('fin', 'wingN', 4, { role: 'feature' }, ...fin(30, -104, 0, -70, 20, -8)),
  ],
  eyes: {
    style: 'round',
    at: [
      [38, -138],
      [60, -140],
    ],
    size: 28,
  },
  head: [40, -126],
  mouth: [82, -104],
  dy: 6,
  center: [cx, cy],
  motion: motion('hover', 'pounce', 0.5, 0.05),
  anatomy: ['fins', 'floating', 'jaws', 'tail'],
  hook: 'a gold sun-pufferfish inflated into a sphere ringed with cream sun-ray spines',
});

export default {
  provenance: provenance('content/families/aurapuff/brief.ts', 'p16', 1),
  arts: growingStages([aurapuff], ['cloudtuft', 1, 1, 18, 13, 's'], ['auraflit', 2, 1, 18, 18, 'xs']),
} satisfies FormArtModule;
