/**
 * The in-world menu (track I4, restyled in UX1): party, bag with "use", catalog, map, options
 * and save, built from the UI kit's dialog. Each entry is a tile with an icon and a one-line
 * summary; the first entry takes the focus. T20's Team and Kindrel screens are not wired in yet
 * (planning/ux1/AUDIT.md lists the hook).
 * Opened with Menu (Esc, M, Start) or the on-screen Menu button; touch players get the kit's
 * touch controls (stick, A, B, Run, Menu).
 */
import type { ItemId, KindrelUid } from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import { getInput } from '../../platform/input';
import { getViewport } from '../../platform/viewport';
import { soundPanel } from '../audio/panel';
import {
  bar,
  button,
  createKit,
  type DialogHandle,
  h,
  type Kit,
  keyHint,
  openDialog,
  segmented,
  statusChip,
  toast,
} from '../ui/kit';
import { type TouchControls, touchControls } from '../ui/kit/touch';
import { type HintPref, playPrefs, setPlayPrefs, type TextSpeedPref } from '../ui/prefs';
import { formPortrait } from '../ui/screens/art';
import { catalogScreen } from '../ui/screens/catalog/catalog';
import { catalogSource } from '../ui/screens/catalog/source';
import { openScreenOver } from '../ui/screens/catalog/standalone';
import { mapScreen } from '../ui/screens/map/map';
import { mapWorldFrom } from '../ui/screens/map/model';
import { ensureScreenStyles } from '../ui/screens/styles';
import { typeChip } from '../ui/types/chip';
import { formName } from './catalog';
import type { SliceGame } from './game';
import { MENU_ICONS, SLICE_MENU_CSS } from './menuStyles';

export interface MenuDeps {
  game: SliceGame;
  /** True while the world is busy (a dialogue, a battle, a script): no menu then. */
  busy(): boolean;
  save(): Promise<void>;
  /** Back to the title (after saving). */
  quit?(): void;
  /** The display name of an area (the Map tile's summary). */
  areaName?(id: string): string | undefined;
  /** Extra entries (track I7: the endgame hub once it is open); read each time the menu opens. */
  extras?(): readonly { label: string; id: string; onPress(): void }[];
}

export interface SliceHud {
  kit: Kit;
  /** Opens the menu (no-op while busy or already open). */
  open(): void;
  isOpen(): boolean;
  /** Shows an area's name for a moment, top left (ui-ux §3.5: the area name toast). */
  areaBanner(name: string, region?: string): void;
  /** The wild/trainer encounter flash before a battle; resolves when the screen is covered. */
  encounter(speed: number): Promise<void>;
  /** A soft glow over the screen when the party is healed. */
  healGlow(): void;
  /**
   * The current goal line under the wallet (hook for STORY1's current-goal feature): a short
   * text, or null to hide it.
   */
  setGoal(text: string | null): void;
  /** Hides the HUD buttons and touch controls (during battles). */
  setVisible(on: boolean): void;
  dispose(): void;
}

const STATUS_TEXT: Record<string, string> = {
  burn: 'burned',
  frostbite: 'frostbitten',
  poison: 'poisoned',
  venom: 'badly poisoned',
  paralysis: 'paralysed',
  sleep: 'asleep',
};

function isTouch(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
}

