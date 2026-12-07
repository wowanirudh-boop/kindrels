/**
 * Championship (ui-ux §3.5, UI-5): the stage tracker (Bracket → High Council → champion and
 * rival in the drawn order) with its four checkpoints (GDD v0.51), the scouting card for the
 * next opponent, and the bracket: on `wide` every round in columns (6 for 64 entrants) with the
 * third-place match as its own card, in a pannable, zoomable region; on `portrait` and
 * `phoneLandscape` "My path" plus round tabs listing the pairs. Results fade in round by round
 * on first open, and appear at once under reduced motion.
 *
 * Params: `{ source: { state, name? } }` for real data; without a source it builds the fixture
 * from the URL query (`size`, `stage`, `attempt`; see ./fixture).
 */
import type { LayoutClass } from '../../../../contracts/ui';
import { type BracketState, type ChampionshipState, PLAYER_ENTRANT } from '../../../../engine/competition';
import { focusable, h, iconButton, panel, screen, tabs } from '../../kit';
import type { ScreenCtx, ScreenFactory, ScreenView } from '../host';
import { facts } from '../widgets';
import { fixtureChampionship, fixtureName, fixtureOptions } from './fixture';
import {
  type BracketView,
  bracketView,
  focusRound,
  type MatchView,
  myPath,
  nameResolver,
  type Scouting,
  scouting,
  type Tracker,
  tracker,
} from './model';
import { type ChampKey, cs } from './strings';
import { ensureChampionshipStyles } from './styles';

export interface ChampionshipSource {
  state: ChampionshipState;
  /** Names for trainers outside the entrant list (the High Council, the champion). */
  name?(id: string): string | undefined;
}

export interface ChampionshipParams {
  source?: ChampionshipSource;
  /** The URL query, for the fixture. */
  query?: Record<string, string>;
}

const ZOOM_ICON = {
  in: '<path d="M10 3a7 7 0 1 0 4.2 12.6l5.1 5.1 1.4-1.4-5.1-5.1A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM9 7v2H7v2h2v2h2v-2h2V9h-2V7z"/>',
  out: '<path d="M10 3a7 7 0 1 0 4.2 12.6l5.1 5.1 1.4-1.4-5.1-5.1A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM7 9v2h6V9z"/>',
};
const PAN_PX = 120;

type Name = (id: string) => string;

/** A round's full name from the engine's label. */
export function roundName(label: string): string {
  if (label === 'final' || label === 'sf' || label === 'qf' || label === 'third')
    return cs(`round.${label}` as ChampKey);
  const n = /^r(\d+)$/.exec(label);
  if (n) return cs('round.rN', { n: Number(n[1]) });
  if (label.startsWith('council')) return cs('stage.council');
  if (label === 'champion') return cs('stage.champion');
  if (label === 'rival') return cs('stage.rival');
  return label;
}

function tabName(label: string): string {
  if (label === 'final' || label === 'sf' || label === 'qf') return cs(`tab.${label}` as ChampKey);
  const n = /^r(\d+)$/.exec(label);
  return n ? cs('tab.rN', { n: Number(n[1]) }) : label;
}

function resolveSource(params: unknown): ChampionshipSource {
  const p = (params ?? {}) as ChampionshipParams;
  if (p.source?.state) return p.source;
  return { state: fixtureChampionship(fixtureOptions(p.query)), name: fixtureName };
}

// ---- Tracker ------------------------------------------------------------------------------

const STEP_LABEL: Record<string, ChampKey> = {
  bracket: 'stage.bracket',
  council: 'stage.council',
  champion: 'stage.champion',
  rival: 'stage.rival',
};

