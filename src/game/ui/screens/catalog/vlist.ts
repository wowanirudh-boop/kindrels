/**
 * The Catalog's virtual list (track T26): only the rows in view (plus a margin) exist, and rows
 * are recycled by index while scrolling, so 800 entries scroll smoothly. Like the kit's
 * `virtualList` it is one focus stop (up/down move the selection, page up/down by a screen,
 * confirm opens it), but it starts from a given selection and scroll offset, so returning from
 * the detail page lands where the player left, and it fills the height left on the screen.
 */
import { focusable, h, type Kit } from '../../kit';

export interface CatalogListOptions {
  label: string;
  count: number;
  /** Row height in dp. */
  rowDp: number;
  /** The fewest rows the list shows, whatever the screen's height. */
  minRows: number;
  selected: number;
  /** The scroll offset to start from, in CSS px. */
  scrollTop?: number;
  render(i: number): HTMLElement;
  /** A one-line text for the row (its accessible name). */
  labelOf(i: number): string;
  onOpen(i: number): void;
  onSelect?(i: number): void;
  /**
   * Called for each row in view once scrolling has stopped for `SETTLE_MS`: costly content (the
   * art) is filled in then, so a fling only moves light rows.
   */
  settle?(row: HTMLElement, i: number): void;
}

/** Quiet time after the last scroll before rows settle. */
export const SETTLE_MS = 120;

export interface CatalogList {
  el: HTMLElement;
  selected(): number;
  scrollTop(): number;
  /** Sizes the list to the space below it and draws; call after mounting. */
  layout(): void;
  dispose(): void;
}

/** Rows drawn beyond the visible ones, above and below. */
export const OVERSCAN_ROWS = 4;

