/**
 * Default bindings (ui-ux draft §3.6) and the merge with the player's remapping in Settings.
 *
 * A binding is a string. Keyboard bindings are `KeyboardEvent.code` values (physical keys, so
 * WASD stays in place on every layout). Gamepad bindings are `pad:<n>`, where n is a button
 * index of the standard gamepad mapping.
 */
import { INPUT_ACTIONS, type InputAction } from '../../contracts/input';
import type { Settings } from '../../contracts/ui';

/** Prefix of a gamepad binding string. */
export const PAD_PREFIX = 'pad:';

/** Standard-mapping button indices. */
export const PAD = {
  a: 0,
  b: 1,
  x: 2,
  y: 3,
  lb: 4,
  rb: 5,
  lt: 6,
  rt: 7,
  back: 8,
  start: 9,
  up: 12,
  down: 13,
  left: 14,
  right: 15,
} as const;

const pad = (n: number): string => `${PAD_PREFIX}${n}`;

/**
 * Escape is bound to both Cancel and Menu: a menu listens for Cancel and the overworld for
 * Menu, and only the top input context receives presses. Gamepad B is both Cancel and Run
 * ("B held on the overworld").
 */
export const DEFAULT_BINDINGS: Readonly<Record<InputAction, readonly string[]>> = {
  up: ['ArrowUp', 'KeyW', pad(PAD.up)],
  down: ['ArrowDown', 'KeyS', pad(PAD.down)],
  left: ['ArrowLeft', 'KeyA', pad(PAD.left)],
  right: ['ArrowRight', 'KeyD', pad(PAD.right)],
  confirm: ['Enter', 'NumpadEnter', 'Space', 'KeyZ', pad(PAD.a)],
  cancel: ['Escape', 'Backspace', 'KeyX', pad(PAD.b)],
  menu: ['Escape', 'KeyM', pad(PAD.start)],
  info: ['KeyI', pad(PAD.y)],
  tabPrev: ['KeyQ', pad(PAD.lb)],
  tabNext: ['KeyE', pad(PAD.rb)],
  run: ['ShiftLeft', 'ShiftRight', pad(PAD.b)],
  pageUp: ['PageUp', pad(PAD.lt)],
  pageDown: ['PageDown', pad(PAD.rt)],
};

export const isPadBinding = (b: string): boolean => b.startsWith(PAD_PREFIX);

/** The button index of a `pad:<n>` binding, or null if the string is not one. */
export function padButton(b: string): number | null {
  if (!isPadBinding(b)) return null;
  const n = Number(b.slice(PAD_PREFIX.length));
  return Number.isInteger(n) && n >= 0 ? n : null;
}

/** Lookup tables from a physical key or a pad button to the actions it triggers. */
export interface BindingTable {
  keys: ReadonlyMap<string, readonly InputAction[]>;
  buttons: ReadonlyMap<number, readonly InputAction[]>;
}

/**
 * Merges remapping over the defaults. For each action, a remapped list replaces the default
 * keyboard bindings if it holds any keyboard binding, and the default gamepad bindings if it
 * holds any gamepad binding; so remapping one device never unbinds the other.
 */
export function resolveBindings(overrides: Settings['bindings'] = {}): Record<InputAction, string[]> {
  const out = {} as Record<InputAction, string[]>;
  for (const a of INPUT_ACTIONS) {
    const def = DEFAULT_BINDINGS[a];
    const over = overrides[a];
    if (!over) {
      out[a] = [...def];
      continue;
    }
    const overKeys = over.filter((b) => !isPadBinding(b));
    const overPads = over.filter((b) => padButton(b) !== null);
    const keys = overKeys.length ? overKeys : def.filter((b) => !isPadBinding(b));
    const pads = overPads.length ? overPads : def.filter(isPadBinding);
    out[a] = [...new Set([...keys, ...pads])];
  }
  return out;
}

export function buildTable(bindings: Readonly<Record<InputAction, readonly string[]>>): BindingTable {
  const keys = new Map<string, InputAction[]>();
  const buttons = new Map<number, InputAction[]>();
  for (const a of INPUT_ACTIONS) {
    for (const b of bindings[a]) {
      const n = padButton(b);
      if (n !== null) push(buttons, n, a);
      else if (!isPadBinding(b)) push(keys, b, a);
    }
  }
  return { keys, buttons };
}

function push<K>(m: Map<K, InputAction[]>, k: K, a: InputAction): void {
  const list = m.get(k);
  if (!list) m.set(k, [a]);
  else if (!list.includes(a)) list.push(a);
}
