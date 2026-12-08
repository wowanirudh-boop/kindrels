/**
 * Touch: long press (Info, 450 ms) and the visible touch controls of the overworld HUD: a
 * floating stick (or a D-pad), A, B, Menu and a Run toggle (ui-ux draft §3.4, §3.6). The
 * controls feed the window-level input service, like the keyboard and the gamepad.
 */
import type { InputAction, Unsubscribe } from '../../../contracts/input';
import type { Settings } from '../../../contracts/ui';
import { ROOT_CONTEXT } from '../../../platform/input/service';
import { FloatingStick, STICK_RADIUS_DP } from '../../../platform/input/stick';
import { t } from '../strings';
import { h, svgIcon } from './dom';
import { ICONS } from './icons';
import type { Kit } from './kit';

export const LONG_PRESS_MS = 450;
/** A press that moves further than this (CSS px) is a drag, not a long press. */
export const LONG_PRESS_SLOP = 10;

/** Calls `onLong` after a press held still for 450 ms, otherwise `onTap` on release. */
export function longPress(
  el: HTMLElement,
  o: { onLong: () => void; onTap?: () => void; ms?: number },
): Unsubscribe {
  const win = el.ownerDocument.defaultView as Window;
  let timer = 0;
  let start: { id: number; x: number; y: number } | null = null;
  let fired = false;
  const down = (e: PointerEvent) => {
    start = { id: e.pointerId, x: e.clientX, y: e.clientY };
    fired = false;
    win.clearTimeout(timer);
    timer = win.setTimeout(() => {
      fired = true;
      o.onLong();
    }, o.ms ?? LONG_PRESS_MS);
  };
  const move = (e: PointerEvent) => {
    if (
      start &&
      e.pointerId === start.id &&
      Math.hypot(e.clientX - start.x, e.clientY - start.y) > LONG_PRESS_SLOP
    ) {
      win.clearTimeout(timer);
      start = null;
    }
  };
  const up = (e: PointerEvent) => {
    if (!start || e.pointerId !== start.id) return;
    win.clearTimeout(timer);
    start = null;
    if (!fired) o.onTap?.();
  };
  const cancel = () => {
    win.clearTimeout(timer);
    start = null;
  };
  const menu = (e: Event) => e.preventDefault();
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', cancel);
  el.addEventListener('contextmenu', menu);
  return () => {
    cancel();
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', cancel);
    el.removeEventListener('contextmenu', menu);
  };
}

/**
 * The input contexts under which the touch controls show: nothing modal is open. Any other
 * context on top (a dialogue box, a choice, a menu, a shop, a battle's commands: every kit
 * focus layer pushes one) hides them all, so they never cover an overlay (track TOUCH1).
 */
export const TOUCH_FREE_CONTEXTS: readonly string[] = [ROOT_CONTEXT, 'overworld'];

/** How long after a control's release its trailing click is still swallowed (ms). */
export const CLICK_GUARD_MS = 400;

/** Set on <html> while full-screen touch controls show, so other layers can keep clear. */
export const TOUCH_SHOWN_ATTR = 'data-kr-touch';

export interface TouchControlsOptions {
  layout?: Settings['touchLayout'];
  leftHanded?: boolean;
  /** Render inside this element instead of over the whole screen (the gallery does). */
  inline?: boolean;
  /**
   * Hide while a modal input context is on top (see TOUCH_FREE_CONTEXTS). Default: on, except
   * inline.
   */
  autoHide?: boolean;
}

export interface TouchControls {
  el: HTMLElement;
  dispose(): void;
}

/** A button that holds an action while pressed. */
function holdKey(kit: Kit, a: InputAction, label: string, cls: string, content: Node | string): HTMLElement {
  const el = h('button', { type: 'button', class: `kr-touch__btn ${cls}`, 'aria-label': label }, content);
  const release = () => kit.input.touchRelease(a);
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    el.setPointerCapture?.(e.pointerId);
    kit.input.touchPress(a);
  });
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('lostpointercapture', release);
  return el;
}

