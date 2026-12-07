/**
 * UI service, screens, viewport and settings (ui-ux draft §3–4). Implemented in src/game/ui
 * and src/platform/viewport (track T5).
 */

import type { KindrelUid } from './ids';
import type { InputAction, Unsubscribe } from './input';
import type { Difficulty } from './trainer';

export const SCREEN_IDS = [
  'title',
  'newGame',
  'options',
  'credits',
  'pause',
  'team',
  'kindrel',
  'storage',
  'presets',
  'catalog',
  'bag',
  'map',
  'trainer',
  'save',
  'shop',
  'facility',
  'evolution',
  'learn',
  'championship',
] as const;
export type ScreenId = (typeof SCREEN_IDS)[number];

export type LayoutClass = 'wide' | 'phoneLandscape' | 'portrait';

export interface Viewport {
  cssW: number;
  cssH: number;
  dpr: number;
  /** Scale factor from design units (dp) to CSS pixels. */
  k: number;
  layout: LayoutClass;
  safe: { top: number; right: number; bottom: number; left: number };
}

export interface ViewportService {
  get(): Viewport;
  onChange(cb: (v: Viewport) => void): Unsubscribe;
}

export interface DialogueLine {
  speaker?: string;
  portrait?: string;
  text: string;
  choices?: string[];
}

/** Why a command was refused, shown to the player. */
export interface LockReason {
  code: 'championshipStage' | 'inBattle' | 'incompatible' | 'insufficient';
  text: string;
}

export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export interface UiService {
  /** Resolves when the screen closes. */
  open(screen: ScreenId, params?: unknown): Promise<unknown>;
  /** Resolves with the chosen index, or null when there was no choice. */
  say(lines: DialogueLine[]): Promise<number | null>;
  confirm(o: { title: string; body: string; hold?: boolean }): Promise<boolean>;
  toast(text: string, kind?: 'info' | 'success' | 'warn'): void;
  /** The filter returns a reason the Kindrel cannot be picked, or null if it can. */
  pickKindrel(o: { filter?: (uid: KindrelUid) => string | null }): Promise<KindrelUid | null>;
}

/** The `settings` save slice. */
export interface Settings {
  difficulty: Difficulty;
  textSpeed: 0 | 1 | 2 | 3;
  battleSpeed: 1 | 2 | 'skip';
  motion: 'full' | 'reduced' | 'minimal';
  shake: boolean;
  flashes: boolean;
  textScale: 1 | 1.25 | 1.5;
  highContrast: boolean;
  effectivenessHints: 'always' | 'learned' | 'off';
  confirmCommit: boolean;
  /** Volumes 0..100. */
  music: number;
  sfx: number;
  bindings: Partial<Record<InputAction, string[]>>;
  touchLayout: 'stick' | 'dpad';
  leftHanded: boolean;
  alwaysDay: boolean;
}
