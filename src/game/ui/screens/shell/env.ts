/** What the shell screens need from the entry that mounts them (saves, starting a game). */
import type { ClassId } from '../../../../contracts/ids';
import type { Difficulty } from '../../../../contracts/trainer';
import type { Settings } from '../../../../contracts/ui';
import type { SaveSystem } from '../../../../engine/save';
import type { SlotSummary } from './saves';

export interface NewGameChoice {
  name: string;
  look: number;
  primaryClass: ClassId | null;
  difficulty: Difficulty;
  textSpeed: Settings['textSpeed'];
}

export interface ShellEnv {
  saves: SaveSystem;
  /** Slot summaries, refreshed after every save, load and import. */
  slots(): readonly SlotSummary[];
  refreshSlots(): Promise<void>;
  /** The most recent non-empty slot, for Continue. */
  latestSlot(): SlotSummary | null;
  startNewGame(c: NewGameChoice): void;
  loadSlot(slot: number): Promise<void>;
  /** The time written into saves (passed in: the engine has no clock). */
  now(): string;
  /** Leaves the game for the title screen. */
  quitToTitle(): void;
  /** Hands an exported save to the player (a file download). */
  download(name: string, text: string): void;
}
