/**
 * `?scene=battle-fixture`: a playable battle from a fixture request against T13's Greedy agent,
 * so the owner can try the battle view. Loaded on demand by main.ts, so the fixtures and the
 * content catalog stay out of the main chunk.
 *
 * Parameters: `format=singles|doubles`, `kind=trainer|wild`, `seed=<n>`,
 * `motion=full|reduced|minimal`, `speed=<n>` (0 skips waits), `hints=always|learned|off`,
 * `confirm=1` (confirm before commit in singles), `stamina=<n>` (the player's lead starts with n stamina),
 * `trainers=<id>[,<id>]` (the opposing trainers; two in doubles), `ally=<id>` (a partner in
 * doubles), `name=<text>` (the foe trainer's display name), `foehp=<n>` (the foe's lead starts with
 * n HP: a quick faint and the switch offer). With `?test=1`, `window.__battle` exposes
 * state and geometry to the browser checks.
 */
import type Phaser from 'phaser';
import { CONTENT } from '../../../content/index';
import type { BattleData, BattleFormat, SideId, StageStat } from '../../contracts/battle';
import type { FormId } from '../../contracts/ids';
import { greedyAgent } from '../../engine/battle/view';
import { testApiEnabled } from '../testApi';
import type { HintSetting } from './commands';
import {
  FIXTURE_FEATURES,
  FIXTURE_ITEM_MAP,
  type FixtureOptions,
  fixtureBattle,
  nameOfForm,
} from './fixtures';
import { MAX_BADGES } from './hud';
import type { PortraitState } from './portraitArt';
import type { Motion } from './scene';
import { BattleView } from './view';

export const BATTLE_FIXTURE_FLAG = 'battle-fixture';
/** The fixture foe trainer's display name. */
export const FIXTURE_TRAINER_NAME = 'Rival Moss';

const DATA: BattleData = {
  moves: CONTENT.moves,
  combos: CONTENT.combos,
  calls: CONTENT.calls,
  typeChart: CONTENT.typeChart,
};

function pick<T extends string>(v: string | null, allowed: readonly T[], d: T): T {
  return v && (allowed as readonly string[]).includes(v) ? (v as T) : d;
}

export interface BattleTestApi {
  view(): BattleView | null;
  /** The panel's mode: idle (playing events), root, list, calls, target, summary, replace, end. */
  mode(): string;
  /** Whether keyboard and gamepad Confirm is held back right now (the input guard). */
  guarded(): boolean;
  /** The last guard's start and end (`performance.now()` time). */
  guardWindow(): { from: number; until: number };
  ended(): boolean;
  winner(): SideId | 'draw' | null;
  lastCommand(): unknown;
  eventsPlayed(): number;
  logLines(): string[];
  /** Tweens and clips the field started. */
  effects(): number;
  /** Sprite rects and HUD rects, CSS px. */
  geometry(): unknown;
  /** Puts these forms in the stage boxes (idle off) and resolves the geometry once drawn. */
  stage(foe: string[], player: string[]): Promise<unknown>;
  /** The intro's trainer busts: who, rank, whether shown and where (CSS px). */
  portraits(): PortraitState[];
  /** Gives the first foe plate `n` badges; returns what the plate shows. */
  badges(n: number): { shown: number; more: string | null; inside: boolean };
}

declare global {
  interface Window {
    __battle?: BattleTestApi;
  }
}

