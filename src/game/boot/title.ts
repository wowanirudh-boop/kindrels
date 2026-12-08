/**
 * The title (tracks I4, I5): "New game" / "Continue" over the boot scene, then the playable
 * slice. The default entry of the build (no `?scene=`), and `?scene=play`. A new game starts
 * on the campus with no Kindrel: chapter 0 plays there, and the first partner is offered on
 * arrival in Tidewater (story bible §3; src/game/slice/story.ts).
 *
 * Saves live in one slot in the browser's localStorage (src/platform/storage), in the save
 * envelope (src/engine/save). Test-hook builds also read `&seed=<n>`, `&speed=<n>`,
 * `&start=<area>,<x>,<y>` (a new game starts there; a Tidewater start books the expedition),
 * `&book=1` (book the Tidewater expedition from a campus start), `&items=<id>:<n>,…` (the new
 * game's bag counts for those items) and `&partner=<form>` (skip chapter 0 and the offer: the
 * new game starts with that starter).
 *
 * `&region=<id>&k=<n>` (test builds, track I6) starts a new game inside any region instead:
 * chapter 0 and the partner skipped, k regions complete (clamped so the region can be booked),
 * the expedition under way, a party of three caught there at the band's middle level, at the
 * region's hub spawn (`../campaign/testStart`). `&spot=grass` or `&spot=trainer` starts on an
 * encounter-grass tile or facing a placed trainer instead; `window.__kindrelsTestStart` tells
 * the browser checks which spots the region has.
 *
 * Before a new game starts, the player picks a look (./lookPicker; kept in the world slice).
 * Test builds take `&look=<n>` (that preset, no picker) and skip the picker with the default
 * preset when any test start parameter (`TEST_START_PARAMS`) is present.
 */
import type Phaser from 'phaser';
import { TIDEWATER_BOOKED_FLAG } from '../../../content/hub/world/scripts';
import { type AreaId, type FormId, REGION_IDS, type RegionId } from '../../contracts/ids';
import { GAME_TITLE } from '../../contracts/meta';
import type { SaveStorage } from '../../contracts/save';
import type { WorldState } from '../../contracts/world';
import { startExpedition } from '../../engine/world/travel';
import { getInput } from '../../platform/input';
import { createLocalStorage, createMemoryStorage } from '../../platform/storage';
import { getViewport } from '../../platform/viewport';
import { gameAudio } from '../audio';
import { allRegionStarterForms } from '../campaign/regions';
import type { RegionTestInfo } from '../campaign/testStart';
import { createSliceSaveSystem, SLICE_SAVE_SLOT, SliceGame, STARTER_FORMS } from '../slice/game';
import { startPlay } from '../slice/play';
import { CHAPTER_0_DONE } from '../slice/story';
import { welcomeDoneFlag } from '../slice/welcome';
import { button, confirmDialog, createKit, domLayer, h, toast } from '../ui/kit';
import { playerLook } from '../world/render/actors/resolve';
import { pickPlayerLook } from './lookPicker';
import { titleArt, titleCue } from './titleArt';

export const BOOT_SCENE_KEY = 'boot';

/** Test-build parameters that set up a new game's start; with any of them, no look picker. */
export const TEST_START_PARAMS = [
  'start',
  'book',
  'items',
  'partner',
  'region',
  'storyRegion',
  'chapter',
  'endgame',
] as const;

function openStorage(): { storage: SaveStorage; persistent: boolean } {
  try {
    return { storage: createLocalStorage(), persistent: true };
  } catch {
    return { storage: createMemoryStorage(), persistent: false };
  }
}

