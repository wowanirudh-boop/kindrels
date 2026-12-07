import type { FormArtModule, Prim } from '../../../src/contracts/art';
import { ca, el, form, jointLeg, lf, lw, motion, pa, pc, po, provenance, px, sub } from '../../art/plans/kit';

const family = 'vanaroll';
/** Gunmetal plates edged in rust-ore, a pale steel underside, grey-brown rock spikes. */
const palette = { base: '#7A8698', second: '#D4DAE2', accent: '#C0652F', extra: '#8C7A62' };
type XY = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

interface Iso {
  id: string;
  cls: 'xs' | 'm';
  /** Dome ellipse and the point low inside it where the plate seams converge. */
  c: [number, number, number, number];
  apex: XY;
  /** Dome angles (degrees, 180 = rear, 270 = top, 360 = front) and plate count. */
  a0: number;
  a1: number;
  n: number;
  legs: number;
  face: [number, number, number];
  spikes?: boolean;
  /** A broad head shield over the face (the grown, unrolled form). */
  shield?: boolean;
  k: number;
  dx?: number;
  eye: number;
  hook: string;
  idle: 'bob' | 'breathe';
}

function iso(o: Iso) {
  const [cx, cy, rx, ry] = o.c;
  const at = (deg: number, grow = 0): XY => {
    const t = (deg * Math.PI) / 180;
    return [r1(cx + (rx + grow) * Math.cos(t)), r1(cy + (ry + grow) * Math.sin(t))];
  };
  const inner = (deg: number): XY => {
    const t = (deg * Math.PI) / 180;
    return [r1(o.apex[0] + 16 * Math.cos(t)), r1(o.apex[1] + 16 * Math.sin(t))];
  };
  /** One plate: a wedge from the apex out to the dome rim between two angles. */
  const wedge = (f: 'base' | 'accent', d0: number, d1: number, grow: number): Prim => {
    const m = (d0 + d1) / 2;
    const h = (((d1 - d0) / 2) * Math.PI) / 180;
    const a = at(d0, grow);
    const b = at(d1, grow);
    const ctl = (() => {
      const t = (m * Math.PI) / 180;
      return [
        r1(cx + ((rx + grow) * Math.cos(t)) / Math.cos(h)),
        r1(cy + ((ry + grow) * Math.sin(t)) / Math.cos(h)),
      ];
    })();
    const ia = inner(d0);
    const ib = inner(d1);
    return sub(
      pa(f, `M${ia[0]} ${ia[1]}L${a[0]} ${a[1]}Q${ctl[0]} ${ctl[1]} ${b[0]} ${b[1]}L${ib[0]} ${ib[1]}Z`),
      0.5,
    );
  };
  const step = (o.a1 - o.a0) / o.n;
  const plates: Prim[] = [el('base', cx, cy, rx, ry)];
  const spikes: Prim[] = [];
  // Rear plates first; each front plate overlaps the one behind it.
  for (let i = 0; i < o.n; i++) {
    const d0 = o.a0 + i * step;
    plates.push(wedge('accent', d0 - 3, d0 + step, 5), wedge('base', d0 + 2, d0 + step + 1, 0));
    if (o.spikes && i % 2 === 1) {
      const mid = d0 + step * 0.55;
      const p = at(mid, -6);
      const q = at(mid - 6, 40);
      // A faceted stone spike: two base corners, a shoulder and the tip, with a facet seam.
      const ux = q[0] - p[0];
      const uy = q[1] - p[1];
      const l = Math.hypot(ux, uy);
      const nx = (-uy / l) * 14;
      const ny = (ux / l) * 14;
      spikes.push(
        po(
          'extra',
          r1(p[0] + nx),
          r1(p[1] + ny),
          r1(p[0] + ux * 0.55 + nx * 0.9),
          r1(p[1] + uy * 0.55 + ny * 0.9),
          q[0],
          q[1],
          r1(p[0] + ux * 0.4 - nx),
          r1(p[1] + uy * 0.4 - ny),
          r1(p[0] - nx),
          r1(p[1] - ny),
        ),
      );
      spikes.push(
        lw(
          `M${r1(p[0] + ux * 0.4 - nx)} ${r1(p[1] + uy * 0.4 - ny)}L${r1(p[0] + ux * 0.85)} ${r1(p[1] + uy * 0.85)}`,
          0.6,
        ),
      );
    }
  }
  const [fx, fy, fr] = o.face;
  const legs: Prim[] = [];
  const legsF: Prim[] = [];
  for (let i = 0; i < o.legs; i++) {
    const x = r1(cx - rx * 0.62 + (rx * 1.3 * i) / Math.max(1, o.legs - 1));
    const y = r1(cy + ry * 0.5);
    legs.push(
      ...jointLeg(
        'second',
        [
          [x, y],
          [x + 10, r1(y * 0.4)],
          [x + 4, -9],
        ],
        10,
        { hook: i === o.legs - 1 ? 'accent' : undefined },
      ),
    );
    legsF.push(ca('second', x - 12, y - 4, x - 16, -7, 7.5, 7));
  }
  const tailX = r1(cx - rx * 0.92);
  return form({
    id: o.id,
    family,
    plan: 'round',
    batch: 'p15',
    cls: o.cls,
    palette,
    surface: 'metal',
    pieces: [
      pc('legsF', 'legBF', 1, ...legsF),
      pc(
        'tail',
        'tail1',
        1,
        lf('second', tailX + 10, r1(cy + ry * 0.55), tailX - 16, r1(cy + ry * 0.72), 15, 4),
        lf('second', tailX + 12, r1(cy + ry * 0.62), tailX - 10, r1(cy + ry * 0.9), 14, 2),
      ),
      ...(o.spikes
        ? [px('spikes', 'crest', 2, { surface: 'stone', role: 'feature' as const }, ...spikes)]
        : []),
      px('plates', 'body', 3, { role: 'hook' }, ...plates),
      pc('legs', 'legFN', 4, ...legs),
      px(
        'face',
        'head',
        5,
        { surface: 'matte' },
        el('second', fx, fy, fr * 1.1, fr * 0.8, -10),
        ...(o.shield
          ? [
              sub(
                el('accent', r1(fx - fr * 0.3), r1(fy - fr * 0.62), r1(fr * 1.32), r1(fr * 0.58), -12),
                0.5,
              ),
              sub(el('base', r1(fx - fr * 0.32), r1(fy - fr * 0.7), r1(fr * 1.26), r1(fr * 0.5), -12), 0.5),
            ]
          : []),
        sub(el('second', fx + fr * 0.8, fy + fr * 0.4, fr * 0.36, fr * 0.26), 0.45),
        lw(
          `M${r1(fx + fr * 0.5)} ${r1(fy + fr * 0.5)}Q${r1(fx + fr * 0.75)} ${r1(fy + fr * 0.7)} ${r1(fx + fr)} ${r1(fy + fr * 0.5)}`,
          0.7,
        ),
      ),
      px(
        'antennae',
        'earN',
        6,
        { role: 'feature' },
        ...jointLeg(
          'base',
          [
            [fx + fr * 0.2, fy - fr * 0.6],
            [fx + fr * 1.1, fy - fr * 1.5],
            [fx + fr * 2.1, fy - fr * 1.2],
          ],
          9.6,
        ),
        ...jointLeg(
          'base',
          [
            [fx - fr * 0.2, fy - fr * 0.7],
            [fx + fr * 0.4, fy - fr * 1.9],
            [fx + fr * 1.2, fy - fr * 2.3],
          ],
          9.6,
        ),
      ),
    ],
    eyes: {
      style: 'round',
      at: [
        [r1(fx - fr * 0.2), r1(fy - fr * 0.1)],
        [r1(fx + fr * 0.45), r1(fy - fr * 0.14)],
      ],
      size: o.eye,
    },
    head: [fx, fy],
    mouth: [r1(fx + fr), r1(fy + fr * 0.5)],
    center: [cx, cy],
    k: o.k,
    dx: o.dx ?? 0,
    motion: motion(o.idle, o.idle === 'bob' ? 'pounce' : 'slam', 0.45, 0.04),
    anatomy: ['legs', 'shell'],
    hook: o.hook,
  });
}

const vanaroll = iso({
  id: 'vanaroll',
  cls: 'xs',
  c: [-6, -110, 96, 92],
  apex: [10, -54],
  a0: 150,
  a1: 360,
  n: 6,
  legs: 4,
  face: [72, -58, 34],
  k: 0.9,
  dx: -14,
  eye: 26,
  idle: 'bob',
  hook: 'a ball of overlapping gunmetal plates edged in rust-ore, a little face and antennae peeking out under the front',
});

const vanbastion = iso({
  id: 'vanbastion',
  cls: 'm',
  c: [-20, -92, 100, 80],
  apex: [-20, -26],
  a0: 170,
  a1: 330,
  n: 7,
  legs: 6,
  face: [92, -44, 34],
  spikes: true,
  shield: true,
  k: 0.74,
  dx: -6,
  eye: 26,
  idle: 'breathe',
  hook: 'a big walking armoured isopod: rust-edged gunmetal plates with rock spikes, antennae sweeping forward',
});

export default {
  provenance: provenance('content/families/vanaroll/brief.ts', 'p15', 1),
  arts: [vanaroll, vanbastion],
} satisfies FormArtModule;
