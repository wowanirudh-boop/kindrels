/**
 * The title (tracks I4, I5): "New game" / "Continue" over the boot scene, then the playable
 * slice. The default entry of the build (no `?scene=`), and `?scene=play`. A new game starts
 * on the campus with no Kindrel: chapter 0 plays there, and the first partner is offered on
 * arrival in Tidewater (story bible §3; src/game/slice/story.ts).
 *
 * Saves live in one slot in the browser (src/platform/storage), in the save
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
 * the browser checks which spots the region has. `&veteran=1` makes it a veteran save: the
 * completed regions played as a player would have, a full grown party, storage, marks and a bag
 * (`../campaign/veteranStart`; planning/veteran-start/STATUS.md).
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
import { DIFFICULTIES, type Difficulty } from '../../contracts/trainer';
import type { WorldState } from '../../contracts/world';
import { startExpedition } from '../../engine/world/travel';
import { getInput } from '../../platform/input';
import { createLocalStorage, createMemoryStorage } from '../../platform/storage';
import { campaignStorage } from '../../platform/storage/campaign';
import { getViewport } from '../../platform/viewport';
import { gameAudio } from '../audio';
import { crestCount } from '../campaign/halls';
import { allRegionStarterForms } from '../campaign/regions';
import type { RegionTestInfo } from '../campaign/testStart';
import { CLASS_OFFER_LATER_FLAG } from '../slice/classOffer';
import { createSliceSaveSystem, SLICE_SAVE_SLOT, SliceGame, STARTER_FORMS } from '../slice/game';
import { optionsPanel } from '../slice/optionsPanel';
import { startPlay } from '../slice/play';
import {
  cleanName,
  DEFAULT_DIFFICULTY,
  DEFAULT_PLAYER_NAME,
  formatPlayTime,
  NAME_MAX,
  nameProblem,
} from '../slice/profile';
import { CHAPTER_0_DONE } from '../slice/story';
import { welcomeDoneFlag } from '../slice/welcome';
import {
  button,
  confirmDialog,
  createKit,
  domLayer,
  editText,
  h,
  type Kit,
  openDialog,
  toast,
} from '../ui/kit';
import { playerLook } from '../world/render/actors/resolve';
import { clientId, cloudDialog, disconnect, syncSaves } from './cloud';
import { type NewGameChoice, runNewGameFlow } from './newGame';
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
  const page = document.documentElement;
  page.dataset.krTitle = 'loading';
  const root = h('div', {
    class: 'kr-title',
    style: {
      position: 'fixed',
      inset: '0',
      'z-index': '4',
      'pointer-events': 'none',
      visibility: 'hidden',
    },
  });
  root.inert = true;
  document.body.append(root);
  gameAudio().title();
  const kit = createKit(root, getInput(), getViewport());
  const art = titleArt();
  root.prepend(art);
  // Browser checks (`?test=1`, test-hook builds only) need a still title: no ambient motion.
  if (__TEST_HOOKS__ && params.has('test')) root.classList.add('kr-title--still');
  const { storage, persistent } = openStorage();
  const cloud = clientId && persistent;
  const system = createSliceSaveSystem(
    persistent && typeof indexedDB !== 'undefined' ? campaignStorage(storage) : storage,
  );
  if (cloud) syncSaves(system);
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
    const setup = await chooseSetup();
    if (setup === null) return;
    disconnect();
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
        position: {
          areaId: areaId as AreaId,
          x: Number(x),
          y: Number(y),
          facing: 'down' as const,
        },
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
    g.setPlayerLook(playerLook(setup.look).id);
    g.setPlayerName(setup.name);
    g.setDifficulty(setup.difficulty);
    // Track CLASS: `&partner` skips the first-class offer too (the class is chosen in Menu →
    // Trainer), unless `&classOffer=1` asks for it.
    if (test && params.has('partner') && params.get('classOffer') !== '1')
      (g.flags.get() as Record<string, boolean | number>)[CLASS_OFFER_LATER_FLAG] = true;
    await g.saveTo();
    play(g);
  };

  /**
   * The new game's difficulty, name and look: the new-game flow (./newGame), or null when the
   * player backs out. Test builds skip the flow when `&look=<n>` or any test start parameter
   * (`TEST_START_PARAMS`) is present, so the browser checks that start elsewhere are not
   * stopped: the look is `&look` (else the default), the name `&name` (else "Traveller") and the
   * difficulty `&difficulty` (else Normal).
   */
  const chooseSetup = async (): Promise<NewGameChoice | null> => {
    const fixed = num('look');
    const skip = test && (fixed !== null || TEST_START_PARAMS.some((k) => params.has(k)));
    const named = test ? params.get('name') : null;
    const diff = test ? params.get('difficulty') : null;
    const difficulty = (DIFFICULTIES as readonly string[]).includes(diff ?? '')
      ? (diff as Difficulty)
      : DEFAULT_DIFFICULTY;
    if (skip) {
      const name = named && !nameProblem(named) ? cleanName(named).trim() : DEFAULT_PLAYER_NAME;
      return { look: fixed ?? 0, name, difficulty };
    }
    panel.style.visibility = 'hidden';
    const choice = await runNewGameFlow(kit, root, {
      initial: { difficulty, ...(named ? { name: named } : {}) },
      ...(test && params.has('test') ? { random: rollFrom(num('seed') ?? 1) } : {}),
    });
    panel.style.visibility = '';
    return choice;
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
      {
        region: id,
        seed,
        ...(k !== undefined ? { k } : {}),
        ...(params.get('veteran') === '1' ? { veteran: true } : {}),
      },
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
      hall: t.hallSpot(id, areas.ids, areas.lookup),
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
            : spot === 'hall'
              ? info.hall
              : null;
    if (at)
      g.world.set({
        ...g.world.get(),
        position: { areaId: at.areaId, x: at.x, y: at.y, facing: at.facing },
      });
    return g;
  };

  const cont = async () => {
    const g = await SliceGame.load(system, SLICE_SAVE_SLOT, {
      now: () => Date.now(),
    });
    if (!g) {
      toast(kit, 'The saved game could not be read.', 'warn');
      return;
    }
    // A save from before names (track NEWGAME) is offered a name once; either answer sticks.
    if (g.needsName()) {
      const name = await offerName(kit, g.playerName());
      g.setPlayerName(name ?? g.playerName());
      await g.saveTo();
    }
    play(g);
  };

  /** Options from the title: text speed, animations, sound, and the saved game's difficulty. */
  const options = async () => {
    const r = await system.load(SLICE_SAVE_SLOT);
    const g = r.status === 'ok' ? new SliceGame(r.game, system, { now: () => Date.now() }) : null;
    const body = optionsPanel({
      ...(g
        ? {
            difficulty: {
              value: g.difficulty(),
              onChange: (d: Difficulty) => {
                g.setDifficulty(d);
                void g.saveTo();
              },
            },
            difficultyNote: `The difficulty of ${g.playerName()}’s saved game.`,
          }
        : {}),
      onAnimations: (a) => kit.setLook({ motion: a }),
    });
    await new Promise<void>((resolve) => {
      const d = openDialog(kit, {
        title: 'Options',
        body,
        actions: [{ label: 'Done', variant: 'primary', onPress: () => close() }],
        onCancel: () => close(),
      });
      d.el.dataset.titleOptions = '';
      d.el.style.width = 'min(100%, 560px)';
      // The focus lands on the first enabled control; with no save the difficulty row above it is
      // disabled, so bring the top of the panel (title and difficulty) back into view (MERGE-NG).
      requestAnimationFrame(() => {
        for (const e of [d.el, ...d.el.querySelectorAll<HTMLElement>('*')])
          if (e.scrollHeight > e.clientHeight + 4) e.scrollTop = 0;
      });
      function close() {
        d.close();
        resolve();
      }
    });
    if (g) void refreshContinue();
  };

  const newBtn = titleButton('New game', 'Begin your journey', 'primary', () => void newGame());
  newBtn.dataset.title = 'new';
  const contBtn = titleButton('Continue', 'Your saved game', 'secondary', () => void cont());
  contBtn.dataset.title = 'continue';
  const optBtn = titleButton(
    'Options',
    'Text speed, difficulty, animations',
    'secondary',
    () => void options(),
  );
  optBtn.dataset.title = 'options';
  if (cloud) {
    optBtn.style.minWidth = '0';
    optBtn.querySelector<HTMLElement>('.kr-title__btnsub')?.style.setProperty('display', 'none');
  }
  /** Continue's line: "<name> · <n> crests · <play time>". */
  const refreshContinue = async () => {
    const g = await SliceGame.load(system, SLICE_SAVE_SLOT);
    const sub = contBtn.querySelector('.kr-title__btnsub');
    if (g && sub) {
      const crests = crestCount(g.flags.get());
      sub.textContent = `${g.playerName()} · ${crests} crest${crests === 1 ? '' : 's'} · ${formatPlayTime(g.playSeconds())}`;
    }
  };
  const panel = h(
    'div',
    {
      class: 'kr-title__panel',
      style: {
        position: 'absolute',
        left: '50%',
        bottom: 'max(6vh, calc(var(--kr-safe-bottom, 0px) + 20px))',
        transform: 'translateX(-50%)',
        display: 'grid',
        gap: '10px',
        width: 'min(80vw, 320px)',
        'pointer-events': 'auto',
      },
    },
    contBtn,
    newBtn,
    cloud
      ? h(
          'div',
          { style: { display: 'grid', 'grid-template-columns': '1fr 1fr', gap: '10px' } },
          optBtn,
          button({
            label: 'Cloud saves',
            onPress: () =>
              cloudDialog(kit, system, () => {
                showCont(true);
                void refreshContinue();
              }),
          }),
        )
      : optBtn,
    titleCue(kit),
    h(
      'p',
      { class: 'kr-title__hint', dataset: { title: 'hint' } },
      'Arrow keys move · Enter selects · Esc goes back',
    ),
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
  const portraits = Array.from(art.querySelectorAll('img'), (img) => img.decode().catch(() => undefined));
  void Promise.all([system.load(SLICE_SAVE_SLOT), ...portraits]).then(async ([r]) => {
    showCont(r.status === 'ok');
    // With a save, Continue is the main choice: it gets the accent and the focus.
    if (r.status === 'ok') {
      await refreshContinue();
      contBtn.classList.replace('kr-btn--secondary', 'kr-btn--primary');
      newBtn.classList.replace('kr-btn--primary', 'kr-btn--secondary');
    }
    root.style.visibility = '';
    root.inert = false;
    page.dataset.krTitle = 'ready';
    // The title's own focus layer (FIX2, playtests: "Enter to begin" did nothing): the input
    // service takes Enter from the page, so only a layer turns it into a press of the focused
    // button. Dialogs and the look picker open their layers above this one.
    layer = domLayer(kit.focus, panel, {
      name: 'title',
      initialEl: r.status === 'ok' ? contBtn : newBtn,
    });
    (r.status === 'ok' ? contBtn : newBtn).focus();
  });

  function dispose() {
    delete page.dataset.krTitle;
    layer?.pop();
    layer = null;
    kit.dispose();
    root.remove();
  }
  root.setAttribute('aria-label', GAME_TITLE);
}

