import type { ArtPiece, FormArtModule } from '../../../src/contracts/art';
import {
  ci,
  claws,
  el,
  form,
  lf,
  lw,
  mk,
  motion,
  pa,
  pc,
  po,
  provenance,
  px,
  sub,
  tube,
} from '../../art/plans/kit';

const family = 'jetwisp';
/** Sky-blue back, white throat and belly, navy primaries and tail fork, sand-gold bill and feet. */
const palette = { base: '#7DB3E0', second: '#F4F1EA', accent: '#2C4A80', extra: '#D9B77A' };
const down = { surface: 'fur' } as const;
const r = Math.round;
type XY = [number, number];

/**
 * A scythe wing from the shoulder `s` to the tip `t`: a crescent whose leading edge bows out
 * (by `bow`) and whose trailing edge curves in; navy primaries fan along the outer half.
 */
function scythe(
  id: string,
  bone: 'wingN' | 'body',
  z: number,
  s: XY,
  t: XY,
  w: number,
  bow: number,
  hook = false,
): ArtPiece {
  const dx = t[0] - s[0];
  const dy = t[1] - s[1];
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const at = (u: number, v: number): string => `${r(s[0] + dx * u + nx * v)} ${r(s[1] + dy * u + ny * v)}`;
  return px(
    id,
    bone,
    z,
    { ...down, ...(hook ? { role: 'hook' as const } : {}) },
    pa(
      'base',
      `M${at(0, -w / 2)}Q${at(0.45, -bow - w * 0.55)} ${at(1, 0)}Q${at(0.6, -bow * 0.55)} ${at(0, w / 2)}Q${at(-0.14, 0)} ${at(0, -w / 2)}Z`,
    ),
    mk(pa('accent', `M${at(0.58, -bow - w)}L${at(1.1, -w)}L${at(1.1, w)}L${at(0.58, w)}Z`)),
    lw(`M${at(0.5, -bow * 0.9 - w * 0.25)}L${at(0.56, -bow * 0.6 + w * 0.05)}`, 0.7),
    lw(`M${at(0.66, -bow * 0.85 - w * 0.15)}L${at(0.72, -bow * 0.5 + w * 0.02)}`, 0.7),
    lw(`M${at(0.8, -bow * 0.6 - w * 0.1)}L${at(0.86, -bow * 0.3)}`, 0.7),
    lw(`M${at(0.1, -w * 0.2)}Q${at(0.25, -bow * 0.5 - w * 0.2)} ${at(0.45, -bow * 0.8 - w * 0.2)}`, 0.6),
  );
}

interface Swift {
  /** Body centre, half-length and half-height; head centre and radius. */
  b: [number, number, number, number];
  h: [number, number, number];
  wingN: [XY, XY, number, number];
  wingF: [XY, XY, number, number];
  /** Tail fork root and the two tips. */
  tail: [XY, XY, XY, number];
  tilt: number;
  streamers?: ArtPiece;
  /** Where the dangling feet sit (default: under the belly). */
  feet?: XY;
}

function swift(o: Swift): ArtPiece[] {
  const [bx, by, brx, bry] = o.b;
  const [hx, hy, hr] = o.h;
  const [tr, t1, t2, tw] = o.tail;
  const [fx, fy] = o.feet ?? [r(bx + brx * 0.2), r(by + bry * 0.9)];
  return [
    scythe('wingF', 'body', 1, ...o.wingF),
    px(
      'tail',
      'tail1',
      2,
      down,
      sub(lf('base', tr[0], tr[1], t1[0], t1[1], tw, 4), 0.5),
      sub(lf('accent', tr[0], tr[1], t2[0], t2[1], tw, -4), 0.5),
      sub(
        lf(
          'accent',
          r(tr[0] - 6),
          r(tr[1] + 2),
          r((t1[0] * 3 + tr[0]) / 4),
          r((t1[1] * 3 + tr[1]) / 4),
          tw * 0.8,
          2,
        ),
        0.5,
      ),
    ),
    ...(o.streamers ? [o.streamers] : []),
    pc(
      'feet',
      'legFN',
      3,
      sub(el('extra', fx, fy, 12, 8), 0.5),
      ...claws('extra', [[fx + 8, fy + 2]], 11, 60, 0.4),
    ),
    px(
      'body',
      'body',
      4,
      { ...down, belly: { fill: 'second', depth: 0.42 } },
      el('base', bx, by, brx, bry, o.tilt),
      lw(
        `M${r(bx - brx * 0.6)} ${r(by + bry * 0.1)}Q${r(bx)} ${r(by + bry * 0.45)} ${r(bx + brx * 0.6)} ${r(by + bry * 0.05)}`,
        0.6,
      ),
    ),
    px(
      'head',
      'head',
      5,
      down,
      ci('base', hx, hy, hr),
      mk(el('second', r(hx + hr * 0.35), r(hy + hr * 0.55), r(hr * 0.75), r(hr * 0.5), -10)),
      lw(
        `M${r(hx - hr * 0.2)} ${r(hy - hr * 0.6)}Q${r(hx + hr * 0.4)} ${r(hy - hr * 0.75)} ${r(hx + hr * 0.8)} ${r(hy - hr * 0.4)}`,
        0.6,
      ),
    ),
    px(
      'beak',
      'head',
      6,
      { surface: 'glossy' },
      sub(
        po(
          'extra',
          r(hx + hr * 0.82),
          r(hy - hr * 0.12),
          r(hx + hr * 1.42),
          r(hy + hr * 0.12),
          r(hx + hr * 0.86),
          r(hy + hr * 0.34),
        ),
        0.5,
      ),
      lw(`M${r(hx + hr * 0.86)} ${r(hy + hr * 0.12)}L${r(hx + hr * 1.36)} ${r(hy + hr * 0.12)}`, 0.6),
    ),
    scythe('wing', 'wingN', 7, ...o.wingN, true),
  ];
}