function trackerEl(t: Tracker): HTMLElement {
  const steps = t.steps.map((s) => {
    const name = s.id === 'rival' && s.count > 1 ? cs('stage.rivals') : cs(STEP_LABEL[s.id] as ChampKey);
    const state = cs(`state.${s.state}` as ChampKey);
    return h(
      'li',
      { class: 'kr-champ-step', dataset: { step: s.id, state: s.state } },
      h('span', { class: 'kr-champ-step__label' }, name),
      h('span', { class: 'kr-champ-step__state' }, state),
      h(
        'span',
        { class: 'kr-champ-tick', dataset: { checkpoint: s.id, state: s.state } },
        h(
          'span',
          { class: 'kr-sr' },
          cs('checkpoint.state', { name: cs(`checkpoint.${s.id}` as ChampKey), state }),
        ),
      ),
    );
  });
  const chips: HTMLElement[] = [];
  const chip = (text: string, done = false) =>
    chips.push(h('span', { class: `kr-champ-chip${done ? ' kr-champ-chip--done' : ''}` }, text));
  if (t.complete) chip(cs('complete'), true);
  chip(cs('attempt', { n: t.attempt }));
  if (t.placing) chip(cs('placing', { place: cs(`place.${t.placing}` as ChampKey) }));
  chip(
    cs('council.progress', { done: t.councilDone, total: t.councilTotal }),
    t.councilDone >= t.councilTotal,
  );
  if (t.councilRestarts) chip(`${cs('stage.council')}: ${cs('restarts', { count: t.councilRestarts })}`);
  if (t.finalTotal) chip(cs('final.progress', { done: t.finalDone, total: t.finalTotal }));
  if (t.finalRestarts) chip(cs('restarts', { count: t.finalRestarts }));
  return h(
    'section',
    {
      class: 'kr-champ-tracker',
      'aria-label': cs('tracker.label'),
      dataset: { state: t.complete ? 'complete' : (t.steps.find((s) => s.state === 'current')?.id ?? '') },
    },
    h('ol', { class: 'kr-champ-steps' }, ...steps),
    h('div', { class: 'kr-champ-meta' }, ...chips),
  );
}

// ---- Scouting -----------------------------------------------------------------------------

function scoutEl(sc: Scouting | null, name: Name, complete: boolean): HTMLElement {
  if (!sc)
    return panel({
      title: cs('scout.title'),
      body: [h('p', { class: 'kr-muted' }, complete ? cs('complete') : cs('scout.none'))],
    });
  const role =
    sc.role === 'councillor'
      ? cs('scout.councillor', { n: sc.councilPos ?? 1, total: sc.councilTotal })
      : sc.role === 'champion'
        ? cs('scout.champion')
        : sc.role === 'rival'
          ? cs('scout.rival')
          : cs('scout.entrant');
  const rows: [string, string][] = [
    [cs('scout.round'), roundName(sc.label)],
    [cs('scout.role'), role],
  ];
  if (sc.tier) rows.push([cs('scout.tier'), cs('scout.tierValue', { tier: sc.tier })]);
  if (sc.wins !== null) rows.push([cs('scout.record'), cs('scout.recordValue', { count: sc.wins })]);
  const el = panel({
    title: cs('scout.title'),
    body: [
      h('p', { class: 'kr-champ-scout__name' }, name(sc.trainerId)),
      sc.title ? h('p', { class: 'kr-muted' }, sc.title) : h('span', { hidden: true }),
      facts(rows),
    ],
  });
  el.classList.add('kr-champ-scout');
  el.dataset.scout = sc.trainerId;
  return el;
}

// ---- Match cards --------------------------------------------------------------------------

function entrantRow(id: string | null, m: MatchView, name: Name): HTMLElement {
  const win = m.winner && id ? (m.winner === id ? '1' : '0') : undefined;
  return h(
    'div',
    {
      class: 'kr-champ-ent',
      dataset: {
        ...(win ? { win } : {}),
        ...(id === PLAYER_ENTRANT ? { you: '1' } : {}),
        ...(id ? {} : { empty: '1' }),
      },
    },
    h('span', { class: 'kr-champ-ent__name' }, id ? name(id) : cs('tbd')),
  );
}

