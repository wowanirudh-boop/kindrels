/**
 * The title (track I4): "New game" / "Continue" over the boot scene, then the starter pick,
 * then the playable slice. The default entry of the build (no `?scene=`), and `?scene=play`.
 *
 * Saves live in one slot in the browser's localStorage (src/platform/storage), in the save
 * envelope (src/engine/save). Test-hook builds also read `&seed=<n>`, `&speed=<n>` and
 * `&start=<area>,<x>,<y>` (a new game starts there; a Tidewater start books the expedition)
 * and `&items=<id>:<n>,…` (the new game's bag counts for those items).
 */
import type Phaser from 'phaser';
import { TIDEWATER_BOOKED_FLAG } from '../../../content/hub/world/scripts';
import type { AreaId, FormId } from '../../contracts/ids';
import { GAME_TITLE } from '../../contracts/meta';
import type { SaveStorage } from '../../contracts/save';
import type { WorldState } from '../../contracts/world';
import { startExpedition } from '../../engine/world/travel';
import { getInput } from '../../platform/input';
import { createLocalStorage, createMemoryStorage } from '../../platform/storage';
import { getViewport } from '../../platform/viewport';
import { formName } from '../slice/catalog';
import { createSliceSaveSystem, SLICE_SAVE_SLOT, SliceGame, STARTER_FORMS } from '../slice/game';
import { startPlay } from '../slice/play';
import { button, confirmDialog, createKit, h, type Kit, openDialog, toast } from '../ui/kit';

export const BOOT_SCENE_KEY = 'boot';

function openStorage(): { storage: SaveStorage; persistent: boolean } {
  try {
    return { storage: createLocalStorage(), persistent: true };
  } catch {
    return { storage: createMemoryStorage(), persistent: false };
  }
}

function typesOf(g: SliceGame, id: FormId): string {
  const f = g.db.forms.get(id);
  return f ? f.types.map((t) => t[0]?.toUpperCase() + t.slice(1)).join(' / ') : '';
}

/** Asks for a starter; resolves its form id. */
function pickStarter(kit: Kit, g: SliceGame): Promise<FormId> {
  return new Promise((resolve) => {
    const options = STARTER_FORMS.map((id) => {
      const b = button({
        label: `${formName(g.db, id)} · ${typesOf(g, id)}`,
        variant: 'primary',
        onPress: () => {
          d.close();
          resolve(id);
        },
      });
      b.dataset.starter = id;
      return b;
    });
    const d = openDialog(kit, {
      title: 'Choose your first Kindrel',
      body: h(
        'div',
        { style: { display: 'grid', gap: '8px' } },
        h('p', {}, 'Your partner for the Tidewater Delta. You can catch more on the way.'),
        ...options,
      ),
      initial: options[0],
    });
  });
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
  const kit = createKit(root, getInput(), getViewport());
  const { storage, persistent } = openStorage();
  const system = createSliceSaveSystem(storage);
  const test = __TEST_HOOKS__;
  const num = (k: string) =>
    test && params.has(k) && Number.isFinite(Number(params.get(k))) ? Number(params.get(k)) : null;
  const speed = num('speed') ?? 1;

  const quit = () => {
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
    const seed = (num('seed') ?? Date.now()) >>> 0;
    const g = SliceGame.create(system, seed, { now: () => Date.now() });
    const startAt = test ? params.get('start') : null;
    if (startAt) {
      const [areaId, x, y] = startAt.split(',');
      let w: WorldState = {
        ...g.world.get(),
        position: { areaId: areaId as AreaId, x: Number(x), y: Number(y), facing: 'down' as const },
      };
      if (areaId !== 'campus') {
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
    g.chooseStarter(await pickStarter(kit, g));
    await g.saveTo();
    play(g);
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
    newBtn,
    contBtn,
    persistent ? null : h('p', { style: { color: '#f4efe6' } }, 'Saving is off in this browser.'),
  );
  root.append(panel);
  // Continue only when a save exists.
  // (`hidden` alone loses to the button's display rule.)
  const showCont = (on: boolean) => {
    contBtn.hidden = !on;
    contBtn.style.display = on ? '' : 'none';
  };
  showCont(false);
  void system.load(SLICE_SAVE_SLOT).then((r) => {
    showCont(r.status === 'ok');
    (r.status === 'ok' ? contBtn : newBtn).focus();
  });

  function dispose() {
    kit.dispose();
    root.remove();
  }
  root.setAttribute('aria-label', GAME_TITLE);
}
