/**
 * Controls (ui-ux draft §3.9): Button, IconButton, Toggle, Segmented, Slider, Stepper,
 * HoldButton (TextInput is in ./keyboard). Each is a focus stop, at least 44 CSS px in both directions, and
 * takes `disabledReason`: a disabled control stays focusable and shows why.
 */
import { t } from '../strings';
import { hintGlyph } from './display';
import { h, svgIcon, uid } from './dom';
import type { Dir } from './focus';
import { focusable } from './focusDom';
import { ICONS } from './icons';
import type { Kit } from './kit';

export interface Disableable {
  /** When set, the control is disabled and shows this reason ("Needs …", "Locked during …"). */
  disabledReason?: string | null;
}

function reasonNode(reason: string | null | undefined, id: string): HTMLElement | null {
  return reason ? h('span', { class: 'kr-reason', id }, reason) : null;
}

/** A labelled row: the label, the control, then the disabled reason if any. */
export function field(label: string, control: HTMLElement, o: Disableable): HTMLElement {
  const labelId = uid('kr-label');
  const reasonId = uid('kr-reason');
  control.setAttribute('aria-labelledby', labelId);
  if (o.disabledReason) {
    control.setAttribute('aria-disabled', 'true');
    control.setAttribute('aria-describedby', reasonId);
  }
  return h(
    'div',
    { class: 'kr-field' },
    h('span', { class: 'kr-field__label', id: labelId }, label),
    control,
    reasonNode(o.disabledReason, reasonId),
  );
}

export interface ButtonOptions extends Disableable {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  /** Icon markup (see ./icons) shown before the label. */
  icon?: string;
}

export function button(o: ButtonOptions): HTMLButtonElement {
  const reasonId = uid('kr-reason');
  const el = h(
    'button',
    {
      type: 'button',
      class: `kr-btn kr-btn--${o.variant ?? 'secondary'}`,
      'aria-disabled': o.disabledReason ? 'true' : undefined,
      'aria-describedby': o.disabledReason ? reasonId : undefined,
    },
    o.icon ? svgIcon(o.icon) : null,
    h('span', { class: 'kr-btn__label' }, o.label),
    reasonNode(o.disabledReason, reasonId),
  );
  el.addEventListener('click', () => {
    if (!o.disabledReason) o.onPress?.();
  });
  return focusable(el);
}

export interface IconButtonOptions extends Disableable {
  icon: string;
  /** The accessible name, also shown as a tooltip. */
  label: string;
  onPress?: () => void;
}

export function iconButton(o: IconButtonOptions): HTMLButtonElement {
  const title = o.disabledReason
    ? t('kit.labelWithReason', { label: o.label, reason: o.disabledReason })
    : o.label;
  const el = h(
    'button',
    {
      type: 'button',
      class: 'kr-icon-btn',
      'aria-label': o.label,
      title,
      'aria-disabled': o.disabledReason ? 'true' : undefined,
    },
    svgIcon(o.icon),
  );
  el.addEventListener('click', () => {
    if (!o.disabledReason) o.onPress?.();
  });
  return focusable(el);
}

export interface ToggleOptions extends Disableable {
  label: string;
  value: boolean;
  onChange?: (v: boolean) => void;
}

export function toggle(o: ToggleOptions): HTMLElement {
  let value = o.value;
  const state = h('span', { class: 'kr-toggle__state' });
  const el = h(
    'button',
    { type: 'button', role: 'switch', class: 'kr-toggle' },
    h('span', { class: 'kr-toggle__track' }, h('span', { class: 'kr-toggle__knob' })),
    state,
  );
  const render = () => {
    el.setAttribute('aria-checked', String(value));
    state.textContent = value ? t('kit.on') : t('kit.off');
  };
  render();
  el.addEventListener('click', () => {
    if (o.disabledReason) return;
    value = !value;
    render();
    o.onChange?.(value);
  });
  return field(o.label, focusable(el), o);
}

export interface Option<V> {
  value: V;
  label: string;
}

export interface SegmentedOptions<V> extends Disableable {
  label: string;
  options: readonly Option<V>[];
  value: V;
  onChange?: (v: V) => void;
}