function matchCard(m: MatchView, name: Name, col: number): HTMLElement {
  const a = m.a ? name(m.a) : cs('tbd');
  const b = m.b ? name(m.b) : cs('tbd');
  const label = m.winner
    ? `${cs('match.label', { a, b })}. ${cs('match.winner', { name: name(m.winner) })}`
    : cs('match.label', { a, b });
  return h(
    'div',
    {
      class: 'kr-champ-card',
      role: 'group',
      'aria-label': label,
      dataset: { match: m.id, status: m.status, player: m.hasPlayer ? '1' : '0' },
      style: { '--col': String(col) },
    },
    entrantRow(m.a, m, name),
    entrantRow(m.b, m, name),
  );
}

// ---- Wide: the bracket --------------------------------------------------------------------

/** The bracket's panning mode, shared with the screen's cancel. */
interface PanMode {
  on: boolean;
  stop(): void;
}

function bracketEl(ctx: ScreenCtx, v: BracketView, name: Name, reveal: boolean, pan: PanMode): HTMLElement {
  const zoom = Math.min(2, Math.max(0, (ctx.state.zoom as number | undefined) ?? 0));
  const rows = v.size / 2;
  const cols = v.columns.map((c, ci) => {
    const last = ci === v.columns.length - 1;
    const span = 1 << c.round;
    const cards = c.matches.map((m) => {
      const card = matchCard(m, name, ci);
      if (!last) card.style.gridRow = `${m.index * span + 1} / span ${span}`;
      return card;
    });
    const body = last
      ? h(
          'div',
          { class: 'kr-champ-col__body kr-champ-col__body--final' },
          ...cards,
          h(
            'div',
            { class: 'kr-champ-third' },
            h('p', { class: 'kr-champ-third__head' }, cs('round.third')),
            matchCard(v.third, name, ci + 1),
          ),
        )
      : h('div', { class: 'kr-champ-col__body', style: { '--rows': String(rows) } }, ...cards);
    return h(
      'section',
      { class: 'kr-champ-col', dataset: { round: String(c.round), label: c.label } },
      h('h3', { class: 'kr-champ-col__head' }, roundName(c.label)),
      body,
    );
  });
  const bracket = h(
    'div',
    { class: 'kr-champ-bracket', dataset: { zoom: String(zoom), ...(reveal ? { reveal: '1' } : {}) } },
    ...cols,
  );
  const region = h(
    'div',
    {
      class: 'kr-champ-scroll',
      role: 'region',
      'aria-label': cs('bracket.label', { n: v.size }),
      dataset: { scroll: '', key: 'bracket' },
    },
    bracket,
  );
  const hint = h('p', { class: 'kr-muted', 'aria-live': 'polite' }, cs('bracket.hint'));
  region.dataset.panning = '0';
  const move = (dx: number, dy: number): boolean => {
    const x = region.scrollLeft;
    const y = region.scrollTop;
    region.scrollBy({ left: dx, top: dy, behavior: 'instant' as ScrollBehavior });
    return region.scrollLeft !== x || region.scrollTop !== y;
  };
  // Arrows move focus as usual; confirm on the bracket turns on panning (arrows scroll it) and
  // cancel or confirm turns it off, so keyboard and gamepad users never get stuck inside it.
  const setPanning = (on: boolean) => {
    pan.on = on;
    region.dataset.panning = on ? '1' : '0';
    hint.textContent = on ? cs('bracket.panning') : cs('bracket.hint');
  };
  pan.stop = () => setPanning(false);
  focusable(region, {
    nav: (d) => {
      if (!pan.on) return false;
      move(
        d === 'left' ? -PAN_PX : d === 'right' ? PAN_PX : 0,
        d === 'up' ? -PAN_PX : d === 'down' ? PAN_PX : 0,
      );
      return true;
    },
    page: (d) => move(0, d * Math.max(PAN_PX, region.clientHeight - PAN_PX)),
    activate: () => setPanning(!pan.on),
  });
  region.addEventListener('blur', () => setPanning(false));
  region.addEventListener(
    'scroll',
    () => {
      ctx.state.scrollLeft = region.scrollLeft;
      ctx.state.scrollTop = region.scrollTop;
    },
    { passive: true },
  );
  const setZoom = (z: number) => {
    ctx.state.zoom = z;
    ctx.redraw();
  };
  const zoomOut = iconButton({
    icon: ZOOM_ICON.out,
    label: cs('zoom.out'),
    disabledReason: zoom <= 0 ? cs('zoom.min') : null,
    onPress: () => setZoom(zoom - 1),
  });
  zoomOut.dataset.key = 'zoom-out';
  const zoomIn = iconButton({
    icon: ZOOM_ICON.in,
    label: cs('zoom.in'),
    disabledReason: zoom >= 2 ? cs('zoom.max') : null,
    onPress: () => setZoom(zoom + 1),
  });
  zoomIn.dataset.key = 'zoom-in';
  return h(
    'div',
    { class: 'kr-champ-main' },
    h('div', { class: 'kr-champ-toolbar' }, hint, zoomOut, zoomIn),
    region,
  );
}

