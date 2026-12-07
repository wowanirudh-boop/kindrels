// Visual QA measurements (track T26, ui-ux UI-6). `qaMeasure` runs inside the page through
// `page.evaluate`, so it is self-contained: every helper it uses is declared inside it.
//
// What it measures, on the top visible layer (the topmost open dialog or sheet, else the shell):
// - interactive boxes (focus stops, buttons, links, inputs, tabs, tab stops), clipped to the
//   viewport and to every scrolling or clipping ancestor; boxes clipped away entirely are skipped;
// - pairs of those boxes that intersect by more than `tol` px on both axes (an element and its
//   own ancestor or descendant are never compared);
// - boxes that leave the viewport minus the kit's safe insets (`--kr-safe-*` on the kit root);
// - boxes smaller than `touchMin` CSS px on either side (their full, unclipped size);
// - text contrast: each visible text node's colour against its effective background (the first
//   ancestor backgrounds composited, with ancestor opacity applied), against 4.5:1, or 3:1 for
//   large text (≥ 24 px, or ≥ 18.66 px bold). Text in SVG, visually hidden text and text in
//   disabled controls are skipped (WCAG exempts disabled controls). Background images (the
//   screen's accent stripe, bar patterns) are not sampled: only background colours count.
import type { Page } from '@playwright/test';

export interface QaRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface QaBox extends QaRect {
  sel: string;
  /** The unclipped size. */
  fullW: number;
  fullH: number;
}

export interface QaContrastFail {
  sel: string;
  text: string;
  fg: string;
  bg: string;
  ratio: number;
  need: number;
  fontPx: number;
  bold: boolean;
}

export interface QaReport {
  scope: string;
  viewport: { w: number; h: number };
  safe: { top: number; right: number; bottom: number; left: number };
  boxes: QaBox[];
  overlaps: { a: string; b: string; ax: QaRect; bx: QaRect; overlap: { w: number; h: number } }[];
  unsafe: { sel: string; box: QaRect }[];
  small: { sel: string; w: number; h: number }[];
  contrast: QaContrastFail[];
  textChecked: number;
  /** Text nodes whose colours could not be parsed (for example a non-sRGB colour function). */
  textUnknown: number;
}

export interface QaOptions {
  /** Pixels of overlap or overhang tolerated. */
  tol: number;
  /** The smallest touch target in CSS px (0 = do not check). */
  touchMin: number;
}

