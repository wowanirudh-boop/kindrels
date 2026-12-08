/**
 * Kindrel › Moves and Combos (ui-ux §3.5; owner answer M1a). The equipped set (`LOADOUT_SLOTS`
 * moves and combos; never hard-coded) beside the permanent library. Any library move can be
 * re-equipped outside battle ("relearning"); under a lock every control stays, disabled, with
 * the reason. Moves the current form cannot use stay listed, greyed, with the reason.
 */
import type { ComboId, KindrelUid, MoveId, VariantId } from '../../../../contracts/ids';
import type { Kindrel } from '../../../../contracts/kindrel';
import type { LockReason } from '../../../../contracts/ui';
import { comboStaminaCost } from '../../../../engine/battle/core';
import { COMBO_NAME_MAX } from '../../../../engine/progression/combos';
import { formOf } from '../../../../engine/progression/kindrel';
import {
  canUse,
  comboUsableProblem,
  LOADOUT_SLOTS,
  VARIANT_UNLOCK_RANK,
} from '../../../../engine/progression/library';
import {
  comboMasteryCostMul,
  MAX_MASTERY_RANK,
  masteryRank,
} from '../../../../engine/progression/library/mastery';
import { button, editText, h, openDialog, pips, segmented } from '../../kit';
import { typeChip } from '../../types';
import type { ScreenCtx } from '../host';
import { st } from '../strings';
import { lockBanner, subhead } from '../widgets';
import { comboCreateSection } from './comboWorkshop';
import { moveCost, rankOf } from './common';

type SortKey = 'learned' | 'type' | 'cost' | 'mastery';

function report(ctx: ScreenCtx, r: { ok: true } | { ok: false; error: LockReason }, okText: string): void {
  if (r.ok) ctx.host.toast(okText, 'success');
  else ctx.host.toast(r.error.text, 'warn');
}

/** Asks which slot a move or combo replaces when every slot is full. */
function pickSlot(ctx: ScreenCtx, title: string, labels: string[], onPick: (i: number) => void): void {
  const d = openDialog(ctx.kit, {
    title,
    body: h('p', {}, st('moves.replaceBody')),
    actions: labels.map((label, i) => ({
      label,
      onPress: () => {
        d.close();
        onPick(i);
      },
    })),
    onCancel: () => d.close(),
  });
}