/** One focus stop; left and right choose, up and down leave. */
export function segmented<V>(o: SegmentedOptions<V>): HTMLElement {
  let index = Math.max(
    0,
    o.options.findIndex((x) => x.value === o.value),
  );
  const items = o.options.map((opt, i) =>
    h('span', { class: 'kr-seg__opt', role: 'radio', onclick: () => choose(i) }, opt.label),
  );
  const el = h('div', { class: 'kr-seg', role: 'radiogroup' }, ...items);
  const render = () =>
    items.forEach((it, i) => {
      it.setAttribute('aria-checked', String(i === index));
    });
  const choose = (i: number) => {
    if (o.disabledReason || i === index || i < 0 || i >= items.length) return;
    index = i;
    render();
    o.onChange?.((o.options[i] as Option<V>).value);
  };
  render();
  focusable(el, {
    nav: (d: Dir) => {
      if (d !== 'left' && d !== 'right') return false;
      const next = index + (d === 'right' ? 1 : -1);
      if (next < 0 || next >= items.length) return false;
      choose(next);
      return !o.disabledReason;
    },
    activate: () => choose((index + 1) % items.length),
  });
  return field(o.label, el, o);
}

export interface RangeOptions extends Disableable {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange?: (v: number) => void;
  /** How the value reads; defaults to the number. */
  format?: (v: number) => string;
}

function rangeModel(o: RangeOptions, render: (v: number) => void) {
  const step = o.step ?? 1;
  let value = o.value;
  const set = (v: number): boolean => {
    const clamped = Math.min(o.max, Math.max(o.min, Math.round(v / step) * step));
    if (o.disabledReason || clamped === value) return false;
    value = clamped;
    render(value);
    o.onChange?.(value);
    return true;
  };
  return { step, get: () => value, set };
}

/** One focus stop; left and right adjust, a pointer drags along the track. */
export function slider(o: RangeOptions): HTMLElement {
  const fill = h('span', { class: 'kr-slider__fill' });
  const thumb = h('span', { class: 'kr-slider__thumb' });
  const out = h('span', { class: 'kr-slider__value' });
  const track = h('span', { class: 'kr-slider__track' }, fill, thumb);
  const el = h('div', { class: 'kr-slider', role: 'slider' }, track, out);
  const fmt = o.format ?? String;
  const render = (v: number) => {
    const f = o.max > o.min ? (v - o.min) / (o.max - o.min) : 0;
    fill.style.width = `${f * 100}%`;
    thumb.style.left = `${f * 100}%`;
    out.textContent = fmt(v);
    el.setAttribute('aria-valuenow', String(v));
    el.setAttribute('aria-valuetext', fmt(v));
  };
  el.setAttribute('aria-valuemin', String(o.min));
  el.setAttribute('aria-valuemax', String(o.max));
  const m = rangeModel(o, render);
  render(m.get());
  const fromPointer = (e: PointerEvent) => {
    const r = track.getBoundingClientRect();
    const f = r.width ? (e.clientX - r.left) / r.width : 0;
    m.set(o.min + Math.min(1, Math.max(0, f)) * (o.max - o.min));
  };
  el.addEventListener('pointerdown', (e) => {
    el.setPointerCapture?.(e.pointerId);
    fromPointer(e);
  });
  el.addEventListener('pointermove', (e) => {
    if (e.buttons) fromPointer(e);
  });
  focusable(el, {
    nav: (d) => (d === 'left' || d === 'right' ? m.set(m.get() + (d === 'right' ? m.step : -m.step)) : false),
    page: (d) => m.set(m.get() + d * m.step * 10),
    activate: () => undefined,
  });
  return field(o.label, el, o);
}

/** One focus stop with − and + buttons for pointers; left and right step. */
export function stepper(o: RangeOptions): HTMLElement {
  const out = h('span', { class: 'kr-stepper__value', 'aria-live': 'polite' });
  const fmt = o.format ?? String;
  const m = rangeModel(o, (v) => {
    out.textContent = fmt(v);
  });
  out.textContent = fmt(m.get());
  const minus = h(
    'span',
    { class: 'kr-stepper__btn', 'aria-hidden': 'true', onclick: () => m.set(m.get() - m.step) },
    svgIcon(ICONS.minus),
  );
  const plus = h(
    'span',
    { class: 'kr-stepper__btn', 'aria-hidden': 'true', onclick: () => m.set(m.get() + m.step) },
    svgIcon(ICONS.plus),
  );
  const el = h('div', { class: 'kr-stepper', role: 'spinbutton' }, minus, out, plus);
  el.setAttribute('aria-valuemin', String(o.min));
  el.setAttribute('aria-valuemax', String(o.max));
  focusable(el, {
    nav: (d) => (d === 'left' || d === 'right' ? m.set(m.get() + (d === 'right' ? m.step : -m.step)) : false),
    activate: () => undefined,
  });
  return field(o.label, el, o);
}

