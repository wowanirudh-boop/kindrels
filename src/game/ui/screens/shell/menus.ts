/**
 * Pause, Bag, Options, Save and the trainer card (ui-ux §3.5, UI-4). Disabled controls always
 * say why (difficulty in battle, saving inside an endurance stage). The Bag shows a labelled slot
 * for money until the economy's view model lands (owner answer M6; track T28).
 */

import type { ItemId, KindrelUid } from '../../../../contracts/ids';
import type { ItemDef, ItemKind } from '../../../../contracts/item';
import { DIFFICULTIES } from '../../../../contracts/trainer';
import type { Settings } from '../../../../contracts/ui';
import { sellValue } from '../../../../engine/economy/trade';
import { walletView } from '../../../../engine/economy/view';
import { teachFromManual, useHealingItem } from '../../../../engine/progression/items';
import { SECONDARY_CLASS_MIN_RANK } from '../../../../engine/trainers/classes';
import { trainerRank } from '../../../../engine/trainers/ledger';
import { gameAudio } from '../../../audio';
import { button, h, panel, screen, segmented, slider, tabs, toggle } from '../../kit';
import type { ScreenCtx, ScreenView } from '../host';
import { itemIconImg } from '../itemIcon';
import { difficultyLock, saveLock } from '../model';
import { st } from '../strings';
import { facts } from '../widgets';
import type { ShellEnv } from './env';
import { AUTOSAVE_SLOT, SAVE_SLOTS, type SlotSummary, writeGame } from './saves';

// ---- Pause --------------------------------------------------------------------------------

export function pauseScreen(env: ShellEnv) {
  return (ctx: ScreenCtx): ScreenView => {
    const { host } = ctx;
    const item = (label: string, onPress: () => void, disabledReason: string | null = null, key = label) => {
      const b = button({ label, onPress, disabledReason, variant: 'secondary' });
      b.dataset.key = key;
      return b;
    };
    const el = screen({
      title: st('pause.title'),
      onBack: () => ctx.close(),
      body: [
        h(
          'nav',
          { class: 'kr-pause', 'aria-label': st('pause.title') },
          item(st('pause.team'), () => void host.open('team'), null, 'team'),
          item(st('pause.catalog'), () => void host.open('catalog'), null, 'catalog'),
          item(st('pause.bag'), () => void host.open('bag'), null, 'bag'),
          item(st('pause.map'), () => void host.open('map'), null, 'map'),
          item(st('pause.trainer'), () => void host.open('trainer'), null, 'trainer'),
          item(st('pause.options'), () => void host.open('options'), null, 'options'),
          item(st('pause.save'), () => void host.open('save'), null, 'save'),
          item(
            st('pause.quit'),
            () => {
              void host.confirm({ title: st('pause.quitTitle'), body: st('pause.quitBody') }).then((yes) => {
                if (yes) env.quitToTitle();
              });
            },
            null,
            'quit',
          ),
        ),
      ],
    });
    return { el, initial: el.querySelector<HTMLElement>('[data-key="team"]') ?? undefined };
  };
}

// ---- Bag ----------------------------------------------------------------------------------

/**
 * The sell price line in the Bag's detail pane (track ECON): what one sells for at a store, or
 * that it cannot be sold (key items, manuals, traversal items and shop goods).
 */
function sellNote(def: ItemDef): HTMLElement {
  const each = sellValue(def);
  return h(
    'p',
    { class: 'kr-list__meta kr-bag__sell', dataset: { sell: String(each) } },
    each > 0 ? st('bag.sellsFor', { n: each }) : st('bag.notSold'),
  );
}

export const POCKETS = ['orbs', 'recovery', 'held', 'catalysts', 'manuals', 'finds', 'key'] as const;
export type Pocket = (typeof POCKETS)[number];

/** The pocket of each item kind. */
export const POCKET_OF: Readonly<Record<ItemKind, Pocket>> = {
  orb: 'orbs',
  healing: 'recovery',
  held: 'held',
  catalyst: 'catalysts',
  manual: 'manuals',
  fossil: 'finds',
  mineral: 'finds',
  traversal: 'key',
  key: 'key',
} as Record<ItemKind, Pocket>;