export async function startBattleFixture(game: Phaser.Game, params: URLSearchParams): Promise<void> {
  if (!game.isBooted) await new Promise<void>((r) => game.events.once('ready', () => r()));
  let format = pick<BattleFormat>(params.get('format'), ['singles', 'doubles'], 'singles');
  const kind = pick<FixtureOptions['kind']>(params.get('kind'), ['trainer', 'wild'], 'trainer');
  let seed = Number(params.get('seed') ?? 1) >>> 0 || 1;
  const motion = pick<Motion>(params.get('motion'), ['full', 'reduced', 'minimal'], 'full');
  const speed = params.has('speed') ? Math.max(0, Number(params.get('speed')) || 0) : 1;
  const hints = pick<HintSetting>(params.get('hints'), ['always', 'learned', 'off'], 'learned');
  const confirmCommit = params.get('confirm') === '1';
  const leadStamina = params.has('stamina') ? Math.max(0, Number(params.get('stamina')) || 0) : undefined;
  const trainerIds = (params.get('trainers') ?? '').split(',').filter(Boolean);
  const allyId = params.get('ally') ?? undefined;
  const trainerName = params.get('name') ?? FIXTURE_TRAINER_NAME;
  const foeLeadHp = params.has('foehp') ? Math.max(1, Number(params.get('foehp')) || 1) : undefined;
  let current: BattleView | null = null;

  if (testApiEnabled(location.search)) installApi(() => current);

  for (;;) {
    const { setup } = fixtureBattle(
      {
        format,
        kind,
        seed,
        ...(leadStamina !== undefined ? { leadStamina } : {}),
        ...(trainerIds.length > 0 ? { trainerIds } : {}),
        ...(allyId ? { allyId } : {}),
        ...(foeLeadHp !== undefined ? { foeLeadHp } : {}),
      },
      DATA,
    );
    const view = new BattleView(game, {
      setup,
      data: DATA,
      features: FIXTURE_FEATURES,
      foe: () => greedyAgent('npc', DATA),
      items: FIXTURE_ITEM_MAP,
      nameOfForm: (id: FormId) => nameOfForm(id),
      trainerName,
      motion,
      speed,
      hints,
      backdrop: null,
      confirmCommit,
    });
    current = view;
    const { choice } = await view.run();
    view.dispose();
    seed = (seed + 1) >>> 0;
    if (choice === 'format') format = format === 'singles' ? 'doubles' : 'singles';
  }
}

function installApi(get: () => BattleView | null): void {
  const api: BattleTestApi = {
    view: get,
    mode: () => get()?.panel.modeName() ?? 'none',
    guarded: () => get()?.panel.guarded() ?? false,
    guardWindow: () => get()?.panel.guardWindow() ?? { from: 0, until: 0 },
    ended: () => get()?.result != null,
    winner: () => get()?.result?.winner ?? null,
    lastCommand: () => get()?.panel.lastCommand ?? null,
    eventsPlayed: () => get()?.events.length ?? 0,
    logLines: () => get()?.hud.logLines() ?? [],
    effects: () => get()?.scene?.effects ?? 0,
    portraits: () => get()?.portraits?.state() ?? [],
    geometry: () => {
      const v = get();
      if (!v?.scene) return null;
      const r = v.hud.rects();
      return {
        k: v.layout.k,
        cls: v.layout.cls,
        format: v.layout.format,
        sprites: v.scene.geometry(),
        plates: r.plates.map(rect),
        strips: r.strips.map(rect),
        panel: rect(r.panel),
        ticker: rect(r.ticker),
      };
    },
    stage: async (foe, player) => {
      const v = get();
      if (!v?.scene) return null;
      await Promise.all([
        ...foe.map((f, slot) => v.scene.show(1, slot, f)),
        ...player.map((f, slot) => v.scene.show(0, slot, f)),
      ]);
      v.scene.setIdleAll(false);
      await new Promise((r) => setTimeout(r, 80));
      return api.geometry();
    },
    badges: (n) => {
      const v = get();
      const d = v?.display.slot(1, 0);
      if (!v || !d) return { shown: 0, more: null, inside: false };
      const stats: StageStat[] = ['atk', 'def', 'spa', 'spd', 'spe', 'accuracy', 'evasion'];
      d.stages = Object.fromEntries(stats.slice(0, Math.min(n, 7)).map((s, i) => [s, i % 2 ? -1 : 2]));
      d.volatiles = (['confused', 'provoked', 'focused'] as const).slice(0, Math.max(0, n - 7));
      v.hud.render(v.display.state);
      const plate = v.hud.plateEl(1, 0) as HTMLElement;
      const row = plate.querySelector('.kb-plate__badges') as HTMLElement;
      const chips = [...row.children] as HTMLElement[];
      const more = chips.find((c) => c.classList.contains('kb-badge--more'));
      const pr = plate.getBoundingClientRect();
      const inside = chips.every((c) => {
        const r = c.getBoundingClientRect();
        return (
          r.left >= pr.left - 0.5 &&
          r.right <= pr.right + 0.5 &&
          r.top >= pr.top - 0.5 &&
          r.bottom <= pr.bottom + 0.5
        );
      });
      return {
        shown: chips.length - (more ? 1 : 0),
        more: more?.textContent ?? null,
        inside: inside && chips.length <= MAX_BADGES + 1,
      };
    },
  };
  window.__battle = api;
}

const rect = (r: DOMRect) => ({ x: r.x, y: r.y, w: r.width, h: r.height });
