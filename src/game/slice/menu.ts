/**
 * The slice's minimal in-world menu (track I4): party, bag with "use", wallet and save. PLAIN
 * PLACEHOLDER built from the UI kit's dialog; T20 owns the real screens and replaces this.
 * Opened with Menu (Esc, M, Start) or the on-screen Menu button; touch players get the kit's
 * touch controls (stick, A, B, Run, Menu).
 */
import type { ItemId, KindrelUid } from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import { getInput } from '../../platform/input';
import { getViewport } from '../../platform/viewport';
import { soundPanel } from '../audio/panel';
import { bar, button, createKit, type DialogHandle, h, type Kit, openDialog, toast } from '../ui/kit';
import { type TouchControls, touchControls } from '../ui/kit/touch';
import { catalogScreen } from '../ui/screens/catalog/catalog';
import { catalogSource } from '../ui/screens/catalog/source';
import { openScreenOver } from '../ui/screens/catalog/standalone';
import { mapScreen } from '../ui/screens/map/map';
import { mapWorldFrom } from '../ui/screens/map/model';
import { formName } from './catalog';
import type { SliceGame } from './game';
import { createGuide, type GoalView, type Guide } from './guide';

export interface MenuDeps {
  game: SliceGame;
  /** True while the world is busy (a dialogue, a battle, a script): no menu then. */
  busy(): boolean;
  save(): Promise<void>;
  /** Back to the title (after saving). */
  quit?(): void;
  /** Extra entries (track I7: the endgame hub once it is open); read each time the menu opens. */
  extras?(): readonly { label: string; id: string; onPress(): void }[];
  /** The current goal (track STORY1), read every half second and when the menu opens. */
  goal?(): GoalView | null;
}

export interface SliceHud {
  kit: Kit;
  /** Opens the menu (no-op while busy or already open). */
  open(): void;
  isOpen(): boolean;
  /** Hides the HUD buttons and touch controls (during battles). */
  setVisible(on: boolean): void;
  /** The goal pill, the area banner and the control hints (track STORY1). */
  guide: Guide;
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
  const g = deps.game;
  let dialog: DialogHandle | null = null;
  /** The Catalog or the Map (track T26) while it is open over the world. */
  let screenOpen: 'catalog' | 'map' | null = null;

  const menuBtn = button({ label: 'Menu', variant: 'secondary', onPress: () => open() });
  menuBtn.dataset.slice = 'menu';
  const marks = h('span', { class: 'kr-slice-marks', style: { 'font-weight': '600' } });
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
  const touchUi = isTouch();
  // On touch the wallet sits top left, so the goal pill goes below it.
  const guide = createGuide(kit, {
    top: touchUi ? 'calc(var(--kr-safe-top, 0px) + 56px)' : 'calc(var(--kr-safe-top, 0px) + 8px)',
  });
  root.append(guide.el);
  let goalSeen = false;
  const refreshBar = () => {
    marks.textContent = `${g.marks()} marks`;
    if (deps.goal) {
      guide.setGoal(deps.goal(), goalSeen);
      goalSeen = true;
    }
  };
  refreshBar();
  const tick = window.setInterval(refreshBar, 500);

  let touch: TouchControls | null = null;
  if (touchUi) {
    // The touch controls bring their own Menu button (top right): keep only the wallet, top left.
    menuBtn.style.display = 'none';
    bar0.style.right = '';
    bar0.style.left = 'calc(var(--kr-safe-left, 0px) + 8px)';
    touch = touchControls(kit);
    root.append(touch.el);
  }
  // While a dialogue box is open, the stick's touch area (the whole lower band) lets taps
  // through to the box's answers (track STORY1: phone players could not tap a choice).
  const stickOff = () => {
    const stick = touch?.el.querySelector<HTMLElement>('.kr-touch__move');
    if (stick) stick.style.pointerEvents = document.querySelector('.kr-textbox') ? 'none' : '';
  };
  const boxWatch = touch ? new MutationObserver(stickOff) : null;
  boxWatch?.observe(document.body, { childList: true, subtree: true });

  const close = () => {
    dialog?.close();
    dialog = null;
    refreshBar();
  };

  const kindrelRow = (k: Kindrel, extra?: HTMLElement) => {
    const max = g.maxHp(k);
    const status = k.hp <= 0 ? 'fainted' : k.status ? (STATUS_TEXT[k.status] ?? k.status) : '';
    return h(
      'div',
      {
        class: 'kr-slice-kindrel',
        dataset: { uid: k.uid },
        style: {
          display: 'grid',
          gap: '4px',
          padding: '6px 0',
          'border-bottom': '1px solid rgba(0,0,0,0.12)',
        },
      },
      h(
        'div',
        { style: { display: 'flex', 'justify-content': 'space-between', gap: '8px' } },
        h('strong', {}, `${k.nickname ?? formName(g.db, k.formId)}  Lv ${k.level}`),
        h('span', {}, `${Math.max(0, k.hp)}/${max} HP${status ? ` · ${status}` : ''}`),
      ),
      bar({ kind: 'hp', value: Math.max(0, k.hp), max }),
      extra ?? null,
    );
  };