export function qaMeasure(o: QaOptions): QaReport {
  type Rect = { x: number; y: number; w: number; h: number };
  type Rgba = [number, number, number, number];
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const round = (n: number) => Math.round(n * 10) / 10;
  const rr = (r: Rect): Rect => ({ x: round(r.x), y: round(r.y), w: round(r.w), h: round(r.h) });

  const intersect = (a: Rect, b: Rect): Rect => {
    const x = Math.max(a.x, b.x);
    const y = Math.max(a.y, b.y);
    const r = Math.min(a.x + a.w, b.x + b.w);
    const btm = Math.min(a.y + a.h, b.y + b.h);
    return { x, y, w: Math.max(0, r - x), h: Math.max(0, btm - y) };
  };

  const describe = (el: Element): string => {
    const part = (e: Element): string => {
      let s = e.tagName.toLowerCase();
      if (e.id) s += `#${e.id}`;
      const cls = [...e.classList].filter((c) => c.startsWith('kr-')).slice(0, 2);
      if (cls.length) s += `.${cls.join('.')}`;
      const he = e as HTMLElement;
      if (he.dataset?.key) s += `[data-key="${he.dataset.key}"]`;
      else if (he.dataset?.krF) s += `[data-kr-f="${he.dataset.krF}"]`;
      const label = e.getAttribute('aria-label');
      if (label) s += `[aria-label="${label.slice(0, 30)}"]`;
      return s;
    };
    const parts: string[] = [];
    let e: Element | null = el;
    for (let i = 0; e && i < 4 && !e.classList.contains('kr-shell'); i++, e = e.parentElement)
      parts.unshift(part(e));
    const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 30);
    return `${parts.join(' > ')}${text ? ` "${text}"` : ''}`;
  };

  // The visible part of an element: its border box clipped to the viewport and to each ancestor
  // that clips its overflow. Null when nothing of it shows (hidden, inert, visually hidden).
  const visibleRect = (el: Element): Rect | null => {
    if (el.closest('[inert],[hidden]')) return null;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') return null;
    const b = el.getBoundingClientRect();
    if (b.width < 1.5 || b.height < 1.5) return null;
    let r: Rect = intersect({ x: b.left, y: b.top, w: b.width, h: b.height }, { x: 0, y: 0, w: vw, h: vh });
    for (let a: Element | null = el; a && a !== document.documentElement; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.opacity === '0') return null;
      if (s.clip !== 'auto' && s.clip !== '' && s.position === 'absolute') return null;
      if (a !== el && (s.overflowX !== 'visible' || s.overflowY !== 'visible')) {
        const ab = a.getBoundingClientRect();
        const he = a as HTMLElement;
        r = intersect(r, {
          x: ab.left + he.clientLeft,
          y: ab.top + he.clientTop,
          w: he.clientWidth || ab.width,
          h: he.clientHeight || ab.height,
        });
      }
      if (r.w < 1 || r.h < 1) return null;
    }
    return r;
  };

  // The top layer: the last open dialog or sheet in the kit overlay, else the whole shell.
  const scrims = [...document.querySelectorAll('.kr-overlay > .kr-scrim')].filter((e) => visibleRect(e));
  const scopeEl: Element = scrims[scrims.length - 1] ?? document.querySelector('.kr-shell') ?? document.body;
  const scope = scrims.length ? describe(scopeEl) : 'shell';

  const kitRoot = document.querySelector('.kr-root') ?? document.documentElement;
  const rootStyle = getComputedStyle(kitRoot);
  const inset = (side: string) => Number.parseFloat(rootStyle.getPropertyValue(`--kr-safe-${side}`)) || 0;
  const safe = { top: inset('top'), right: inset('right'), bottom: inset('bottom'), left: inset('left') };

  // ---- interactive boxes ----
  const SEL =
    '[data-kr-f],button,a[href],input:not([type="hidden"]),select,textarea,[role="tab"],[role="button"],[role="radio"],[role="checkbox"],[role="switch"],[role="option"],[role="menuitem"],[tabindex]:not([tabindex="-1"])';
  const els = [...scopeEl.querySelectorAll(SEL)];
  const boxes: QaBox[] = [];
  const boxEls: Element[] = [];
  for (const el of els) {
    const r = visibleRect(el);
    if (!r) continue;
    const b = el.getBoundingClientRect();
    boxes.push({ ...rr(r), sel: describe(el), fullW: round(b.width), fullH: round(b.height) });
    boxEls.push(el);
  }

  const overlaps: QaReport['overlaps'] = [];
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const ea = boxEls[i] as Element;
      const eb = boxEls[j] as Element;
      if (ea.contains(eb) || eb.contains(ea)) continue;
      const a = boxes[i] as QaBox;
      const b = boxes[j] as QaBox;
      const x = intersect(a, b);
      if (x.w > o.tol && x.h > o.tol)
        overlaps.push({
          a: a.sel,
          b: b.sel,
          ax: rr(a),
          bx: rr(b),
          overlap: { w: round(x.w), h: round(x.h) },
        });
    }
  }

  // The safe area. A box inside a scrolling container (one whose content overflows it) is
  // checked only when it shows whole in that container's visible part within the safe area: a
  // box cut by its scroller is scrolled partly out of view, which is what scrolling is for. A
  // box with no scrolling ancestor (a fixed layer: HUD, title, dialogs that fit) must lie
  // entirely inside the safe area. A screen that scrolls sideways is reported too.
  const safeRect: Rect = {
    x: safe.left,
    y: safe.top,
    w: vw - safe.left - safe.right,
    h: vh - safe.top - safe.bottom,
  };
  const scroller = (el: Element): Element | null => {
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const s = getComputedStyle(a);
      const y = /auto|scroll/.test(s.overflowY) && a.scrollHeight > a.clientHeight + 1;
      const x = /auto|scroll/.test(s.overflowX) && a.scrollWidth > a.clientWidth + 1;
      if (x || y) return a;
    }
    return null;
  };
  const inside = (a: Rect, b: Rect) =>
    a.x >= b.x - o.tol &&
    a.y >= b.y - o.tol &&
    a.x + a.w <= b.x + b.w + o.tol &&
    a.y + a.h <= b.y + b.h + o.tol;
  const unsafe: QaReport['unsafe'] = [];
  for (let i = 0; i < boxes.length; i++) {
    const el = boxEls[i] as Element;
    const b = boxes[i] as QaBox;
    const f = el.getBoundingClientRect();
    const full: Rect = { x: f.left, y: f.top, w: f.width, h: f.height };
    const sc = scroller(el);
    if (sc) {
      const sb = sc.getBoundingClientRect();
      const he = sc as HTMLElement;
      const port = intersect(
        { x: sb.left + he.clientLeft, y: sb.top + he.clientTop, w: he.clientWidth, h: he.clientHeight },
        safeRect,
      );
      if (!inside(full, port)) continue;
    }
    if (!inside(full, safeRect)) unsafe.push({ sel: b.sel, box: rr(full) });
  }
  for (const wrap of scopeEl.querySelectorAll('.kr-shell__screen:not([hidden])')) {
    const he = wrap as HTMLElement;
    if (he.scrollWidth > he.clientWidth + o.tol)
      unsafe.push({
        sel: `${describe(wrap).split(' "')[0]} scrolls sideways`,
        box: rr({ x: 0, y: 0, w: he.scrollWidth, h: he.clientHeight }),
      });
  }

  const small: QaReport['small'] = [];
  if (o.touchMin > 0)
    for (const b of boxes)
      if (b.fullW < o.touchMin - 0.5 || b.fullH < o.touchMin - 0.5)
        small.push({ sel: b.sel, w: b.fullW, h: b.fullH });

  // ---- contrast ----
  const parse = (c: string): Rgba | null => {
    const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(c.trim());
    if (!m) return null;
    let a = m[4] === undefined ? 1 : Number.parseFloat(m[4]);
    if (m[4]?.endsWith('%')) a /= 100;
    return [Number(m[1]), Number(m[2]), Number(m[3]), a];
  };
  const over = (top: Rgba, under: Rgba): Rgba => {
    const a = top[3];
    return [
      top[0] * a + under[0] * (1 - a),
      top[1] * a + under[1] * (1 - a),
      top[2] * a + under[2] * (1 - a),
      1,
    ];
  };
  const mix = (a: Rgba, b: Rgba, t: number): Rgba => over([a[0], a[1], a[2], t], b);
  const lum = (c: Rgba): number => {
    const lin = (v: number) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  };
  const ratio = (a: Rgba, b: Rgba): number => {
    const la = lum(a);
    const lb = lum(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  };
  const hex = (c: Rgba) =>
    `#${c
      .slice(0, 3)
      .map((v) => Math.round(v).toString(16).padStart(2, '0'))
      .join('')}`;

  let unknown = false;
  const localCache = new Map<Element, Rgba>();
  const pageBg = (): Rgba => parse(getComputedStyle(document.body).backgroundColor) ?? [255, 255, 255, 1];
  // The opaque colour behind an element's content, inside its own opacity group.
  const local = (el: Element | null): Rgba => {
    if (!el || el === document.documentElement) {
      const b = pageBg();
      return b[3] > 0 ? over(b, [255, 255, 255, 1]) : [255, 255, 255, 1];
    }
    const hit = localCache.get(el);
    if (hit) return hit;
    const bg = parse(getComputedStyle(el).backgroundColor);
    if (!bg) unknown = true;
    const under = local(el.parentElement);
    const v = bg && bg[3] > 0 ? over(bg, under) : under;
    localCache.set(el, v);
    return v;
  };
  // A colour painted inside `el` as it reaches the screen, through each ancestor's opacity.
  const throughOpacity = (el: Element, c: Rgba): Rgba => {
    let out = c;
    for (let a: Element | null = el; a && a !== document.documentElement; a = a.parentElement) {
      const op = Number.parseFloat(getComputedStyle(a).opacity);
      if (op < 1) out = mix(out, local(a.parentElement), op);
    }
    return out;
  };

  const contrast: QaContrastFail[] = [];
  let textChecked = 0;
  let textUnknown = 0;
  const seen = new Set<Element>();
  const walker = document.createTreeWalker(scopeEl, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.nodeValue?.trim()) continue;
    const el = n.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    if (el.closest('svg,[aria-disabled="true"],:disabled,.kr-sr')) continue;
    if (!visibleRect(el)) continue;
    const cs = getComputedStyle(el);
    if (cs.color === 'transparent') continue;
    unknown = false;
    const fgRaw = parse(cs.color);
    const back = local(el);
    if (!fgRaw || unknown) {
      textUnknown++;
      continue;
    }
    const fg = throughOpacity(el, over(fgRaw, back));
    const bg = throughOpacity(el, back);
    const px = Number.parseFloat(cs.fontSize);
    const bold = Number(cs.fontWeight) >= 700;
    const need = px >= 24 || (px >= 18.66 && bold) ? 3 : 4.5;
    const r = ratio(fg, bg);
    textChecked++;
    if (r < need - 0.005)
      contrast.push({
        sel: describe(el),
        text: (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40),
        fg: hex(fg),
        bg: hex(bg),
        ratio: Math.round(r * 100) / 100,
        need,
        fontPx: round(px),
        bold,
      });
  }

  return {
    scope,
    viewport: { w: vw, h: vh },
    safe,
    boxes,
    overlaps,
    unsafe,
    small,
    contrast,
    textChecked,
    textUnknown,
  };
}

