/**
 * DOM adapter for the focus manager. A control marks its element with `focusable(el, …)`;
 * a layer lists the marked, visible elements under its root in document order.
 */
import type { Dir, Focusable, FocusLayer, FocusLayerSpec, FocusManager, Rect } from './focus';

export interface FocusHooks {
  nav?(dir: Dir): boolean;
  tab?(delta: -1 | 1): boolean;
  page?(delta: -1 | 1): boolean;
  /** Replaces the default activation (a click). */
  activate?(): void;
}

const ATTR = 'data-kr-f';
const RING = 'data-kr-ring';
const hooks = new WeakMap<Element, FocusHooks>();
const adapters = new WeakMap<HTMLElement, Focusable>();
let nextId = 0;

/** Marks an element as a focus stop. Elements that are not natively focusable get tabindex 0. */
export function focusable<E extends HTMLElement>(el: E, h: FocusHooks = {}): E {
  el.setAttribute(ATTR, String(++nextId));
  hooks.set(el, h);
  if (el.tabIndex < 0 || !el.hasAttribute('tabindex')) {
    const native = /^(BUTTON|INPUT|SELECT|TEXTAREA|A)$/.test(el.tagName);
    if (!native) el.tabIndex = 0;
  }
  return el;
}

function adapter(el: HTMLElement): Focusable {
  let f = adapters.get(el);
  if (!f) {
    const id = el.getAttribute(ATTR) as string;
    f = {
      id,
      rect: (): Rect => {
        const r = el.getBoundingClientRect();
        return { x: r.left, y: r.top, w: r.width, h: r.height };
      },
      focus: (ring) => {
        el.focus({ preventScroll: true });
        el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        for (const other of el.ownerDocument.querySelectorAll(`[${RING}]`)) other.removeAttribute(RING);
        if (ring) el.setAttribute(RING, '');
      },
      blur: () => el.removeAttribute(RING),
      activate: () => {
        const h = hooks.get(el);
        if (h?.activate) h.activate();
        else el.click();
      },
      nav: (d) => hooks.get(el)?.nav?.(d) ?? false,
      tab: (d) => hooks.get(el)?.tab?.(d) ?? false,
      page: (d) => hooks.get(el)?.page?.(d) ?? false,
    };
    adapters.set(el, f);
  }
  return f;
}

const visible = (el: HTMLElement): boolean => el.getClientRects().length > 0 && !el.closest('[inert]');

/** The marked, visible elements under `root`, in document order. */
export function focusablesIn(root: ParentNode): Focusable[] {
  return [...root.querySelectorAll<HTMLElement>(`[${ATTR}]`)].filter(visible).map(adapter);
}

/** The focus-stop id of an element, for `FocusLayer.focus`. */
export const focusId = (el: Element): string | null => el.getAttribute(ATTR);

/** Documents whose last input (pointer or key) is tracked, and what it was. */
const lastKind = new WeakMap<Document, 'pointer' | 'key'>();

export function trackInputKind(doc: Document): void {
  if (lastKind.has(doc)) return;
  lastKind.set(doc, 'key');
  doc.addEventListener('pointerdown', () => lastKind.set(doc, 'pointer'), true);
  doc.addEventListener('keydown', () => lastKind.set(doc, 'key'), true);
}

/**
 * Whether a layer opening now should show its focus ring at once: it was opened by a key or a
 * gamepad button, not by a pointer or a tap (FIX-MENUS).
 */
export function openedByKeys(fm: FocusManager, doc: Document): boolean {
  trackInputKind(doc);
  const device = fm.device();
  if (device === 'gamepad') return true;
  return device === 'keyboard' && lastKind.get(doc) !== 'pointer';
}

/**
 * Opens a focus layer over a DOM subtree. Pointer and Tab focus changes inside it are
 * recorded, so keyboard and gamepad continue from where the player clicked.
 */
export function domLayer(
  fm: FocusManager,
  root: HTMLElement,
  spec: Omit<FocusLayerSpec, 'list'> & { initialEl?: HTMLElement },
): FocusLayer {
  const initial = spec.initialEl ? (focusId(spec.initialEl) ?? undefined) : spec.initial;
  const ring = spec.ring ?? openedByKeys(fm, root.ownerDocument);
  const layer = fm.pushLayer({ ...spec, initial, ring, list: () => focusablesIn(root) });
  const onFocusIn = (e: FocusEvent) => {
    const el = (e.target as Element | null)?.closest?.(`[${ATTR}]`);
    const id = el && focusId(el);
    if (id) layer.note(id);
  };
  const onPointer = () => fm.pointerUsed();
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('pointerdown', onPointer);
  return {
    ...layer,
    pop: () => {
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('pointerdown', onPointer);
      layer.pop();
    },
  };
}
