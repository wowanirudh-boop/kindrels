/**
 * Scene-scoped subscriptions. A scene registers its presses and contexts through a scope, and
 * the scope undoes them all when the scene shuts down. The held state is not touched: it lives
 * in the window-level service, so a scene restart never loses a held key.
 */
import type { InputAction, InputService, Unsubscribe } from '../../contracts/input';

/** The part of a Phaser scene's event emitter a scope needs (`scene.events`). */
export interface ShutdownEmitter {
  once(event: string, fn: () => void): unknown;
}

export interface InputScope {
  onPress(a: InputAction, cb: () => void): Unsubscribe;
  pushContext(id: string): Unsubscribe;
  /** Undoes every subscription and pops every context of this scope. Idempotent. */
  dispose(): void;
}

/**
 * Creates a scope over `input`. With `events` (a Phaser scene's `this.events`), the scope
 * disposes itself on the scene's `shutdown` or `destroy` event.
 */
export function createInputScope(input: InputService, events?: ShutdownEmitter): InputScope {
  const undo = new Set<Unsubscribe>();
  const track = (u: Unsubscribe): Unsubscribe => {
    undo.add(u);
    return () => {
      if (undo.delete(u)) u();
    };
  };
  const scope: InputScope = {
    onPress: (a, cb) => track(input.onPress(a, cb)),
    pushContext: (id) => track(input.pushContext(id)),
    dispose: () => {
      // Pop newest first, so contexts close in reverse order of opening.
      for (const u of [...undo].reverse()) u();
      undo.clear();
    },
  };
  events?.once('shutdown', scope.dispose);
  events?.once('destroy', scope.dispose);
  return scope;
}
