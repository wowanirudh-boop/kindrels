/**
 * The Catalog screen (track T26; ui-ux §3.5, UI-5): the in-game index of every form. A virtual
 * list (800 entries), filters by region (with family and form counts), type, stage and status,
 * and a detail page per form. Unseen forms show only their number and a blank frame (ui-ux §7
 * decision 10); seen forms add the name and the art drawn as a silhouette (UX-W1, from the UX1
 * audit row 13 and the owner's MVP comparison); caught forms add the art in colour, types, base
 * stats, the catalog text, the evolution line with its conditions, habitats by area, the size
 * class and where it was caught.
 *
 * Opened from the pause menu (live data) or with `?scene=shell&screen=catalog` on the 800-form
 * fixture (`&catalog=empty` for a new game's catalog). The in-world menu opens the list on the
 * seen and caught forms, with one button to show every form.
 */
import { BRIEF_LOADERS } from '../../../../../content';
import type { EvoCondition, FormDef, FormStage } from '../../../../contracts/form';
import { STAT_KEYS } from '../../../../contracts/form';
import { type FamilyId, type FormId, type RegionId, TYPE_IDS, type TypeId } from '../../../../contracts/ids';
import { button, h, type Kit, openDialog, screen } from '../../kit';
import { t } from '../../strings';
import { typeChip } from '../../types';
import { artEntry, formPortrait, formStage } from '../art';
import type { ScreenCtx, ScreenFactory, ScreenView } from '../host';
import { worldData } from '../map/regions';
import { st } from '../strings';
import { facts, subhead } from '../widgets';
import {
  type CatalogFilter,
  type CatalogSource,
  evolutionLine,
  filterForms,
  formsInOrder,
  habitatsOf,
  knownFamilies,
  NO_FILTER,
  nationalForms,
  overallTally,
  regionForms,
  regionTally,
  STATUS_FILTERS,
  type StatusFilter,
  statusOf,
} from './model';
import { catalogFixture, catalogSource } from './source';
import { regionName, tr } from './strings';
import { ensureT26Styles } from './styles';
import { catalogList } from './vlist';

export interface CatalogParams {
  source?: CatalogSource;
  /** The page's URL parameters in fixture mode (`screen=catalog`). */
  query?: Record<string, string>;
}

/** Row height of the list, in dp. */
export const CATALOG_ROW_DP = 64;
/** Portrait frame of a row, in dp. */
export const CATALOG_THUMB_DP = 48;
/** The detail page's art frame, in dp. */
export const CATALOG_STAGE_DP = 150;

const numberOf = (f: FormDef) => String(f.index).padStart(3, '0');

// ---- Catalog text (from the family brief, loaded on demand) ---------------------------------

const briefText = new Map<string, string | null>();

function catalogText(familyId: string, into: HTMLElement): void {
  const known = briefText.get(familyId);
  const fill = (text: string | null) => {
    into.textContent = text ?? tr('cat.detail.textNone');
    into.dataset.loaded = text ? '1' : '0';
  };
  if (known !== undefined) {
    fill(known);
    return;
  }
  const load = BRIEF_LOADERS[`./families/${familyId}/brief.ts`];
  if (!load) {
    briefText.set(familyId, null);
    fill(null);
    return;
  }
  into.textContent = '…';
  load()
    .then((m) => {
      const brief = (m as { brief?: { lore?: string } }).brief;
      const text = brief?.lore ?? null;
      briefText.set(familyId, text);
      if (into.isConnected) fill(text);
    })
    .catch(() => {
      briefText.set(familyId, null);
      if (into.isConnected) fill(null);
    });
}

// ---- Pieces ---------------------------------------------------------------------------------

function blankFrame(sizeDp: number): HTMLElement {
  return h('span', {
    class: 'kr-cat-blank',
    'aria-hidden': 'true',
    style: { '--kr-size': String(sizeDp) },
  });
}

