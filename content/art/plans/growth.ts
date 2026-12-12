import type { FormArt, Prim, SizeClass } from '../../../src/contracts/art';

import { formId } from '../../../src/contracts/ids';
import { ci, el, lf, pc, po, scalePrim } from './kit';

// Grow the family's crest, wing buds or dorsal fins around the original rig's head socket.
function grow(source: FormArt, id: string, young: boolean, variant = 0): FormArt {
  const [x, y] = source.sockets.head;
  const [cx, cy] = source.sockets.center;
  const aquatic = source.anatomy.includes('fins') || source.anatomy.includes('tentacles');
  const seed = [...id].reduce((n, c) => n + c.charCodeAt(0), 0);
  const pieces = source.pieces
    .filter((p) => !young || p.bone !== 'crest')
    .map((p) => ({ ...p, prims: p.prims.filter((q) => !young || !q.mark) }));
  const crest: Prim[] = [];
  if (['jawpip', 'obsichip', 'glasspede', 'moundroot'].includes(id)) {
    for (const p of pieces) {
      delete p.marking;
      delete p.belly;
      if (p.id === 'legsF' && id !== 'moundroot') p.prims = p.prims.slice(0, -3);
      p.prims = p.prims.filter((q) => !q.mark && !(typeof q.d === 'string' && !q.d.match(/z/i)));
    }
  }
  if (['veilmind', 'leamglint', 'plasmarc'].includes(id)) {
    for (const p of pieces) {
      p.surface = 'matte';
      if (p.id === 'arms') p.prims = p.prims.filter((q) => !q.noOutline);
    }
  }
  if (variant >= 16) {
    const left = variant % 2 === 0;
    const high = variant % 3 === 0;
    const tx = cx + (left ? -1 : 1) * (64 + (variant % 4) * 11),
      ty = cy - (high ? 92 : 40);
    crest.push(
      el('second', (tx + cx) / 2, (ty + cy) / 2, 57, 37, left ? 36 : -36),
      el('accent', tx, ty, 32, young ? 34 : 23, left ? 36 : -36),
    );
    for (const p of pieces) {
      delete p.marking;
      delete p.belly;
      p.prims = p.prims.filter((q) => !q.mark && !(typeof q.d === 'string' && !q.d.match(/z/i)));
    }
  } else if (young) {
    const bx = cx - 22 - (variant % 3) * 13,
      by = cy - (variant % 5) * 11;
    crest.push(el('second', bx, by, 50, 54, -18), ci('accent', bx - 18, by - 41, 25));
  } else {
    const n = 3 + (seed % 2);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        u = cx - (1 - t) * 103 + 28 + (variant % 4) * 14,
        v = cy - 66 - 55 * Math.sin(t * Math.PI) - (variant % 5) * 11;
      const fill = i % 2 ? 'second' : 'accent';
      if (aquatic)
        crest.push(
          el(
            fill,
            (x + u) / 2,
            (y + v) / 2,
            23,
            Math.hypot(x - u, y - v) / 2,
            (-Math.atan2(x - u, y - v) * 180) / Math.PI,
          ),
        );
      else if (source.anatomy.includes('horns') || source.anatomy.includes('shell'))
        crest.push(po(fill, x - 30, y, u - 7, v + 2, u + 7, v, x + 5, y - 5));
      else crest.push(lf(fill, x, y, u, v, 42, (seed % 14) - 7));
    }
  }
  if (id === 'bonvixen') crest.push(el('accent', -48, -207, 28, 41, -32));
  const fan = pc('growth-fan', 'body', -1, ...crest);
  fan.role = 'hook';
  for (const p of pieces) if (p.role === 'feature') delete p.role;
  pieces.push(fan);
  return {
    ...source,
    formId: formId(id),
    size: { cls: young ? 'xs' : 'm', scale: young ? 0.95 : 1 },
    pieces,
    eyes: {
      ...source.eyes,
      style: young ? 'round' : source.eyes.style,
      size: source.eyes.size * (young ? 1.25 : 1.08),
    },
    hook: young
      ? 'Rounded nursery tuft above wide eyes'
      : aquatic
        ? 'A fan of growing dorsal fins'
        : 'A fan of emerging crest tips',
  };
}

function fitStage(art: FormArt, k: number, dx: number, dy: number): FormArt {
  const point = ([x, y]: [number, number]): [number, number] => [x * k + dx, y * k + dy];
  const pieces = art.pieces.map((p) => ({
    ...p,
    prims: p.prims.map((q) => {
      const r = scalePrim(q, k, dx, dy);
      if (typeof r.d !== 'string') {
        const d = r.d;
        if (r.k === 'rrect') for (const i of [2, 3]) d[i] = Math.max(10, d[i] ?? 10);
        for (const i of r.k === 'circle'
          ? [2]
          : r.k === 'ellipse'
            ? [2, 3]
            : r.k === 'capsule'
              ? [4, 5]
              : r.k === 'leaf'
                ? [4]
                : [])
          if (d[i] !== undefined) d[i] = Math.max(r.k === 'leaf' ? 10 : 5, d[i]);
      }
      return r;
    }),
  }));
  return {
    ...art,
    pieces,
    eyes: { ...art.eyes, at: art.eyes.at.map(point), size: Math.max(18, art.eyes.size * k) },
    sockets: Object.fromEntries(
      Object.entries(art.sockets).map(([key, v]) => [key, point(v)]),
    ) as FormArt['sockets'],
  };
}

// [form ID, crest layout, drawing scale, left/right offset, vertical offset, battle size]
type Growth = [string, number, number, number, number, SizeClass];
export function growingStages(arts: FormArt[], middle: Growth, first?: Growth): FormArt[] {
  const root = arts[0] as FormArt;
  function draw([id, variant, k, dx, dy, cls]: Growth, young: boolean) {
    const art = fitStage(grow(root, id, young, variant), k, dx, dy);
    art.size.cls = cls;
    return art;
  }
  const mid = draw(middle, false);
  return first ? [draw(first, true), mid, ...arts] : [root, mid, ...arts.slice(1)];
}
