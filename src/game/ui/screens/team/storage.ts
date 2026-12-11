/**
 * Storage (ui-ux §3.5): a paged grid filtered by region, type and level band. "Add to team" is
 * disabled with the reason when the team is full or locked.
 */
import { REGION_IDS, type RegionId, TYPE_IDS, type TypeId } from '../../../../contracts/ids';
import { formOf } from '../../../../engine/progression/kindrel';
import { button, h, screen, segmented } from '../../kit';
import type { ScreenCtx, ScreenView } from '../host';
import { kindrelName } from '../model';
import { st } from '../strings';
import { kindrelCard } from '../widgets';

/** Kindrels per storage page. */
export const STORAGE_PAGE = 12;
/** Level bands of the storage filter (upper bounds; the last is open). */
export const LEVEL_BANDS = [10, 25, 50, 100, 1000] as const;

const keyed = (el: HTMLElement, key: string): HTMLElement => {
  el.dataset.key = key;
  return el;
};

export function storageScreen(ctx: ScreenCtx): ScreenView {
  const { model, host } = ctx;
  const st0 = ctx.state as {
    region?: RegionId | 'all';
    type?: TypeId | 'all';
    band?: number;
    page?: number;
    /** After "Add to team": the position the added Kindrel's card held (see `focus` below). */
    added?: number;
  };
  const region = st0.region ?? 'all';
  const type = st0.type ?? 'all';
  const band = st0.band ?? -1;
  const db = model.db;
  const list = model.state.storage.filter((k) => {
    if (region !== 'all' && k.capture.regionId !== region) return false;
    if (type !== 'all' && !formOf(db, k.formId).types.includes(type)) return false;
    if (band >= 0) {
      const hi = LEVEL_BANDS[band] as number;
      const lo = band > 0 ? (LEVEL_BANDS[band - 1] as number) : 0;
      if (k.level <= lo || k.level > hi) return false;
    }
    return true;
  });
  const pages = Math.max(1, Math.ceil(list.length / STORAGE_PAGE));
  const page = Math.min(st0.page ?? 0, pages - 1);
  const problem = model.withdrawProblem();
  const swapProblem = model.swapProblem();
  const set = (patch: Partial<typeof st0>) => {
    Object.assign(st0, patch, 'page' in patch ? {} : { page: 0 });
    ctx.redraw();
  };
  // The chosen filter stays listed even when its last match has left storage, so the filter on
  // screen is the one applied (FIX-MENUS: it read "All" while still filtering).
  const presentRegions = REGION_IDS.filter(
    (r) => r === region || model.state.storage.some((k) => k.capture.regionId === r),
  );
  const presentTypes = TYPE_IDS.filter(
    (t) => t === type || model.state.storage.some((k) => formOf(db, k.formId).types.includes(t)),
  );
  const filters = h(
    'div',
    { class: 'kr-filters' },
    segmented<RegionId | 'all'>({
      label: st('storage.region'),
      options: [
        { value: 'all', label: st('storage.all') },
        ...presentRegions.map((r) => ({ value: r, label: st(`region.${r}`) })),
      ],
      value: region,
      onChange: (v) => set({ region: v }),
    }),
    segmented<TypeId | 'all'>({
      label: st('storage.type'),
      options: [
        { value: 'all', label: st('storage.all') },
        ...presentTypes.map((t) => ({ value: t, label: st(`type.${t}`) })),
      ],
      value: type,
      onChange: (v) => set({ type: v }),
    }),
    segmented<number>({
      label: st('storage.level'),
      options: [
        { value: -1, label: st('storage.all') },
        ...LEVEL_BANDS.map((b, i) => ({ value: i, label: st('storage.upTo', { level: b }) })),
      ],
      value: band,
      onChange: (v) => set({ band: v }),
    }),
  );
  const shownList = list.slice(page * STORAGE_PAGE, (page + 1) * STORAGE_PAGE);
  const cards = shownList.map((k, at) =>
    kindrelCard(k, db, {
      key: `s-${k.uid}`,
      onPress: () => void host.open('kindrel', { uid: k.uid }),
      extra: [
        keyed(
          button({
            label: st('storage.withdraw'),
            disabledReason: problem,
            onPress: () => {
              st0.added = at;
              const r = model.withdraw(k.uid);
              if (!r.ok) st0.added = undefined;
              host.toast(
                r.ok
                  ? st('storage.withdrawnNamed', { name: kindrelName(k, db), level: k.level })
                  : r.error.text,
                r.ok ? 'success' : 'warn',
              );
            },
          }),
          `add-${k.uid}`,
        ),
        keyed(
          button({
            label: st('storage.swap'),
            disabledReason: swapProblem,
            onPress: () => {
              void host.pickKindrel({ title: st('storage.swapPick') }).then((out) => {
                if (!out) return;
                const leaving = model.kindrel(out);
                const r = model.swapWithStored(out, k.uid);
                host.toast(
                  r.ok && leaving
                    ? st('storage.swapped', { in: kindrelName(k, db), out: kindrelName(leaving, db) })
                    : r.ok
                      ? st('storage.withdrawn')
                      : r.error.text,
                  r.ok ? 'success' : 'warn',
                );
              });
            },
          }),
          `swap-${k.uid}`,
        ),
      ],
    }),
  );
  const pager = h(
    'div',
    { class: 'kr-row kr-pager' },
    button({
      label: st('storage.prev'),
      disabledReason: page === 0 ? st('storage.firstPage') : null,
      onPress: () => set({ page: page - 1 }),
    }),
    h('span', { role: 'status' }, st('storage.page', { page: page + 1, pages })),
    button({
      label: st('storage.next'),
      disabledReason: page >= pages - 1 ? st('storage.lastPage') : null,
      onPress: () => set({ page: page + 1 }),
    }),
  );
  const el = screen({
    title: st('storage.title'),
    onBack: () => ctx.close(),
    body: [
      filters,
      h('p', { class: 'kr-muted' }, st('storage.count', { count: list.length })),
      cards.length
        ? h('div', { class: 'kr-team kr-team--storage' }, ...cards)
        : h('p', {}, st('storage.none')),
      pager,
    ],
  });
  el.classList.add('kr-screen--rpg');
  // After "Add to team" the focus goes to the card that took the added one's place (Enter opens its
  // details, it adds nothing), or to the filters when none is left.
  let focus: HTMLElement | undefined;
  if (st0.added !== undefined) {
    const next = shownList[Math.min(st0.added, shownList.length - 1)];
    st0.added = undefined;
    focus =
      (next && el.querySelector<HTMLElement>(`[data-key="s-${CSS.escape(String(next.uid))}"]`)) ||
      filters.querySelector<HTMLElement>('[data-kr-f]') ||
      undefined;
  }
  return focus ? { el, focus } : { el };
}
