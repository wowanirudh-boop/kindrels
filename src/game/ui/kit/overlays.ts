/**
 * Overlays (ui-ux draft §3.9): Dialog, ConfirmDialog, InfoSheet, Tooltip, Toast, and the
 * dialogue TextBox. A dialog is a focus layer: it takes the input until it closes, and the
 * content behind it is inert.
 */
import type { DialogueLine } from '../../../contracts/ui';
import { t } from '../strings';
import { afterDialogue, ConfirmBurst, confirmedRecently, noteDialogueConfirm } from './burst';
import { button, holdButton, iconButton } from './controls';
import { keyHint } from './display';
import { h, uid } from './dom';
import { domLayer, focusable, focusablesIn, focusId } from './focusDom';
import { ICONS } from './icons';
import { type Kit, toastRegion } from './kit';
import { fillTextTokens } from './textTokens';
import { motionMs } from './tokens';

export interface DialogAction {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  onPress: () => void;
  disabledReason?: string | null;
}

export interface DialogOptions {
  title: string;
  body: Node | string;
  /** Buttons along the bottom; built with `button`. */
  actions?: DialogAction[];
  /** Extra controls (for example a HoldButton) after the actions. */
  extra?: HTMLElement[];
  /** Cancel (Esc, B, the scrim, the close button). Omit to make the dialog uncancellable. */
  onCancel?: () => void;
  kind?: 'dialog' | 'sheet';
  /**
   * The control to focus first. Default: the first control in the body, else the first action
   * (FIX-MENUS: Options opened on its Back button, scrolled to the bottom, title out of view).
   */
  initial?: HTMLElement;
}

export interface DialogHandle {
  el: HTMLElement;
  close(): void;
}

/** Makes everything in the kit root except `keep` and the toasts inert; returns the undo. */
function inertOthers(kit: Kit, keep: HTMLElement): () => void {
  const changed: Element[] = [];
  const candidates = [...kit.root.children, ...kit.overlay.children];
  for (const el of candidates) {
    if (el === kit.overlay || el === keep || el.classList.contains('kr-toasts')) continue;
    if (!el.hasAttribute('inert')) {
      el.setAttribute('inert', '');
      changed.push(el);
    }
  }
  return () => {
    for (const el of changed) el.removeAttribute('inert');
  };
}

export function openDialog(kit: Kit, o: DialogOptions): DialogHandle {
  const titleId = uid('kr-title');
  const kind = o.kind ?? 'dialog';
  const actions = (o.actions ?? []).map((a) =>
    button({
      label: a.label,
      variant: a.variant ?? 'secondary',
      onPress: a.onPress,
      disabledReason: a.disabledReason,
    }),
  );
  const closeBtn = o.onCancel
    ? iconButton({ icon: ICONS.close, label: t('kit.close'), onPress: o.onCancel })
    : null;
  const panel = h(
    'div',
    { class: `kr-${kind}`, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
    h(
      'div',
      { class: 'kr-dialog__head' },
      h('h2', { class: 'kr-dialog__title', id: titleId }, o.title),
      closeBtn,
    ),
    h('div', { class: 'kr-dialog__body' }, o.body),
    actions.length || o.extra?.length
      ? h('div', { class: 'kr-dialog__actions' }, ...actions, ...(o.extra ?? []))
      : null,
  );
  const wrap = h(
    'div',
    { class: `kr-scrim kr-scrim--${kind}` },
    h('div', { class: 'kr-scrim__shade', onclick: () => o.onCancel?.() }),
    panel,
  );
  kit.overlay.append(wrap);
  const undoInert = inertOthers(kit, wrap);
  const body = panel.querySelector<HTMLElement>('.kr-dialog__body');
  const firstInBody = body ? focusablesIn(body)[0] : undefined;
  const bodyEl = firstInBody
    ? (body?.querySelector<HTMLElement>(`[data-kr-f="${firstInBody.id}"]`) ?? undefined)
    : undefined;
  const layer = domLayer(kit.focus, panel, {
    name: kind,
    onCancel: o.onCancel,
    initialEl: o.initial ?? bodyEl ?? actions[0] ?? undefined,
  });
  let open = true;
  return {
    el: panel,
    close: () => {
      if (!open) return;
      open = false;
      // Un-inert first, so the layer below can take focus back.
      undoInert();
      layer.pop();
      wrap.remove();
    },
  };
}

export interface ConfirmOptions {
  title: string;
  body: string;
  /** Require a hold (with its tap alternative) for destructive choices. */
  hold?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
}

export function confirmDialog(kit: Kit, o: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    let d: DialogHandle | null = null;
    const done = (v: boolean) => {
      d?.close();
      resolve(v);
    };
    const confirmLabel = o.confirmLabel ?? t('kit.confirm');
    const cancelLabel = o.cancelLabel ?? t('kit.cancel');
    const holder = o.hold ? holdButton(kit, { label: confirmLabel, onConfirm: () => done(true) }) : null;
    const actions: DialogAction[] = [{ label: cancelLabel, onPress: () => done(false) }];
    if (!o.hold) actions.push({ label: confirmLabel, variant: 'primary', onPress: () => done(true) });
    d = openDialog(kit, {
      title: o.title,
      body: h('p', {}, o.body),
      actions,
      extra: holder ? [holder] : [],
      onCancel: () => done(false),
    });
  });
}