export function touchControls(kit: Kit, o: TouchControlsOptions = {}): TouchControls {
  const layout = o.layout ?? 'stick';
  const cleanups: Array<() => void> = [];
  /** Drops whatever the controls hold (the stick, a pressed button); Run stays latched. */
  const releases: Array<() => void> = [];
  let move: HTMLElement;
  if (layout === 'stick') {
    // At rest the stick is drawn faintly in the middle of its zone (FIX2; playtest hplay-2 P006:
    // "no visible stick"), so the player sees where to drag; a touch moves it under the thumb.
    const base = h('span', { class: 'kr-stick__base' });
    const knob = h('span', { class: 'kr-stick__knob' });
    move = h(
      'div',
      {
        class: 'kr-touch__move kr-stick kr-stick--rest',
        'aria-label': t('touch.stick'),
        role: 'application',
      },
      base,
      knob,
    );
    let stick = new FloatingStick(STICK_RADIUS_DP * kit.k());
    const draw = () => {
      const r = move.getBoundingClientRect();
      move.classList.toggle('kr-stick--rest', !stick.active);
      if (!stick.active) {
        base.style.transform = knob.style.transform = '';
        return;
      }
      const oPt = stick.origin;
      const k = stick.knob;
      base.style.transform = `translate(${oPt.x - r.left}px, ${oPt.y - r.top}px)`;
      knob.style.transform = `translate(${k.x - r.left}px, ${k.y - r.top}px)`;
    };
    move.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!stick.active) stick = new FloatingStick(STICK_RADIUS_DP * kit.k());
      if (stick.begin(e.pointerId, e.clientX, e.clientY)) move.setPointerCapture?.(e.pointerId);
      kit.input.setTouchStick(stick.vector());
      draw();
    });
    move.addEventListener('pointermove', (e) => {
      stick.move(e.pointerId, e.clientX, e.clientY);
      if (stick.active) kit.input.setTouchStick(stick.vector());
      draw();
    });
    const end = (e: PointerEvent) => {
      stick.end(e.pointerId);
      if (!stick.active) kit.input.setTouchStick(null);
      draw();
    };
    move.addEventListener('pointerup', end);
    move.addEventListener('pointercancel', end);
    releases.push(() => {
      stick.cancel();
      draw();
    });
    // The input service drops the stick on blur; the drawing follows.
    const onBlur = () => {
      stick.cancel();
      draw();
    };
    const win = kit.root.ownerDocument.defaultView as Window;
    win.addEventListener('blur', onBlur);
    cleanups.push(() => win.removeEventListener('blur', onBlur));
  } else {
    const dir = (a: 'up' | 'down' | 'left' | 'right') =>
      holdKey(kit, a, t(`touch.button.${a}`), `kr-dpad__${a}`, svgIcon(ICONS.back));
    move = h('div', { class: 'kr-touch__move kr-dpad' }, dir('up'), dir('left'), dir('right'), dir('down'));
  }
  const runState = h('span', { class: 'kr-sr' });
  const run = h(
    'button',
    { type: 'button', class: 'kr-touch__btn kr-touch__run', 'aria-pressed': 'false' },
    svgIcon(ICONS.run),
    runState,
  );
  const renderRun = () => {
    const on = kit.input.held('run');
    run.setAttribute('aria-pressed', String(on));
    runState.textContent = on ? t('touch.runOn') : t('touch.runOff');
  };
  renderRun();
  run.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    kit.input.touchToggle('run');
    renderRun();
  });
  // The toggle is released on blur or a hidden page; keep the button honest.
  const win = kit.root.ownerDocument.defaultView as Window;
  const poll = win.setInterval(renderRun, 500);
  cleanups.push(() => win.clearInterval(poll));
  const actions = h(
    'div',
    { class: 'kr-touch__actions' },
    holdKey(kit, 'cancel', t('touch.button.cancel'), 'kr-touch__b', t('pad.1')),
    holdKey(kit, 'confirm', t('touch.button.confirm'), 'kr-touch__a', t('pad.0')),
    run,
  );
  const menu = holdKey(kit, 'menu', t('touch.button.menu'), 'kr-touch__menu', svgIcon(ICONS.menu));
  const el = h(
    'div',
    {
      class: `kr-touch${o.inline ? ' kr-touch--inline' : ''}${o.leftHanded ? ' kr-touch--left' : ''}`,
      dataset: { layout },
    },
    move,
    actions,
    menu,
  );
  const release = () => {
    for (const r of releases) r();
    kit.input.setTouchStick(null);
    for (const a of ['confirm', 'cancel', 'menu', 'up', 'down', 'left', 'right'] as const)
      kit.input.touchRelease(a);
  };
  // A press on a control can open an overlay under the finger (Menu opens the menu, A starts a
  // dialogue). The browser's click that follows the release would then land on that overlay (the
  // scrim closes the menu, the box skips a line), so the click that ends a control press is
  // swallowed. pointerdown's preventDefault does not stop that click.
  let armed = false;
  let disarm = 0;
  el.addEventListener(
    'pointerdown',
    () => {
      armed = true;
      win.clearTimeout(disarm);
    },
    true,
  );
  const onUp = () => {
    if (!armed) return;
    win.clearTimeout(disarm);
    disarm = win.setTimeout(() => {
      armed = false;
    }, CLICK_GUARD_MS);
  };
  const onClick = (e: Event) => {
    if (!armed) return;
    armed = false;
    win.clearTimeout(disarm);
    e.preventDefault();
    e.stopPropagation();
  };
  win.addEventListener('pointerup', onUp, true);
  win.addEventListener('pointercancel', onUp, true);
  win.addEventListener('click', onClick, true);
  cleanups.push(() => {
    win.clearTimeout(disarm);
    win.removeEventListener('pointerup', onUp, true);
    win.removeEventListener('pointercancel', onUp, true);
    win.removeEventListener('click', onClick, true);
  });
  const html = kit.root.ownerDocument.documentElement;
  if (!o.inline && (o.autoHide ?? true)) {
    const sync = (top: string) => {
      const show = TOUCH_FREE_CONTEXTS.includes(top);
      if (show === !el.hidden) return;
      el.hidden = !show;
      if (show) html.setAttribute(TOUCH_SHOWN_ATTR, 'shown');
      else {
        html.removeAttribute(TOUCH_SHOWN_ATTR);
        release();
      }
    };
    el.hidden = true;
    sync(kit.input.topContext());
    cleanups.push(kit.input.onContextChange(sync));
  }
  return {
    el,
    dispose: () => {
      for (const c of cleanups) c();
      release();
      if (!o.inline) html.removeAttribute(TOUCH_SHOWN_ATTR);
      el.remove();
    },
  };
}
