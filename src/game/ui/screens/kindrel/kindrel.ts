/**
 * The Kindrel screen (ui-ux §3.5, UI-3): a header with the art (through the art runtime), types,
 * level and region of capture, then tabs: Overview (stats, XP, EP, evolution checklist), Moves,
 * Combos, Talents, Expertise and Record. Q/E and LB/RB switch tabs.
 */

import { EXPERTISE_MAX_FRACTION, expertiseFraction } from '../../../../contracts/expertise';
import { STAT_KEYS } from '../../../../contracts/form';
import { type KindrelUid, TYPE_IDS, type TypeId } from '../../../../contracts/ids';
import type { Kindrel } from '../../../../contracts/kindrel';
import { ABILITY_TEXT, abilityOf } from '../../../../engine/progression/ability';
import { expertiseBonus } from '../../../../engine/progression/expertise';
import { formOf } from '../../../../engine/progression/kindrel';
import { statsAt } from '../../../../engine/progression/stats';
import { xpToNext } from '../../../../engine/progression/xp';
import { bar, button, editText, h, screen, segmented, tabs } from '../../kit';
import { typeChip } from '../../types';
import { formStage } from '../art';
import type { ScreenCtx, ScreenView } from '../host';
import { kindrelName, NICKNAME_MAX } from '../model';
import { st } from '../strings';
import { facts, regionMark, subhead } from '../widgets';
import { edgeChecks, epText } from './common';
import { combosTab, movesTab } from './moves';
import { talentsTab } from './talents';

export interface KindrelParams {
  uid: KindrelUid;
  tab?: string;
  /** Opened by the mending house coach (track gap-combos): custom, reactive and signature combos open. */
  workshop?: boolean;
}

/** The stage frame's height in dp (the art inside is sized by its class). */
export const STAGE_FRAME_DP = 150;

const pct = (f: number) => Math.round(f * 1000) / 10;