function conditionText(c: EvoCondition, src: CatalogSource): string {
  switch (c.kind) {
    case 'catalyst':
      return tr('cond.catalyst', { item: src.db.items.get(c.itemId)?.name ?? c.itemId });
    case 'habitat': {
      const where = c.underground
        ? tr('cond.habitatUnderground')
        : c.climate
          ? tr(`climate.${c.climate}`)
          : (src.habitats.get(c.habitatId ?? '')?.biome ?? c.habitatId ?? '');
      return tr('cond.habitat', { where });
    }
    case 'weather':
      return tr('cond.weather', { weather: c.weather });
    case 'technique':
      return tr('cond.technique', {
        move: src.db.moves.get(c.moveId)?.name ?? c.moveId,
        rank: c.minMasteryRank,
      });
    case 'talent':
      return tr('cond.talent', { talent: c.talentId });
    case 'expertise':
      return tr('cond.expertise', { points: c.minPoints, type: t(`type.${c.type}`) });
  }
}

/** Type chips for rows, built once per type and cloned (parsing each chip's icon is the costly part). */
const chipTemplates = new Map<TypeId, HTMLElement>();
function rowChip(ty: TypeId): HTMLElement {
  let tpl = chipTemplates.get(ty);
  if (!tpl) {
    tpl = typeChip(ty);
    chipTemplates.set(ty, tpl);
  }
  return tpl.cloneNode(true) as HTMLElement;
}

/** Replaces a row's pending frame with the form's art (see `rowPortrait`). */
function settleRow(row: HTMLElement, src: CatalogSource): void {
  const pending = row.querySelector<HTMLElement>('[data-pending-art]');
  if (!pending) return;
  const form = src.db.forms.get(pending.dataset.pendingArt as FormId);
  if (!form) return;
  pending.replaceWith(
    formPortrait(form.id, { name: form.name, types: form.types, sizeDp: CATALOG_THUMB_DP }),
  );
}

/** Row portraits: forms with art go through the art runtime; the kit's placeholder is cloned. */
const placeholderTemplates = new Map<string, HTMLElement>();
function rowPortrait(f: FormDef): HTMLElement {
  // Art is drawn when the list settles (`settleRow`); until then an empty frame holds its place.
  if (artEntry(f.id))
    return h('span', {
      class: 'kr-portrait kr-cat-pending',
      role: 'img',
      'aria-label': f.name,
      dataset: { pendingArt: f.id },
      style: { '--kr-size': String(CATALOG_THUMB_DP) },
    });
  const key = f.types.join('/');
  let tpl = placeholderTemplates.get(key);
  if (!tpl) {
    tpl = formPortrait(f.id, { name: '', types: f.types, sizeDp: CATALOG_THUMB_DP });
    placeholderTemplates.set(key, tpl);
  }
  const el = tpl.cloneNode(true) as HTMLElement;
  el.querySelector('svg')?.setAttribute('aria-label', f.name);
  return el;
}

function rowContent(f: FormDef, src: CatalogSource): HTMLElement {
  const status = statusOf(src, f.id);
  const known = status !== 'unseen';
  return h(
    'div',
    { class: 'kr-cat-row__body', dataset: { form: f.id, status } },
    h('span', { class: 'kr-cat-row__no' }, numberOf(f)),
    known ? rowPortrait(f) : blankFrame(CATALOG_THUMB_DP),
    h('span', { class: 'kr-cat-row__name' }, known ? f.name : '—'),
    h(
      'span',
      { class: 'kr-cat-row__types' },
      ...(status === 'caught' ? f.types.map((ty) => rowChip(ty)) : []),
    ),
    h(
      'span',
      { class: 'kr-cat-row__mark', dataset: { mark: status } },
      status === 'caught' ? tr('cat.markCaught') : status === 'seen' ? tr('cat.markSeen') : '',
    ),
  );
}

interface PickOption<V> {
  value: V;
  label: string;
  key: string;
}

