/**
 * The in-world menu (track I4, restyled in UX1): party, bag with "use", catalog, map, options
 * and save, built from the UI kit's dialog. Each entry is a tile with an icon and a one-line
 * summary; the first entry takes the focus. T20's Team and Kindrel screens are not wired in yet
 * (planning/ux1/AUDIT.md lists the hook).
 * Opened with Menu (Esc, M, Start) or the on-screen Menu button; touch players get the kit's
 * touch controls (stick, A, B, Run, Menu).
 */
import { completedRegionCount } from '../../contracts/bands';
import { type ItemId, type KindrelUid, TYPE_IDS, type TypeId } from '../../contracts/ids';
import { type Kindrel, LEVEL_CAP } from '../../contracts/kindrel';
import { effectiveness } from '../../engine/battle/types';
import { xpToNext } from '../../engine/progression/xp/xp';
import { getInput } from '../../platform/input';
import { getViewport } from '../../platform/viewport';
import { soundPanel } from '../audio/panel';
import { crestsOf } from '../campaign/halls';
import { regionName } from '../campaign/play';
import { regionPack } from '../campaign/regions';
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
import { TYPE_STYLES } from '../ui/types/typeStyle';
import { formName } from './catalog';
import type { SliceGame } from './game';
import { createGuide, type GoalView, type Guide, isTouch as touchInUse } from './guide';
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
  /** The current goal (track STORY1), read every half second and when the menu opens. */
  goal?(): GoalView | null;
  /**
   * The area the player stands in now (track FIX3a). The saved position lags behind an arrival
   * scene, so the Map's "You are here" read the campus after the player had arrived in a region.
   */
  here?(): string | undefined;
  /**
   * Fast travel from the Map (track UX-W3): whether the player may go to a town now (with a
   * line saying why not), and the move itself, run after the Map and the menu have closed.
   */
  fastTravel?: {
    check(town: string): { ok: true } | { ok: false; reason: string | null };
    go(town: string): void;
  };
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
  const touchUi = isTouch();
  // On touch the wallet sits top left, so the goal pill goes below it.
  const guide = createGuide(kit, {
    top: touchUi ? 'calc(var(--kr-safe-top, 0px) + 56px)' : 'calc(var(--kr-safe-top, 0px) + 8px)',
  });
  root.append(guide.el);
  let goalSeen = false;
  /** The current goal text for the player card (from STORY1's goal source). */
  let goalText: string | null = null;
  const refreshBar = () => {
    marks.textContent = `${g.marks()} marks`;
    if (deps.goal) {
      const gv = deps.goal();
      guide.setGoal(gv, goalSeen);
      goalText = gv?.text ?? null;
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

  /** XP into the level as a 0–1 fraction (1 at the level cap). */
  const xpShare = (k: Kindrel) => (k.level >= LEVEL_CAP ? 1 : k.xpInLevel / Math.max(1, xpToNext(k.level)));

  /** The equipped moves as small type-coloured chips (moves at a glance, UX1). */
  const moveChips = (k: Kindrel) =>
    h(
      'div',
      { class: 'kr-slice-moves' },
      ...k.loadout.moves
        .filter((m): m is NonNullable<typeof m> => m !== null)
        .map((id) => {
          const m = g.db.moves.get(id);
          const el = h('span', { class: 'kr-slice-move' }, m?.name ?? id);
          if (m) el.style.setProperty('--kb-type', TYPE_STYLES[m.type].color);
          return el;
        }),
    );

  /**
   * The party (UX1, from the blind playtest): each row shows its slot number (two Kindrels of
   * one kind are told apart), XP and equipped moves, opens the Kindrel's details, and moves up
   * or down the order (the first Kindrel leads in battle).
   */
  const partyView = (focusUid?: string) => {
    const party = g.party();
    const stored = g.stored().length;
    let initial: HTMLElement | null = null;
    const rows = party.map((k, i) => {
      const name = k.nickname ?? formName(g.db, k.formId);
      const details = button({ label: 'Details', variant: 'primary', onPress: () => kindrelView(k.uid) });
      details.dataset.slice = `details-${i}`;
      const swap = (j: number) => {
        const next = [...party];
        [next[i], next[j]] = [next[j] as Kindrel, next[i] as Kindrel];
        g.setParty(next);
        partyView(k.uid);
      };
      const up = button({
        label: 'Move up',
        onPress: () => swap(i - 1),
        disabledReason: i === 0 ? 'Already first' : null,
      });
      const down = button({
        label: 'Move down',
        onPress: () => swap(i + 1),
        disabledReason: i === party.length - 1 ? 'Already last' : null,
      });
      up.dataset.slice = `up-${i}`;
      down.dataset.slice = `down-${i}`;
      if (k.uid === focusUid || (!focusUid && i === 0)) initial = details;
      const extra = h(
        'div',
        { class: 'kr-slice-kindrel__more' },
        h(
          'div',
          { class: 'kr-slice-kindrel__xp' },
          h('span', { class: 'kr-slice-kindrel__xplabel' }, 'XP'),
          bar({ kind: 'xp', value: Math.round(xpShare(k) * 100), max: 100 }),
        ),
        moveChips(k),
        h(
          'div',
          { class: 'kr-slice-kindrel__actions' },
          h('span', { class: 'kr-slice-kindrel__slot' }, i === 0 ? `Slot 1 · leads` : `Slot ${i + 1}`),
          details,
          up,
          down,
        ),
      );
      const row = kindrelRow(k, extra);
      row.setAttribute('aria-label', `Slot ${i + 1}: ${name}, level ${k.level}`);
      // A tap anywhere on the portrait or name opens the details too.
      row.querySelector('.kr-portrait')?.addEventListener('click', () => kindrelView(k.uid));
      row.querySelector('.kr-slice-kindrel__name')?.addEventListener('click', () => kindrelView(k.uid));
      return row;
    });
    show(
      'Party',
      h(
        'div',
        { class: 'kr-slice-list' },
        party.length
          ? h('p', { class: 'kr-slice-note' }, 'The Kindrel in slot 1 leads in battle.')
          : h('p', { class: 'kr-slice-empty' }, 'No Kindrels yet. Your first partner will join you soon.'),
        ...rows,
        stored ? h('p', { class: 'kr-slice-note' }, `${stored} more in storage.`) : null,
      ),
      mainView,
      initial,
    );
  };

  /** One Kindrel's details: portrait, types, HP, XP, capture and every equipped move explained. */
  const kindrelView = (uid: string) => {
    const k = g.party().find((x) => x.uid === uid);
    if (!k) return partyView();
    const name = k.nickname ?? formName(g.db, k.formId);
    const form = g.db.forms.get(k.formId);
    const types = form?.types ?? [];
    const max = g.maxHp(k);
    const next = k.level >= LEVEL_CAP ? null : xpToNext(k.level);
    const moves = k.loadout.moves
      .filter((m): m is NonNullable<typeof m> => m !== null)
      .map((id) => {
        const m = g.db.moves.get(id);
        if (!m) return h('div', { class: 'kr-slice-movecard' }, id);
        const cat = m.category === 'physical' ? 'Physical' : m.category === 'special' ? 'Special' : 'Status';
        const acc = m.accuracy === null ? 'never misses' : `Accuracy ${m.accuracy}%`;
        const card = h(
          'div',
          { class: 'kr-slice-movecard' },
          h(
            'div',
            { class: 'kr-slice-movecard__head' },
            h('strong', {}, m.name),
            typeChip(m.type),
            h(
              'span',
              { class: 'kr-slice-note' },
              m.power ? `${cat} · Power ${m.power} · ${acc}` : `${cat} · ${acc}`,
            ),
          ),
          m.description ? h('p', { class: 'kr-slice-note' }, m.description) : null,
        );
        card.style.setProperty('--kb-type', TYPE_STYLES[m.type].color);
        return card;
      });
    const caught = k.capture;
    show(
      name,
      h(
        'div',
        { class: 'kr-slice-list kr-slice-detail' },
        h(
          'div',
          { class: 'kr-slice-detail__top' },
          formPortrait(k.formId, { name, types, sizeDp: 120 }),
          h(
            'div',
            { class: 'kr-slice-kindrel__body' },
            h(
              'div',
              { class: 'kr-slice-kindrel__head' },
              h('span', { class: 'kr-slice-kindrel__lv' }, `Lv ${k.level}`),
              ...types.map((ty) => typeChip(ty, { size: 'full' })),
              k.status && k.hp > 0 ? statusChip(k.status as Parameters<typeof statusChip>[0]) : null,
            ),
            h(
              'div',
              { class: 'kr-slice-kindrel__hp' },
              bar({ kind: 'hp', value: Math.max(0, k.hp), max }),
              h('span', { class: 'kr-slice-kindrel__hpnum' }, `${Math.max(0, k.hp)}/${max} HP`),
            ),
            h(
              'div',
              { class: 'kr-slice-kindrel__hp' },
              bar({ kind: 'xp', value: next ? k.xpInLevel : 1, max: next ?? 1 }),
              h(
                'span',
                { class: 'kr-slice-kindrel__hpnum' },
                next ? `${k.xpInLevel}/${next} XP to Lv ${k.level + 1}` : 'Top level',
              ),
            ),
            h(
              'p',
              { class: 'kr-slice-note' },
              `${caught.method === 'starter' ? 'Your first partner' : 'Caught'} in ${regionName(caught.regionId)} at Lv ${caught.level}.`,
            ),
          ),
        ),
        h('h3', { class: 'kr-slice-detail__h' }, 'Moves'),
        ...(moves.length ? moves : [h('p', { class: 'kr-slice-note' }, 'No moves equipped.')]),
      ),
      () => partyView(uid),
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

  /** The Map's world, with the player's live area as "You are here" (FIX3a). */
  const liveMapWorld = () => {
    const w = mapWorldFrom(g.world.get());
    const here = deps.here?.();
    if (!here) return w;
    return { ...w, areaId: here, visited: w.visited.includes(here) ? w.visited : [...w.visited, here] };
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
    /** The town the Map's "Travel here?" chose, travelled to once the Map has closed. */
    let travelTo: string | null = null;
    const ft = deps.fastTravel;
    const factory =
      id === 'catalog'
        ? catalogScreen({ source: () => catalogSource(g.db, [...g.party(), ...g.stored()]) })
        : mapScreen({
            world: () => liveMapWorld(),
            ...(ft
              ? {
                  travel: {
                    check: (town) => ft.check(town),
                    go: (town) => {
                      travelTo = town;
                    },
                  },
                }
              : {}),
          });
    // The Map opens straight on the expedition's region graph (UX1: from the hub it opened on the
    // region list, and the playtester found the graph last).
    const params = id === 'map' && world.activeRegion ? { regionId: world.activeRegion } : undefined;
    void openScreenOver(kit, {
      db: g.db,
      id,
      factory,
      regionId: world.activeRegion ?? 'hub',
      ...(params ? { params } : {}),
    }).then(() => {
      screenOpen = null;
      bar0.style.visibility = '';
      guide.el.style.visibility = '';
      if (touch) touch.el.style.visibility = '';
      if (travelTo && ft) {
        close();
        ft.go(travelTo);
      } else mainView();
    });
  };

  /** A menu tile: icon, label and a one-line summary; `id` is its `data-slice`. */
  /** A menu tile: icon, label and a one-line summary; `id` is its `data-slice`; `tone` its colour. */
  const tile = (id: string, label: string, sub: string, icon: string, tone: string, onPress: () => void) => {
    const b = button({ label, icon, onPress });
    b.classList.add('kr-slice-tile');
    b.style.setProperty('--tile', tone);
    b.dataset.slice = id;
    b.append(h('span', { class: 'kr-slice-tile__sub' }, sub));
    return b;
  };

  /** The type chart (UX1): attack types down the side, defending types across, as symbols. */
  const typeChartView = () => {
    const types = TYPE_IDS;
    const cell = (atk: TypeId, def: TypeId) => {
      const m = effectiveness(g.db.typeChart, atk, [def]);
      const [sym, cls, label] =
        m === 0
          ? ['✕', 'none', 'no effect']
          : m > 1
            ? ['▲', 'strong', 'strong']
            : m < 1
              ? ['▼', 'weak', 'weak']
              : ['', 'even', 'even'];
      return h(
        'td',
        { class: `kr-chart__cell kr-chart__cell--${cls}`, title: `${atk} → ${def}: ${label}` },
        sym,
      );
    };
    const head = h(
      'tr',
      {},
      h('th', { class: 'kr-chart__corner' }, 'Attack ↓ / Target →'),
      ...types.map((t) => h('th', { class: 'kr-chart__col' }, typeChip(t))),
    );
    const rows = types.map((a) => h('tr', {}, h('th', {}, typeChip(a)), ...types.map((d) => cell(a, d))));
    show(
      'Type chart',
      h(
        'div',
        { class: 'kr-slice-list' },
        h(
          'p',
          { class: 'kr-slice-note' },
          '▲ strong (more damage) · ▼ weak (less damage) · ✕ no effect · blank: even',
        ),
        h(
          'div',
          { class: 'kr-chart__wrap' },
          h('table', { class: 'kr-chart' }, h('thead', {}, head), h('tbody', {}, ...rows)),
        ),
      ),
      mainView,
    );
    dialog?.el.classList.add('kr-slice-dialog--wide');
  };

  /** The player card (UX1): wallet, region and crests, horizons, catalog, team and the next goal. */
  const playerCard = () => {
    const world = g.world.get();
    const party = g.party();
    const flags = g.flags.get() as Record<string, boolean | number>;
    const region = world.activeRegion;
    const halls = region ? (regionPack(region)?.def.hallIds ?? []) : [];
    const won = region ? new Set(crestsOf(flags, region)) : new Set<string>();
    const done = completedRegionCount(world);
    const caught = new Set([...party, ...g.stored()].map((k) => k.formId)).size;
    const row = (label: string, value: Node | string) =>
      h(
        'div',
        { class: 'kr-card__row' },
        h('span', { class: 'kr-card__label' }, label),
        h('span', { class: 'kr-card__value' }, value),
      );
    const hexes = (n: number, of: number, cls: string, what: string) =>
      h(
        'span',
        { class: `kr-card__badges ${cls}`, role: 'img', 'aria-label': `${n} of ${of} ${what}` },
        ...Array.from({ length: of }, (_, i) => h('i', { class: i < n ? 'on' : '' })),
      );
    return h(
      'section',
      { class: 'kr-card', 'aria-label': 'Your expedition' },
      h('h3', { class: 'kr-card__title' }, region ? regionName(region) : 'University'),
      row('Marks', `${g.marks()}`),
      halls.length ? row('Crests', hexes(won.size, halls.length, 'kr-card__badges--hex', 'crests')) : null,
      row('Horizons', hexes(done, 8, 'kr-card__badges--dot', 'regions complete')),
      row('Caught', `${caught} kinds`),
      h(
        'div',
        { class: 'kr-card__team' },
        ...party.map((k) => {
          const name = k.nickname ?? formName(g.db, k.formId);
          return formPortrait(k.formId, { name, types: g.db.forms.get(k.formId)?.types ?? [], sizeDp: 44 });
        }),
      ),
      goalText
        ? h(
            'div',
            { class: 'kr-card__goal', dataset: { slice: 'goal' } },
            h('strong', {}, 'Next: '),
            goalText,
          )
        : null,
    );
  };

  function mainView() {
    const party = g.party();
    const items = Object.values(g.items()).reduce<number>((a, n) => a + (n ?? 0), 0);
    const hurt = party.filter((k) => k.hp < g.maxHp(k)).length;
    const area = deps.here?.() ?? g.world.get().position.areaId;
    const caught = new Set([...party, ...g.stored()].map((k) => k.formId)).size;
    const tiles = [
      tile(
        'party',
        'Party',
        `${party.length} Kindrel${party.length === 1 ? '' : 's'}${hurt ? ` · ${hurt} hurt` : ''}`,
        MENU_ICONS.party,
        '#d9653b',
        partyView,
      ),
      tile('bag', 'Bag', `${items} item${items === 1 ? '' : 's'}`, MENU_ICONS.bag, '#3f8fd8', bagView),
      tile('catalog', 'Catalog', `${caught} caught`, MENU_ICONS.catalog, '#3aa56b', () =>
        openScreen('catalog'),
      ),
      tile('map', 'Map', mapAreaName(area), MENU_ICONS.map, '#c99a1e', () => openScreen('map')),
      tile('types', 'Type chart', 'What beats what', MENU_ICONS.chart, '#8a5cc7', typeChartView),
      tile('options', 'Options', 'Hints, text speed, sound', MENU_ICONS.options, '#6b7a8c', optionsView),
      ...(deps.extras?.() ?? []).map((x) =>
        tile(x.id, x.label, 'Open', MENU_ICONS.star, '#c2367a', () => {
          close();
          x.onPress();
        }),
      ),
      tile('save', 'Save', 'Keep your progress', MENU_ICONS.save, '#2f8f8a', () => {
        void deps.save().then(
          () => toast(kit, 'Saved.', 'success'),
          (e) => toast(kit, `Could not save: ${String((e as Error).message ?? e)}`, 'warn'),
        );
      }),
    ];
    if (deps.quit) {
      const quit = tile('save-and-quit', 'Title screen', 'Save and leave', MENU_ICONS.door, '#7d6b5d', () => {
        void deps.save().then(() => {
          close();
          deps.quit?.();
        });
      });
      tiles.push(quit);
    }
    const controls = h(
      'div',
      { class: 'kr-slice-controls' },
      // On touch, no keyboard words (FIX2; playtest hplay-2 P023).
      touchInUse(kit) ? null : h('span', {}, 'Arrows move'),
      keyHint(kit, 'confirm', 'Select'),
      keyHint(kit, 'cancel', 'Close'),
    );
    show(
      'Menu',
      h(
        'div',
        { class: 'kr-slice-menu' },
        h(
          'div',
          { class: 'kr-slice-menu__cols' },
          playerCard(),
          h('div', { class: 'kr-slice-tiles' }, ...tiles),
        ),
        controls,
      ),
      null,
      tiles[0],
    );
    dialog?.el.classList.add('kr-slice-dialog--menu');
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
    guide,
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
      // The HUD goal pill is STORY1's guide; this only feeds the menu's player card.
      goalText = text;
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