/** The pockets as the Bag shows them: healing first (the most used), then orbs and battle items. */
const BAG_ORDER: readonly Pocket[] = ['recovery', 'orbs', 'held', 'key', 'catalysts', 'manuals', 'finds'];
const BAG_CORE: readonly Pocket[] = ['recovery', 'orbs', 'held', 'key'];

export function bagScreen(ctx: ScreenCtx): ScreenView {
  const { model, host } = ctx;
  const db = model.db;
  const inv = model.state.inventory;
  const lctx = model.libraryCtx();
  const held = Object.entries(inv)
    .filter(([, n]) => (n ?? 0) > 0)
    .map(([id, n]) => ({ def: db.items.get(id as ItemId), n: n as number }))
    .filter((x): x is { def: ItemDef; n: number } => !!x.def);
  const useReason = (def: ItemDef): string | null => {
    if (def.kind === 'healing' || def.kind === 'manual')
      return model.state.party.length ? null : st('bag.noTeam');
    if (def.kind === 'catalyst') return st('bag.catalystHint');
    if (def.kind === 'orb') return st('bag.orbHint');
    return st('bag.noUse');
  };
  const use = (def: ItemDef) => {
    const filter = (uid: KindrelUid): string | null => {
      const k = model.kindrel(uid);
      if (!k) return st('bag.noTeam');
      const r =
        def.kind === 'manual'
          ? teachFromManual(k, def.id, inv, db, lctx)
          : useHealingItem(k, def.id, inv, db, lctx);
      return r.ok ? null : r.error.text;
    };
    void host.pickKindrel({ filter, title: st('bag.useOn', { item: def.name }) }).then((uid) => {
      if (!uid) return;
      const r = model.useItemOn(uid, def.id);
      host.toast(r.ok ? st('bag.used', { item: def.name }) : r.error.text, r.ok ? 'success' : 'warn');
    });
  };
  /** The pocket's list, and a detail pane for the chosen item with its Use button (UX-W1). */
  const pocketView = (p: Pocket) => () => {
    const items = held.filter((x) => POCKET_OF[x.def.kind] === p);
    if (!items.length) return h('p', { class: 'kr-muted' }, st('bag.empty'));
    const chosenId = ctx.state[`sel-${p}`] as string | undefined;
    const chosen = items.find((x) => x.def.id === chosenId) ?? (items[0] as { def: ItemDef; n: number });
    const list = h(
      'ul',
      { class: 'kr-list kr-bag__list', dataset: { pocket: p } },
      ...items.map(({ def, n }) => {
        const pick = button({
          label: `${def.name}  ${st('bag.count', { n })}`,
          variant: def === chosen.def ? 'primary' : 'secondary',
          onPress: () => {
            ctx.state[`sel-${p}`] = def.id;
            ctx.redraw();
          },
        });
        pick.prepend(itemIconImg(def));
        pick.dataset.key = `item-${def.id}`;
        pick.setAttribute('aria-pressed', def === chosen.def ? 'true' : 'false');
        return h('li', { class: 'kr-bag__row', dataset: { item: def.id } }, pick);
      }),
    );
    const reason = useReason(chosen.def);
    const b = button({
      label: st('bag.use'),
      variant: 'primary',
      disabledReason: reason,
      onPress: () => use(chosen.def),
    });
    b.dataset.key = `use-${chosen.def.id}`;
    const detail = h(
      'div',
      { class: 'kr-bag__detail', role: 'region', 'aria-live': 'polite', dataset: { item: chosen.def.id } },
      h(
        'div',
        { class: 'kr-bag__head' },
        itemIconImg(chosen.def, true),
        h(
          'div',
          {},
          h('strong', { class: 'kr-bag__name' }, chosen.def.name),
          h('span', { class: 'kr-list__meta' }, st('bag.count', { n: chosen.n })),
        ),
      ),
      h('p', { class: 'kr-bag__desc' }, chosen.def.description),
      sellNote(chosen.def),
      b,
      reason ? h('p', { class: 'kr-muted' }, reason) : null,
    );
    return h('div', { class: 'kr-bag' }, list, detail);
  };
  // Healing, orbs, battle items and key items always show; the rest only when they hold items.
  const shown = BAG_ORDER.filter(
    (p) => BAG_CORE.includes(p) || held.some((x) => POCKET_OF[x.def.kind] === p),
  );
  const wallet = walletView(ctx.model.state.wallet);
  const money = h(
    'div',
    { class: 'kr-money', dataset: { slot: 'money' }, role: 'note' },
    h('strong', {}, st('bag.money')),
    h(
      'span',
      { class: 'kr-money__amount', dataset: { marks: String(wallet.marks) } },
      st('economy.amount', { count: wallet.marks }),
    ),
  );
  const el = screen({
    title: st('bag.title'),
    onBack: () => ctx.close(),
    body: [
      money,
      tabs({
        label: st('bag.pockets'),
        value: (ctx.state.pocket as string) ?? 'recovery',
        onChange: (id) => {
          const was = ctx.state.pocket ?? 'recovery';
          ctx.state.pocket = id;
          // Redraw so a pocket switched with Q/E from the list puts the focus on its first item
          // (the old item left the page); on the tab bar the focus stays on the bar.
          if (id !== was) queueMicrotask(() => ctx.redraw());
        },
        tabs: shown.map((p) => ({ id: p, label: st(`bag.pocket.${p}`), render: pocketView(p) })),
      }),
    ],
  });
  el.classList.add('kr-screen--rpg', 'kr-screen--bag');
  // Keyboard and gamepad start on the chosen item (FIX-MENUS: focus started on Back, then the tab
  // bar, and players could not tell how to reach the list); Q/E still switch pockets.
  const bar = el.querySelector<HTMLElement>('[role="tablist"]');
  if (bar) bar.dataset.key = 'pockets';
  const initial =
    el.querySelector<HTMLElement>('.kr-bag__list [aria-pressed="true"]') ??
    el.querySelector<HTMLElement>('[role="tablist"]') ??
    undefined;
  return initial ? { el, initial } : { el };
}

