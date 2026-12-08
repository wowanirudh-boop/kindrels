/**
 * Kindrel › Combos: creating combos (GDD §15 v0.33; track gap-combos). The four steps of the
 * progression (`COMBO_STEPS`): a basic recipe is learned anywhere outside battle once both its
 * moves reach mastery rank 1; custom, reactive and signature combos are created at a combo
 * workshop (the combo coach in every mending house), where the player picks the two moves, a
 * trigger for a reactive combo, and names it. Every gate is the engine's (`comboGate`); a closed
 * step shows its reason (`comboStepLock`).
 */
import type { KindrelUid, MoveId } from '../../../../contracts/ids';
import type { Kindrel } from '../../../../contracts/kindrel';
import type { TriggerSpec } from '../../../../contracts/move';
import { comboStaminaCost } from '../../../../engine/battle/core';
import {
  COMBO_NAME_MAX,
  type ComboStep,
  comboCandidates,
  comboStepLock,
  STEP_TIER,
  WORKSHOP_TRIGGERS,
} from '../../../../engine/progression/combos';
import { button, editText, h, openDialog } from '../../kit';
import type { ScreenCtx } from '../host';
import { st } from '../strings';
import { subhead } from '../widgets';
import { moveCost } from './common';

/** A pick from a list in a dialog; resolves to the index, or null when cancelled. */
export function pickFrom(
  ctx: ScreenCtx,
  title: string,
  labels: readonly string[],
  key: string,
): Promise<number | null> {
  return new Promise((resolve) => {
    const list = h(
      'ul',
      { class: 'kr-pick', 'data-scroll': '', style: { 'max-height': '55vh', 'overflow-y': 'auto' } },
      ...labels.map((label, i) => {
        const b = button({
          label,
          onPress: () => {
            d.close();
            resolve(i);
          },
        });
        b.dataset.key = `${key}-${i}`;
        return h('li', {}, b);
      }),
    );
    const d = openDialog(ctx.kit, {
      title,
      body: list,
      onCancel: () => {
        d.close();
        resolve(null);
      },
    });
  });
}

const moveName = (ctx: ScreenCtx, id: MoveId) => ctx.model.db.moves.get(id)?.name ?? id;

function costOf(ctx: ScreenCtx, k: Kindrel, a: MoveId, b: MoveId): number {
  const ma = ctx.model.db.moves.get(a);
  const mb = ctx.model.db.moves.get(b);
  return ma && mb ? comboStaminaCost(moveCost(k, ma), moveCost(k, mb)) : 0;
}

function report(ctx: ScreenCtx, r: ReturnType<ScreenCtx['model']['createCombo']>, name: string): void {
  if (r.ok) ctx.host.toast(st('combos.created', { name }), 'success');
  else ctx.host.toast(r.error.text, 'warn');
}

/** The workshop flow for one step: first move, second move, a trigger (reactive), a name. */
async function createFlow(ctx: ScreenCtx, k: Kindrel, step: Exclude<ComboStep, 'basic'>): Promise<void> {
  const uid = k.uid as KindrelUid;
  const pairs = comboCandidates(k, step, ctx.model.comboCtx(k, true), ctx.model.db);
  const firsts = [...new Set(pairs.map((p) => p[0]))];
  const i = await pickFrom(
    ctx,
    st('combos.pickFirst'),
    firsts.map((id) => moveName(ctx, id)),
    'combo-first',
  );
  if (i === null) return;
  const a = firsts[i] as MoveId;
  const seconds = pairs.filter((p) => p[0] === a).map((p) => p[1]);
  const j = await pickFrom(
    ctx,
    st('combos.pickSecond', { move: moveName(ctx, a) }),
    seconds.map((id) => st('combos.pairCost', { move: moveName(ctx, id), cost: costOf(ctx, k, a, id) })),
    'combo-second',
  );
  if (j === null) return;
  const b = seconds[j] as MoveId;
  let trigger: TriggerSpec | undefined;
  if (step === 'reactive') {
    const t = await pickFrom(
      ctx,
      st('combos.pickTrigger'),
      WORKSHOP_TRIGGERS.map((x) => x.label),
      'combo-trigger',
    );
    if (t === null) return;
    trigger = (WORKSHOP_TRIGGERS[t] as (typeof WORKSHOP_TRIGGERS)[number]).trigger;
  }
  const name = await editText(ctx.kit, {
    title: st('combos.nameLabel'),
    value: '',
    maxLength: COMBO_NAME_MAX,
  });
  if (name === null) return;
  const r = ctx.model.createCombo(
    uid,
    {
      tier: STEP_TIER[step],
      components: [a, b],
      name,
      ...(trigger ? { trigger } : {}),
    },
    true,
  );
  report(ctx, r, name.trim());
}