/** The Family filter's label: the family's first known form (never an unseen form's name). */
function familyName(src: CatalogSource, id: FamilyId): string {
  const forms = (src.db.families.get(id)?.forms ?? [])
    .map((x) => src.db.forms.get(x))
    .filter((x): x is FormDef => !!x && (src.seen.has(x.id) || src.caught.has(x.id)))
    .sort((a, b) => a.index - b.index);
  return forms[0]?.name ?? tr('cat.unknown');
}

/** A filter choice: a dialog of option buttons. */
function pick<V>(
  kit: Kit,
  title: string,
  options: PickOption<V>[],
  current: V,
  note?: string,
): Promise<V | null> {
  return new Promise((resolve) => {
    let done = false;
    const finish = (v: V | null) => {
      if (done) return;
      done = true;
      d.close();
      resolve(v);
    };
    const buttons = options.map((o) => {
      const b = button({
        label: o.label,
        variant: o.value === current ? 'primary' : 'secondary',
        onPress: () => finish(o.value),
      });
      b.dataset.key = `opt-${o.key}`;
      return b;
    });
    const d = openDialog(kit, {
      title,
      body: h(
        'div',
        { class: 'kr-cat-pick' },
        note ? h('p', { class: 'kr-muted' }, note) : null,
        h('div', { class: 'kr-cat-pick__opts' }, ...buttons),
      ),
      onCancel: () => finish(null),
      ...(buttons[options.findIndex((o) => o.value === current)]
        ? { initial: buttons[options.findIndex((o) => o.value === current)] as HTMLElement }
        : {}),
    });
  });
}

// ---- The screen -----------------------------------------------------------------------------

interface CatalogState {
  source?: CatalogSource;
  all?: FormDef[];
  filter?: CatalogFilter;
  detail?: FormId | null;
  selected?: number;
  scrollTop?: number;
  /** Set when returning from the detail page: the list takes the focus again. */
  focusList?: boolean;
  /** The player's region (the scope button's regional view), or null. */
  home?: RegionId | null;
}

function resolveSource(ctx: ScreenCtx, deps: CatalogDeps): CatalogSource {
  const p = (ctx.params ?? {}) as CatalogParams;
  if (p.source) return p.source;
  if (deps.source) return deps.source(ctx);
  if (p.query?.screen === 'catalog') return catalogFixture({ empty: p.query.catalog === 'empty' }).source;
  const { model } = ctx;
  return catalogSource({ ...model.db, catalogs: model.db.catalogs }, [
    ...model.state.party,
    ...model.state.storage,
  ]);
}

export interface CatalogDeps {
  /** Live data for the screen; defaults to the shell model's Kindrels. */
  source?: (ctx: ScreenCtx) => CatalogSource;
  /** The status filter the list opens with (UX-W1: the in-world menu opens on seen or caught). */
  status?: StatusFilter;
  /**
   * The region the player is in (track CATALOG): the list opens on that region's catalog, and a
   * scope button switches between it and the national catalog. Left out (the hub), the list opens
   * on the national catalog.
   */
  region?: (ctx: ScreenCtx) => RegionId | null | undefined;
}

/** The region the list opens on: the player's region when the Catalog lists it. */
function homeRegion(ctx: ScreenCtx, deps: CatalogDeps, src: CatalogSource): RegionId | null {
  const p = (ctx.params ?? {}) as CatalogParams;
  const r = deps.region?.(ctx) ?? (p.query?.catalogRegion as RegionId | undefined) ?? null;
  return r && src.regions.includes(r) ? r : null;
}

export function catalogScreen(deps: CatalogDeps = {}): ScreenFactory {
  return (ctx: ScreenCtx): ScreenView => {
    ensureT26Styles(ctx.kit.root.ownerDocument);
    const s = ctx.state as CatalogState;
    s.source ??= resolveSource(ctx, deps);
    s.all ??= formsInOrder(s.source.db);
    s.home ??= homeRegion(ctx, deps, s.source);
    s.filter ??= {
      ...NO_FILTER,
      ...(deps.status ? { status: deps.status } : {}),
      ...(s.home ? { region: s.home } : {}),
    };
    const src = s.source;
    const list = filterForms(src, s.filter, s.all);
    if (s.detail) {
      const at = list.findIndex((f) => f.id === s.detail);
      const form = src.db.forms.get(s.detail);
      if (form) return detailView(ctx, src, form, list, at);
    }
    return listView(ctx, src, list);
  };
}