/** Runs the measurement in the page. */
export const measure = (page: Page, o: QaOptions): Promise<QaReport> => page.evaluate(qaMeasure, o);

/** A short, readable list of a report's failures for assertion messages. */
export function qaSummary(r: QaReport): {
  overlaps: string[];
  unsafe: string[];
  small: string[];
  contrast: string[];
} {
  const box = (b: QaRect) => `(${b.x},${b.y} ${b.w}×${b.h})`;
  return {
    overlaps: r.overlaps.map(
      (p) => `${p.a} ${box(p.ax)} ∩ ${p.b} ${box(p.bx)} by ${p.overlap.w}×${p.overlap.h}`,
    ),
    unsafe: r.unsafe.map(
      (u) =>
        `${u.sel} ${box(u.box)} outside safe area [${r.safe.left},${r.safe.top} → ${r.viewport.w - r.safe.right},${r.viewport.h - r.safe.bottom}]`,
    ),
    small: r.small.map((s) => `${s.sel} ${s.w}×${s.h}`),
    contrast: r.contrast.map(
      (c) =>
        `${c.sel} "${c.text}" ${c.fg} on ${c.bg} = ${c.ratio}:1 (needs ${c.need}, ${c.fontPx}px${c.bold ? ' bold' : ''})`,
    ),
  };
}