/** A details sheet: from the bottom in portrait, from the side otherwise. */
export function infoSheet(kit: Kit, o: { title: string; body: Node | string }): Promise<void> {
  return new Promise((resolve) => {
    const d = openDialog(kit, {
      title: o.title,
      body: o.body,
      kind: 'sheet',
      onCancel: () => {
        d.close();
        resolve();
      },
    });
  });
}

/** Shows `text` beside `anchor` while it has focus or a hovering pointer. */
export function tooltip(kit: Kit, anchor: HTMLElement, text: string): HTMLElement {
  const id = uid('kr-tip');
  const tip = h('div', { class: 'kr-tooltip', role: 'tooltip', id, hidden: true }, text);
  anchor.setAttribute('aria-describedby', id);
  kit.overlay.append(tip);
  const show = () => {
    if (!anchor.isConnected) {
      tip.remove();
      return;
    }
    tip.hidden = false;
    const r = anchor.getBoundingClientRect();
    const root = kit.overlay.getBoundingClientRect();
    tip.style.left = `${r.left - root.left + r.width / 2}px`;
    tip.style.top = `${r.top - root.top}px`;
  };
  const hide = () => {
    tip.hidden = true;
  };
  anchor.addEventListener('focus', show);
  anchor.addEventListener('blur', hide);
  anchor.addEventListener('pointerenter', show);
  anchor.addEventListener('pointerleave', hide);
  return tip;
}

/** How long a toast stays (ms). Toasts are information only, never a timed input. */
export const TOAST_MS = 2500;

export function toast(kit: Kit, text: string, kind: 'info' | 'success' | 'warn' = 'info'): HTMLElement {
  const el = h('div', { class: `kr-toast kr-toast--${kind}` }, text);
  toastRegion(kit).append(el);
  const win = kit.root.ownerDocument.defaultView as Window;
  win.setTimeout(() => {
    el.classList.add('kr-toast--out');
    win.setTimeout(() => el.remove(), motionMs(200, kit.look().motion));
  }, TOAST_MS);
  return el;
}

/** A press and release within this time and distance is a tap (the dialogue's tap anywhere). */
const TAP_MS = 500;
const TAP_SLOP_PX = 16;

/** Characters per second for text speeds 0–2; speed 3 is instant. */
export const TEXT_CPS = [30, 60, 120] as const;

export interface TextBoxOptions {
  lines: DialogueLine[];
  /** Settings.textSpeed. */
  speed?: 0 | 1 | 2 | 3;
  /** Adds content to a choice button after its label (UX1: the starter cards). */
  decorate?: (button: HTMLButtonElement, index: number) => void;
  /** A class on the box while it shows choices (for a card layout). */
  choicesClass?: string;
  /**
   * A picture of the speaker above the box (FIX2: classmates spoke as bare name tags), or null
   * for none. Asked once per line that has a speaker.
   */
  portrait?: (speaker: string) => HTMLElement | null;
  /** The choice Cancel (Esc, B) picks while choices wait (a "Done" or "Back"); none: Cancel waits. */
  cancelIndex?: number;
  /**
   * A lasting choice (FIX3b: the first partner, a region's booking): keyboard and gamepad Confirm
   * cannot answer it with the burst of presses that hurried the lines before it (`ConfirmBurst`).
   */
  guardChoices?: boolean;
  /** The choice the focus starts on (default the first). */
  initialChoice?: number;
  /**
   * Offers "Skip scene" (FIX-DIALOGUE): a button on the box and the Menu key (Esc, M, Start).
   * Called when the player skips; the box then closes and resolves with null.
   */
  onSkip?: () => void;
}

/**
 * Hold to fast-forward (FIX-DIALOGUE): Confirm held this long (or a finger held down on the
 * screen for `TAP_MS`) finishes the line and then advances one box every `FAST_FORWARD_STEP_MS`.
 * It never answers a choice; a held key that reaches the next box keeps going at once.
 */