  const show = (title: string, body: Node, back: (() => void) | null) => {
    dialog?.close();
    dialog = openDialog(kit, {
      title,
      body,
      actions: back ? [{ label: 'Back', onPress: back }] : [{ label: 'Close', onPress: close }],
      onCancel: back ?? close,
    });
  };

  const partyView = () => {
    const party = g.party();
    const stored = g.stored().length;
    show(
      'Party',
      h(
        'div',
        {},
        ...party.map((k) => kindrelRow(k)),
        stored ? h('p', {}, `${stored} more in storage.`) : null,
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
    show(def?.name ?? itemId, h('div', {}, h('p', {}, def?.description ?? ''), ...rows), bagView);
  };

  const bagView = () => {
    const entries = (Object.entries(g.items()) as [ItemId, number][]).filter(([, n]) => n > 0);
    const rows = entries.map(([id, n]) => {
      const def = g.db.items.get(id);
      const healing = def?.kind === 'healing' && def.effects.some((e) => e.kind !== 'restoreStamina');
      return h(
        'div',
        {
          class: 'kr-slice-item',
          dataset: { item: id },
          style: {
            display: 'flex',
            'justify-content': 'space-between',
            'align-items': 'center',
            gap: '8px',
            padding: '4px 0',
          },
        },
        h('span', {}, `${def?.name ?? id} ×${n}`),
        healing ? button({ label: 'Use', onPress: () => useOn(id) }) : null,
      );
    });
    show(
      'Bag',
      h(
        'div',
        {},
        h('p', {}, `Wallet: ${g.marks()} marks`),
        ...(rows.length ? rows : [h('p', {}, 'Empty.')]),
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
    guide.el.style.visibility = 'hidden';
    if (touch) touch.el.style.visibility = 'hidden';
    const world = g.world.get();
    const factory =
      id === 'catalog'
        ? catalogScreen({ source: () => catalogSource(g.db, [...g.party(), ...g.stored()]) })
        : mapScreen({ world: () => mapWorldFrom(g.world.get()) });
    void openScreenOver(kit, { db: g.db, id, factory, regionId: world.activeRegion ?? 'hub' }).then(() => {
      screenOpen = null;
      bar0.style.visibility = '';
      guide.el.style.visibility = '';
      if (touch) touch.el.style.visibility = '';
      mainView();
    });
  };

  function mainView() {
    const actions = [
      button({ label: 'Party', variant: 'primary', onPress: partyView }),
      button({ label: 'Bag', onPress: bagView }),
      button({ label: 'Catalog', onPress: () => openScreen('catalog') }),
      button({ label: 'Map', onPress: () => openScreen('map') }),
      button({ label: 'Sound', onPress: () => show('Sound', soundPanel(), mainView) }),
      ...(deps.extras?.() ?? []).map((x) => {
        const b = button({
          label: x.label,
          onPress: () => {
            close();
            x.onPress();
          },
        });
        b.dataset.slice = x.id;
        return b;
      }),
      button({
        label: 'Save',
        onPress: () => {
          void deps.save().then(
            () => toast(kit, 'Saved.', 'success'),
            (e) => toast(kit, `Could not save: ${String((e as Error).message ?? e)}`, 'warn'),
          );
        },
      }),
      deps.quit
        ? button({
            label: 'Save and quit',
            variant: 'ghost',
            onPress: () => {
              void deps.save().then(() => {
                close();
                deps.quit?.();
              });
            },
          })
        : null,
    ];
    for (const a of actions) if (a) a.dataset.slice = a.textContent?.toLowerCase().replace(/\s+/g, '-') ?? '';
    const goal = deps.goal?.() ?? null;
    show(
      'Menu',
      h(
        'div',
        { style: { display: 'grid', gap: '8px' } },
        goal
          ? h(
              'div',
              {
                class: 'kr-slice-goal',
                dataset: { slice: 'goal' },
                style: {
                  padding: '6px 8px',
                  border: '2px solid #c9a24a',
                  'border-radius': '8px',
                  background: 'rgba(201, 162, 74, 0.12)',
                },
              },
              h('strong', {}, 'Next: '),
              h('span', {}, goal.text),
              goal.detail ? h('div', { style: { 'font-size': '0.9em', opacity: '0.8' } }, goal.detail) : null,
            )
          : null,
        h('p', {}, `${g.party().length} Kindrel${g.party().length === 1 ? '' : 's'} · ${g.marks()} marks`),
        ...actions.filter((a): a is HTMLButtonElement => a !== null),
      ),
      null,
    );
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
    guide,
    setVisible(on) {
      bar0.style.display = on ? 'flex' : 'none';
      guide.setVisible(on);
      if (touch) touch.el.style.display = on ? '' : 'none';
    },
    dispose() {
      offMenu();
      window.clearInterval(tick);
      close();
      boxWatch?.disconnect();
      touch?.dispose();
      guide.dispose();
      kit.dispose();
      root.remove();
    },
  };
}
