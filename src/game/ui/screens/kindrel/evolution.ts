/**
 * The evolution flow (ui-ux §3.5, design document §12 v0.24–v0.26): branch cards side by side,
 * each with the new types, every stat change (decreases shown as such), moves that become
 * unusable, moves newly in reach, talent nodes refunded and the EP surplus. Choosing a branch
 * opens a confirmation that states it is permanent and needs a hold (with the kit's tap
 * alternative: press, then press again). "Not now" is always there.
 */
import type { ContentDb } from '../../../../contracts/content';
import type { EvolutionEdge } from '../../../../contracts/form';
import { STAT_KEYS } from '../../../../contracts/form';
import type { FormId, KindrelUid } from '../../../../contracts/ids';
import type { Kindrel } from '../../../../contracts/kindrel';
import { canUseMove, formOf, formTalentNodes, learnsetUpTo } from '../../../../engine/progression/kindrel';
import { statsAt } from '../../../../engine/progression/stats';
import { offeredNodes, spentOn } from '../../../../engine/progression/talents';
import { button, h, holdButton, openDialog, screen } from '../../kit';
import { typeChip } from '../../types';
import { formPortrait } from '../art';
import type { ScreenCtx, ScreenView } from '../host';
import { kindrelName } from '../model';
import { st } from '../strings';
import { edgeChecks, epText } from './common';

/** The confirmation hold for an irreversible evolution (ui-ux §3.5: 1.2 s). */
export const EVOLVE_HOLD_MS = 1200;

export interface BranchPreview {
  to: FormId;
  name: string;
  types: readonly string[];
  /** New minus old, per stat, at the current level. */
  deltas: { stat: (typeof STAT_KEYS)[number]; from: number; to: number }[];
  unusable: string[];
  newMoves: string[];
  refundedNodes: string[];
  refundedPoints: number;
  epCost: number;
  epSurplus: number;
}

/** What taking an edge would change, computed from the engine's rules (no state changes). */
export function branchPreview(k: Kindrel, edge: EvolutionEdge, db: ContentDb): BranchPreview {
  const from = formOf(db, k.formId);
  const to = formOf(db, edge.to);
  const a = statsAt(from.base, k.level);
  const b = statsAt(to.base, k.level);
  const unusable = k.library
    .map((l) => db.moves.get(l.moveId))
    .filter((m) => m !== undefined && canUseMove(from, m) && !canUseMove(to, m))
    .map((m) => m?.name ?? '');
  const known = new Set([...k.library.map((l) => l.moveId), ...k.ready]);
  const newMoves = learnsetUpTo(to, k.level)
    .filter((m) => !known.has(m))
    .map((m) => db.moves.get(m)?.name ?? m);
  const offered = formTalentNodes(db, to);
  const refunded = k.talents.filter((t) => !offered.has(t));
  const oldOffered = offeredNodes(db, from);
  return {
    to: to.id,
    name: to.name,
    types: to.types,
    deltas: STAT_KEYS.map((stat) => ({ stat, from: a[stat], to: b[stat] })),
    unusable,
    newMoves,
    refundedNodes: refunded.map((t) => oldOffered.get(t)?.node.name ?? t),
    refundedPoints: spentOn(refunded, oldOffered),
    epCost: edge.ep,
    epSurplus: Math.max(0, k.ep - edge.ep),
  };
}

function deltaRow(d: BranchPreview['deltas'][number]): HTMLElement {
  const diff = d.to - d.from;
  const kind = diff > 0 ? 'up' : diff < 0 ? 'down' : 'same';
  const text =
    diff > 0
      ? st('evo.statUp', { stat: st(`stat.${d.stat}`), from: d.from, to: d.to, diff })
      : diff < 0
        ? st('evo.statDown', { stat: st(`stat.${d.stat}`), from: d.from, to: d.to, diff: -diff })
        : st('evo.statSame', { stat: st(`stat.${d.stat}`), value: d.from });
  return h(
    'li',
    { class: `kr-delta kr-delta--${kind}`, dataset: { stat: d.stat, delta: String(diff) } },
    h(
      'span',
      { 'aria-hidden': 'true', class: 'kr-delta__glyph' },
      kind === 'up' ? '▲' : kind === 'down' ? '▼' : '=',
    ),
    text,
  );
}

const listOr = (items: string[], none: string) =>
  items.length
    ? h('ul', { class: 'kr-mini' }, ...items.map((x) => h('li', {}, x)))
    : h('p', { class: 'kr-muted' }, none);

