/**
 * Input (ui-ux draft §3.6; REVIEW.md C23). The service lives in src/platform/input
 * (track T5). Held state is tracked at window level, survives scene changes and resets on
 * blur or visibility change. `InputAction` is named so it never clashes with combat's
 * `BattleAction`.
 */
export const INPUT_ACTIONS = [
  'up',
  'down',
  'left',
  'right',
  'confirm',
  'cancel',
  'menu',
  'info',
  'tabPrev',
  'tabNext',
  'run',
  'pageUp',
  'pageDown',
] as const;
export type InputAction = (typeof INPUT_ACTIONS)[number];

export type InputDevice = 'keyboard' | 'gamepad' | 'touch';

/** Call the returned function to unsubscribe or to pop the context. */
export type Unsubscribe = () => void;

export interface InputService {
  held(a: InputAction): boolean;
  onPress(a: InputAction, cb: () => void): Unsubscribe;
  /** The analogue direction, each axis in [−1, 1]. */
  stickVector(): { x: number; y: number };
  lastDevice(): InputDevice;
  /**
   * Pushes an input context (a modal, a menu); presses go to the top context only. An
   * `onPress` subscription belongs to the context on top when it is made, and is dropped
   * when that context is popped.
   */
  pushContext(id: string): Unsubscribe;
}
