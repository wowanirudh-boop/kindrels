/**
 * The endgame in the running game (track I7): the port the story runtime opens the World Arena
 * and the endgame hub through (`StoryEndgamePort`, src/game/story/play.ts). Battles from the hub
 * run on the real battle view while the world sleeps, as the world's own battles do. Each opener
 * resolves when the player closes the hub, so a script that opened it waits (the world stays
 * busy meanwhile).
 */

import type Phaser from 'phaser';
import type { BattleResult } from '../../contracts/battle';
import { BattleView } from '../battle/view';
import type { PreparedBattle, SliceGame } from '../slice/game';
import { comboCapOption, learnedMatchups, playPrefs } from '../ui/prefs';
import { type HubSection, mountEndgameHub } from './hub';

export interface EndgamePlayOptions {
  game: Phaser.Game;
  g: SliceGame;
  /** The world scene's key (slept during a battle). */
  worldKey: string;
  /** Battle animation speed: 1 normal, 0 skips waits (browser tests). */
  speed?: number;
  save(): Promise<void>;
  /** Called with true before a battle and false after it (the slice hides its HUD). */
  onBattle?(on: boolean): void;
  /** Takes the player to an area (an expedition's site; track ENDGAME). */
  travel?(areaId: string): Promise<void>;
  /** The area the player stands in. */
  here?(): string;
  /** Called with each finished battle (the test hook reads the last one). */
  onResult?(prepared: PreparedBattle, result: BattleResult): void;
}

/** Runs one prepared battle on the battle view, the world asleep underneath. */
export async function viewBattle(o: EndgamePlayOptions, prepared: PreparedBattle): Promise<BattleResult> {
  o.onBattle?.(true);
  o.game.scene.sleep(o.worldKey);
  const view = new BattleView(o.game, {
    setup: prepared.setup,
    data: prepared.data,
    features: { ...prepared.features, ...comboCapOption(playPrefs().comboCap) },
    foe: prepared.foe,
    ...(prepared.ally ? { ally: prepared.ally } : {}),
    items: prepared.items,
    nameOfForm: prepared.nameOfForm,
    trainerName: prepared.trainerName,
    motion: 'full',
    speed: o.speed ?? 1,
    hints: playPrefs().hints,
    // A facility battle plays set style (rules.switchOffer off): never ask there.
    switchOffer: playPrefs().switchOffer && prepared.setup.rules.switchOffer !== false,
    learned: learnedMatchups,
    confirmCommit: false,
    endChoices: 'continue',
  });
  try {
    const result = (await view.run()).result;
    o.onResult?.(prepared, result);
    return result;
  } finally {
    view.dispose();
    o.game.scene.wake(o.worldKey);
    o.onBattle?.(false);
  }
}

/** The story's endgame port: both openers show the endgame hub until the player closes it. */
export function createEndgamePort(o: EndgamePlayOptions): {
  worldArena(): Promise<void>;
  /** Opens the board, or one section of it (a Horizon Quarter attendant's). */
  hub(section?: string): Promise<void>;
} {
  let open: Promise<void> | null = null;
  const show = (section: HubSection = 'all'): Promise<void> => {
    if (open) return open;
    open = new Promise<void>((resolve) => {
      const hub = mountEndgameHub(
        o.g,
        {
          runBattle: (p) => viewBattle(o, p),
          save: () => o.save(),
          close: () => {
            hub.dispose();
            open = null;
            resolve();
          },
          ...(o.travel
            ? {
                // The board closes first; the opener resolves once the player has arrived.
                goTo: (areaId: string) => {
                  hub.dispose();
                  open = null;
                  void (o.travel as (a: string) => Promise<void>)(areaId).finally(resolve);
                },
              }
            : {}),
          ...(o.here ? { here: o.here } : {}),
        },
        { section },
      );
    });
    return open;
  };
  return {
    worldArena: () => show('all'),
    hub: (section) => show((section as HubSection | undefined) ?? 'all'),
  };
}