export function createSliceHud(deps: MenuDeps): SliceHud {
  const root = h('div', {
    class: 'kr-slice-ui',
    style: { position: 'fixed', inset: '0', 'pointer-events': 'none', 'z-index': '6' },
  });
  document.body.append(root);
  const kit = createKit(root, getInput(), getViewport());
  ensureScreenStyles(document);
  if (!document.getElementById('kr-slice-menu-css')) {
    const style = h('style', { id: 'kr-slice-menu-css' });
    style.textContent = SLICE_MENU_CSS;
    document.head.append(style);
  }
  const g = deps.game;
  let dialog: DialogHandle | null = null;
  /** The Catalog or the Map (track T26) while it is open over the world. */
  let screenOpen: 'catalog' | 'map' | null = null;

  const menuBtn = button({ label: 'Menu', variant: 'secondary', onPress: () => open() });
  menuBtn.dataset.slice = 'menu';
  menuBtn.append(h('span', { class: 'kr-slice-keyhint' }, keyHint(kit, 'menu', '')));
  const marks = h('span', { class: 'kr-slice-marks', style: { 'font-weight': '700' } });
  const bar0 = h(
    'div',
    {
      class: 'kr-slice-bar',
      style: {
        position: 'absolute',
        top: 'calc(var(--kr-safe-top, 0px) + 8px)',
        right: 'calc(var(--kr-safe-right, 0px) + 8px)',
        display: 'flex',
        gap: '8px',
        'align-items': 'center',
        'pointer-events': 'auto',
        background: 'rgba(244, 239, 230, 0.92)',
        color: '#1b1712',
        padding: '4px 8px',
        'border-radius': '8px',
      },
    },
    marks,
    menuBtn,
  );
  root.append(bar0);
  /** The current goal (STORY1 fills it through `setGoal`); hidden while empty. */
  const goal = h('div', { class: 'kr-slice-goal', role: 'status', hidden: true });
  root.append(goal);
  const refreshBar = () => {
    marks.textContent = `${g.marks()} marks`;
  };
  refreshBar();
  const tick = window.setInterval(refreshBar, 500);

  let touch: TouchControls | null = null;
  if (isTouch()) {
    // The touch controls bring their own Menu button (top right): keep only the wallet, top left.
    menuBtn.style.display = 'none';
    bar0.style.right = '';
    bar0.style.left = 'calc(var(--kr-safe-left, 0px) + 8px)';
    touch = touchControls(kit);
    root.append(touch.el);
  }

  const close = () => {
    dialog?.close();
    dialog = null;
    refreshBar();
  };

  const kindrelRow = (k: Kindrel, extra?: HTMLElement) => {
    const max = g.maxHp(k);
    const name = k.nickname ?? formName(g.db, k.formId);
    const types = g.db.forms.get(k.formId)?.types ?? [];
    const fainted = k.hp <= 0;
    const status = fainted ? 'fainted' : k.status ? (STATUS_TEXT[k.status] ?? k.status) : '';
    return h(
      'div',
      {
        class: `kr-slice-kindrel${fainted ? ' kr-slice-kindrel--fainted' : ''}`,
        dataset: { uid: k.uid },
      },
      formPortrait(k.formId, { name, types, sizeDp: 56 }),
      h(
        'div',
        { class: 'kr-slice-kindrel__body' },
        h(
          'div',
          { class: 'kr-slice-kindrel__head' },
          h('strong', { class: 'kr-slice-kindrel__name' }, name),
          h('span', { class: 'kr-slice-kindrel__lv' }, `Lv ${k.level}`),
          ...types.map((ty) => typeChip(ty)),
          k.status && !fainted ? statusChip(k.status as Parameters<typeof statusChip>[0]) : null,
          fainted ? h('span', { class: 'kr-chip kr-slice-fainted' }, 'Fainted') : null,
        ),
        h(
          'div',
          { class: 'kr-slice-kindrel__hp' },
          bar({ kind: 'hp', value: Math.max(0, k.hp), max }),
          h(
            'span',
            { class: 'kr-slice-kindrel__hpnum' },
            `${Math.max(0, k.hp)}/${max} HP${status ? ` · ${status}` : ''}`,
          ),
        ),
        extra ?? null,
      ),
    );
  };

  const show = (title: string, body: Node, back: (() => void) | null, initial?: HTMLElement | null) => {
    dialog?.close();
    dialog = openDialog(kit, {
      title,
      body,
      actions: back ? [{ label: 'Back', onPress: back }] : [{ label: 'Close', onPress: close }],
      onCancel: back ?? close,
      ...(initial ? { initial } : {}),
    });
    dialog.el.classList.add('kr-slice-dialog');
  };

  const partyView = () => {
    const party = g.party();
    const stored = g.stored().length;
    show(
      'Party',
      h(
        'div',
        { class: 'kr-slice-list' },
        ...party.map((k) => kindrelRow(k)),
        stored ? h('p', { class: 'kr-slice-note' }, `${stored} more in storage.`) : null,
      ),
      mainView,
    );
  };

  const useOn = (itemId: ItemId) => {
    const def = g.db.items.get(itemId);
    const rows = g.party().map((k) =>
      kindrelRow(
        k,
        button({
          label: `Use on ${k.nickname ?? formName(g.db, k.formId)}`,
          variant: 'primary',
          onPress: () => {
            const r = g.useItem(k.uid as KindrelUid, itemId);
            if (r.ok) toast(kit, `Used ${def?.name ?? itemId}.`, 'success');
            else toast(kit, r.reason, 'warn');
            if ((g.items()[itemId] ?? 0) > 0) useOn(itemId);
            else bagView();
          },
        }),
      ),
    );
    show(
      def?.name ?? itemId,
      h(
        'div',
        { class: 'kr-slice-list' },
        h('p', { class: 'kr-slice-note' }, def?.description ?? ''),
        ...rows,
      ),
      bagView,
    );
  };

  const bagView = () => {
    const entries = (Object.entries(g.items()) as [ItemId, number][]).filter(([, n]) => n > 0);
    const rows = entries.map(([id, n]) => {
      const def = g.db.items.get(id);
      const healing = def?.kind === 'healing' && def.effects.some((e) => e.kind !== 'restoreStamina');
      return h(
        'div',
        { class: 'kr-slice-item', dataset: { item: id } },
        h(
          'div',
          { class: 'kr-slice-item__text' },
          h(
            'div',
            { class: 'kr-slice-item__head' },
            h('strong', {}, def?.name ?? id),
            h('span', { class: 'kr-slice-item__count' }, `×${n}`),
          ),
          def?.description ? h('span', { class: 'kr-slice-item__desc' }, def.description) : null,
        ),
        healing ? button({ label: 'Use', variant: 'primary', onPress: () => useOn(id) }) : null,
      );
    });
    show(
      'Bag',
      h(
        'div',
        { class: 'kr-slice-list' },
        h('p', { class: 'kr-slice-wallet' }, `Wallet: ${g.marks()} marks`),
        ...(rows.length ? rows : [h('p', {}, 'Empty.')]),
      ),
      mainView,
    );
  };

  /** Hints, text speed and sound (UX1); the choices are kept per browser (../ui/prefs). */
  const optionsView = () => {
    const p = playPrefs();
    const hints = segmented<HintPref>({
      label: 'Type hints on moves',
      value: p.hints,
      options: [
        { value: 'always', label: 'Always' },
        { value: 'learned', label: 'Once seen' },
        { value: 'off', label: 'Never' },
      ],
      onChange: (v) => setPlayPrefs({ hints: v }),
    });
    hints.dataset.setting = 'hints';
    const speed = segmented<TextSpeedPref>({
      label: 'Text speed',
      value: p.textSpeed,
      options: [
        { value: 0, label: 'Slow' },
        { value: 1, label: 'Normal' },
        { value: 2, label: 'Fast' },
        { value: 3, label: 'Instant' },
      ],
      onChange: (v) => setPlayPrefs({ textSpeed: v }),
    });
    speed.dataset.setting = 'textSpeed';
    show(
      'Options',
      h(
        'div',
        { class: 'kr-slice-list' },
        hints,
        h(
          'p',
          { class: 'kr-slice-note' },
          '“Once seen” shows ▲ Strong or ▼ Weak after you have seen that matchup.',
        ),
        speed,
        soundPanel(),
      ),
      mainView,
    );
  };

  /** Opens the Catalog or the Map (track T26) over the world; Back returns to this menu. */
  const openScreen = (id: 'catalog' | 'map') => {
    dialog?.close();
    dialog = null;
    screenOpen = id;
    bar0.style.visibility = 'hidden';
    if (touch) touch.el.style.visibility = 'hidden';
    const world = g.world.get();
    const factory =
      id === 'catalog'
        ? catalogScreen({ source: () => catalogSource(g.db, [...g.party(), ...g.stored()]) })
        : mapScreen({ world: () => mapWorldFrom(g.world.get()) });
    void openScreenOver(kit, { db: g.db, id, factory, regionId: world.activeRegion ?? 'hub' }).then(() => {
      screenOpen = null;
      bar0.style.visibility = '';
      if (touch) touch.el.style.visibility = '';
      mainView();
    });
  };

  /** A menu tile: icon, label and a one-line summary; `id` is its `data-slice`. */
  const tile = (id: string, label: string, sub: string, icon: string, onPress: () => void) => {
    const b = button({ label, icon, onPress });
    b.classList.add('kr-slice-tile');
    b.dataset.slice = id;
    b.append(h('span', { class: 'kr-slice-tile__sub' }, sub));
    return b;
  };

  function mainView() {
    const party = g.party();
    const items = Object.values(g.items()).reduce<number>((a, n) => a + (n ?? 0), 0);
    const hurt = party.filter((k) => k.hp < g.maxHp(k)).length;
    const area = g.world.get().position.areaId;
    const tiles = [
      tile(
        'party',
        'Party',
        `${party.length} Kindrel${party.length === 1 ? '' : 's'}${hurt ? ` · ${hurt} hurt` : ''}`,
        MENU_ICONS.party,
        partyView,
      ),
      tile('bag', 'Bag', `${items} item${items === 1 ? '' : 's'}`, MENU_ICONS.bag, bagView),
      tile('catalog', 'Catalog', 'Every Kindrel you have met', MENU_ICONS.catalog, () =>
        openScreen('catalog'),
      ),
      tile('map', 'Map', mapAreaName(area), MENU_ICONS.map, () => openScreen('map')),
      tile('options', 'Options', 'Hints, text speed, sound', MENU_ICONS.options, optionsView),
      ...(deps.extras?.() ?? []).map((x) =>
        tile(x.id, x.label, 'Open', MENU_ICONS.star, () => {
          close();
          x.onPress();
        }),
      ),
      tile('save', 'Save', 'Keep your progress', MENU_ICONS.save, () => {
        void deps.save().then(
          () => toast(kit, 'Saved.', 'success'),
          (e) => toast(kit, `Could not save: ${String((e as Error).message ?? e)}`, 'warn'),
        );
      }),
    ];
    const quit = deps.quit
      ? button({
          label: 'Save and quit to title',
          variant: 'ghost',
          onPress: () => {
            void deps.save().then(() => {
              close();
              deps.quit?.();
            });
          },
        })
      : null;
    if (quit) quit.dataset.slice = 'save-and-quit';
    const strip = h(
      'div',
      { class: 'kr-slice-strip' },
      h(
        'div',
        { class: 'kr-slice-strip__party' },
        ...party.map((k) => {
          const name = k.nickname ?? formName(g.db, k.formId);
          return formPortrait(k.formId, { name, types: g.db.forms.get(k.formId)?.types ?? [], sizeDp: 40 });
        }),
      ),
      h('span', { class: 'kr-slice-strip__marks' }, `${g.marks()} marks`),
    );
    show(
      'Menu',
      h('div', { class: 'kr-slice-menu' }, strip, h('div', { class: 'kr-slice-tiles' }, ...tiles), quit),
      null,
      tiles[0],
    );
  }

  /** The current area's name for the Map tile (its id, tidied, when the name is not known). */
  function mapAreaName(id: string): string {
    return deps.areaName?.(id) ?? id.replace(/-/g, ' ');
  }

  function open() {
    if (dialog || screenOpen || deps.busy()) return;
    mainView();
  }

  const offMenu = getInput().onPress('menu', () => open());

  return {
    kit,
    open,
    isOpen: () => dialog !== null || screenOpen !== null,
    encounter(speed) {
      if (speed <= 0) return Promise.resolve();
      const reduced =
        kit.look().motion !== 'full' || matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const el = h('div', { class: `kr-encounter${reduced ? ' kr-encounter--reduced' : ''}` });
      root.append(el);
      const cover = (reduced ? 220 : 620) / speed;
      // Uncover once the battle has had time to draw under it, then remove.
      window.setTimeout(() => el.classList.add('kr-encounter--out'), cover + 250 / speed);
      window.setTimeout(() => el.remove(), cover + 700 / speed);
      return new Promise((r) => window.setTimeout(r, cover));
    },
    healGlow() {
      const el = h('div', { class: 'kr-heal-glow' });
      root.append(el);
      window.setTimeout(() => el.remove(), 1300);
      toast(kit, 'Your Kindrels are fully healed.', 'success');
    },
    setGoal(text) {
      goal.textContent = text ?? '';
      goal.hidden = !text;
    },
    areaBanner(name, region) {
      for (const old of root.querySelectorAll('.kr-area-banner')) old.remove();
      const el = h(
        'div',
        { class: 'kr-area-banner', role: 'status' },
        region ? h('div', { class: 'kr-area-banner__region' }, region) : null,
        h('div', { class: 'kr-area-banner__name' }, name),
      );
      kit.root.append(el);
      window.setTimeout(() => el.remove(), 2700);
    },
    setVisible(on) {
      bar0.style.display = on ? 'flex' : 'none';
      if (touch) touch.el.style.display = on ? '' : 'none';
    },
    dispose() {
      offMenu();
      window.clearInterval(tick);
      close();
      touch?.dispose();
      kit.dispose();
      root.remove();
    },
  };
}
