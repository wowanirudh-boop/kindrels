/**
 * The in-world menu (track I4, restyled in UX1): party, bag with "use", catalog, map, options
 * and save, built from the UI kit's dialog. Each entry is a tile with an icon and a one-line
 * summary; the first entry takes the focus. T20's Team and Kindrel screens are not wired in yet
 * (planning/ux1/AUDIT.md lists the hook).
 * Opened with Menu (Esc, M, Start) or the on-screen Menu button; touch players get the kit's
 * touch controls (stick, A, B, Run, Menu).
 */
import { completedRegionCount } from '../../contracts/bands';
import { TYPE_IDS, type TypeId } from '../../contracts/ids';
import type { InputAction } from '../../contracts/input';
import { effectiveness } from '../../engine/battle/types';
import { getInput } from '../../platform/input';
import { isPadBinding } from '../../platform/input/bindings';
import { getViewport } from '../../platform/viewport';
import { crestRecord, crestRecordText } from '../campaign/hallGrade';
import { crestCount, crestsOf } from '../campaign/halls';
import { regionName } from '../campaign/play';
import { allRegionQuests, regionPack } from '../campaign/regions';
import {
  bindingLabel,
  button,
  confirmDialog,
  createKit,
  type DialogHandle,
  focusable,
  h,
  type Kit,
  keyHint,
  openDialog,
  setSharedTextScale,
  svgIcon,
  tabs,
  toast,
} from '../ui/kit';
import { type TouchControls, touchControls } from '../ui/kit/touch';
import { playPrefs } from '../ui/prefs';
import { formPortrait } from '../ui/screens/art';
import { catalogScreen } from '../ui/screens/catalog/catalog';
import { seenAndCaught } from '../ui/screens/catalog/model';
import { catalogSource } from '../ui/screens/catalog/source';
import { openScreenOver } from '../ui/screens/catalog/standalone';
import { mapScreen } from '../ui/screens/map/map';
import { mapWorldFrom } from '../ui/screens/map/model';
import { ensureScreenStyles } from '../ui/screens/styles';
import { typeChip } from '../ui/types/chip';
import { formName } from './catalog';
import type { SliceGame } from './game';
import { glossaryEntries } from './glossary';
import { createGuide, type GoalView, type Guide, isTouch as touchInUse } from './guide';
import { MENU_ICONS, SLICE_MENU_CSS } from './menuStyles';
import { optionsPanel } from './optionsPanel';
import { formatPlayTime } from './profile';
import { giverLine, type QuestLog, questLog } from './questLog';
import { openSliceScreen, type SliceShellScreen } from './shellScreens';
import { className, TRAINER_PANEL_CSS, trainerPanel } from './trainerPanel';
import { walletWatcher } from './walletToast';

/** After Escape closes the menu, an Escape within this time does not reopen it (ms). */
export const MENU_REOPEN_GUARD_MS = 600;

