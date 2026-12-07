/**
 * The shell entry (track T20): `?scene=shell` opens the title screen; New Game or Continue starts
 * the playable slice's hub (`?scene=slice`, T21) with the HUD over it, or the world fixture with
 * `&to=world-fixture`. For review and the browser checks, `&screen=<id>` opens any screen on
 * fixture data (`team`, `kindrel`, `storage`, `evolution`, `bag`, `options`, `save`, `trainer`,
 * `pause`, `hud`, `talentFixture`, and T26's `catalog`, `map`, `championship`), with `&k=<party index>`, `&tab=<id>`, `&lock=battle|stage`,
 * `&hall=<region>` and `&region=<region>` (the accent). With `?test=1`, `window.__kindrelsShell`
 * gives the checks read access and a few drivers.
 */
import type Phaser from 'phaser';
import type { SaveStorage } from '../../../contracts/save';
import type { DialogueLine } from '../../../contracts/ui';
import { getInput } from '../../../platform/input';
import { openSaveStorage } from '../../../platform/storage';
import { getViewport } from '../../../platform/viewport';
import { contentAreaSources } from '../../world/areas';
import { AreaCache } from '../../world/sim/areaCache';
import { WORLD_SCENE_KEY } from '../../world/WorldScene';
import { applyRegionAccent, createKit, h, type Kit, screen } from '../kit';
import { catalogScreen } from './catalog/catalog';
import { championshipScreen } from './championship/championship';
import { fixtureState, syntheticArchetypes } from './fixtures';
import { ScreenHost, type ShellScreenId } from './host';
import { evolutionScreen } from './kindrel/evolution';
import { kindrelScreen } from './kindrel/kindrel';
import { type GraphView, talentGraph } from './kindrel/talents';
import { type MapWorld, mapScreen } from './map/map';
import { emptyState, type ShellModel as Model, ShellModel, type ShellState } from './model';
import type { NewGameChoice, ShellEnv } from './shell/env';
import { type AreaInfo, type Hud, mountHud } from './shell/hud';
import { bagScreen, optionsScreen, pauseScreen, saveScreen, trainerScreen } from './shell/menus';
import { readGame, SAVE_SLOTS, type SlotSummary, shellSaveSystem, slotSummary } from './shell/saves';
import { creditsScreen, newGameScreen, titleScreen } from './shell/title';
import { st } from './strings';
import { ensureScreenStyles } from './styles';
import { storageScreen } from './team/storage';
import { teamScreen } from './team/team';

export const SHELL_SCENE_FLAG = 'shell';

/** A read-only hook (plus drivers) for the browser checks; only with `?test=1`. */
export interface ShellTestApi {
  screens(): string[];
  open(id: string, params?: unknown): void;
  back(): void;
  state(): ShellState;
  setRegion(id: string): void;
  setContext(patch: Partial<ShellState['ctx']>): void;
  accent(): string;
  say(lines: DialogueLine[]): Promise<number | null>;
  toast(text: string): void;
  exportSlot(slot: number): Promise<string | null>;
  importText(slot: number, text: string): Promise<string>;
  lastDownload(): string | null;
  mode(): 'title' | 'fixture' | 'world';
}

declare global {
  interface Window {
    __kindrelsShell?: ShellTestApi;
  }
}

/** The 60-node graph fixture (ui-ux UI-3 acceptance). */
function syntheticView(): GraphView {
  const paths = syntheticArchetypes(5, 12);
  return {
    columns: paths.map((p) => ({ id: p.id, name: p.name })),
    nodes: paths.flatMap((p, ci) =>
      p.nodes.map((n) => ({
        id: n.id,
        name: n.name,
        tier: n.tier,
        column: ci,
        state: 'available' as const,
        cost: n.cost,
        effect: st('talents.effectNone'),
      })),
    ),
  };
}