function overviewTab(ctx: ScreenCtx, k: Kindrel): HTMLElement {
  const { model, host } = ctx;
  const db = model.db;
  const form = formOf(db, k.formId);
  const stats = statsAt(form.base, k.level);
  const evo = model.evoContext();
  const nextEp = form.evolutions.length ? Math.min(...form.evolutions.map((e) => e.ep)) : 0;
  const statColors: Record<(typeof STAT_KEYS)[number], string> = {
    hp: '#2E9E6A',
    atk: '#E0663E',
    def: '#D99726',
    spa: '#7C4DBA',
    spd: '#1F8A9C',
    spe: '#3B7FD9',
  };
  const statCap = Math.max(150, ...STAT_KEYS.map((s) => stats[s]));
  const statRows = h(
    'table',
    { class: 'kr-stats' },
    h(
      'tbody',
      {},
      ...STAT_KEYS.map((s) => {
        const pctW = Math.min(100, Math.max(6, Math.round((stats[s] / statCap) * 100)));
        return h(
          'tr',
          {},
          h('th', {}, st(`stat.${s}`)),
          h('td', { class: 'kr-stats__val' }, String(stats[s])),
          h(
            'td',
            { class: 'kr-stats__barcell', 'aria-hidden': 'true' },
            h(
              'span',
              { class: 'kr-stats__track' },
              h('span', { class: 'kr-stats__fill', style: { width: `${pctW}%`, background: statColors[s] } }),
            ),
          ),
        );
      }),
    ),
  );
  const checklist = form.evolutions.map((e) => {
    const to = formOf(db, e.to);
    const lines = edgeChecks(k, e, db, evo);
    return h(
      'div',
      { class: 'kr-checklist', dataset: { to: e.to } },
      h('strong', {}, st('evo.branchTo', { form: to.name })),
      h(
        'ul',
        {},
        ...lines.map((l) =>
          h(
            'li',
            { dataset: { ok: l.ok ? '1' : '0' } },
            h('span', { 'aria-hidden': 'true' }, l.ok ? '✓ ' : '✗ '),
            h('span', { class: 'kr-sr' }, l.ok ? st('evo.met') : st('evo.notMet')),
            l.label,
          ),
        ),
      ),
    );
  });
  const ready = model.canEvolve(k);
  const reason = model.state.ctx.inBattle
    ? st('evo.inBattle')
    : model.state.ctx.championship?.locked
      ? st('evo.locked')
      : ready
        ? null
        : st('evo.notReady');
  return h(
    'div',
    { class: 'kr-overview' },
    h(
      'div',
      { class: 'kr-overview__cols' },
      h(
        'div',
        { class: 'kr-panel' },
        subhead(st('kindrel.stats')),
        statRows,
        h('p', { class: 'kr-muted' }, st('kindrel.noHidden')),
      ),
      h(
        'div',
        { class: 'kr-panel' },
        subhead(st('kindrel.progress')),
        bar({ kind: 'xp', value: k.xpInLevel, max: xpToNext(k.level), numbers: true }),
        form.evolutions.length
          ? bar({ kind: 'ep', value: epText(k.ep), max: nextEp, numbers: true })
          : h('p', { class: 'kr-muted' }, st('evo.final', { ep: epText(k.ep) })),
        facts([
          [
            st('kindrel.held'),
            k.heldItem ? (db.items.get(k.heldItem)?.name ?? k.heldItem) : st('kindrel.none'),
          ],
          [st('kindrel.ability'), `${abilityOf(form)} · ${ABILITY_TEXT[abilityOf(form)]}`],
          [st('kindrel.stage'), st('kindrel.stageN', { n: form.stage })],
        ]),
      ),
    ),
    form.evolutions.length
      ? h(
          'div',
          { class: 'kr-panel kr-evo-ready' },
          subhead(ready ? st('evo.readyTitle') : st('evo.nextTitle')),
          ...checklist,
          button({
            label: st('evo.open'),
            variant: ready ? 'primary' : 'secondary',
            disabledReason: reason,
            onPress: () => void host.open('evolution', { uid: k.uid }),
          }),
        )
      : null,
  );
}

function expertiseTab(ctx: ScreenCtx, k: Kindrel): HTMLElement {
  const sortBy = (ctx.state.expSort as 'type' | 'value') ?? 'type';
  const pts = (t: TypeId) => k.expertise[t] ?? 0;
  const list = [...TYPE_IDS];
  if (sortBy === 'value') list.sort((a, b) => pts(b) - pts(a));
  const rows = list.map((t) =>
    h(
      'li',
      { class: 'kr-exp', dataset: { type: t } },
      typeChip(t),
      bar({ kind: 'expertise', value: pct(expertiseFraction(pts(t))), max: pct(EXPERTISE_MAX_FRACTION) }),
      h('span', { class: 'kr-exp__v' }, st('expertise.value', { pct: pct(expertiseFraction(pts(t))) })),
    ),
  );
  const calc = ctx.state.calc as [TypeId, TypeId | ''] | undefined;
  const [a, b] = calc ?? (['fire', ''] as [TypeId, TypeId | '']);
  const types = b && b !== a ? [a, b] : [a];
  const mean = expertiseBonus(k.expertise, types);
  const typeOpts = TYPE_IDS.map((t) => ({ value: t, label: st(`type.${t}`) }));
  const result =
    types.length === 2
      ? st('expertise.pair', {
          a: st(`type.${a}`),
          pa: pct(expertiseFraction(pts(a))),
          b: st(`type.${types[1] as TypeId}`),
          pb: pct(expertiseFraction(pts(types[1] as TypeId))),
          mean: pct(mean),
        })
      : st('expertise.single', { a: st(`type.${a}`), mean: pct(mean) });
  return h(
    'div',
    { class: 'kr-expertise-tab' },
    segmented<'type' | 'value'>({
      label: st('expertise.sort'),
      options: [
        { value: 'type', label: st('expertise.sortType') },
        { value: 'value', label: st('expertise.sortValue') },
      ],
      value: sortBy,
      onChange: (v) => {
        ctx.state.expSort = v;
        ctx.redraw();
      },
    }),
    h('ul', { class: 'kr-exp-list' }, ...rows),
    subhead(st('expertise.calculator')),
    h('p', { class: 'kr-muted' }, st('expertise.calcHelp')),
    h(
      'div',
      { class: 'kr-calc' },
      typeStepper(st('expertise.first'), a, typeOpts, (v) => {
        ctx.state.calc = [v, b];
        ctx.redraw();
      }),
      typeStepper(
        st('expertise.second'),
        b,
        [{ value: '' as const, label: st('expertise.none') }, ...typeOpts],
        (v) => {
          ctx.state.calc = [a, v];
          ctx.redraw();
        },
      ),
      h('p', { class: 'kr-calc__result', role: 'status', dataset: { mean: String(pct(mean)) } }, result),
    ),
  );
}