// ---- Options ------------------------------------------------------------------------------

/** Mute (track A1): kept with the audio levels, not in Settings. */
function muteToggle(): HTMLElement {
  const el = toggle({
    label: st('options.mute'),
    value: gameAudio().getLevels().muted,
    onChange: (v) => gameAudio().setLevels({ muted: v }),
  });
  el.dataset.setting = 'muted';
  return el;
}

export function optionsScreen(ctx: ScreenCtx): ScreenView {
  const { model, host, kit } = ctx;
  const s = model.state.settings;
  const set = (patch: Partial<Settings>) => {
    const r = model.setSettings(patch);
    if (!r.ok) host.toast(r.error.text, 'warn');
    kit.setLook({
      textScale: model.state.settings.textScale,
      highContrast: model.state.settings.highContrast,
      motion: model.state.settings.motion,
    });
  };
  const diffLock = difficultyLock(model.state.ctx);
  const seg = <V extends string | number>(
    label: string,
    value: V,
    opts: [V, string][],
    key: keyof Settings,
  ) => {
    const el = segmented<V>({
      label,
      options: opts.map(([v, l]) => ({ value: v, label: l })),
      value,
      onChange: (v) => set({ [key]: v } as Partial<Settings>),
    });
    el.dataset.setting = key;
    return el;
  };
  const diff = segmented({
    label: st('options.difficulty'),
    options: DIFFICULTIES.map((d) => ({ value: d, label: st(`difficulty.${d}`) })),
    value: s.difficulty,
    disabledReason: diffLock?.text ?? null,
    onChange: (v) => set({ difficulty: v }),
  });
  diff.dataset.setting = 'difficulty';
  // Battle speed is stored as a number or 'skip'.
  const battleSpeed = segmented<string>({
    label: st('options.battleSpeed'),
    options: [
      { value: '1', label: st('options.speed', { n: 1 }) },
      { value: '2', label: st('options.speed', { n: 2 }) },
      { value: 'skip', label: st('options.skip') },
    ],
    value: String(s.battleSpeed),
    onChange: (v) => set({ battleSpeed: v === 'skip' ? 'skip' : (Number(v) as 1 | 2) }),
  });
  battleSpeed.dataset.setting = 'battleSpeed';
  const tog = (label: string, key: keyof Settings) => {
    const el = toggle({
      label,
      value: s[key] as boolean,
      onChange: (v) => set({ [key]: v } as Partial<Settings>),
    });
    el.dataset.setting = key;
    return el;
  };
  const vol = (label: string, key: 'music' | 'sfx') => {
    const el = slider({
      label,
      min: 0,
      max: 100,
      step: 5,
      value: s[key],
      format: (v) => st('options.percent', { n: v }),
      onChange: (v) => {
        set({ [key]: v });
        gameAudio().setLevels({ [key]: v });
      },
    });
    el.dataset.setting = key;
    return el;
  };
  const el = screen({
    title: st('options.title'),
    onBack: () => ctx.close(),
    body: [
      panel({
        title: st('options.game'),
        body: [
          diff,
          seg(
            st('options.textSpeed'),
            s.textSpeed,
            [0, 1, 2, 3].map((v) => [v as Settings['textSpeed'], st(`options.textSpeed.${v as 0}`)]),
            'textSpeed',
          ),
          battleSpeed,
          seg(
            st('options.hints'),
            s.effectivenessHints,
            [
              ['always', st('options.hints.always')],
              ['learned', st('options.hints.learned')],
              ['off', st('options.hints.off')],
            ],
            'effectivenessHints',
          ),
          tog(st('options.confirmCommit'), 'confirmCommit'),
        ],
      }),
      panel({
        title: st('options.display'),
        body: [
          seg(
            st('options.textSize'),
            s.textScale,
            [
              [1, '100%'],
              [1.25, '125%'],
              [1.5, '150%'],
            ],
            'textScale',
          ),
          tog(st('options.highContrast'), 'highContrast'),
          seg(
            st('options.motion'),
            s.motion,
            [
              ['full', st('options.motion.full')],
              ['reduced', st('options.motion.reduced')],
              ['minimal', st('options.motion.minimal')],
            ],
            'motion',
          ),
          tog(st('options.shake'), 'shake'),
          tog(st('options.flashes'), 'flashes'),
        ],
      }),
      panel({
        title: st('options.sound'),
        body: [vol(st('options.music'), 'music'), vol(st('options.sfx'), 'sfx'), muteToggle()],
      }),
      panel({
        title: st('options.controls'),
        body: [
          seg(
            st('options.touchLayout'),
            s.touchLayout,
            [
              ['stick', st('options.stick')],
              ['dpad', st('options.dpad')],
            ],
            'touchLayout',
          ),
          tog(st('options.leftHanded'), 'leftHanded'),
        ],
      }),
    ],
  });
  return { el };
}