/** A title button: the label and a one-line subtitle under it. */
function titleButton(
  label: string,
  sub: string,
  variant: 'primary' | 'secondary',
  onPress: () => void,
): HTMLButtonElement {
  const b = button({ label, variant, onPress });
  b.classList.add('kr-title__btn');
  b.append(h('span', { class: 'kr-title__btnsub' }, sub));
  return b;
}

/** A fixed "Surprise me" sequence for test builds (a tiny LCG on the URL's seed). */
function rollFrom(seed: number): () => number {
  let x = seed >>> 0 || 1;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 2 ** 32;
  };
}

/**
 * Asks an old save's player for a name, once (track NEWGAME): resolves with the chosen name,
 * or null to keep `current`.
 */
async function offerName(kit: Kit, current: string): Promise<string | null> {
  const yes = await confirmDialog(kit, {
    title: 'What should we call you?',
    body: `Your saved game calls you ${current}. You can choose your own name now.`,
    confirmLabel: 'Choose a name',
    cancelLabel: `Keep ${current}`,
  });
  if (!yes) return null;
  for (;;) {
    const v = await editText(kit, {
      title: 'Your name',
      value: '',
      maxLength: NAME_MAX,
    });
    if (v === null) return null;
    const problem = nameProblem(v);
    if (!problem) return cleanName(v).trim();
    toast(kit, problem, 'warn');
  }
}