/** A compact picker for one of 19 types: previous and next buttons around the chosen chip. */
function typeStepper<V extends string>(
  label: string,
  value: V,
  options: readonly { value: V; label: string }[],
  onChange: (v: V) => void,
): HTMLElement {
  const i = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const at = (d: number) => (options[(i + d + options.length) % options.length] as { value: V }).value;
  return h(
    'div',
    { class: 'kr-typestep', role: 'group', 'aria-label': label },
    h('span', { class: 'kr-field__label' }, label),
    button({ label: st('expertise.prevType'), onPress: () => onChange(at(-1)) }),
    value ? typeChip(value as TypeId) : h('span', { class: 'kr-muted' }, st('expertise.none')),
    button({ label: st('expertise.nextType'), onPress: () => onChange(at(1)) }),
  );
}

function recordTab(ctx: ScreenCtx, k: Kindrel): HTMLElement {
  const db = ctx.model.db;
  const c = k.capture;
  const hist = k.history;
  const battles = Object.entries(hist.battles).map(([kind, v]) =>
    st('record.battleLine', {
      kind: st(`record.kind.${kind as 'wild'}`),
      won: v?.won ?? 0,
      lost: v?.lost ?? 0,
    }),
  );
  return h(
    'div',
    { class: 'kr-record' },
    facts([
      [
        st('record.caught'),
        st('record.caughtAt', { region: st(`region.${c.regionId}`), day: c.gameDay, level: c.level }),
      ],
      [st('record.method'), st(`record.method.${c.method}`)],
      [st('record.battles'), battles.length ? battles.join(' · ') : st('record.none')],
      [st('record.kos'), st('record.kosLine', { dealt: hist.kosDealt, taken: hist.kosTaken })],
      [
        st('record.regions'),
        hist.regionsVisited.length
          ? hist.regionsVisited.map((r) => st(`region.${r}`)).join(', ')
          : st('record.none'),
      ],
      [
        st('record.evolutions'),
        hist.evolutions.length
          ? hist.evolutions
              .map((e) =>
                st('record.evoLine', {
                  from: formOf(db, e.from).name,
                  to: formOf(db, e.to).name,
                  level: e.level,
                }),
              )
              .join(' · ')
          : st('record.none'),
      ],
      [
        st('record.combos'),
        hist.combosCreated.length ? String(hist.combosCreated.length) : st('record.none'),
      ],
      [
        st('record.mastered'),
        hist.movesMastered?.length
          ? hist.movesMastered.map((m) => db.moves.get(m.moveId)?.name ?? m.moveId).join(' · ')
          : st('record.none'),
      ],
    ]),
    subhead(st('record.notable')),
    hist.notable.length
      ? h('ul', { class: 'kr-list' }, ...hist.notable.map((n) => h('li', {}, n.text)))
      : h('p', { class: 'kr-muted' }, st('record.none')),
  );
}

