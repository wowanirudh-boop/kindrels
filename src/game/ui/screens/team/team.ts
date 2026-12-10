/**
 * Team (ui-ux §3.5, UI-3): eight slots (a 4×2 grid when wide, a list in portrait), each with
 * portrait, name, level, HP, status, the region of capture and the evolution-ready dot. Inside a
 * hall, Kindrels caught elsewhere are dimmed with the reason. Tabs hold the expedition and
 * championship presets. Reordering is "Move" then the target slot (or arrows); under a lock every
 * edit control stays visible, disabled, with the reason.
 */
import { captureRegion } from '../../../../contracts/kindrel';
import { button, h, screen, tabs } from '../../kit';
import type { ScreenCtx, ScreenView } from '../host';
import { kindrelName, type Presets, partyLock } from '../model';
import { st } from '../strings';
import { emptySlot, kindrelCard, lockBanner } from '../widgets';

export function teamScreen(ctx: ScreenCtx): ScreenView {
  const { model, host } = ctx;
  const s = model.state;
  const lock = partyLock(s.ctx);
  const moving = ctx.state.moving as number | undefined;
  const hall = s.ctx.hallRegion;
  // Who is being moved, by name (FIX-MENUS; speedrun-tidewater: "Swap here" on every card made
  // it easy to swap the wrong Kindrel).
  const movingKin = moving !== undefined ? s.party[moving] : undefined;
  const movingName = movingKin ? kindrelName(movingKin, model.db) : '';
  /** After a swap: the slot the moved Kindrel now holds, so the focus follows it. */
  const landed = ctx.state.landed as number | undefined;
  delete ctx.state.landed;

  // The lead (track FIX-GUIDANCE): the first Kindrel able to battle is sent out first.
  const leadIndex = s.party.findIndex((k) => k && k.hp > 0);
  const slots: HTMLElement[] = [];
  for (let i = 0; i < model.partySize; i++) {
    const k = s.party[i];
    if (!k) {
      slots.push(emptySlot(i));
      continue;
    }
    const dim = hall && captureRegion(k) !== hall ? st('team.outsideRegion') : null;
    const moveBtn = button({
      label:
        moving === i
          ? st('team.moveCancel')
          : moving !== undefined
            ? st('team.moveHereNamed', { name: movingName })
            : st('team.move'),
      variant: moving === i ? 'primary' : 'secondary',
      disabledReason: lock?.text ?? null,
      onPress: () => {
        if (moving === undefined) ctx.state.moving = i;
        else if (moving === i) delete ctx.state.moving;
        else {
          delete ctx.state.moving;
          ctx.state.landed = i;
          const r = model.swapParty(moving, i);
          if (!r.ok) {
            delete ctx.state.landed;
            host.toast(r.error.text, 'warn');
          }
          return;
        }
        ctx.redraw();
      },
    });
    moveBtn.dataset.key = `move-${i}`;
    const card = kindrelCard(k, model.db, {
      key: `open-${i}`,
      dimReason: dim,
      ready: model.canEvolve(k),
      lead: i === leadIndex,
      onPress: () => void host.open('kindrel', { uid: k.uid }),
      extra: [
        moveBtn,
        button({
          label: st('team.deposit'),
          disabledReason: lock?.text ?? (s.party.length <= 1 ? st('team.needsOne') : null),
          onPress: () => {
            const r = model.deposit(k.uid);
            if (!r.ok) host.toast(r.error.text, 'warn');
          },
        }),
      ],
    });
    card.dataset.slot = String(i);
    slots.push(card);
  }

  const presetTab = (kind: keyof Presets) => () => {
    const list = s.presets[kind];
    return h(
      'div',
      { class: 'kr-presets', dataset: { kind } },
      list.length
        ? h(
            'ul',
            { class: 'kr-list' },
            ...list.map((p, i) =>
              h(
                'li',
                { class: 'kr-list__row' },
                h('span', { class: 'kr-list__label' }, p.name),
                h('span', { class: 'kr-list__meta' }, st('team.presetCount', { count: p.uids.length })),
                button({
                  label: st('team.presetLoad'),
                  disabledReason: lock?.text ?? null,
                  onPress: () => {
                    const r = model.loadPreset(kind, i);
                    host.toast(
                      r.ok ? st('team.presetLoaded', { name: p.name }) : r.error.text,
                      r.ok ? 'success' : 'warn',
                    );
                  },
                }),
              ),
            ),
          )
        : h('p', { class: 'kr-muted' }, st('team.presetNone')),
      button({
        label: st('team.presetSave'),
        variant: 'primary',
        disabledReason: lock?.text ?? (s.party.length ? null : st('team.presetEmpty')),
        onPress: () => {
          const name = st(
            kind === 'expedition' ? 'team.presetNameExpedition' : 'team.presetNameChampionship',
            {
              n: list.length + 1,
            },
          );
          const r = model.savePreset(kind, name);
          host.toast(r.ok ? st('team.presetSaved', { name }) : r.error.text, r.ok ? 'success' : 'warn');
        },
      }),
    );
  };

  const grid = h(
    'div',
    { class: 'kr-team', role: 'list', 'aria-label': st('team.slots', { count: model.partySize }) },
    ...slots,
  );
  const tabEl = tabs({
    label: st('team.tabs'),
    value: (ctx.state.tab as string) ?? 'party',
    onChange: (id) => {
      ctx.state.tab = id;
    },
    tabs: [
      { id: 'party', label: st('team.tabParty'), render: () => grid },
      ...(model.presets
        ? [
            { id: 'expedition', label: st('team.tabExpedition'), render: presetTab('expedition') },
            { id: 'championship', label: st('team.tabChampionship'), render: presetTab('championship') },
          ]
        : []),
    ],
  });
  const storageBtn = button({ label: st('team.storage'), onPress: () => void host.open('storage') });
  const el = screen({
    title: st('team.title'),
    onBack: () => ctx.close(),
    actions: [storageBtn],
    body: [
      lockBanner(lock) ?? h('span', { hidden: true }),
      hall
        ? h('p', { class: 'kr-note' }, st('team.hallNote', { region: st(`region.${hall}`) }))
        : h('span', { hidden: true }),
      moving !== undefined
        ? h(
            'p',
            { class: 'kr-note', role: 'status' },
            movingName ? st('team.moveHintNamed', { name: movingName }) : st('team.moveHint'),
          )
        : s.party.length > 1
          ? h('p', { class: 'kr-note', dataset: { note: 'lead' } }, st('team.leadNote'))
          : h('span', { hidden: true }),
      tabEl,
    ],
  });
  el.classList.add('kr-screen--team');
  const first = el.querySelector<HTMLElement>('.kr-tcard__main') ?? undefined;
  const focus =
    landed !== undefined
      ? (el.querySelector<HTMLElement>(`[data-key="open-${landed}"]`) ?? undefined)
      : undefined;
  return {
    el,
    ...(first ? { initial: first } : {}),
    ...(focus ? { focus } : {}),
    // Back (Esc, B) while moving cancels the move instead of leaving the screen.
    ...(moving !== undefined
      ? {
          onCancel: () => {
            delete ctx.state.moving;
            ctx.redraw();
          },
        }
      : {}),
  };
}