function confirmEvolve(ctx: ScreenCtx, k: Kindrel, b: BranchPreview): void {
  const { model, host, kit } = ctx;
  const name = kindrelName(k, model.db);
  let d: ReturnType<typeof openDialog> | null = null;
  const hold = holdButton(kit, {
    label: st('evo.confirmHold', { form: b.name }),
    holdMs: EVOLVE_HOLD_MS,
    // Press and hold Confirm on "Choose" runs straight into the hold (FIX-MENUS).
    continueHeld: true,
    onConfirm: () => {
      d?.close();
      const r = model.evolveTo(k.uid as KindrelUid, b.to);
      if (!r.ok) {
        host.toast(r.error.text, 'warn');
        return;
      }
      host.toast(st('evo.done', { name, form: b.name }), 'success');
      ctx.close(b.to);
    },
  });
  hold.dataset.key = 'evolve-hold';
  d = openDialog(kit, {
    title: st('evo.confirmTitle', { name, form: b.name }),
    body: h(
      'div',
      {},
      h('p', { class: 'kr-warn' }, st('evo.permanent')),
      h(
        'p',
        {},
        st('evo.surplus', { have: epText(k.ep), cost: epText(b.epCost), left: epText(b.epSurplus) }),
      ),
    ),
    actions: [{ label: st('evo.notNow'), onPress: () => d?.close() }],
    extra: [hold],
    onCancel: () => d?.close(),
    initial: hold,
  });
}

export function evolutionScreen(ctx: ScreenCtx): ScreenView {
  const { model } = ctx;
  const p = ctx.params as { uid: KindrelUid };
  const k = model.kindrel(p.uid);
  const db = model.db;
  if (!k) return { el: screen({ title: st('kindrel.missing'), onBack: () => ctx.close(), body: [] }) };
  const form = formOf(db, k.formId);
  const evo = model.evoContext();
  const cards = form.evolutions.map((edge) => {
    const b = branchPreview(k, edge, db);
    const problem = model.evolveProblem(k.uid, edge.to);
    const checks = edgeChecks(k, edge, db, evo);
    const choose = button({
      label: st('evo.choose', { form: b.name }),
      variant: 'primary',
      disabledReason: problem,
      onPress: () => confirmEvolve(ctx, k, b),
    });
    choose.dataset.key = `choose-${edge.to}`;
    return h(
      'article',
      { class: 'kr-branch', dataset: { to: edge.to } },
      h(
        'header',
        { class: 'kr-branch__head' },
        formPortrait(edge.to, { name: b.name, types: formOf(db, edge.to).types, sizeDp: 72 }),
        h(
          'div',
          {},
          h('h2', {}, b.name),
          h('div', { class: 'kr-row' }, ...formOf(db, edge.to).types.map((t) => typeChip(t))),
        ),
      ),
      h(
        'ul',
        { class: 'kr-mini' },
        ...checks.map((c) =>
          h('li', { dataset: { ok: c.ok ? '1' : '0' } }, `${c.ok ? '✓' : '✗'} ${c.label}`),
        ),
      ),
      h('h3', { class: 'kr-subhead' }, st('evo.stats')),
      h('ul', { class: 'kr-deltas' }, ...b.deltas.map(deltaRow)),
      h('h3', { class: 'kr-subhead' }, st('evo.unusable')),
      listOr(b.unusable, st('evo.noneLost')),
      h('h3', { class: 'kr-subhead' }, st('evo.newMoves')),
      listOr(b.newMoves, st('evo.noneNew')),
      h('h3', { class: 'kr-subhead' }, st('evo.talents')),
      b.refundedNodes.length
        ? h('p', {}, st('evo.refund', { nodes: b.refundedNodes.join(', '), points: b.refundedPoints }))
        : h('p', { class: 'kr-muted' }, st('evo.noRefund')),
      h(
        'p',
        { class: 'kr-ep-surplus' },
        st('evo.surplus', { have: epText(k.ep), cost: epText(b.epCost), left: epText(b.epSurplus) }),
      ),
      choose,
    );
  });
  const notNow = button({ label: st('evo.notNow'), onPress: () => ctx.close() });
  const el = screen({
    title: st('evo.title', { name: kindrelName(k, db) }),
    onBack: () => ctx.close(),
    actions: [notNow],
    body: [
      h('p', {}, form.evolutions.length > 1 ? st('evo.branchIntro') : st('evo.intro')),
      cards.length ? h('div', { class: 'kr-branches' }, ...cards) : h('p', {}, st('evo.noneAvailable')),
    ],
  });
  const first = el.querySelector<HTMLElement>('.kr-branch .kr-btn--primary:not([aria-disabled])') ?? notNow;
  return { el, initial: first };
}
