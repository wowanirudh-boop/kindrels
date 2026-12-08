/**
 * The window-level input service. `getInput()` returns the one instance for the page; it is
 * created on first use and polls the gamepads once per animation frame.
 */
import { type InputHost, WindowInput } from './service';

export { DEFAULT_BINDINGS, PAD, resolveBindings } from './bindings';
export { createInputScope, type InputScope, type ShutdownEmitter } from './scope';
export { type InputHost, ROOT_CONTEXT, type TouchGesture, WindowInput } from './service';
export { FloatingStick, radialDeadzone, STICK_RADIUS_DP, type Vec2 } from './stick';

let shared: WindowInput | undefined;

export function browserInputHost(): InputHost {
  return {
    win: window,
    doc: document,
    getGamepads: () => (typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : []),
  };
}

/**
 * Takes no bindings on purpose: applying bindings releases held keys, so it must never happen
 * as a side effect of a scene asking for the service. Use `getInput().setBindings(…)` when the
 * settings load or change.
 */
export function getInput(): WindowInput {
  if (!shared) {
    const input = new WindowInput(browserInputHost());
    shared = input;
    const tick = () => {
      input.poll();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  return shared;
}