export interface HoldButtonOptions extends Disableable {
  label: string;
  onConfirm: () => void;
  holdMs?: number;
  /**
   * A Confirm still held from the press that opened this button's dialog starts the hold at once,
   * so press-and-hold on "Choose" runs straight through (FIX-MENUS). Let go early and nothing is
   * armed: only a fresh press arms the tap alternative.
   */
  continueHeld?: boolean;
}

/** Hold to confirm. The tap alternative: a short press arms it, a second press confirms. */
export const HOLD_MS = 900;

export function holdButton(kit: Kit, o: HoldButtonOptions): HTMLButtonElement {
  const holdMs = o.holdMs ?? HOLD_MS;
  const fill = h('span', { class: 'kr-hold__fill' });
  // Name the key (FIX-MENUS; playtest: "not discoverable without a mouse").
  const idleHint = () => {
    const device = kit.input.lastDevice();
    return device === 'touch'
      ? t('kit.holdTouch')
      : t('kit.holdKey', { key: hintGlyph(kit, 'confirm', device) });
  };
  const hint = h('span', { class: 'kr-hold__hint' }, idleHint());
  const reasonId = uid('kr-reason');
  const el = h(
    'button',
    {
      type: 'button',
      class: 'kr-btn kr-btn--danger kr-hold',
      'aria-disabled': o.disabledReason ? 'true' : undefined,
      'aria-describedby': o.disabledReason ? reasonId : undefined,
    },
    fill,
    h('span', { class: 'kr-btn__label' }, o.label),
    hint,
    reasonNode(o.disabledReason, reasonId),
  );
  let armed = false;
  let run = 0;
  let pointerDown = false;
  let frame = 0;
  const win = () => el.ownerDocument.defaultView as Window;
  const setFill = (f: number) => {
    fill.style.transform = `scaleX(${f})`;
  };
  const reset = () => {
    win().cancelAnimationFrame(frame);
    setFill(0);
  };
  const confirmNow = () => {
    reset();
    armed = false;
    hint.textContent = idleHint();
    o.onConfirm();
  };
  const start = (stillHeld: () => boolean, armOnRelease = true) => {
    if (o.disabledReason) return;
    if (armed) {
      confirmNow();
      return;
    }
    // Each hold has its own token: an older hold's loop (a carried-over Confirm) never cancels or
    // arms a newer one.
    const id = ++run;
    const t0 = win().performance.now();
    const tick = () => {
      if (id !== run) return;
      const f = (win().performance.now() - t0) / holdMs;
      if (!stillHeld()) {
        reset();
        if (!armOnRelease) return;
        armed = true;
        hint.textContent = t('kit.pressAgain');
        return;
      }
      if (f >= 1) confirmNow();
      else {
        setFill(f);
        frame = win().requestAnimationFrame(tick);
      }
    };
    frame = win().requestAnimationFrame(tick);
  };
  el.addEventListener('pointerdown', () => {
    pointerDown = true;
    start(() => pointerDown);
  });
  const up = () => {
    pointerDown = false;
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('pointerleave', up);
  el.addEventListener('blur', () => {
    run++;
    armed = false;
    hint.textContent = idleHint();
    reset();
  });
  if (o.continueHeld && kit.input.held('confirm')) {
    // Only the press that opened the control carries over: if Confirm was released, or a newer
    // press already started a hold before this frame, starting here would cancel that hold and
    // its press-again arming (a quick press on the control within one frame was lost).
    const opened = run;
    win().requestAnimationFrame(() => {
      if (run !== opened || !kit.input.held('confirm')) return;
      if (el.isConnected && el.ownerDocument.activeElement === el)
        start(() => kit.input.held('confirm') && el.ownerDocument.activeElement === el, false);
    });
  }
  return focusable(el, { activate: () => start(() => kit.input.held('confirm')) });
}