// ---- Save ---------------------------------------------------------------------------------

export function saveScreen(env: ShellEnv) {
  return (ctx: ScreenCtx): ScreenView => {
    const { model, host } = ctx;
    const lock = saveLock(model.state.ctx);
    const slots = env.slots();
    const label = (slot: number) =>
      slot === AUTOSAVE_SLOT ? st('save.autosave') : st('save.slot', { n: slot });
    const summary = (s: SlotSummary | undefined) =>
      !s || s.empty
        ? st('save.empty')
        : s.failed
          ? st('save.damaged')
          : st('save.summary', {
              name: s.name ?? '—',
              minutes: s.playMinutes ?? 0,
              crests: s.crests ?? 0,
              party: s.party ?? 0,
            });
    const doSave = async (slot: number) => {
      const game = env.saves.newGame(1);
      writeGame(env.saves, game, model.state);
      await env.saves.save(slot, game, env.now());
      await env.refreshSlots();
      host.toast(st('save.saved', { slot: label(slot) }), 'success');
      ctx.redraw();
    };
    const doExport = async (slot: number) => {
      const text = await env.saves.exportSlot(slot);
      if (text === null) return host.toast(st('save.nothing'), 'warn');
      env.download(`kindrels-slot-${slot}.kindrels.json`, text);
      host.toast(st('save.exported'), 'success');
    };
    const doImport = (slot: number) => {
      const input = h('input', { type: 'file', accept: '.json,application/json', hidden: true });
      input.addEventListener('change', async () => {
        const file = input.files?.[0];
        input.remove();
        if (!file) return;
        const r = await env.saves.importText(slot, await file.text());
        await env.refreshSlots();
        host.toast(
          r.status === 'ok' ? st('save.imported') : st('save.importFailed'),
          r.status === 'ok' ? 'success' : 'warn',
        );
        ctx.redraw();
      });
      ctx.kit.root.append(input);
      input.click();
    };
    const rows = SAVE_SLOTS.map((slot) => {
      const s = slots.find((x) => x.slot === slot);
      const filled = !!s && !s.empty && !s.failed;
      const mk = (lbl: string, key: string, reason: string | null, fn: () => void) => {
        const b = button({ label: lbl, disabledReason: reason, onPress: fn });
        b.dataset.key = `${key}-${slot}`;
        return b;
      };
      return h(
        'li',
        { class: 'kr-saveslot', dataset: { slot: String(slot), filled: filled ? '1' : '0' } },
        h('strong', {}, label(slot)),
        h('span', { class: 'kr-muted' }, summary(s)),
        h(
          'div',
          { class: 'kr-row' },
          mk(
            st('save.save'),
            'save',
            lock?.text ?? (slot === AUTOSAVE_SLOT ? st('save.autoOnly') : null),
            () => void doSave(slot),
          ),
          mk(
            st('save.load'),
            'load',
            model.state.ctx.inBattle ? st('save.loadBattle') : filled ? null : st('save.empty'),
            () => {
              void host.confirm({ title: st('save.loadTitle'), body: st('save.loadBody') }).then((yes) => {
                if (yes) void env.loadSlot(slot);
              });
            },
          ),
          mk(st('save.export'), 'export', filled ? null : st('save.empty'), () => void doExport(slot)),
          mk(st('save.import'), 'import', slot === AUTOSAVE_SLOT ? st('save.importAuto') : null, () =>
            doImport(slot),
          ),
        ),
      );
    });
    const el = screen({
      title: st('save.title'),
      onBack: () => ctx.close(),
      body: [
        lock ? h('p', { class: 'kr-lock', role: 'note' }, lock.text) : h('span', { hidden: true }),
        h('ul', { class: 'kr-list' }, ...rows),
        h('p', { class: 'kr-muted' }, st('save.exportHelp')),
      ],
    });
    return { el };
  };
}

