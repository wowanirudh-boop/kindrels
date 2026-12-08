/**
 * Kindrel › Talents (ui-ux §3.5): the Talent graph. Columns are the form's three paths plus its
 * family nodes; rows are tiers; a path's tiers are joined by edges. The graph is one focus stop:
 * the arrows and the D-pad follow the edges (up and down along a path, left and right to a
 * sibling and then to the next path), not screen position, and leave the graph at its ends. A
 * list mode (nodes grouped by path) is the fallback on small screens.
 */
import type { ContentDb } from '../../../../contracts/content';
import type { KindrelUid, TalentId } from '../../../../contracts/ids';
import type { Kindrel } from '../../../../contracts/kindrel';
import type { TalentNodeDef } from '../../../../contracts/talent';
import { TALENT_ALLOWANCE, type TalentAllowance } from '../../../../contracts/talent';
import { formOf } from '../../../../engine/progression/kindrel';
import {
  allocationProblems,
  describeTalentProblem,
  offeredNodes,
  talentBudget,
} from '../../../../engine/progression/talents';
import { button, type Dir, focusable, h, type Kit, openDialog, segmented } from '../../kit';
import type { ScreenCtx } from '../host';
import { st } from '../strings';
import { lockBanner } from '../widgets';

export type NodeState = 'owned' | 'available' | 'locked';

export interface GraphNode {
  id: string;
  name: string;
  tier: number;
  /** Column index (a path, or the family column). */
  column: number;
  state: NodeState;
  cost: number;
  effect: string;
  /** Why a locked node cannot be bought. */
  reason?: string;
}

export interface GraphView {
  columns: { id: string; name: string }[];
  nodes: GraphNode[];
}

/** The node ids in navigation order inside one column and tier. */
function cell(view: GraphView, column: number, tier: number): GraphNode[] {
  return view.nodes.filter((n) => n.column === column && n.tier === tier);
}

function tiersOf(view: GraphView, column: number): number[] {
  return [...new Set(view.nodes.filter((n) => n.column === column).map((n) => n.tier))].sort((a, b) => a - b);
}

/**
 * Edge-following navigation: the node reached from `id` in direction `d`, or null when the move
 * leaves the graph. Exported for the unit test.
 */
export function graphStep(view: GraphView, id: string, d: Dir): string | null {
  const n = view.nodes.find((x) => x.id === id);
  if (!n) return view.nodes[0]?.id ?? null;
  const here = cell(view, n.column, n.tier);
  const pos = here.indexOf(n);
  if (d === 'up' || d === 'down') {
    const tiers = tiersOf(view, n.column);
    const t = tiers[tiers.indexOf(n.tier) + (d === 'down' ? 1 : -1)];
    if (t === undefined) return null;
    const next = cell(view, n.column, t);
    // Keep the relative position across the edge.
    const rel = here.length > 1 ? pos / (here.length - 1) : 0;
    return next[Math.round(rel * (next.length - 1))]?.id ?? null;
  }
  const delta = d === 'right' ? 1 : -1;
  const sib = here[pos + delta];
  if (sib) return sib.id;
  const col = n.column + delta;
  if (col < 0 || col >= view.columns.length) return null;
  const tiers = tiersOf(view, col);
  if (!tiers.length) return null;
  const t = tiers.reduce(
    (best, x) => (Math.abs(x - n.tier) < Math.abs(best - n.tier) ? x : best),
    tiers[0] as number,
  );
  const next = cell(view, col, t);
  return (delta > 0 ? next[0] : next[next.length - 1])?.id ?? null;
}

export interface GraphOptions {
  label: string;
  selected?: string;
  onSelect?: (id: string) => void;
  onActivate: (node: GraphNode) => void;
}

