/**
 * The game canvas under a full-screen shell screen (track F1). A shell screen's wrapper is opaque
 * and fills the viewport, so the player cannot see the Phaser canvas under it; but the browser
 * still composites the canvas's WebGL frame under it on every frame. Measured on the throttled phone
 * profile of the catalog fling check, that cost about 4.5 ms of each frame (the main thread waits
 * on the GPU process during the commit), a third of the frame. So while a screen's wrapper
 * covers a canvas entirely with an opaque background, the canvas is hidden with `visibility`
 * (its layout box, and so Phaser's scale and input mapping, stay as they are), and shown again
 * when the screen goes away or is hidden under another. `ScreenHost` calls this for
 * every screen. The game keeps running; nothing the player sees changes.
 */

/** The wrapper class of a shell screen (see `ScreenHost`). */
const WRAP = '.kr-shell__screen';

/** How many covering screens hide each canvas, and the inline visibility to restore. */
const hidden = new Map<HTMLCanvasElement, { n: number; was: string }>();

const opaque = (css: CSSStyleDeclaration): boolean => {
  const m = /rgba?\(([^)]*)\)/.exec(css.backgroundColor);
  if (!m) return false;
  const parts = (m[1] as string).split(/[\s,/]+/).filter(Boolean);
  return parts.length < 4 || Number(parts[3]) >= 1;
};

/** Whether `wrap` and its ancestors draw it fully opaque (no opacity, no filter, not hidden). */
function drawsOpaque(wrap: HTMLElement): boolean {
  const win = wrap.ownerDocument.defaultView;
  if (!win) return false;
  const own = win.getComputedStyle(wrap);
  if (!opaque(own) || own.visibility !== 'visible') return false;
  for (let e: HTMLElement | null = wrap; e; e = e.parentElement) {
    const css = e === wrap ? own : win.getComputedStyle(e);
    if (Number(css.opacity) < 1 || css.filter !== 'none' || css.display === 'none') return false;
  }
  return true;
}

/** Whether `a` contains `b` (to half a CSS pixel, for fractional device pixels). */
const contains = (a: DOMRect, b: DOMRect): boolean =>
  a.left <= b.left + 0.5 && a.top <= b.top + 0.5 && a.right >= b.right - 0.5 && a.bottom >= b.bottom - 0.5;

/** Whether the wrapper is what shows at the canvas's corners and centre (it is above the canvas). */
function onTop(wrap: HTMLElement, r: DOMRect): boolean {
  const doc = wrap.ownerDocument;
  const win = doc.defaultView;
  if (!win) return false;
  const l = Math.max(0, r.left) + 1;
  const t = Math.max(0, r.top) + 1;
  const rt = Math.min(win.innerWidth, r.right) - 1;
  const b = Math.min(win.innerHeight, r.bottom) - 1;
  if (rt <= l || b <= t) return false;
  const points: [number, number][] = [
    [l, t],
    [rt, t],
    [l, b],
    [rt, b],
    [(l + rt) / 2, (t + b) / 2],
  ];
  return points.every(([x, y]) => {
    const hit = doc.elementFromPoint(x, y);
    return !!hit && wrap.contains(hit);
  });
}

/**
 * Hides the canvases that the screen wrapper around `el` covers entirely. Call once `el` is
 * mounted; the returned function shows them again. Does nothing if `el` is not in a shell screen
 * wrapper, or if the wrapper is not opaque or does not cover a canvas.
 */
export function hideCoveredCanvases(el: HTMLElement): () => void {
  const wrap = el.closest<HTMLElement>(WRAP);
  if (!wrap || !drawsOpaque(wrap)) return () => {};
  const area = wrap.getBoundingClientRect();
  const mine: HTMLCanvasElement[] = [];
  for (const c of el.ownerDocument.querySelectorAll('canvas')) {
    if (wrap.contains(c)) continue;
    const r = c.getBoundingClientRect();
    if (!contains(area, r) || !onTop(wrap, r)) continue;
    const h = hidden.get(c);
    if (h) h.n++;
    else {
      hidden.set(c, { n: 1, was: c.style.visibility });
      c.style.visibility = 'hidden';
    }
    mine.push(c);
  }
  let done = false;
  return () => {
    if (done) return;
    done = true;
    for (const c of mine) {
      const h = hidden.get(c);
      if (!h) continue;
      if (--h.n > 0) continue;
      hidden.delete(c);
      c.style.visibility = h.was;
    }
  };
}