// ---- Trainer card ---------------------------------------------------------------------------

export function trainerScreen(ctx: ScreenCtx): ScreenView {
  const { model } = ctx;
  const s = model.state;
  const db = model.db;
  const rank = trainerRank(s.trainer.ledger);
  const cls = (id: string | null) => (id ? (db.classes.get(id as never)?.name ?? id) : st('trainer.none'));
  const secondary =
    s.profile.secondaryClass !== null
      ? cls(s.profile.secondaryClass)
      : rank < SECONDARY_CLASS_MIN_RANK
        ? st('trainer.secondaryLocked', { rank: SECONDARY_CLASS_MIN_RANK })
        : st('trainer.secondaryOpen');
  const card = h(
    'div',
    { class: 'kr-trainer-card' },
    h('h2', {}, s.profile.name || st('trainer.unnamed')),
    facts([
      [st('trainer.rank'), String(rank)],
      [st('trainer.primary'), cls(s.profile.primaryClass)],
      [st('trainer.secondary'), secondary],
      [st('trainer.crests'), String(s.profile.crests)],
      [st('trainer.time'), st('trainer.minutes', { n: s.profile.playMinutes })],
      [st('trainer.difficulty'), st(`difficulty.${s.settings.difficulty}`)],
    ]),
  );
  card.querySelectorAll('dd')[1]?.setAttribute('data-class', 'primary');
  card.querySelectorAll('dd')[2]?.setAttribute('data-class', 'secondary');
  return { el: screen({ title: st('trainer.title'), onBack: () => ctx.close(), body: [card] }) };
}
