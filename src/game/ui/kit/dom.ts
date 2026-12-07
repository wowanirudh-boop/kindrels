/** A small DOM builder: the kit is plain DOM, with no framework. */

type Child = Node | string | number | null | undefined | false;
type Props = Record<string, unknown> & {
  class?: string;
  style?: Partial<Record<string, string>>;
  dataset?: Record<string, string>;
};

/**
 * Creates an element. `on*` props with function values become event listeners; `class`,
 * `style` and `dataset` are special; other props are attributes (`true` sets an empty one).
 */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (key === 'class') el.className = String(v);
    else if (key === 'style') {
      for (const [p, val] of Object.entries(v as Record<string, string>)) el.style.setProperty(p, val);
    } else if (key === 'dataset') Object.assign(el.dataset, v);
    else if (key.startsWith('on') && typeof v === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), v as EventListener);
    } else el.setAttribute(key, v === true ? '' : String(v));
  }
  append(el, children);
  return el;
}

export function append(el: Element, children: readonly Child[]): void {
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    el.append(typeof c === 'number' ? String(c) : c);
  }
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** An inline SVG icon from inner markup drawn in a 24×24 box with `currentColor`. */
export function svgIcon(markup: string, label?: string, cls = 'kr-icon'): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', cls);
  svg.setAttribute('fill', 'currentColor');
  if (label) {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', label);
  } else svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = markup;
  return svg;
}

let nextId = 0;
/** A page-unique id for aria relations. */
export const uid = (prefix: string): string => `${prefix}-${++nextId}`;