/** Scrolls the bracket to where it was, or on first open to the player's current match. */
function placeScroll(ctx: ScreenCtx, root: HTMLElement, b: BracketState): void {
  const region = root.querySelector<HTMLElement>('.kr-champ-scroll');
  if (!region) return;
  const win = root.ownerDocument.defaultView;
  const run = () => {
    if (typeof ctx.state.scrollLeft === 'number') {
      region.scrollLeft = ctx.state.scrollLeft;
      region.scrollTop = (ctx.state.scrollTop as number | undefined) ?? region.scrollTop;
      return;
    }
    const path = myPath(b);
    const target = path.find((p) => p.result === 'open') ?? path.at(-1);
    const card = target ? region.querySelector<HTMLElement>(`[data-match="${target.matchId}"]`) : null;
    if (!card) return;
    const r = region.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    region.scrollLeft += c.left - r.left - (r.width - c.width) / 2;
    region.scrollTop += c.top - r.top - (r.height - c.height) / 2;
    ctx.state.scrollLeft = region.scrollLeft;
    ctx.state.scrollTop = region.scrollTop;
  };
  if (win?.requestAnimationFrame) win.requestAnimationFrame(run);
  else queueMicrotask(run);
}

// ---- Narrow: my path and round tabs -------------------------------------------------------

function pathEl(b: BracketState, name: Name, reveal: boolean): HTMLElement {
  const steps = myPath(b);
  const body = steps.length
    ? h(
        'ol',
        { class: 'kr-champ-path' },
        ...steps.map((p, i) =>
          h(
            'li',
            {
              class: 'kr-champ-path__step',
              dataset: { pathStep: p.matchId, result: p.result, ...(reveal ? { reveal: '1' } : {}) },
              style: { '--col': String(i) },
            },
            h('span', { class: 'kr-champ-path__round' }, roundName(p.label)),
            h(
              'span',
              { class: 'kr-champ-path__foe' },
              p.opponent ? cs('path.vs', { name: name(p.opponent) }) : cs('tbd'),
            ),
            h('span', { class: 'kr-champ-path__res' }, cs(`result.${p.result}` as ChampKey)),
          ),
        ),
      )
    : h('p', { class: 'kr-muted' }, cs('path.none'));
  const el = panel({ title: cs('path.title'), body: [body] });
  el.classList.add('kr-champ-mypath');
  return el;
}