export function movesTab(ctx: ScreenCtx, k: Kindrel): HTMLElement {
  const { model } = ctx;
  const db = model.db;
  const form = formOf(db, k.formId);
  const lock = model.editLock();
  const reason = lock?.text ?? null;
  const uid = k.uid as KindrelUid;
  const nameOf = (id: MoveId | null) => (id ? (db.moves.get(id)?.name ?? id) : st('moves.emptySlot'));

  const equipped = Array.from({ length: LOADOUT_SLOTS.moves }, (_, i) => k.loadout.moves[i] ?? null);
  const slotRows = equipped.map((id, i) => {
    const move = id ? db.moves.get(id) : undefined;
    const row = h(
      'li',
      { class: 'kr-slot', dataset: { slot: String(i), filled: id ? '1' : '0' } },
      h('span', { class: 'kr-slot__n' }, st('moves.slotN', { n: i + 1 })),
      move ? typeChip(move.type) : null,
      h('span', { class: 'kr-slot__name' }, nameOf(id)),
      move ? h('span', { class: 'kr-slot__cost' }, st('moves.cost', { cost: moveCost(k, move) })) : null,
      id
        ? button({
            label: st('moves.unequip'),
            disabledReason: reason,
            onPress: () =>
              report(ctx, model.unequipMove(uid, i), st('moves.unequipped', { move: nameOf(id) })),
          })
        : null,
    );
    return row;
  });

  const sort = (ctx.state.sort as SortKey) ?? 'learned';
  const lib = [...k.library];
  if (sort === 'type')
    lib.sort((a, b) =>
      (db.moves.get(a.moveId)?.type ?? '').localeCompare(db.moves.get(b.moveId)?.type ?? ''),
    );
  else if (sort === 'cost') {
    const c = (id: MoveId) => {
      const m = db.moves.get(id);
      return m ? moveCost(k, m) : 0;
    };
    lib.sort((a, b) => c(a.moveId) - c(b.moveId));
  } else if (sort === 'mastery') lib.sort((a, b) => b.masteryPts - a.masteryPts);

  const libraryRows = lib.map((entry) => {
    const move = db.moves.get(entry.moveId);
    if (!move) return h('li', {}, entry.moveId);
    const usable = canUse(form, move);
    const isEquipped = equipped.includes(move.id);
    const rank = rankOf(k, move.id);
    const why = !usable ? st('moves.notUsable') : reason;
    const equipBtn = button({
      label: isEquipped ? st('moves.equipped') : st('moves.equip'),
      variant: isEquipped ? 'ghost' : 'primary',
      disabledReason: isEquipped ? st('moves.alreadyEquipped') : why,
      onPress: () => {
        const free = equipped.indexOf(null);
        if (free >= 0) {
          report(ctx, model.equipMove(uid, move.id, free), st('moves.equippedToast', { move: move.name }));
          return;
        }
        pickSlot(
          ctx,
          st('moves.replaceTitle', { move: move.name }),
          equipped.map((id, i) => st('moves.replaceSlot', { n: i + 1, move: nameOf(id) })),
          (i) =>
            report(ctx, model.equipMove(uid, move.id, i), st('moves.equippedToast', { move: move.name })),
        );
      },
    });
    equipBtn.dataset.key = `equip-${move.id}`;
    equipBtn.dataset.move = move.id;
    const variants =
      move.variants.length && usable
        ? segmented<VariantId | ''>({
            label: st('moves.variant'),
            options: [
              { value: '', label: st('moves.variantNone') },
              ...move.variants.map((v) => ({ value: v.id, label: v.name })),
            ],
            value: entry.variantId ?? '',
            disabledReason:
              rank < VARIANT_UNLOCK_RANK ? st('moves.variantNeeds', { rank: VARIANT_UNLOCK_RANK }) : reason,
            onChange: (v) => {
              const r = model.setVariant(uid, move.id, v === '' ? null : v);
              if (!r.ok) ctx.host.toast(r.error.text, 'warn');
            },
          })
        : null;
    return h(
      'li',
      {
        class: `kr-libmove${usable ? '' : ' kr-libmove--unusable'}`,
        dataset: { move: move.id, usable: usable ? '1' : '0', equipped: isEquipped ? '1' : '0' },
      },
      h(
        'div',
        { class: 'kr-libmove__head' },
        typeChip(move.type),
        h('span', { class: 'kr-libmove__name' }, move.name),
        h('span', { class: 'kr-libmove__cost' }, st('moves.cost', { cost: moveCost(k, move) })),
        pips({ kind: 'mastery', filled: rank, total: 5 }),
      ),
      !usable ? h('span', { class: 'kr-reason' }, st('moves.notUsable')) : null,
      h('div', { class: 'kr-row' }, equipBtn, variants),
    );
  });

  return h(
    'div',
    { class: 'kr-moves' },
    lockBanner(lock),
    subhead(st('moves.equippedTitle', { count: LOADOUT_SLOTS.moves })),
    h(
      'ol',
      { class: 'kr-slots', dataset: { kind: 'moves', count: String(LOADOUT_SLOTS.moves) } },
      ...slotRows,
    ),
    subhead(st('moves.libraryTitle', { count: k.library.length })),
    segmented<SortKey>({
      label: st('moves.sort'),
      options: [
        { value: 'learned', label: st('moves.sortLearned') },
        { value: 'type', label: st('moves.sortType') },
        { value: 'cost', label: st('moves.sortCost') },
        { value: 'mastery', label: st('moves.sortMastery') },
      ],
      value: sort,
      onChange: (v) => {
        ctx.state.sort = v;
        ctx.redraw();
      },
    }),
    h('ul', { class: 'kr-library', 'data-scroll': '' }, ...libraryRows),
  );
}

/** A combo's mastery rank (track gap-combos v2): pips, the rank, and the cost saving it gives. */
function comboMasteryRow(points: number): HTMLElement {
  const rank = masteryRank(points);
  const saving = Math.round((1 - comboMasteryCostMul(points)) * 100);
  return h(
    'div',
    { class: 'kr-libmove__mastery', dataset: { comboRank: String(rank) } },
    pips({ kind: 'mastery', filled: rank, total: MAX_MASTERY_RANK }),
    h(
      'span',
      { class: 'kr-muted' },
      saving > 0 ? st('combos.masteryRank', { rank, saving }) : st('combos.masteryNone'),
    ),
  );
}