/** The fledgling flutters upwards: body tipped steeply up, wings raised in a V, feet dangling. */
const W1: Swift = {
  b: [-6, -100, 58, 40],
  h: [38, -160, 40],
  wingF: [[4, -132], [18, -240], 34, -12],
  wingN: [[-12, -120], [-84, -232], 44, 16],
  tail: [[-40, -64], [-86, -24], [-52, -12], 20],
  tilt: -52,
  feet: [6, -64],
};
const jetwisp = form({
  id: 'jetwisp',
  family,
  plan: 'avian',
  cls: 's',
  palette,
  pieces: swift(W1),
  eyes: {
    style: 'wide',
    at: [
      [46, -170],
      [66, -172],
    ],
    size: 22,
  },
  head: [38, -160],
  mouth: [84, -156],
  center: [-6, -108],
  k: 1.0,
  dx: 4,
  motion: motion('hover', 'swoop', 0.6, 0.04),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'short crescent wings raised in a V as the chubby chick flutters upwards',
});

const W2: Swift = {
  b: [-4, -96, 72, 34],
  h: [66, -118, 34],
  wingF: [[0, -118], [-60, -222], 40, 18],
  wingN: [[-4, -104], [-150, -196], 50, 26],
  tail: [[-66, -84], [-146, -96], [-140, -48], 20],
  tilt: -14,
};
const jetswift = form({
  id: 'jetswift',
  family,
  plan: 'avian',
  cls: 'm',
  palette,
  pieces: swift(W2),
  eyes: {
    style: 'keen',
    at: [
      [74, -126],
      [93, -128],
    ],
    size: 21,
  },
  head: [66, -118],
  mouth: [110, -114],
  center: [-4, -96],
  k: 0.88,
  dx: 10,
  motion: motion('hover', 'swoop', 0.5, 0.035),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'long scythe wings swept far back and a deep tail fork',
});

/** Two tail streamers sweeping back from the tail and curling inwards like wind swirls. */
function streamers(): ArtPiece {
  const curl = (root: XY, c: XY, R: number, turns: number, w0: number): [number, number, number][] => {
    const pts: [number, number, number][] = [[root[0], root[1], w0]];
    const n = Math.round(turns * 14);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const a = -Math.PI / 2 - t * turns * Math.PI * 2;
      const rr = R * (1 - t * 0.55);
      pts.push([
        r(c[0] + Math.cos(a) * rr),
        r(c[1] + Math.sin(a) * rr * 0.9),
        Math.max(6.4, w0 * (1 - t * 0.4)),
      ]);
    }
    return pts;
  };
  return px(
    'streamers',
    'tail1',
    2.5,
    { surface: 'glossy', role: 'feature' },
    pa('second', tube(curl([-60, -96], [-96, -38], 34, 1.1, 8.5))),
    sub(pa('base', tube(curl([-64, -108], [-130, -96], 40, 1.15, 9))), 0.5),
  );
}

const W3: Swift = {
  b: [6, -126, 76, 36],
  h: [80, -150, 36],
  wingF: [[8, -150], [-112, -214], 40, 16],
  wingN: [[4, -132], [-172, -176], 56, 22],
  tail: [[-62, -112], [-140, -132], [-120, -88], 20],
  tilt: -14,
  streamers: streamers(),
};
const jetcyclone = form({
  id: 'jetcyclone',
  family,
  plan: 'avian',
  cls: 'l',
  palette,
  pieces: swift(W3),
  eyes: {
    style: 'keen',
    at: [
      [88, -158],
      [110, -160],
    ],
    size: 24,
  },
  head: [80, -150],
  mouth: [126, -146],
  center: [6, -126],
  k: 0.78,
  dx: 14,
  dy: 5,
  motion: motion('hover', 'swoop', 0.45, 0.03),
  anatomy: ['beak', 'wings', 'legs'],
  hook: 'scythe wings and two tail streamers spiralling like a small whirlwind',
});

export default {
  provenance: provenance('content/families/jetwisp/brief.ts', 'P06', 2),
  arts: [jetwisp, jetswift, jetcyclone],
} satisfies FormArtModule;