export const FAST_FORWARD_HOLD_MS = 350;
export const FAST_FORWARD_STEP_MS = 90;
/** Whether a hold is fast-forwarding now (it carries over to the next box while still held). */
let fastForwarding = false;
/** Since when a finger (or the mouse) is held down on the page outside a control, or null. */
let pointerDownSince: number | null = null;
let pointerWatched: Document | null = null;
/**
 * Watches presses on the page once, for the hold: a box that opens while the finger is still
 * down (the hold just closed the box before it) keeps fast-forwarding.
 */
function watchPointer(doc: Document): void {
  if (pointerWatched === doc) return;
  pointerWatched = doc;
  const win = doc.defaultView as Window;
  doc.addEventListener(
    'pointerdown',
    (e) => {
      const el = e.target instanceof Element ? e.target : null;
      const control = !!el?.closest(
        '.kr-textbox__choices, .kr-textbox__skip, .kr-dialog, .kr-touch, .kr-scrim',
      );
      pointerDownSince = control ? null : win.performance.now();
    },
    true,
  );
  const up = () => {
    pointerDownSince = null;
  };
  doc.addEventListener('pointerup', up, true);
  doc.addEventListener('pointercancel', up, true);
}

/**
 * The dialogue box. Confirm (or a tap) finishes the line being typed, then advances; a line
 * with choices waits for one. Never auto-advances. Resolves with the chosen index, or null.
 */