export function combosTab(ctx: ScreenCtx, k: Kindrel): HTMLElement {
  const { model } = ctx;
  const db = model.db;
  const lock = model.editLock();
  const reason = lock?.text ?? null;
  const uid = k.uid as KindrelUid;
  const comboName = (id: ComboId | null) =>
    id ? (k.combos.find((c) => c.comboId === id)?.name ?? id) : st('moves.emptySlot');
  const equipped = Array.from({ length: LOADOUT_SLOTS.combos }, (_, i) => k.loadout.combos[i] ?? null);
  const costOf = (a: MoveId, b: MoveId, masteryPts = 0) => {
    const ma = db.moves.get(a);
    const mb = db.moves.get(b);
    return ma && mb
      ? Math.round(comboStaminaCost(moveCost(k, ma), moveCost(k, mb)) * comboMasteryCostMul(masteryPts))
      : 0;
  };
  const slots = equipped.map((id, i) =>
    h(
      'li',
      { class: 'kr-slot', dataset: { slot: String(i), filled: id ? '1' : '0' } },
      h('span', { class: 'kr-slot__n' }, st('combos.slotN', { n: i + 1 })),
      h('span', { class: 'kr-slot__name' }, comboName(id)),
      id
        ? button({
            label: st('moves.unequip'),
            disabledReason: reason,
            onPress: () =>
              report(ctx, model.unequipCombo(uid, i), st('moves.unequipped', { move: comboName(id) })),
          })
        : null,
    ),
  );
  const rows = k.combos.map((c) => {
    const problem = comboUsableProblem(k, c.comboId, db);
    const isEquipped = equipped.includes(c.comboId);
    const [a, b] = c.components;
    const equipBtn = button({
      label: isEquipped ? st('moves.equipped') : st('moves.equip'),
      variant: isEquipped ? 'ghost' : 'primary',
      disabledReason: isEquipped ? st('combos.alreadyEquipped') : problem ? st('combos.unusable') : reason,
      onPress: () => {
        const free = equipped.indexOf(null);
        if (free >= 0) {
          report(ctx, model.equipCombo(uid, c.comboId, free), st('moves.equippedToast', { move: c.name }));
          return;
        }
        pickSlot(
          ctx,
          st('moves.replaceTitle', { move: c.name }),
          equipped.map((id, i) => st('moves.replaceSlot', { n: i + 1, move: comboName(id) })),
          (i) =>
            report(ctx, model.equipCombo(uid, c.comboId, i), st('moves.equippedToast', { move: c.name })),
        );
      },
    });
    equipBtn.dataset.key = `combo-${c.comboId}`;
    const renameBtn = button({
      label: st('combos.rename'),
      disabledReason: model.state.ctx.inBattle ? st('combos.renameBattle') : null,
      onPress: () => {
        void editText(ctx.kit, {
          title: st('combos.renameLabel'),
          value: c.name,
          maxLength: COMBO_NAME_MAX,
        }).then((name) => {
          if (name === null) return;
          const r = model.renameCombo(uid, c.comboId, name);
          report(ctx, r, st('combos.renamed', { name }));
        });
      },
    });
    return h(
      'li',
      { class: 'kr-libmove', dataset: { combo: c.comboId, equipped: isEquipped ? '1' : '0' } },
      h(
        'div',
        { class: 'kr-libmove__head' },
        h('span', { class: 'kr-libmove__name' }, c.name),
        h(
          'span',
          { class: 'kr-libmove__parts' },
          st('combos.parts', { a: db.moves.get(a)?.name ?? a, b: db.moves.get(b)?.name ?? b }),
        ),
        h('span', { class: 'kr-libmove__cost' }, st('moves.cost', { cost: costOf(a, b, c.masteryPts) })),
      ),
      comboMasteryRow(c.masteryPts),
      problem ? h('span', { class: 'kr-reason' }, problem) : null,
      h('div', { class: 'kr-row' }, equipBtn, renameBtn),
    );
  });
  return h(
    'div',
    { class: 'kr-combos' },
    lockBanner(lock),
    subhead(st('combos.equippedTitle', { count: LOADOUT_SLOTS.combos })),
    h(
      'ol',
      { class: 'kr-slots', dataset: { kind: 'combos', count: String(LOADOUT_SLOTS.combos) } },
      ...slots,
    ),
    subhead(st('combos.learnedTitle', { count: k.combos.length })),
    rows.length
      ? h('ul', { class: 'kr-library' }, ...rows)
      : h('p', { class: 'kr-muted' }, st('combos.none')),
    comboCreateSection(ctx, k, (ctx.params as { workshop?: boolean } | undefined)?.workshop === true),
  );
}