export interface MenuDeps {
  game: SliceGame;
  nextWorldFrame(draw: (world: HTMLCanvasElement) => void): void;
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

function isTouch(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
}

export function createSliceHud(deps: MenuDeps): SliceHud {
  const root = h('div', {
    class: 'kr-slice-ui',
    style: {
      position: 'fixed',
      inset: '0',
      'pointer-events': 'none',
      'z-index': '6',
    },
  });
  document.body.append(root);
  // The player's text size (UX-W1) for this kit and every kit made after it (dialogue, battle).
  setSharedTextScale(playPrefs().textScale);
  const kit = createKit(root, getInput(), getViewport());
  ensureScreenStyles(document);
  if (!document.getElementById('kr-slice-menu-css')) {
    const style = h('style', { id: 'kr-slice-menu-css' });
    style.textContent = SLICE_MENU_CSS + TRAINER_PANEL_CSS;
    document.head.append(style);
  }
  const g = deps.game;
  let dialog: DialogHandle | null = null;
  /**
   * The player pressed Save since the menu opened (FIX-DIALOGUE; speedrun-starwell: a blind
   * Down×4 + Right + Enter left the game). The world stands still while the menu is open, so
   * nothing has changed since that save and "Save and leave" needs no second question.
   */
  let savedThisVisit = false;
  /** The screen open over the world (Catalog, Map, Team, Storage or Bag), if any. */
  let screenOpen: string | null = null;

  const menuBtn = button({
    label: 'Menu',
    variant: 'secondary',
    onPress: () => open(),
  });
  menuBtn.classList.add('kr-slice-menubtn');
  menuBtn.dataset.slice = 'menu';
  menuBtn.prepend(svgIcon(MENU_ICONS.menu));
  menuBtn.append(h('span', { class: 'kr-slice-keyhint' }, keyHint(kit, 'menu', '')));
  const bar0 = h(
    'div',
    {
      class: 'kr-slice-bar',
      style: {
        position: 'absolute',
        top: 'calc(var(--kr-safe-top, 0px) + 10px)',
        right: 'calc(var(--kr-safe-right, 0px) + 10px)',
        display: 'flex',
        gap: '8px',
        'align-items': 'center',
        'pointer-events': 'auto',
      },
    },
    menuBtn,
  );
  const touchUi = isTouch();
  // No money counter in the world (UX-W1, as in the MVP): the menu's player card and the store
  // show the balance, and a toast shows each change. On touch the bar would hold nothing (the
  // touch controls bring their own Menu button), so it is not shown there.
  if (!touchUi) root.append(bar0);
  const guide = createGuide(kit, {
    top: 'calc(var(--kr-safe-top, 0px) + 8px)',
  });
  root.append(guide.el);
  let goalSeen = false;
  /** The current goal text for the player card (from STORY1's goal source). */
  let goalText: string | null = null;
  let shown = true;
  const wallet = walletWatcher(
    () => g.marks(),
    (text, gain) => toast(kit, text, gain ? 'success' : 'warn'),
  );
  const refreshBar = () => {
    // Held while a battle hides the HUD, so the winnings or the loss fee show once it is back.
    wallet.check(shown);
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
  /** When Cancel last closed the menu (see `open`). */
  let cancelClosedAt = Number.NEGATIVE_INFINITY;
  const cancelClose = () => {
    cancelClosedAt = performance.now();
    close();
  };

  const show = (title: string, body: Node, back: (() => void) | null, initial?: HTMLElement | null) => {
    dialog?.close();
    dialog = openDialog(kit, {
      title,
      body,
      actions: back ? [{ label: 'Back', onPress: back }] : [{ label: 'Close', onPress: close }],
      onCancel: back ?? cancelClose,
      ...(initial ? { initial } : {}),
    });
    dialog.el.classList.add('kr-slice-dialog');
  };

  /**
   * Options: the shared panel (MERGE-NG: one component for the title and the menu). The
   * difficulty is the save's (GDD R01: changeable any time outside a battle); the rest is kept
   * per browser (../ui/prefs).
   */
  const optionsView = () => {
    show(
      'Options',
      optionsPanel({
        difficulty: {
          value: g.difficulty(),
          onChange: (d) => g.setDifficulty(d),
        },
        difficultyLocked: deps.busy() ? 'Difficulty cannot change now.' : null,
        difficultyNote: 'Saved with your game. It applies from the next battle.',
        onAnimations: (a) => kit.setLook({ motion: a }),
      }),
      mainView,
    );
  };

  /** Trainer (track CLASS): rank and classes, changed here outside battle. */
  const trainerView = () => {
    const draw = () =>
      show(
        'Trainer',
        trainerPanel(g, {
          busy: deps.busy(),
          refresh: draw,
          onError: (text) => toast(kit, text, 'warn'),
        }),
        mainView,
      );
    draw();
  };

  /** The Map's world, with the player's live area, main goal, and active quest pins (FIX3a, v0.81). */
  const liveMapWorld = () => {
    const ws = g.world.get();
    const w = mapWorldFrom(ws);
    const here = deps.here?.();
    const gv = deps.goal?.();
    const progress = (ws.quests ?? {}) as Record<string, number | undefined>;
    const quests = allRegionQuests().flatMap((q) => {
      const stage = progress[q.id];
      if (stage === undefined || stage >= q.stages.length || !q.giver?.area) return [];
      const step = q.stages[stage]?.label;
      return [
        {
          id: q.id,
          title: q.title,
          areaId: q.giver.area,
          ...(step ? { step } : {}),
          ...(q.giver.speaker ? { giver: q.giver.speaker } : {}),
        },
      ];
    });
    return {
      ...w,
      ...(here
        ? {
            areaId: here,
            visited: w.visited.includes(here) ? w.visited : [...w.visited, here],
          }
        : {}),
      ...(gv ? { goal: { text: gv.text, ...(gv.areaId ? { areaId: gv.areaId } : {}) } } : {}),
      ...(quests.length ? { quests } : {}),
    };
  };

  /**
   * Opens a screen over the world: the Catalog or the Map (track T26), or the Team, Storage or
   * Bag (T20's screens on live data, UX-W1: ./shellScreens). Back returns to this menu.
   */
  const openScreen = (id: 'catalog' | 'map' | SliceShellScreen) => {
    dialog?.close();
    dialog = null;
    screenOpen = id;
    bar0.style.visibility = 'hidden';
    guide.el.style.visibility = 'hidden';
    if (touch) touch.el.style.visibility = 'hidden';
    const world = g.world.get();
    /** The town the Map's "Travel here?" chose, travelled to once the Map has closed (UX-W3). */
    let travelTo: string | null = null;
    const ft = deps.fastTravel;
    // The Map opens straight on the expedition's region graph (UX1: from the hub it opened on the
    // region list, and the playtester found the graph last).
    const params = id === 'map' && world.activeRegion ? { regionId: world.activeRegion } : undefined;
    const opened =
      id === 'catalog' || id === 'map'
        ? openScreenOver(kit, {
            db: g.db,
            id,
            factory:
              id === 'catalog'
                ? catalogScreen({
                    source: () => catalogSource(g.db, [...g.party(), ...g.stored()]),
                    status: 'known',
                    // Track CATALOG: inside a region the Catalog opens on that region's catalog.
                    region: () => world.activeRegion,
                  })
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
                  }),
            regionId: world.activeRegion ?? 'hub',
            ...(params ? { params } : {}),
          })
        : openSliceScreen(kit, g, id);
    void opened.then(() => {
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

  /** The quest log (track TOWNLIFE-CORE, owner direction v0.69): quests, steps and givers. */
  const currentQuests = (): QuestLog => {
    const w = g.world.get();
    return questLog(
      allRegionQuests(),
      (w.quests ?? {}) as Record<string, number | undefined>,
      (id) => deps.areaName?.(id),
      w.activeRegion ?? undefined,
    );
  };

  const questsView = () => {
    const log = currentQuests();
    const card = (e: QuestLog['active'][number]) =>
      h(
        'section',
        { class: 'kr-quest', dataset: { quest: e.id }, 'aria-label': e.title },
        h('h3', { class: 'kr-quest__title' }, e.title),
        giverLine(e)
          ? h('p', { class: 'kr-quest__giver', dataset: { slice: 'quest-giver' } }, giverLine(e))
          : null,
        e.story ? h('p', { class: 'kr-quest__story' }, e.story) : null,
        h(
          'ol',
          { class: 'kr-quest__steps' },
          ...e.steps.map((st) =>
            h(
              'li',
              {
                class: `kr-quest__step kr-quest__step--${st.state}`,
                dataset: { slice: st.state === 'now' ? 'quest-now' : 'quest-done' },
              },
              h('span', { 'aria-hidden': 'true' }, st.state === 'now' ? '▸' : '✓'),
              h('span', {}, st.state === 'now' ? `Now: ${st.label}` : st.label),
            ),
          ),
        ),
      );
    const body = h(
      'div',
      { class: 'kr-quests', dataset: { slice: 'quest-log' }, tabindex: '0' },
      log.active.length
        ? null
        : h(
            'p',
            { class: 'kr-slice-note', dataset: { slice: 'quest-empty' } },
            'No quests under way. Talk to people in towns: someone usually needs a hand.',
          ),
      ...log.active.map(card),
      log.done.length ? h('h3', { class: 'kr-quests__head' }, `Done (${log.done.length})`) : null,
      log.done.length
        ? h(
            'ul',
            { class: 'kr-quests__done', dataset: { slice: 'quest-done-list' } },
            ...log.done.map((e) => h('li', {}, `✓ ${e.title}`)),
          )
        : null,
    );
    show('Quests', body, mainView);
  };

  /** The glossary (track FIX-GUIDANCE): every game term the screens use, one line each. */
  const glossaryView = () => {
    const body = h(
      'dl',
      { class: 'kr-glossary', dataset: { slice: 'glossary-list' }, tabindex: '0' },
      ...glossaryEntries().flatMap((t) => [
        h('dt', { dataset: { term: t.id } }, t.term),
        h('dd', {}, t.line),
      ]),
    );
    show('Glossary', body, mainView);
  };

  const controlsView = () => {
    const row = (label: string, ...keys: string[]) =>
      focusable(
        h(
          'div',
          {},
          h('dt', {}, label),
          h('dd', {}, ...keys.map((key) => h('kbd', { class: 'kr-keyhint__glyph' }, key))),
        ),
      );
    const bindings = (pad: boolean) => {
      const action = (label: string, id: InputAction) => {
        const keys = kit.input.bindingsFor(id).filter((b) => isPadBinding(b) === pad);
        return row(label, ...new Set(keys.map(bindingLabel)));
      };
      return h(
        'dl',
        { class: 'kr-control-list' },
        action('Open menu', 'menu'),
        action('Talk or confirm', 'confirm'),
        action('Back or close', 'cancel'),
        action('Hold to run', 'run'),
        pad ? row('Move', 'Left stick') : null,
        action('Move up', 'up'),
        action('Move down', 'down'),
        action('Move left', 'left'),
        action('Move right', 'right'),
        action('Previous tab', 'tabPrev'),
        action('Next tab', 'tabNext'),
        action('Page up', 'pageUp'),
        action('Page down', 'pageDown'),
      );
    };
    const devices = tabs({
      label: 'Controls',
      value: touchInUse(kit) ? 'touch' : kit.input.lastDevice(),
      tabs: [
        { id: 'keyboard', label: 'Keyboard', render: () => bindings(false) },
        { id: 'gamepad', label: 'Gamepad', render: () => bindings(true) },
        {
          id: 'touch',
          label: 'Touch',
          render: () =>
            h(
              'dl',
              { class: 'kr-control-list' },
              row('Open menu', '☰'),
              row('Talk or confirm', 'A'),
              row('Back or cancel', 'B'),
              row('Move', 'Drag the stick'),
              row('Switch between walking and running', 'Tap Run'),
              row('Choose an option', 'Tap it'),
            ),
        },
      ],
    });
    show('Controls', devices, mainView);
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
        {
          class: `kr-chart__cell kr-chart__cell--${cls}`,
          title: `${atk} → ${def}: ${label}`,
        },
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
        {
          class: `kr-card__badges ${cls}`,
          role: 'img',
          'aria-label': `${n} of ${of} ${what}`,
        },
        ...Array.from({ length: of }, (_, i) => h('i', { class: i < n ? 'on' : '' })),
      );
    const totals = seenAndCaught(g.db, [...party, ...g.stored()]);
    return h(
      'section',
      {
        class: 'kr-card',
        'aria-label': 'Your expedition',
        dataset: { slice: 'player-card' },
      },
      h(
        'div',
        { class: 'kr-card__head' },
        h('h3', { class: 'kr-card__name', dataset: { slice: 'player-name' } }, g.playerName()),
        h('span', { class: 'kr-card__where' }, region ? regionName(region) : 'University'),
      ),
      // Track CLASS: the trainer rank and class on the card (money removed from menu per v0.81).
      row('Rank', h('span', { dataset: { slice: 'card-rank' } }, `${g.trainerRank()}`)),
      row('Class', h('span', { dataset: { slice: 'card-class' } }, className(g, g.classes().primary))),
      row('Crests won', `${crestCount(flags)}`),
      row('Play time', formatPlayTime(g.playSeconds())),
      row('Caught · Seen', `${totals.caught.size} · ${totals.seen.size}`),
      halls.length
        ? row('Crests here', hexes(won.size, halls.length, 'kr-card__badges--hex', 'crests'))
        : null,
      // Track NO-GRIND (owner decision v0.70): the crest record's grades for this region.
      region && won.size > 0
        ? row(
            'Crest grades',
            h(
              'span',
              { dataset: { slice: 'crest-grades' } },
              crestRecordText(crestRecord(flags, region, [...won])),
            ),
          )
        : null,
      row('Horizons', hexes(done, 8, 'kr-card__badges--dot', 'regions complete')),
      h(
        'div',
        { class: 'kr-card__team' },
        ...party.map((k) => {
          const name = k.nickname ?? formName(g.db, k.formId);
          return formPortrait(k.formId, {
            name,
            types: g.db.forms.get(k.formId)?.types ?? [],
            sizeDp: 44,
          });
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
    const storedList = g.stored();
    const stored = storedList.length;
    const caught = new Set([...party, ...storedList].map((k) => k.formId)).size;
    const tiles = [
      tile(
        'party',
        'Party',
        `${party.length} Kindrel${party.length === 1 ? '' : 's'}${hurt ? ` · ${hurt} hurt` : ''}`,
        MENU_ICONS.party,
        '#d9653b',
        () => openScreen('team'),
      ),
      tile(
        'storage',
        'Storage',
        stored ? `${stored} Kindrel${stored === 1 ? '' : 's'} stored` : 'Nothing stored yet',
        MENU_ICONS.party,
        '#b4563a',
        () => openScreen('storage'),
      ),
      tile('bag', 'Bag', `${items} item${items === 1 ? '' : 's'}`, MENU_ICONS.bag, '#3f8fd8', () =>
        openScreen('bag'),
      ),
      tile(
        'trainer',
        'Trainer',
        `Rank ${g.trainerRank()} · ${className(g, g.classes().primary)}`,
        MENU_ICONS.star,
        '#5a2d82',
        trainerView,
      ),
      tile('catalog', 'Catalog', `${caught} caught`, MENU_ICONS.catalog, '#3aa56b', () =>
        openScreen('catalog'),
      ),
      tile('map', 'Map', mapAreaName(area), MENU_ICONS.map, '#c99a1e', () => openScreen('map')),
      tile('quests', 'Quests', questsSummary(), MENU_ICONS.quests, '#a0522d', questsView),
      tile('types', 'Type chart', 'What beats what', MENU_ICONS.chart, '#8a5cc7', typeChartView),
      tile('glossary', 'Glossary', 'EP, ST, CP, Calls…', MENU_ICONS.star, '#4f7c5a', glossaryView),
      tile(
        'options',
        'Options',
        'Difficulty, speed, text, sound',
        MENU_ICONS.options,
        '#6b7a8c',
        optionsView,
      ),
      tile('controls', 'Controls', 'Keyboard, gamepad, touch', MENU_ICONS.controls, '#267477', controlsView),
      ...(deps.extras?.() ?? []).map((x) =>
        tile(x.id, x.label, 'Open', MENU_ICONS.star, '#c2367a', () => {
          close();
          x.onPress();
        }),
      ),
      tile('save', 'Save', 'Keep your progress', MENU_ICONS.save, '#2f8f8a', () => {
        void deps.save().then(
          () => {
            savedThisVisit = true;
            toast(kit, 'Saved.', 'success');
          },
          (e) => toast(kit, `Could not save: ${String((e as Error).message ?? e)}`, 'warn'),
        );
      }),
    ];
    if (deps.quit) {
      const quit = tile('save-and-quit', 'Title screen', 'Save and leave', MENU_ICONS.door, '#7d6b5d', () => {
        void (async () => {
          // Asked first unless the game was just saved; the focus starts on "Keep playing"
          // (FIX-DIALOGUE, FIX-MENUS; speedrun-starwell: a blind Down, Right and Enter left with no question).
          if (!savedThisVisit) {
            const ok = await confirmDialog(kit, {
              title: 'Leave to the title screen?',
              body: 'Your game is saved first. You can continue from the title screen.',
              confirmLabel: 'Save and leave',
              cancelLabel: 'Keep playing',
            });
            if (!ok) return;
          }
          await deps.save();
          close();
          deps.quit?.();
        })();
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
    if (!dialog) return;
    dialog.el.classList.add('kr-slice-dialog--menu');
    // Blur once per opening. A quarter-size frame needs only 1.5px of blur for the same 6px softness.
    const backdrop = h('canvas', { class: 'kr-slice-backdrop', 'aria-hidden': 'true' });
    dialog.el.prepend(backdrop);
    deps.nextWorldFrame((world) => {
      if (!backdrop.isConnected) return;
      backdrop.width = Math.ceil(world.width / 4);
      backdrop.height = Math.ceil(world.height / 4);
      const ctx = backdrop.getContext('2d');
      if (!ctx) return;
      if ('filter' in ctx) ctx.filter = 'blur(1.5px)';
      else backdrop.style.filter = 'blur(6px)';
      ctx.drawImage(world, 0, 0, backdrop.width, backdrop.height);
      // Match the shade behind the dialog, including the kit's high-contrast setting.
      ctx.filter = 'none';
      ctx.fillStyle = `rgba(27,23,18,${0.35 * (kit.look().highContrast ? 0.92 : 0.72 * 0.7)})`;
      ctx.fillRect(0, 0, backdrop.width, backdrop.height);
    });
  }

  /** The Quests tile's summary: how many are under way, or the current step of the first. */
  function questsSummary(): string {
    const { active } = currentQuests();
    if (!active.length) return 'None under way';
    return `${active.length} under way`;
  }

  /** The current area's name for the Map tile (its id, tidied, when the name is not known). */
  function mapAreaName(id: string): string {
    return deps.areaName?.(id) ?? id.replace(/-/g, ' ');
  }

  function open() {
    if (dialog || screenOpen || deps.busy()) return;
    savedThisVisit = false;
    mainView();
  }

  const offMenu = getInput().onPress('menu', () => {
    // Escape is both Cancel and Menu: backing out of the menu with a quick second Escape must not
    // open it again (FIX-MENUS; playtests: "Escape sometimes re-opens the menu"). M and Start,
    // which are not Cancel, still open it at once.
    if (getInput().held('cancel') && performance.now() - cancelClosedAt < MENU_REOPEN_GUARD_MS) return;
    open();
  });

  return {
    kit,
    open,
    isOpen: () => dialog !== null || screenOpen !== null,
    guide,
    encounter(speed) {
      if (speed <= 0) return Promise.resolve();
      const reduced =
        kit.look().motion !== 'full' || matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const el = h('div', {
        class: `kr-encounter${reduced ? ' kr-encounter--reduced' : ''}`,
      });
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
      shown = on;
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