export function mountTitle(
  game: Phaser.Game,
  params: URLSearchParams = new URLSearchParams(location.search),
): void {
  const root = h('div', {
    class: 'kr-title',
    style: { position: 'fixed', inset: '0', 'z-index': '4', 'pointer-events': 'none' },
  });
  document.body.append(root);
  gameAudio().title();
  const kit = createKit(root, getInput(), getViewport());
  root.prepend(titleArt());
  // Browser checks (`?test=1`, test-hook builds only) need a still title: no ambient motion.
  if (__TEST_HOOKS__ && params.has('test')) root.classList.add('kr-title--still');
  const { storage, persistent } = openStorage();
  const system = createSliceSaveSystem(storage);
  const test = __TEST_HOOKS__;
  const num = (k: string) =>
    test && params.has(k) && Number.isFinite(Number(params.get(k))) ? Number(params.get(k)) : null;
  const speed = num('speed') ?? 1;

  const quit = () => {
    // The world (and any battle) stops here: its systems, HUD and input context go with it, so
    // the title does not sit over a live map, and the next game starts the world afresh.
    for (const s of game.scene.getScenes(true))
      if (s.scene.key !== BOOT_SCENE_KEY) game.scene.stop(s.scene.key);
    if (!game.scene.getScene(BOOT_SCENE_KEY)?.scene.isActive()) game.scene.start(BOOT_SCENE_KEY);
    mountTitle(game, params);
  };
  const play = (g: SliceGame) => {
    dispose();
    startPlay(game, g, { speed, quit });
  };

  const newGame = async () => {
    const r = await system.load(SLICE_SAVE_SLOT);
    if (r.status === 'ok') {
      const ok = await confirmDialog(kit, {
        title: 'Start a new game?',
        body: 'Your saved game will be replaced when the new one saves.',
        confirmLabel: 'New game',
      });
      if (!ok) return;
    }
    const look = await chooseLook();
    if (look === null) return;
    const seed = (num('seed') ?? Date.now()) >>> 0;
    const region = test ? params.get('region') : null;
    const g = region
      ? await regionTestGame(region, seed)
      : SliceGame.create(system, seed, { now: () => Date.now() });
    const startAt = test && !region ? params.get('start') : null;
    if (startAt) {
      const [areaId, x, y] = startAt.split(',');
      let w: WorldState = {
        ...g.world.get(),
        position: { areaId: areaId as AreaId, x: Number(x), y: Number(y), facing: 'down' as const },
      };
      if (areaId !== 'campus' || params.get('book') === '1') {
        w = startExpedition(w, 'tidewater');
        const f = g.flags.get() as Record<string, boolean | number>;
        f[TIDEWATER_BOOKED_FLAG] = true;
      }
      g.world.set(w);
    }
    const extra = test ? params.get('items') : null;
    if (extra) {
      const items = { ...g.items() } as Record<string, number>;
      for (const part of extra.split(',')) {
        const [id, n] = part.split(':');
        if (id) items[id] = Number(n ?? 1) || 1;
      }
      g.setItems(items);
    }
    // `&partner=<form>`: a partner from the start, as if the region's welcome had played (the
    // expedition's region, else Tidewater; owner direction v0.63 gives partners in regions).
    const partner = test ? (params.get('partner') as FormId | null) : null;
    if (partner && (STARTER_FORMS.includes(partner) || allRegionStarterForms().includes(partner))) {
      const region = g.world.get().activeRegion ?? ('tidewater' as RegionId);
      const f = g.flags.get() as Record<string, boolean | number>;
      f[CHAPTER_0_DONE] = true;
      f[welcomeDoneFlag(region)] = true;
      g.chooseStarter(partner, region);
    }
    g.setPlayerLook(look);
    await g.saveTo();
    play(g);
  };

  /**
   * The look for a new game: the player picks it, or null when they back out. Test builds take
   * `&look=<n>` (that preset, no picker), and skip the picker with the default whenever a test
   * start parameter is present, so the browser checks that start elsewhere are not stopped.
   */
  const chooseLook = async (): Promise<string | null> => {
    const fixed = num('look');
    const skip = test && TEST_START_PARAMS.some((k) => params.has(k));
    const index = fixed !== null ? fixed : skip ? 0 : await pickPlayerLook(kit);
    return index === null ? null : playerLook(index).id;
  };

  /** `&region=<id>&k=<n>[&spot=…]`: a new game inside a region (test builds only). */
  const regionTestGame = async (region: string, seed: number): Promise<SliceGame> => {
    const t = await import('../campaign/testStart');
    if (!(REGION_IDS as readonly string[]).includes(region)) throw new Error(`unknown region "${region}"`);
    const id = region as RegionId;
    const areas = t.testAreas();
    const k = num('k') ?? undefined;
    const g = t.campaignTestGame(
      system,
      { region: id, seed, ...(k !== undefined ? { k } : {}) },
      areas.lookup,
      {
        now: () => Date.now(),
      },
    );
    const info: RegionTestInfo = {
      region: id,
      k: g.k(),
      grass: t.grassSpot(id, areas.ids, areas.lookup, (f) => g.db.forms.has(f)),
      trainer: t.trainerSpot(id, areas.ids, areas.lookup, g.db.trainers),
      sight: t.sightSpot(id, areas.ids, areas.lookup, g.db.trainers),
    };
    window.__kindrelsTestStart = info;
    const spot = params.get('spot');
    const at =
      spot === 'grass'
        ? info.grass
        : spot === 'trainer'
          ? info.trainer
          : spot === 'sight'
            ? info.sight
            : null;
    if (at)
      g.world.set({ ...g.world.get(), position: { areaId: at.areaId, x: at.x, y: at.y, facing: at.facing } });
    return g;
  };

  const cont = async () => {
    const g = await SliceGame.load(system, SLICE_SAVE_SLOT, { now: () => Date.now() });
    if (!g) {
      toast(kit, 'The saved game could not be read.', 'warn');
      return;
    }
    play(g);
  };

  const newBtn = button({ label: 'New game', variant: 'primary', onPress: () => void newGame() });
  newBtn.dataset.title = 'new';
  const contBtn = button({ label: 'Continue', onPress: () => void cont() });
  contBtn.dataset.title = 'continue';
  const panel = h(
    'div',
    {
      class: 'kr-title__panel',
      style: {
        position: 'absolute',
        left: '50%',
        bottom: 'max(12vh, 48px)',
        transform: 'translateX(-50%)',
        display: 'grid',
        gap: '10px',
        width: 'min(80vw, 320px)',
        'pointer-events': 'auto',
      },
    },
    contBtn,
    newBtn,
    titleCue(kit),
    persistent ? null : h('p', { class: 'kr-title__note' }, 'Saving is off in this browser.'),
  );
  root.append(panel);
  // Continue only when a save exists.
  // (`hidden` alone loses to the button's display rule.)
  const showCont = (on: boolean) => {
    contBtn.hidden = !on;
    contBtn.style.display = on ? '' : 'none';
  };
  showCont(false);
  let layer: ReturnType<typeof domLayer> | null = null;
  let disposed = false;
  void system.load(SLICE_SAVE_SLOT).then((r) => {
    showCont(r.status === 'ok');
    // With a save, Continue is the main choice: it gets the accent and the focus.
    if (r.status === 'ok') {
      contBtn.classList.replace('kr-btn--secondary', 'kr-btn--primary');
      newBtn.classList.replace('kr-btn--primary', 'kr-btn--secondary');
    }
    // The title's own focus layer (FIX2, playtests: "Enter to begin" did nothing): the input
    // service takes Enter from the page, so only a layer turns it into a press of the focused
    // button. Dialogs and the look picker open their layers above this one.
    if (disposed) return;
    layer = domLayer(kit.focus, panel, { name: 'title', initialEl: r.status === 'ok' ? contBtn : newBtn });
    (r.status === 'ok' ? contBtn : newBtn).focus();
  });

  function dispose() {
    disposed = true;
    layer?.pop();
    layer = null;
    kit.dispose();
    root.remove();
  }
  root.setAttribute('aria-label', GAME_TITLE);
}