function listView(ctx: ScreenCtx, src: CatalogSource, list: FormDef[]): ScreenView {
  const s = ctx.state as Required<CatalogState>;
  const f = s.filter;
  const total = overallTally(src);
  const region = f.region === 'all' ? null : regionTally(src, f.region);

  const setFilter = (patch: Partial<CatalogFilter>) => {
    s.filter = { ...f, ...patch };
    s.selected = 0;
    s.scrollTop = 0;
    ctx.redraw();
  };
  const filterButton = (key: string, label: string, onPress: () => void) => {
    const b = button({ label, variant: 'secondary', onPress });
    b.dataset.key = `filter-${key}`;
    b.classList.add('kr-cat-filter');
    return b;
  };
  const regionLabel = f.region === 'all' ? tr('cat.national') : regionName(f.region);
  const home = s.home;
  // The scope button (track CATALOG): the player's regional catalog or the national one.
  const scope = home
    ? filterButton(
        'scope',
        f.region === 'all' ? tr('cat.scope.region', { region: regionName(home) }) : tr('cat.scope.national'),
        () => setFilter({ region: f.region === 'all' ? home : 'all' }),
      )
    : null;
  const typeLabel = f.type === 'all' ? tr('cat.all') : t(`type.${f.type}`);
  const familyLabel = f.family === 'all' ? tr('cat.all') : familyName(src, f.family);
  const stageLabel = f.stage === 'all' ? tr('cat.all') : tr('cat.stageN', { n: f.stage });
  const statusLabel = tr(`cat.status.${f.status}`);
  const filters = h(
    'div',
    { class: 'kr-cat-filters' },
    scope,
    filterButton('region', tr('cat.filter.region', { value: regionLabel }), () => {
      const opts: PickOption<RegionId | 'all'>[] = [
        {
          value: 'all',
          key: 'all',
          label: tr('cat.allRegions', { caught: total.caught, total: total.total }),
        },
        ...src.regions.map((r) => {
          const tl = regionTally(src, r);
          return {
            value: r,
            key: r,
            label: tr('cat.regionOption', {
              region: regionName(r),
              famCaught: tl.families.caught,
              famTotal: tl.families.total,
              caught: tl.forms.caught,
              total: tl.forms.total,
            }),
          };
        }),
      ];
      void pick(ctx.kit, tr('cat.filter.regionTitle'), opts, f.region).then((v) => {
        if (v !== null) setFilter({ region: v });
      });
    }),
    filterButton('family', tr('cat.filter.family', { value: familyLabel }), () => {
      // Only families the player has met, within the current scope (track CATALOG).
      const within = f.region === 'all' ? nationalForms(src) : regionForms(src, f.region);
      const opts: PickOption<FamilyId | 'all'>[] = [
        { value: 'all', key: 'all', label: tr('cat.allFamilies') },
        ...knownFamilies(src, within).map((k) => ({
          value: k.familyId,
          key: k.familyId,
          label: tr('cat.familyOption', { name: k.name, known: k.known }),
        })),
      ];
      void pick(ctx.kit, tr('cat.filter.familyTitle'), opts, f.family, tr('cat.filter.familyNote')).then(
        (v) => {
          if (v !== null) setFilter({ family: v });
        },
      );
    }),
    filterButton('type', tr('cat.filter.type', { value: typeLabel }), () => {
      const opts: PickOption<TypeId | 'all'>[] = [
        { value: 'all', key: 'all', label: tr('cat.all') },
        ...TYPE_IDS.map((ty) => ({ value: ty, key: ty, label: t(`type.${ty}`) })),
      ];
      void pick(ctx.kit, tr('cat.filter.typeTitle'), opts, f.type, tr('cat.filter.typeNote')).then((v) => {
        if (v !== null) setFilter({ type: v });
      });
    }),
    filterButton('stage', tr('cat.filter.stage', { value: stageLabel }), () => {
      const opts: PickOption<FormStage | 'all'>[] = [
        { value: 'all', key: 'all', label: tr('cat.all') },
        ...([1, 2, 3] as const).map((n) => ({ value: n, key: String(n), label: tr('cat.stageN', { n }) })),
      ];
      void pick(ctx.kit, tr('cat.filter.stageTitle'), opts, f.stage).then((v) => {
        if (v !== null) setFilter({ stage: v });
      });
    }),
    filterButton('status', tr('cat.filter.status', { value: statusLabel }), () => {
      const opts: PickOption<StatusFilter>[] = STATUS_FILTERS.map((x) => ({
        value: x,
        key: x,
        label: tr(`cat.status.${x}`),
      }));
      void pick(ctx.kit, tr('cat.filter.statusTitle'), opts, f.status).then((v) => {
        if (v !== null) setFilter({ status: v });
      });
    }),
    // One press between the known forms and every form (UX-W1).
    filterButton('showall', f.status === 'all' ? tr('cat.showKnown') : tr('cat.showAll'), () =>
      setFilter({ status: f.status === 'all' ? 'known' : 'all' }),
    ),
  );

  const summary = h(
    'div',
    { class: 'kr-cat-summary' },
    h(
      'p',
      {
        class: 'kr-cat-totals',
        dataset: { seen: String(total.seen), caught: String(total.caught), total: String(total.total) },
      },
      tr('cat.totals', { seen: total.seen, caught: total.caught, total: total.total }),
    ),
    region
      ? h(
          'p',
          {
            class: 'kr-cat-region',
            dataset: {
              region: region.regionId,
              famCaught: String(region.families.caught),
              famTotal: String(region.families.total),
              caught: String(region.forms.caught),
              total: String(region.forms.total),
            },
          },
          tr('cat.regionLine', {
            region: regionName(region.regionId),
            famCaught: region.families.caught,
            famTotal: region.families.total,
            caught: region.forms.caught,
            total: region.forms.total,
            seen: region.forms.seen,
          }),
        )
      : null,
    h(
      'p',
      { class: 'kr-muted kr-cat-count', dataset: { count: String(list.length) } },
      tr('cat.showing', { count: list.length }),
    ),
  );

  const open = (i: number) => {
    const form = list[i];
    if (!form) return;
    s.selected = i;
    s.scrollTop = vl?.scrollTop() ?? 0;
    s.detail = form.id;
    ctx.redraw();
  };
  const vl = list.length
    ? catalogList(ctx.kit, {
        label: tr('cat.list'),
        count: list.length,
        rowDp: CATALOG_ROW_DP,
        minRows: 3,
        selected: s.selected ?? 0,
        ...(s.scrollTop !== undefined ? { scrollTop: s.scrollTop } : {}),
        render: (i) => rowContent(list[i] as FormDef, src),
        labelOf: (i) => {
          const form = list[i] as FormDef;
          const status = statusOf(src, form.id);
          return tr('cat.rowLabel', {
            n: numberOf(form),
            name: status === 'unseen' ? tr('cat.unknown') : form.name,
            status: tr(`cat.status.${status}`),
          });
        },
        onOpen: open,
        settle: (row) => settleRow(row, src),
        onSelect: (i) => {
          s.selected = i;
        },
      })
    : null;

  const el = screen({
    title: tr('cat.title'),
    onBack: () => ctx.close(),
    body: [summary, filters, vl ? vl.el : h('p', { class: 'kr-note' }, tr('cat.none'))],
  });
  el.classList.add('kr-cat', 'kr-screen--rpg');
  el.dataset.view = 'list';
  el.dataset.scope = f.region === 'all' ? 'national' : f.region;
  el.dataset.family = f.family;
  const win = ctx.kit.root.ownerDocument.defaultView;
  let raf = 0;
  if (vl && win)
    raf = win.requestAnimationFrame(() => {
      vl.layout();
      if (s.focusList) {
        s.focusList = false;
        vl.el.focus();
      }
    });
  return {
    el,
    initial: vl?.el ?? (filters.firstElementChild as HTMLElement),
    dispose: () => {
      if (raf && win) win.cancelAnimationFrame(raf);
      if (vl) {
        s.scrollTop = vl.scrollTop();
        vl.dispose();
      }
    },
  };
}