export function textBox(kit: Kit, o: TextBoxOptions): Promise<number | null> {
  const speed = o.speed ?? 1;
  const speaker = h('div', { class: 'kr-textbox__speaker' });
  const text = h('p', { class: 'kr-textbox__text' });
  const live = h('div', { class: 'kr-sr', 'aria-live': 'polite' });
  const choices = h('div', { class: 'kr-textbox__choices' });
  // The advance cue (UX1): the Confirm key for the device in use ("Enter", "A", "Tap") and a
  // bobbing arrow, so it is always clear how to go on.
  const more = h(
    'span',
    { class: 'kr-textbox__more', 'aria-hidden': 'true' },
    keyHint(kit, 'confirm', ''),
    h('span', { class: 'kr-textbox__arrow' }, '▼'),
  );
  const box = h('div', { class: 'kr-textbox' }, speaker, text, more, choices, live);
  const advance = focusable(
    h('button', { type: 'button', class: 'kr-textbox__advance', 'aria-label': t('kit.next') }),
    {
      activate: () => {
        noteDialogueConfirm();
        next();
      },
    },
  );
  /** Holds back keyboard Confirm on the choices of a guarded box (`guardChoices`). */
  const burst = new ConfirmBurst();
  advance.addEventListener('click', () => next());
  box.prepend(advance);
  // "Skip scene" (FIX-DIALOGUE): a plain button, no focus stop, so arrows and Enter keep to the
  // dialogue; the Menu key does the same.
  const skipBtn = o.onSkip
    ? h(
        'button',
        { type: 'button', class: 'kr-textbox__skip', tabindex: '-1', dataset: { textbox: 'skip' } },
        keyHint(kit, 'menu', t('kit.skipScene')),
      )
    : null;
  const skip = () => {
    if (!o.onSkip) return;
    o.onSkip();
    close();
    resolveFn(null);
  };
  if (skipBtn) {
    skipBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      skip();
    });
    box.append(skipBtn);
  }
  kit.overlay.append(box);
  const win = kit.root.ownerDocument.defaultView as Window;
  let resolveFn: (v: number | null) => void = () => undefined;
  const layer = domLayer(kit.focus, box, {
    name: 'dialogue',
    onCancel: () => {
      const line = o.lines[i];
      const ci = o.cancelIndex;
      if (!typing() && line?.choices?.length && ci !== undefined && ci >= 0 && ci < line.choices.length) {
        close();
        resolveFn(ci);
        return;
      }
      next();
    },
  });
  if (o.onSkip) kit.input.onPress('menu', () => skip());
  let i = -1;
  let shown = 0;
  let full = '';
  let timer = 0;
  const typing = () => shown < full.length;
  const finishLine = () => {
    win.clearInterval(timer);
    shown = full.length;
    text.textContent = full;
    more.hidden = !!o.lines[i]?.choices?.length;
    showChoices();
  };
  const showChoices = () => {
    const line = o.lines[i];
    if (!line?.choices?.length) return;
    choices.replaceChildren(
      ...line.choices.map((c, ci) => {
        const b = button({
          label: fillTextTokens(c),
          onPress: () => {
            close();
            resolveFn(ci);
          },
        });
        // Keyboard and gamepad Confirm; a pointer or a tap clicks the button and is never held back.
        focusable(b, {
          activate: () => {
            noteDialogueConfirm();
            if (!o.guardChoices || burst.pass()) b.click();
          },
        });
        o.decorate?.(b, ci);
        return b;
      }),
    );
    if (o.guardChoices && (confirmedRecently() || kit.input.held('confirm'))) burst.hold();
    box.classList.add('kr-textbox--choices');
    if (o.choicesClass) box.classList.add(o.choicesClass);
    // While choices wait, the box-wide advance control is no focus stop (FIX2: arrow keys moved
    // focus onto it, so the ring vanished and Enter did nothing).
    advance.hidden = true;
    const start = choices.children[o.initialChoice ?? 0] ?? choices.firstElementChild;
    const first = start && focusId(start);
    if (first) layer.focus(first, kit.input.lastDevice() !== 'touch');
  };
  const close = () => {
    win.clearInterval(timer);
    win.clearInterval(ffTimer);
    win.document.removeEventListener('pointerdown', tapDown, true);
    win.document.removeEventListener('pointerup', tapUp, true);
    layer.pop();
    box.remove();
    afterDialogue.hold();
  };
  const next = () => {
    if (typing()) {
      finishLine();
      return;
    }
    if (o.lines[i]?.choices?.length) return;
    i++;
    const line = o.lines[i];
    if (!line) {
      close();
      resolveFn(null);
      return;
    }
    speaker.textContent = line.speaker ?? '';
    speaker.hidden = !line.speaker;
    box.querySelector(':scope > .kr-textbox__portrait')?.remove();
    const face = line.speaker && o.portrait ? o.portrait(line.speaker) : null;
    if (face) {
      face.classList.add('kr-textbox__portrait');
      face.setAttribute('aria-hidden', 'true');
      box.append(face);
    }
    box.classList.toggle('kr-textbox--speaker', !!line.speaker);
    choices.replaceChildren();
    box.classList.remove('kr-textbox--choices');
    advance.hidden = false;
    more.hidden = true;
    full = fillTextTokens(line.text);
    live.textContent = line.speaker
      ? t('kit.spokenLine', { speaker: line.speaker, text: line.text })
      : line.text;
    shown = 0;
    text.textContent = '';
    if (speed === 3) {
      finishLine();
      return;
    }
    const cps = TEXT_CPS[speed];
    timer = win.setInterval(
      () => {
        shown = Math.min(full.length, shown + 1);
        text.textContent = full.slice(0, shown);
        if (!typing()) finishLine();
      },
      Math.round(1000 / cps),
    );
  };
  // A tap anywhere on the screen advances the line too (FIX3b; playtest speedrun-h: a 3–4 line
  // monologue took about 8 taps aimed at the box), unless it lands on a control of its own or the
  // line waits for a choice. Pointer events, not click: the world's canvas cancels the touch's
  // click. A tap is a press and release close together, both after the box opened.
  const openedAt = win.performance.now();
  let down: { id: number; x: number; y: number; at: number } | null = null;
  const onControl = (t: EventTarget | null) => {
    const el = t instanceof Element ? t : null;
    return (
      !el ||
      box.contains(el) ||
      !!el.closest('button, a, input, select, textarea, [role="button"], [data-kr-f], .kr-touch, .kr-scrim')
    );
  };
  const tapDown = (e: PointerEvent) => {
    down =
      e.timeStamp > openedAt && !onControl(e.target)
        ? { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp }
        : null;
  };
  const tapUp = (e: PointerEvent) => {
    const d = down;
    down = null;
    if (!d || d.id !== e.pointerId || e.timeStamp - d.at > TAP_MS) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > TAP_SLOP_PX) return;
    if (o.lines[i]?.choices?.length && !typing()) return;
    next();
  };
  win.document.addEventListener('pointerdown', tapDown, true);
  win.document.addEventListener('pointerup', tapUp, true);
  // Hold to fast-forward: Confirm (keyboard, gamepad) or a finger held down past a tap.
  let heldSince: number | null = null;
  let lastStep = Number.NEGATIVE_INFINITY;
  watchPointer(win.document);
  const ffTimer = win.setInterval(() => {
    const now = win.performance.now();
    const finger = pointerDownSince !== null && now - pointerDownSince >= TAP_MS;
    if (!kit.input.held('confirm') && !finger) {
      heldSince = null;
      fastForwarding = false;
      return;
    }
    heldSince ??= now;
    if (!fastForwarding && now - heldSince < FAST_FORWARD_HOLD_MS) return;
    fastForwarding = true;
    if (o.lines[i]?.choices?.length && !typing()) return;
    if (now - lastStep < FAST_FORWARD_STEP_MS) return;
    lastStep = now;
    // A finger's hold must not also count as a tap when it lifts.
    if (finger) down = null;
    next();
  }, 30);
  return new Promise((resolve) => {
    resolveFn = resolve;
    next();
  });
}