/** The graph: one focus stop with its own selection. */
export function talentGraph(view: GraphView, o: GraphOptions): HTMLElement {
  let sel =
    o.selected && view.nodes.some((n) => n.id === o.selected) ? o.selected : (view.nodes[0]?.id ?? '');
  const tiers = [...new Set(view.nodes.map((n) => n.tier))].sort((a, b) => a - b);
  const nodeEls = new Map<string, HTMLElement>();
  const live = h('span', { class: 'kr-sr', 'aria-live': 'polite' });
  const nodeEl = (n: GraphNode) => {
    const el = h(
      'span',
      {
        class: `kr-tnode kr-tnode--${n.state}`,
        role: 'option',
        id: `kr-tnode-${n.id}`,
        dataset: { node: n.id, state: n.state, tier: String(n.tier) },
        onclick: () => {
          select(n.id);
          o.onActivate(n);
        },
      },
      h(
        'span',
        { class: 'kr-tnode__glyph', 'aria-hidden': 'true' },
        n.state === 'owned' ? '●' : n.state === 'available' ? '○' : '✕',
      ),
      h('span', { class: 'kr-tnode__name' }, n.name),
      h('span', { class: 'kr-tnode__cost' }, st('talents.cost', { cost: n.cost })),
    );
    nodeEls.set(n.id, el);
    return el;
  };
  const cols = view.columns.map((c, ci) =>
    h(
      'div',
      { class: 'kr-tcol', dataset: { column: c.id } },
      h('div', { class: 'kr-tcol__head' }, c.name),
      ...tiers.map((t) =>
        h('div', { class: 'kr-tcell', dataset: { tier: String(t) } }, ...cell(view, ci, t).map(nodeEl)),
      ),
    ),
  );
  const el = h(
    'div',
    { class: 'kr-tgraph', role: 'listbox', 'aria-label': o.label, 'data-scroll': '' },
    ...cols,
    live,
  );
  const select = (id: string) => {
    nodeEls.get(sel)?.removeAttribute('aria-selected');
    sel = id;
    const n = view.nodes.find((x) => x.id === id);
    const e = nodeEls.get(id);
    e?.setAttribute('aria-selected', 'true');
    el.setAttribute('aria-activedescendant', `kr-tnode-${id}`);
    el.dataset.selected = id;
    e?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (n)
      live.textContent = st('talents.nodeSr', {
        name: n.name,
        state: st(`talents.state.${n.state}`),
        cost: n.cost,
      });
    o.onSelect?.(id);
  };
  if (sel) queueMicrotask(() => select(sel));
  focusable(el, {
    nav: (d) => {
      const next = graphStep(view, sel, d);
      if (!next) return false;
      select(next);
      return true;
    },
    activate: () => {
      const n = view.nodes.find((x) => x.id === sel);
      if (n) o.onActivate(n);
    },
  });
  return el;
}

/** The list fallback: one button per node, grouped by column. */
export function talentList(view: GraphView, onActivate: (n: GraphNode) => void): HTMLElement {
  return h(
    'div',
    { class: 'kr-tlist' },
    ...view.columns.map((c, ci) =>
      h(
        'section',
        { class: 'kr-tlist__group' },
        h('h3', { class: 'kr-subhead' }, c.name),
        ...view.nodes
          .filter((n) => n.column === ci)
          .map((n) => {
            const b = button({
              label: st('talents.listItem', {
                name: n.name,
                tier: n.tier,
                cost: n.cost,
                state: st(`talents.state.${n.state}`),
              }),
              variant: n.state === 'owned' ? 'primary' : 'secondary',
              onPress: () => onActivate(n),
            });
            b.dataset.node = n.id;
            b.dataset.state = n.state;
            return b;
          }),
      ),
    ),
  );
}

const effectText = (n: TalentNodeDef): string =>
  n.effects.length
    ? n.effects.map((e) => st('talents.effect', { kind: e.kind })).join(' · ')
    : st('talents.effectNone');

/** The graph view of a Kindrel's offered nodes, with the engine deciding each node's state. */
export function kindrelGraph(
  k: Kindrel,
  db: ContentDb,
  allowance: TalentAllowance = TALENT_ALLOWANCE,
): GraphView {
  const form = formOf(db, k.formId);
  const offered = offeredNodes(db, form);
  const columns = [
    ...form.talentPaths.map((p) => ({ id: p, name: db.archetypes.get(p)?.name ?? p })),
    { id: 'family', name: st('talents.family') },
  ];
  const nodes: GraphNode[] = [];
  for (const [id, o] of offered) {
    const owned = k.talents.includes(id);
    let state: NodeState = owned ? 'owned' : 'available';
    let reason: string | undefined;
    if (!owned) {
      const problems = allocationProblems([...k.talents, id as TalentId], form, k.level, db, allowance);
      if (problems.length) {
        state = 'locked';
        reason = problems.map(describeTalentProblem).join('; ');
      }
    }
    nodes.push({
      id,
      name: o.node.name,
      tier: o.node.tier,
      column: o.path === null ? columns.length - 1 : form.talentPaths.indexOf(o.path),
      state,
      cost: o.node.cost,
      effect: effectText(o.node),
      ...(reason ? { reason } : {}),
    });
  }
  return { columns, nodes };
}