/** Rename (UX-W1): a nickname through the kit's text box; empty goes back to the kind's name. */
function renameButton(ctx: ScreenCtx, k: Kindrel, name: string): HTMLElement {
  const b = button({
    label: st('kindrel.rename'),
    disabledReason: ctx.model.state.ctx.inBattle ? st('combos.renameBattle') : null,
    onPress: () => {
      void editText(ctx.kit, {
        title: st('kindrel.renameLabel'),
        value: k.nickname ?? name,
        maxLength: NICKNAME_MAX,
      }).then((next) => {
        if (next === null) return;
        const r = ctx.model.renameKindrel(k.uid, next);
        if (r.ok)
          ctx.host.toast(st('kindrel.renamed', { name: kindrelName(r.value, ctx.model.db) }), 'success');
        else ctx.host.toast(r.error.text, 'warn');
      });
    },
  });
  b.dataset.key = 'rename';
  return b;
}

export function kindrelScreen(ctx: ScreenCtx): ScreenView {
  const p = ctx.params as KindrelParams;
  const k = ctx.model.kindrel(p.uid);
  if (!k) {
    const el = screen({ title: st('kindrel.missing'), onBack: () => ctx.close(), body: [] });
    return { el };
  }
  const db = ctx.model.db;
  const form = formOf(db, k.formId);
  const name = kindrelName(k, db);
  const header = h(
    'div',
    { class: 'kr-khead' },
    formStage(k.formId, { name, types: form.types, frameDp: STAGE_FRAME_DP }),
    h(
      'div',
      { class: 'kr-khead__text' },
      h('p', { class: 'kr-khead__form' }, name === form.name ? '' : form.name),
      h('p', {}, st('kindrel.level', { level: k.level })),
      h(
        'div',
        { class: 'kr-row' },
        ...form.types.map((t) => typeChip(t, { size: 'full' })),
        regionMark(k.capture.regionId),
      ),
      bar({ kind: 'hp', value: Math.max(0, k.hp), max: statsAt(form.base, k.level).hp, numbers: true }),
      renameButton(ctx, k, name),
    ),
  );
  const tab = (ctx.state.tab as string) ?? p.tab ?? 'overview';
  const tabEl = tabs({
    label: st('kindrel.tabs'),
    value: tab,
    onChange: (id) => {
      ctx.state.tab = id;
    },
    tabs: [
      { id: 'overview', label: st('kindrel.tab.overview'), render: () => overviewTab(ctx, k) },
      { id: 'moves', label: st('kindrel.tab.moves'), render: () => movesTab(ctx, k) },
      { id: 'combos', label: st('kindrel.tab.combos'), render: () => combosTab(ctx, k) },
      { id: 'talents', label: st('kindrel.tab.talents'), render: () => talentsTab(ctx, k) },
      { id: 'expertise', label: st('kindrel.tab.expertise'), render: () => expertiseTab(ctx, k) },
      { id: 'record', label: st('kindrel.tab.record'), render: () => recordTab(ctx, k) },
    ],
  });
  // Ready to evolve: an Evolve button in the header, in view at once (FIX-MENUS; playtest: the
  // Overview's Evolve button sat below the fold and the keyboard could not scroll to it).
  const evolveNow = ctx.model.canEvolve(k)
    ? button({
        label: st('evo.open'),
        variant: 'primary',
        onPress: () => void ctx.host.open('evolution', { uid: k.uid }),
      })
    : null;
  if (evolveNow) evolveNow.dataset.key = 'evolve-top';
  const el = screen({
    title: name,
    onBack: () => ctx.close(),
    ...(evolveNow ? { actions: [evolveNow] } : {}),
    body: [header, tabEl],
  });
  el.classList.add('kr-screen--rpg', 'kr-screen--kindrel');
  el.dataset.uid = k.uid;
  const bar0 = el.querySelector<HTMLElement>('.kr-tabs__bar') ?? undefined;
  return { el, ...(bar0 ? { initial: bar0 } : {}) };
}