export function catalogList(kit: Kit, o: CatalogListOptions): CatalogList {
  let selected = Math.max(0, Math.min(o.count - 1, o.selected));
  const inner = h('div', { class: 'kr-cat-list__inner' });
  const el = h(
    'div',
    {
      class: 'kr-cat-list',
      role: 'listbox',
      'aria-label': o.label,
      dataset: { count: String(o.count) },
    },
    inner,
  );
  const live = new Map<number, HTMLElement>();
  /** Rows built so far, kept while the list lives: scrolling back re-attaches them. */
  const built = new Map<number, HTMLElement>();
  const rowPx = () => o.rowDp * kit.k();

  const paintSelection = (row: HTMLElement, i: number) => {
    const on = String(i === selected);
    if (row.getAttribute('aria-selected') !== on) row.setAttribute('aria-selected', on);
    if (i === selected) el.setAttribute('aria-activedescendant', row.id);
  };
  /** Row offsets in px, by row: a row's place depends only on its index and the row height. */
  const placedAt = new WeakMap<HTMLElement, number>();

  const makeRow = (i: number): HTMLElement => {
    const cached = built.get(i);
    if (cached) return cached;
    const row = h(
      'div',
      {
        class: 'kr-cat-row',
        id: `kr-cat-row-${i}`,
        role: 'option',
        'aria-label': o.labelOf(i),
        dataset: { i: String(i) },
      },
      o.render(i),
    );
    built.set(i, row);
    return row;
  };

  let settleTimer = 0;
  const settleNow = () => {
    settleTimer = 0;
    if (o.settle) for (const [i, row] of live) o.settle(row, i);
  };
  const scheduleSettle = () => {
    const w = el.ownerDocument.defaultView;
    if (!o.settle || !w) return;
    if (settleTimer) w.clearTimeout(settleTimer);
    settleTimer = w.setTimeout(settleNow, SETTLE_MS);
  };

  let frame = 0;
  const draw = () => {
    frame = 0;
    const rp = rowPx();
    const total = `${o.count * rp}px`;
    if (inner.style.height !== total) {
      inner.style.height = total;
      inner.style.setProperty('--kr-cat-row-h', `${rp}px`);
    }
    const first = Math.max(0, Math.floor(el.scrollTop / rp) - OVERSCAN_ROWS);
    const last = Math.min(o.count, Math.ceil((el.scrollTop + el.clientHeight) / rp) + OVERSCAN_ROWS);
    for (const [i, row] of live)
      if (i < first || i >= last) {
        row.remove();
        live.delete(i);
      }
    for (let i = first; i < last; i++) {
      let row = live.get(i);
      if (!row) {
        row = makeRow(i);
        live.set(i, row);
        inner.append(row);
      }
      // Only rows that are new or whose height changed (a resize, a text-size change) are moved.
      if (placedAt.get(row) !== rp) {
        row.style.transform = `translateY(${i * rp}px)`;
        placedAt.set(row, rp);
      }
      paintSelection(row, i);
    }
    el.dataset.first = String(first);
    el.dataset.last = String(last);
    scheduleSettle();
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };

  // Rows are built ahead in idle time, outward from the view, so a fling only attaches them.
  let idle = 0;
  let nextAhead = 0;
  const idleWin = el.ownerDocument.defaultView as
    | (Window & {
        requestIdleCallback?: (cb: (d: { timeRemaining(): number }) => void) => number;
        cancelIdleCallback?: (id: number) => void;
      })
    | null;
  const buildAhead = (d: { timeRemaining(): number }) => {
    idle = 0;
    while (nextAhead < o.count && d.timeRemaining() > 2) makeRow(nextAhead++);
    if (nextAhead < o.count && el.isConnected) idle = idleWin?.requestIdleCallback?.(buildAhead) ?? 0;
  };
  const startAhead = () => {
    nextAhead = Math.max(0, Math.floor(el.scrollTop / rowPx()));
    if (!idle && idleWin?.requestIdleCallback) idle = idleWin.requestIdleCallback(buildAhead);
  };

  const reveal = () => {
    const rp = rowPx();
    if (selected * rp < el.scrollTop) el.scrollTop = selected * rp;
    else if ((selected + 1) * rp > el.scrollTop + el.clientHeight)
      el.scrollTop = (selected + 1) * rp - el.clientHeight;
  };

  const setSelected = (i: number): boolean => {
    const next = Math.min(o.count - 1, Math.max(0, i));
    if (next === selected || o.count === 0) return false;
    selected = next;
    reveal();
    for (const [j, row] of live) paintSelection(row, j);
    draw();
    o.onSelect?.(selected);
    return true;
  };

  inner.addEventListener('click', (e) => {
    const row = (e.target as HTMLElement).closest<HTMLElement>('.kr-cat-row');
    if (!row) return;
    const i = Number(row.dataset.i);
    selected = i;
    for (const [j, r] of live) paintSelection(r, j);
    o.onSelect?.(i);
    o.onOpen(i);
  });
  el.addEventListener('scroll', schedule, { passive: true });

  const pageRows = () => Math.max(1, Math.floor(el.clientHeight / rowPx()) - 1);
  focusable(el, {
    nav: (d) => (d === 'up' ? setSelected(selected - 1) : d === 'down' ? setSelected(selected + 1) : false),
    page: (d) => setSelected(selected + d * pageRows()),
    activate: () => {
      if (o.count > 0) o.onOpen(selected);
    },
  });

  const win = el.ownerDocument.defaultView;
  const layout = () => {
    if (!el.isConnected || !win) return;
    const top = el.getBoundingClientRect().top;
    // Custom properties inherit, so the list reads the kit root's safe-area insets.
    const css = win.getComputedStyle(el);
    const safeBottom = Number.parseFloat(css.getPropertyValue('--kr-safe-bottom')) || 0;
    const room = win.innerHeight - top - safeBottom - 12 * kit.k();
    const minPx = o.minRows * rowPx();
    el.style.height = `${Math.max(minPx, Math.floor(room))}px`;
    draw();
  };
  const ro = win?.ResizeObserver ? new win.ResizeObserver(() => schedule()) : null;
  ro?.observe(el);
  const onResize = () => layout();
  win?.addEventListener('resize', onResize);

  return {
    el,
    selected: () => selected,
    scrollTop: () => el.scrollTop,
    layout: () => {
      layout();
      if (o.scrollTop !== undefined) el.scrollTop = o.scrollTop;
      reveal();
      draw();
      startAhead();
    },
    dispose: () => {
      ro?.disconnect();
      win?.removeEventListener('resize', onResize);
      if (frame) cancelAnimationFrame(frame);
      if (settleTimer) win?.clearTimeout(settleTimer);
      if (idle) idleWin?.cancelIdleCallback?.(idle);
    },
  };
}