function nodeDialog(kit: Kit, n: GraphNode, buy: (() => void) | null, why: string | null): void {
  const d = openDialog(kit, {
    title: n.name,
    body: h(
      'div',
      {},
      h('p', {}, st('talents.detail', { tier: n.tier, cost: n.cost, state: st(`talents.state.${n.state}`) })),
      h('p', {}, n.effect),
      n.reason ? h('p', { class: 'kr-reason' }, n.reason) : null,
    ),
    actions:
      n.state === 'owned'
        ? [{ label: st('kit.close'), onPress: () => d.close() }]
        : [
            {
              label: st('talents.buy', { cost: n.cost }),
              variant: 'primary',
              disabledReason: why ?? (n.state === 'locked' ? (n.reason ?? st('talents.locked')) : null),
              onPress: () => {
                d.close();
                buy?.();
              },
            },
          ],
    onCancel: () => d.close(),
  });
}

export function talentsTab(ctx: ScreenCtx, k: Kindrel): HTMLElement {
  const { model, host, kit } = ctx;
  const db = model.db;
  const view = kindrelGraph(k, db, model.talentAllowance(k));
  const form = formOf(db, k.formId);
  const budget = talentBudget(k, offeredNodes(db, form));
  const lock = model.editLock();
  const owned = view.nodes.filter((n) => n.state === 'owned');
  const capOwned = owned.filter((n) => n.tier === 5).length;
  const t4Owned = owned.filter((n) => n.tier === 4).length;
  const mode =
    (ctx.state.talentMode as 'graph' | 'list') ??
    (kit.viewport.get().layout === 'portrait' ? 'list' : 'graph');
  const activate = (n: GraphNode) =>
    nodeDialog(
      kit,
      n,
      () => {
        const r = model.allocateTalent(k.uid as KindrelUid, n.id as TalentId);
        host.toast(r.ok ? st('talents.bought', { name: n.name }) : r.error.text, r.ok ? 'success' : 'warn');
      },
      lock?.text ?? null,
    );
  const graph =
    mode === 'graph'
      ? talentGraph(view, {
          label: st('talents.graph'),
          ...(ctx.state.talentSel ? { selected: ctx.state.talentSel as string } : {}),
          onSelect: (id) => {
            ctx.state.talentSel = id;
          },
          onActivate: activate,
        })
      : talentList(view, activate);
  const refund = budget.spent;
  return h(
    'div',
    { class: 'kr-talents' },
    lockBanner(lock),
    h(
      'p',
      { class: 'kr-talents__head', role: 'status' },
      st('talents.header', {
        free: budget.free,
        points: budget.points,
        caps: capOwned,
        capMax: TALENT_ALLOWANCE.capstones,
        t4: t4Owned,
        // Track CLASS: the Beastmaster's designated Kindrel has a larger tier-4 allowance.
        t4Max: model.talentAllowance(k).tier4,
      }),
    ),
    h(
      'div',
      { class: 'kr-row' },
      segmented<'graph' | 'list'>({
        label: st('talents.view'),
        options: [
          { value: 'graph', label: st('talents.viewGraph') },
          { value: 'list', label: st('talents.viewList') },
        ],
        value: mode,
        onChange: (v) => {
          ctx.state.talentMode = v;
          ctx.redraw();
        },
      }),
      button({
        label: st('talents.respec'),
        disabledReason: lock?.text ?? (k.talents.length ? null : st('talents.nothingToRefund')),
        onPress: () => {
          void host
            .confirm({ title: st('talents.respecTitle'), body: st('talents.respecBody', { points: refund }) })
            .then((yes) => {
              if (!yes) return;
              const r = model.respecTalents(k.uid as KindrelUid);
              host.toast(
                r.ok ? st('talents.respecDone', { points: refund }) : r.error.text,
                r.ok ? 'success' : 'warn',
              );
            });
        },
      }),
    ),
    graph,
  );
}