function registerScreens(host: ScreenHost, env: ShellEnv, world: () => MapWorld | null): void {
  host
    .register('catalog', catalogScreen())
    .register('map', mapScreen({ world }))
    .register('championship', championshipScreen())
    .register('title', titleScreen(env))
    .register('newGame', newGameScreen(env))
    .register('credits', creditsScreen)
    .register('pause', pauseScreen(env))
    .register('team', teamScreen)
    .register('storage', storageScreen)
    .register('kindrel', kindrelScreen)
    .register('evolution', evolutionScreen)
    .register('bag', bagScreen)
    .register('options', optionsScreen)
    .register('save', saveScreen(env))
    .register('trainer', trainerScreen)
    .register('talentFixture', (ctx) => {
      const view = syntheticView();
      const visited = new Set<string>();
      const graph = talentGraph(view, {
        label: st('talents.graph'),
        onSelect: (id) => {
          visited.add(id);
          graph.dataset.visited = String(visited.size);
        },
        onActivate: (n) => ctx.host.toast(n.name),
      });
      graph.dataset.nodes = String(view.nodes.length);
      return {
        el: screen({ title: st('talents.fixtureTitle'), onBack: () => ctx.close(), body: [graph] }),
        initial: graph,
      };
    });
}

/** Mounts the shell over the game canvas. */
export async function startShell(game: Phaser.Game, params: URLSearchParams): Promise<void> {
  const doc = document;
  ensureScreenStyles(doc);
  const root = h('div', { class: 'kr-shell' });
  doc.body.append(root);
  const kit: Kit = createKit(root, getInput(), getViewport());
  const mount = h('div', { class: 'kr-shell__screens' });
  root.insertBefore(mount, kit.overlay);

  const storage: SaveStorage = await openSaveStorage();
  const saves = shellSaveSystem(storage);
  const fixture = params.get('screen');
  const fx = fixtureState();
  const model: Model = new ShellModel(
    fixture
      ? { ...emptyState(fx.db), party: fx.party, storage: fx.storage, inventory: fx.inventory, gameDay: 14 }
      : emptyState(fx.db),
  );
  if (fixture) {
    model.update((s) => ({
      ...s,
      profile: {
        ...s.profile,
        name: 'Rowan',
        primaryClass: 'tactician' as never,
        playMinutes: 95,
        crests: 1,
      },
      presets: {
        expedition: [{ name: 'Delta run', uids: s.party.slice(0, 6).map((k) => k.uid) }],
        championship: [],
      },
    }));
    const lock = params.get('lock');
    const hall = params.get('hall');
    model.setContext({
      inBattle: lock === 'battle',
      championship: lock === 'stage' ? { locked: true, stage: 'council' } : null,
      ...(hall ? { hallRegion: hall as never } : {}),
      regionId: (params.get('region') ?? 'hub') as never,
    });
  }
  let mode: 'title' | 'fixture' | 'world' = fixture ? 'fixture' : 'title';
  applyRegionAccent(root, model.state.ctx.regionId);
  // The kit's look follows the settings.
  const applyLook = () => {
    const s = model.state.settings;
    kit.setLook({ textScale: s.textScale, highContrast: s.highContrast, motion: s.motion });
  };
  model.onChange(applyLook);

  let slots: SlotSummary[] = [];
  let lastDownload: string | null = null;
  let hud: Hud | null = null;
  let menuOff: (() => void) | null = null;
  const host = new ScreenHost(kit, model, mount);
  const areas = new AreaCache(contentAreaSources());

  const currentArea = (): AreaInfo | null => {
    const scene = game.scene.getScene(WORLD_SCENE_KEY) as unknown as {
      state?: () => { areaId: string };
    } | null;
    if (!scene || !game.scene.isActive(WORLD_SCENE_KEY) || !scene.state) return null;
    try {
      const id = scene.state().areaId;
      const meta = areas.get(id)?.meta;
      return meta ? { id, name: meta.name, regionId: meta.regionId } : null;
    } catch {
      return null;
    }
  };

  const enterWorld = async () => {
    host.closeAll();
    mode = 'world';
    root.dataset.mode = 'world';
    if (params.get('to') === 'world-fixture') {
      const m = await import('../../world/fixtureEntry');
      m.startWorldFixture(game, new URLSearchParams('area=fx-hub-yard'));
    } else {
      const m = await import('../../world/sliceEntry');
      const p = new URLSearchParams();
      for (const k of ['seed', 'quiet', 'area', 'x', 'y']) {
        const v = params.get(k);
        if (v !== null) p.set(k, v);
      }
      await m.startSlice(game, p);
    }
    hud?.dispose();
    hud = mountHud({ kit, model, area: currentArea, openMenu: () => void host.open('pause') });
    // The Menu action on the overworld opens the pause menu; it subscribes in the overworld's
    // input context (pushed by the world scene), so menus and dialogs above it take it over.
    const input = getInput();
    const win = window;
    const watch = win.setInterval(() => {
      if (mode !== 'world') {
        win.clearInterval(watch);
        return;
      }
      if (input.topContext() === 'overworld' && !menuOff) {
        menuOff = input.onPress('menu', () => {
          if (!host.top()) void host.open('pause');
        });
      }
    }, 200);
  };

  const env: ShellEnv = {
    saves,
    slots: () => slots,
    refreshSlots: async () => {
      slots = await Promise.all(SAVE_SLOTS.map((s) => slotSummary(saves, s)));
    },
    latestSlot: () =>
      [...slots]
        .filter((s) => !s.empty && !s.failed)
        .sort((a, b) => (b.savedAt ?? '').localeCompare(a.savedAt ?? ''))[0] ?? null,
    startNewGame: (c: NewGameChoice) => {
      model.update((s) => ({
        ...emptyState(s.db),
        settings: { ...s.settings, difficulty: c.difficulty, textSpeed: c.textSpeed },
        profile: {
          ...s.profile,
          name: c.name,
          look: c.look,
          primaryClass: c.primaryClass,
          secondaryClass: null,
        },
      }));
      void enterWorld();
    },
    loadSlot: async (slot) => {
      const r = await saves.load(slot);
      if (r.status !== 'ok') {
        host.toast(st('save.loadFailed'), 'warn');
        return;
      }
      model.update((s) => readGame(saves, r.game, s.db, emptyState(s.db)));
      if (r.source === 'backup') host.toast(st('save.fromBackup'), 'warn');
      await enterWorld();
    },
    now: () => new Date().toISOString(),
    quitToTitle: () => {
      hud?.dispose();
      hud = null;
      menuOff?.();
      menuOff = null;
      for (const s of game.scene.getScenes(true)) game.scene.stop(s.scene.key);
      mode = 'title';
      root.dataset.mode = 'title';
      applyRegionAccent(root, 'hub');
      host.closeAll();
      void env.refreshSlots().then(() => host.open('title'));
    },
    download: (name, text) => {
      lastDownload = text;
      const a = h('a', {
        href: URL.createObjectURL(new Blob([text], { type: 'application/json' })),
        download: name,
      });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
  };
  // The Map reads the overworld's position; the shell keeps no world slice of its own.
  const mapWorld = (): MapWorld | null => {
    const a = currentArea();
    return a ? { areaId: a.id, visited: [a.id] } : null;
  };
  registerScreens(host, env, mapWorld);
  await env.refreshSlots();

  host.onEmpty = () => {
    if (mode === 'title') void host.open('title');
    else if (mode === 'fixture' && fixture !== 'hud') void host.open('pause');
  };
  root.dataset.mode = mode;
  if (!fixture) void host.open('title');
  else if (fixture === 'hud') {
    hud = mountHud({
      kit,
      model,
      area: () => ({ id: 'fixture', name: st('hud.fixtureArea'), regionId: model.state.ctx.regionId }),
      objective: () => st('hud.fixtureObjective'),
      openMenu: () => void host.open('pause'),
    });
  } else {
    const k = Number(params.get('k') ?? 0);
    const uid = model.state.party[k]?.uid ?? model.state.party[0]?.uid;
    void host.open('pause');
    if (fixture !== 'pause') {
      const tab = params.get('tab');
      // `query` carries the URL to the screens that build their own fixtures (T26: catalog, map,
      // championship); the other screens ignore it.
      const query = Object.fromEntries(params);
      void host.open(fixture as ShellScreenId, { uid, query, ...(tab ? { tab } : {}) });
    }
  }

  // Release builds leave the hook out (`__TEST_HOOKS__` is false there).
  if (__TEST_HOOKS__ && new URLSearchParams(location.search).has('test'))
    window.__kindrelsShell = {
      screens: () => host.ids(),
      open: (id, p) => void host.open(id as ShellScreenId, p),
      back: () => host.back(),
      state: () => model.state,
      setRegion: (id) => {
        model.setContext({ regionId: id as never });
        applyRegionAccent(root, id);
      },
      setContext: (patch) => model.setContext(patch),
      accent: () => getComputedStyle(root).getPropertyValue('--kr-accent').trim(),
      say: (lines) => host.say(lines),
      toast: (text) => host.toast(text),
      exportSlot: (slot) => saves.exportSlot(slot),
      importText: async (slot, text) => {
        const r = await saves.importText(slot, text);
        await env.refreshSlots();
        return r.status;
      },
      lastDownload: () => lastDownload,
      mode: () => mode,
    };
}