function roundTabs(ctx: ScreenCtx, v: BracketView, b: BracketState, name: Name): HTMLElement {
  const fallback = v.columns[focusRound(b)]?.label ?? v.columns[0]?.label ?? 'final';
  return tabs({
    label: cs('tabs.label'),
    value: (ctx.state.tab as string | undefined) ?? fallback,
    onChange: (id) => {
      ctx.state.tab = id;
    },
    tabs: v.columns.map((c, ci) => ({
      id: c.label,
      label: tabName(c.label),
      render: () => {
        const items = c.matches.map((m) => h('li', {}, matchCard(m, name, ci)));
        if (c.label === 'final')
          items.push(
            h(
              'li',
              { class: 'kr-champ-third' },
              h('p', { class: 'kr-champ-third__head' }, cs('round.third')),
              matchCard(v.third, name, ci),
            ),
          );
        return h(
          'div',
          { class: 'kr-champ-round', dataset: { round: c.label } },
          h('h3', { class: 'kr-subhead' }, roundName(c.label)),
          h('ul', { class: 'kr-champ-pairs' }, ...items),
        );
      },
    })),
  });
}

// ---- Screen -------------------------------------------------------------------------------

export function championshipScreen(): ScreenFactory {
  return (ctx: ScreenCtx): ScreenView => {
    ensureChampionshipStyles(ctx.kit.root.ownerDocument);
    const source = resolveSource(ctx.params);
    const s = source.state;
    const name = nameResolver(s, cs('you'), (id) => source.name?.(id));
    const layout: LayoutClass = ctx.kit.viewport.get().layout;
    // Results fade in round by round once, on first open, and only with full motion.
    const reveal = !ctx.state.revealed && ctx.kit.look().motion === 'full';
    ctx.state.revealed = true;

    const t = tracker(s);
    const scout = scoutEl(scouting(s), name, t.complete);
    const b = s.bracket;
    const pan: PanMode = { on: false, stop: () => undefined };
    let content: HTMLElement;
    let initial: HTMLElement | undefined;
    if (!b) {
      content = h(
        'div',
        { class: 'kr-champ-narrow', dataset: { layoutView: 'path' } },
        scout,
        h('p', { class: 'kr-note' }, cs('registration')),
      );
    } else if (layout === 'wide') {
      const v = bracketView(b);
      const main = bracketEl(ctx, v, name, reveal, pan);
      content = h(
        'div',
        { class: 'kr-champ-wide', dataset: { layoutView: 'bracket' } },
        h('div', { class: 'kr-champ-side' }, scout, pathEl(b, name, false)),
        main,
      );
      initial = main.querySelector<HTMLElement>('.kr-champ-scroll') ?? undefined;
    } else {
      const v = bracketView(b);
      const tabEl = roundTabs(ctx, v, b, name);
      content = h(
        'div',
        { class: 'kr-champ-narrow', dataset: { layoutView: 'path' } },
        h('div', { class: 'kr-champ-side' }, scout, pathEl(b, name, reveal)),
        h('div', { class: 'kr-champ-rounds' }, tabEl),
      );
      initial = tabEl.querySelector<HTMLElement>('.kr-tabs__bar') ?? undefined;
    }

    const el = screen({
      title: cs('title'),
      onBack: () => ctx.close(),
      body: [
        h(
          'div',
          {
            class: 'kr-champ',
            dataset: { stage: s.stage, size: String(b?.slots.length ?? s.entrants.length + 1) },
          },
          trackerEl(t),
          content,
        ),
      ],
    });
    el.dataset.screenId = 'championship';
    if (b && layout === 'wide') placeScroll(ctx, el, b);

    // Switch views when the layout class changes (rotation, window resize).
    const unsub = ctx.kit.viewport.onChange((vp) => {
      if (vp.layout !== layout) ctx.redraw();
    });
    return {
      el,
      ...(initial ? { initial } : {}),
      // Cancel first leaves bracket panning, then closes the screen.
      onCancel: () => (pan.on ? pan.stop() : ctx.close()),
      dispose: unsub,
    };
  };
}