/**
 * The create section under the learned combos: the basic recipes ready to learn, then, at a
 * workshop, a button per later step (disabled with its reason while closed).
 */
export function comboCreateSection(ctx: ScreenCtx, k: Kindrel, atWorkshop: boolean): HTMLElement {
  const { model } = ctx;
  const db = model.db;
  const uid = k.uid as KindrelUid;
  const cctx = model.comboCtx(k, atWorkshop);
  const basic = comboCandidates(k, 'basic', cctx, db);
  const basicLock = comboStepLock(k, 'basic', cctx, db);
  const recipeRows = basic.map(([a, b]) => {
    const recipe = [...db.combos.values()].find((c) => c.components[0] === a && c.components[1] === b);
    const name = recipe?.name ?? `${moveName(ctx, a)} + ${moveName(ctx, b)}`;
    const learn = button({
      label: st('combos.learn'),
      variant: 'primary',
      onPress: () => report(ctx, model.createCombo(uid, { tier: 1, components: [a, b] }, atWorkshop), name),
    });
    learn.dataset.key = `combo-learn-${recipe?.id ?? `${a}-${b}`}`;
    return h(
      'li',
      { class: 'kr-libmove', dataset: { recipe: recipe?.id ?? '' } },
      h(
        'div',
        { class: 'kr-libmove__head' },
        h('span', { class: 'kr-libmove__name' }, name),
        h(
          'span',
          { class: 'kr-libmove__parts' },
          st('combos.parts', { a: moveName(ctx, a), b: moveName(ctx, b) }),
        ),
        h('span', { class: 'kr-libmove__cost' }, st('moves.cost', { cost: costOf(ctx, k, a, b) })),
      ),
      h('div', { class: 'kr-row' }, learn),
    );
  });
  const steps = (['custom', 'reactive', 'signature'] as const).map((step) => {
    const lock = comboStepLock(k, step, cctx, db);
    const b = button({
      label: st(`combos.create.${step}`),
      variant: 'secondary',
      disabledReason: lock?.text ?? null,
      onPress: () => void createFlow(ctx, k, step),
    });
    b.dataset.key = `combo-create-${step}`;
    return h(
      'li',
      { class: 'kr-libmove', dataset: { step, open: lock ? '0' : '1' } },
      b,
      lock ? h('span', { class: 'kr-reason' }, lock.text) : null,
    );
  });
  return h(
    'div',
    { class: 'kr-combo-create', dataset: { workshop: atWorkshop ? '1' : '0' } },
    subhead(st('combos.basicTitle')),
    recipeRows.length
      ? h('ul', { class: 'kr-library' }, ...recipeRows)
      : h('p', { class: 'kr-muted' }, basicLock?.text ?? st('combos.noRecipe')),
    atWorkshop
      ? h('div', {}, subhead(st('combos.workshopTitle')), h('ul', { class: 'kr-library' }, ...steps))
      : h('p', { class: 'kr-muted' }, st('combos.workshop')),
  );
}