function detailView(
  ctx: ScreenCtx,
  src: CatalogSource,
  form: FormDef,
  list: FormDef[],
  at: number,
): ScreenView {
  const s = ctx.state as Required<CatalogState>;
  const status = statusOf(src, form.id);
  const known = status !== 'unseen';
  const caught = status === 'caught';
  const back = () => {
    s.detail = null;
    s.focusList = true;
    ctx.redraw();
  };
  const go = (d: -1 | 1) => {
    const next = list[at + d];
    if (!next) return;
    s.detail = next.id;
    s.selected = at + d;
    ctx.redraw();
  };
  const prev = button({
    label: tr('cat.detail.prev'),
    disabledReason: at > 0 ? null : tr('cat.detail.first'),
    onPress: () => go(-1),
  });
  prev.dataset.key = 'prev';
  const next = button({
    label: tr('cat.detail.next'),
    disabledReason: at >= 0 && at < list.length - 1 ? null : tr('cat.detail.last'),
    onPress: () => go(1),
  });
  next.dataset.key = 'next';

  const head = h(
    'div',
    { class: 'kr-cat-detail__head' },
    known
      ? formStage(form.id, { name: form.name, types: form.types, frameDp: CATALOG_STAGE_DP })
      : blankFrame(CATALOG_STAGE_DP),
    h(
      'div',
      { class: 'kr-cat-detail__id' },
      h('p', { class: 'kr-cat-detail__no' }, tr('cat.no', { n: numberOf(form) })),
      h('p', { class: 'kr-cat-detail__name' }, known ? form.name : tr('cat.unknown')),
      caught
        ? h(
            'div',
            { class: 'kr-cat-detail__types' },
            ...form.types.map((ty) => typeChip(ty, { size: 'full' })),
          )
        : null,
      h('p', { class: 'kr-cat-row__mark', dataset: { mark: status } }, tr(`cat.status.${status}`)),
    ),
  );

  const sections: Node[] = [head];
  if (!known) sections.push(h('p', { class: 'kr-note' }, tr('cat.detail.unseen')));
  else if (!caught) sections.push(h('p', { class: 'kr-note' }, tr('cat.detail.seenOnly')));
  else {
    const size = artEntry(form.id)?.cls;
    sections.push(
      facts([
        [tr('cat.detail.stage'), tr('cat.stageN', { n: form.stage })],
        ...(size ? [[tr('cat.detail.size'), size] as const] : []),
      ]),
    );
    // Base stats as bars against the largest stat a form can reasonably have.
    const total = STAT_KEYS.reduce((a, k) => a + form.base[k], 0);
    sections.push(
      subhead(tr('cat.detail.stats')),
      h(
        'table',
        { class: 'kr-cat-stats', dataset: { total: String(total) } },
        h(
          'tbody',
          {},
          ...STAT_KEYS.map((k) =>
            h(
              'tr',
              {},
              h('th', {}, st(`stat.${k}`)),
              h('td', { class: 'kr-cat-stats__n' }, String(form.base[k])),
              h(
                'td',
                { class: 'kr-cat-stats__bar', 'aria-hidden': 'true' },
                h('span', { style: { '--kr-fill': String(Math.min(1, form.base[k] / 180)) } }),
              ),
            ),
          ),
        ),
      ),
      h('p', { class: 'kr-muted' }, tr('cat.detail.statsTotal', { n: total })),
    );
    const text = h('p', { class: 'kr-cat-text' });
    catalogText(form.familyId, text);
    sections.push(subhead(tr('cat.detail.text')), text);

    // Evolution line: names of unseen forms stay hidden.
    const line = evolutionLine(src.db, form.id);
    sections.push(
      subhead(tr('cat.detail.family')),
      h(
        'ol',
        { class: 'kr-cat-line' },
        ...line.map((step) => {
          const stepKnown = statusOf(src, step.form.id) !== 'unseen';
          const parent = step.from ? src.db.forms.get(step.from.parent) : undefined;
          const parentName =
            parent && statusOf(src, parent.id) !== 'unseen' ? parent.name : tr('cat.detail.hidden');
          const how = step.from
            ? step.from.conditions.length
              ? tr('cat.detail.edgeWith', {
                  from: parentName,
                  ep: step.from.ep,
                  conditions: step.from.conditions.map((c) => conditionText(c, src)).join(', '),
                })
              : tr('cat.detail.edge', { from: parentName, ep: step.from.ep })
            : tr('cat.detail.root');
          return h(
            'li',
            {
              class: 'kr-cat-line__step',
              style: { '--kr-depth': String(step.depth) },
              dataset: { form: step.form.id, current: step.form.id === form.id ? '1' : '0' },
            },
            h('strong', {}, stepKnown ? step.form.name : tr('cat.detail.hidden')),
            h('span', { class: 'kr-muted' }, how),
          );
        }),
      ),
    );

    const homes = habitatsOf(src, form.id);
    sections.push(
      subhead(tr('cat.detail.habitats')),
      homes.length
        ? h(
            'ul',
            { class: 'kr-cat-habitats' },
            ...homes.map((x) =>
              h(
                'li',
                { dataset: { habitat: x.habitatId } },
                tr('cat.detail.habitat', {
                  biome: x.biome,
                  region: regionName(x.regionId),
                  method: tr(`method.${x.method}`),
                  rarity: tr(`rarity.${x.rarity as 'common'}`),
                }),
                x.areas.length
                  ? h(
                      'span',
                      { class: 'kr-muted' },
                      ` · ${tr('cat.detail.habitatAreas', { areas: x.areas.map((a) => a.name).join(', ') })}`,
                    )
                  : null,
              ),
            ),
          )
        : h('p', { class: 'kr-muted' }, tr('cat.detail.habitatsNone')),
    );

    const at0 = src.caughtAt.get(form.id);
    const areaName = at0?.areaId ? (worldData().areas.get(at0.areaId)?.name ?? at0.areaId) : null;
    sections.push(
      subhead(tr('cat.detail.caughtAt')),
      h(
        'p',
        { class: 'kr-cat-caught', dataset: { region: at0?.regionId ?? '' } },
        at0
          ? areaName
            ? tr('cat.detail.caughtIn', { region: regionName(at0.regionId), area: areaName })
            : tr('cat.detail.caughtRegion', { region: regionName(at0.regionId) })
          : tr('cat.detail.caughtNone'),
      ),
    );
  }
  // Track CATALOG: a known form opens its family in the list (the Family filter).
  const family = known
    ? button({
        label: tr('cat.detail.showFamily'),
        variant: 'secondary',
        onPress: () => {
          s.filter = { ...s.filter, family: form.familyId };
          s.detail = null;
          s.selected = 0;
          s.scrollTop = 0;
          s.focusList = true;
          ctx.redraw();
        },
      })
    : null;
  if (family) family.dataset.key = 'show-family';
  sections.push(h('div', { class: 'kr-row kr-cat-detail__nav' }, prev, next, family));

  const el = screen({
    title: known ? form.name : tr('cat.no', { n: numberOf(form) }),
    onBack: back,
    body: [h('div', { class: 'kr-cat-detail', dataset: { form: form.id, status } }, ...sections)],
  });
  el.classList.add('kr-cat', 'kr-screen--rpg');
  el.dataset.view = 'detail';
  return { el, initial: next, onCancel: back };
}
