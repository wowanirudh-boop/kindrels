/** Layout components (ui-ux draft §3.9): Screen, Panel, Tabs, VirtualList and Grid. */
import { t } from '../strings';
import { iconButton } from './controls';
import { h, uid } from './dom';
import { focusable } from './focusDom';
import { ICONS } from './icons';
import type { Kit } from './kit';

export interface ScreenOptions {
  title: string;
  /** Shows a Back button (top-left), as cancel does. */
  onBack?: () => void;
  /** Controls at the right of the header. */
  actions?: HTMLElement[];
  body: Node[];
}

/** A full screen inside the safe area: a header and a scrolling body. */
export function screen(o: ScreenOptions): HTMLElement {
  return h(
    'section',
    { class: 'kr-screen', 'aria-label': o.title },
    h(
      'header',
      { class: 'kr-screen__head' },
      o.onBack ? iconButton({ icon: ICONS.back, label: t('kit.back'), onPress: o.onBack }) : null,
      h('h1', { class: 'kr-screen__title' }, o.title),
      h('div', { class: 'kr-screen__actions' }, ...(o.actions ?? [])),
    ),
    h('div', { class: 'kr-screen__body' }, ...o.body),
  );
}

export function panel(o: { title?: string; body: Node[]; id?: string }): HTMLElement {
  const titleId = uid('kr-panel');
  return h(
    'section',
    { class: 'kr-panel', id: o.id, 'aria-labelledby': o.title ? titleId : undefined },
    o.title ? h('h2', { class: 'kr-panel__title', id: titleId }, o.title) : null,
    ...o.body,
  );
}

/** A responsive grid: as many columns of at least `minDp` as fit. */
export function grid(children: Node[], minDp = 160): HTMLElement {
  return h('div', { class: 'kr-grid', style: { '--kr-grid-min': String(minDp) } }, ...children);
}

export interface TabSpec {
  id: string;
  label: string;
  render: () => Node;
  disabledReason?: string | null;
}

/**
 * A tab bar and its panel. The bar is one focus stop: left/right move between tabs; Q/E and
 * LB/RB switch tabs from anywhere in the layer.
 */
export function tabs(o: { label: string; tabs: TabSpec[]; value?: string; onChange?: (id: string) => void }) {
  let index = Math.max(
    0,
    o.tabs.findIndex((x) => x.id === o.value),
  );
  const panelEl = h('div', { class: 'kr-tabs__panel', role: 'tabpanel' });
  const items = o.tabs.map((tab, i) =>
    h(
      'span',
      {
        class: 'kr-tabs__tab',
        role: 'tab',
        'aria-disabled': tab.disabledReason ? 'true' : undefined,
        title: tab.disabledReason ?? undefined,
        onclick: () => select(i),
      },
      tab.label,
    ),
  );
  const bar = h('div', { class: 'kr-tabs__bar', role: 'tablist', 'aria-label': o.label }, ...items);
  const select = (i: number): boolean => {
    const tab = o.tabs[i];
    if (!tab || tab.disabledReason) return false;
    index = i;
    items.forEach((it, j) => {
      it.setAttribute('aria-selected', String(j === i));
    });
    panelEl.replaceChildren(tab.render());
    o.onChange?.(tab.id);
    return true;
  };
  const step = (delta: -1 | 1): boolean => {
    for (let i = index + delta; i >= 0 && i < o.tabs.length; i += delta) if (select(i)) return true;
    return false;
  };
  select(index);
  focusable(bar, {
    nav: (d) => (d === 'left' ? step(-1) : d === 'right' ? step(1) : false),
    tab: step,
    activate: () => undefined,
  });
  return h('div', { class: 'kr-tabs' }, bar, panelEl);
}

export interface VirtualListOptions {
  label: string;
  count: number;
  /** Row height in dp. */
  rowDp: number;
  /** Visible height in dp. */
  heightDp: number;
  render: (i: number) => Node;
  onSelect?: (i: number) => void;
}

/**
 * A list that renders only the rows in view, for long lists (800 Catalog entries). It is one
 * focus stop: up/down move the selection, page up/down move by a screen, confirm selects.
 */
export function virtualList(kit: Kit, o: VirtualListOptions) {
  let selected = 0;
  const inner = h('div', { class: 'kr-vlist__inner' });
  const el = h(
    'div',
    {
      class: 'kr-vlist',
      role: 'listbox',
      'aria-label': o.label,
      style: { height: `calc(var(--kr-dp) * ${o.heightDp})` },
    },
    inner,
  );
  const rowPx = () => o.rowDp * kit.k();
  const draw = () => {
    const rp = rowPx();
    inner.style.height = `${o.count * rp}px`;
    const first = Math.max(0, Math.floor(el.scrollTop / rp) - 2);
    const last = Math.min(o.count, Math.ceil((el.scrollTop + el.clientHeight) / rp) + 2);
    const rows: Node[] = [];
    for (let i = first; i < last; i++) {
      const row = h(
        'div',
        {
          class: 'kr-vlist__row',
          role: 'option',
          'aria-selected': String(i === selected),
          style: { top: `${i * rp}px`, height: `${rp}px` },
          onclick: () => {
            setSelected(i);
            o.onSelect?.(i);
          },
        },
        o.render(i),
      );
      rows.push(row);
    }
    inner.replaceChildren(...rows);
  };
  const setSelected = (i: number): boolean => {
    const next = Math.min(o.count - 1, Math.max(0, i));
    if (next === selected) return false;
    selected = next;
    const rp = rowPx();
    if (selected * rp < el.scrollTop) el.scrollTop = selected * rp;
    else if ((selected + 1) * rp > el.scrollTop + el.clientHeight)
      el.scrollTop = (selected + 1) * rp - el.clientHeight;
    draw();
    return true;
  };
  el.addEventListener('scroll', draw, { passive: true });
  // Draw when the list gets its size (and again on resize or a text-size change).
  const win = el.ownerDocument.defaultView;
  if (win?.ResizeObserver) new win.ResizeObserver(draw).observe(el);
  else queueMicrotask(draw);
  focusable(el, {
    nav: (d) => (d === 'up' ? setSelected(selected - 1) : d === 'down' ? setSelected(selected + 1) : false),
    page: (d) => setSelected(selected + d * Math.max(1, Math.floor(o.heightDp / o.rowDp) - 1)),
    activate: () => o.onSelect?.(selected),
  });
  return el;
}
