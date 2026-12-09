/**
 * The screen host (ui-ux §3.2): screens are routed by id on a stack. Back pops exactly one
 * screen; opening an id that is already on the stack returns to it instead of stacking a second
 * copy. Each screen is a focus layer, so keyboard and gamepad reach every control; the top
 * screen redraws when the model changes, keeping the focused control and the scroll position.
 */
import type { KindrelUid } from '../../../contracts/ids';
import type { DialogueLine, ScreenId, UiService } from '../../../contracts/ui';
import {
  confirmDialog,
  domLayer,
  type FocusLayer,
  focusablesIn,
  focusId,
  h,
  type Kit,
  kindrelPicker,
  kindrelPortrait,
  openDialog,
  textBox,
  toast,
} from '../kit';
import { formPortrait } from './art';
import { hideCoveredCanvases } from './cover';
import { kindrelName, type ShellModel } from './model';
import { st } from './strings';

/** What a screen draws: its element and, optionally, the control to focus first. */
export interface ScreenView {
  el: HTMLElement;
  initial?: HTMLElement;
  /**
   * The control to focus after this redraw, over the kept focus (FIX-MENUS: after Storage's "Add to
   * team" the kept focus sat on the next Kindrel's Add button, so a second Enter added another).
   */
  focus?: HTMLElement;
  /** Cancel (Esc, B, Back) on this screen; defaults to closing it. */
  onCancel?(): void;
  dispose?(): void;
}

export interface ScreenCtx<P = unknown> {
  kit: Kit;
  model: ShellModel;
  host: ScreenHost;
  params: P;
  /** Per-screen state kept across redraws (the open tab, a filter, a scroll position). */
  state: Record<string, unknown>;
  /** Closes this screen, resolving its `open` promise. */
  close(result?: unknown): void;
  /** Redraws this screen now. */
  redraw(): void;
}

export type ScreenFactory = (ctx: ScreenCtx) => ScreenView;

/** Screen ids beyond the contract's `ScreenId`: views this track adds (the HUD is not a screen). */
export type ShellScreenId = ScreenId | 'talentFixture';

interface Entry {
  id: ShellScreenId;
  ctx: ScreenCtx;
  view: ScreenView | null;
  layer: FocusLayer | null;
  wrap: HTMLElement;
  resolve: (v: unknown) => void;
  /** Shows the game canvas again that this screen hid while it covered it (see `cover.ts`). */
  uncover: (() => void) | null;
}

export class ScreenHost implements UiService {
  private readonly stack: Entry[] = [];
  private readonly factories = new Map<ShellScreenId, ScreenFactory>();
  private readonly unsub: () => void;
  /** Called when the last screen closes (the shell returns to the overworld or the title). */
  onEmpty: (() => void) | null = null;

  constructor(
    readonly kit: Kit,
    readonly model: ShellModel,
    /** Where screens are mounted (inside the kit root, below the overlay). */
    readonly mount: HTMLElement,
  ) {
    this.unsub = model.onChange(() => this.redrawTop());
  }

  register(id: ShellScreenId, f: ScreenFactory): this {
    this.factories.set(id, f);
    return this;
  }

  ids(): ShellScreenId[] {
    return this.stack.map((e) => e.id);
  }

  top(): ShellScreenId | null {
    return this.stack[this.stack.length - 1]?.id ?? null;
  }

  open(id: ScreenId | ShellScreenId, params?: unknown): Promise<unknown> {
    const existing = this.stack.findIndex((e) => e.id === id);
    if (existing >= 0) {
      while (this.stack.length - 1 > existing) this.pop();
      const e = this.stack[existing] as Entry;
      if (params !== undefined) e.ctx.params = params;
      this.render(e);
      return Promise.resolve(undefined);
    }
    const factory = this.factories.get(id);
    if (!factory) throw new Error(`no screen "${id}"`);
    return new Promise((resolve) => {
      const wrap = h('div', { class: 'kr-shell__screen', dataset: { screen: id } });
      this.mount.append(wrap);
      const below = this.stack[this.stack.length - 1];
      if (below) {
        below.wrap.hidden = true;
        below.wrap.setAttribute('inert', '');
        // A hidden screen covers nothing: the new screen decides for itself (see `render`).
        this.uncover(below);
      }
      const entry: Entry = {
        id,
        ctx: undefined as never,
        view: null,
        layer: null,
        wrap,
        resolve,
        uncover: null,
      };
      entry.ctx = {
        kit: this.kit,
        model: this.model,
        host: this,
        params,
        state: {},
        close: (result) => this.closeEntry(entry, result),
        redraw: () => this.render(entry),
      };
      this.stack.push(entry);
      this.render(entry);
    });
  }

  /** Back: pops exactly one screen. */
  back(): void {
    this.pop();
  }

  /** Closes every screen. */
  /** Closes every screen without calling `onEmpty` (the caller decides what comes next). */
  closeAll(): void {
    const empty = this.onEmpty;
    this.onEmpty = null;
    try {
      while (this.stack.length) this.pop();
    } finally {
      this.onEmpty = empty;
    }
  }

  private pop(result?: unknown): void {
    const e = this.stack[this.stack.length - 1];
    if (e) this.closeEntry(e, result);
  }

  private closeEntry(e: Entry, result?: unknown): void {
    const i = this.stack.indexOf(e);
    if (i < 0) return;
    // Close anything above it first.
    while (this.stack.length - 1 > i) this.pop();
    this.stack.pop();
    this.uncover(e);
    e.view?.dispose?.();
    e.layer?.pop();
    e.wrap.remove();
    const below = this.stack[this.stack.length - 1];
    if (below) {
      below.wrap.hidden = false;
      below.wrap.removeAttribute('inert');
      this.render(below);
    }
    e.resolve(result);
    if (!this.stack.length) this.onEmpty?.();
  }

  private uncover(e: Entry): void {
    e.uncover?.();
    e.uncover = null;
  }

  private redrawTop(): void {
    const e = this.stack[this.stack.length - 1];
    if (e) this.render(e);
  }

  private render(e: Entry): void {
    const factory = this.factories.get(e.id) as ScreenFactory;
    // Keep the focus position (by index among the focus stops) and the scroll offsets.
    const old = e.view?.el;
    const stops = old ? focusablesIn(old).map((f) => f.id) : [];
    const cur = e.layer?.current() ?? null;
    const index = cur ? stops.indexOf(cur) : -1;
    const keyed = old?.ownerDocument.activeElement?.closest('[data-key]')?.getAttribute('data-key') ?? null;
    const scrolls = old
      ? [...old.querySelectorAll<HTMLElement>('[data-scroll]')].map((s) => s.scrollTop)
      : [];
    const pageScroll = e.wrap.scrollTop;
    e.view?.dispose?.();
    e.layer?.pop();
    const view = factory(e.ctx);
    e.view = view;
    e.wrap.replaceChildren(view.el);
    // Hide the game canvas while this opaque screen covers it; the new hold is taken before the
    // old one is let go, so a redraw never shows the canvas for a frame.
    const was = e.uncover;
    e.uncover = e.wrap.hidden ? null : hideCoveredCanvases(view.el);
    was?.();
    e.wrap.scrollTop = pageScroll;
    view.el.querySelectorAll<HTMLElement>('[data-scroll]').forEach((s, i) => {
      s.scrollTop = scrolls[i] ?? 0;
    });
    const list = focusablesIn(view.el);
    const byKey = keyed ? view.el.querySelector<HTMLElement>(`[data-key="${CSS.escape(keyed)}"]`) : null;
    const keepId =
      (byKey && focusId(byKey)) ?? (index >= 0 ? list[Math.min(index, list.length - 1)]?.id : undefined);
    const forcedId = view.focus ? (focusId(view.focus) ?? undefined) : undefined;
    const initialId = forcedId ?? keepId ?? (view.initial ? (focusId(view.initial) ?? undefined) : undefined);
    e.layer = domLayer(this.kit.focus, view.el, {
      name: `screen:${e.id}`,
      onCancel: () => (view.onCancel ? view.onCancel() : this.closeEntry(e)),
      ...(initialId ? { initial: initialId } : {}),
    });
  }

  dispose(): void {
    this.closeAll();
    this.unsub();
  }

  // ---- UiService ------------------------------------------------------------------------

  say(lines: DialogueLine[]): Promise<number | null> {
    return textBox(this.kit, { lines, speed: this.model.state.settings.textSpeed });
  }

  confirm(o: { title: string; body: string; hold?: boolean }): Promise<boolean> {
    return confirmDialog(this.kit, o);
  }

  toast(text: string, kind: 'info' | 'success' | 'warn' = 'info'): void {
    toast(this.kit, text, kind);
  }

  pickKindrel(o: {
    filter?: (uid: KindrelUid) => string | null;
    title?: string;
  }): Promise<KindrelUid | null> {
    const db = this.model.db;
    return new Promise((resolve) => {
      const d = openDialog(this.kit, {
        title: o.title ?? st('pick.title'),
        body: kindrelPicker({
          entries: this.model.state.party.map((k) => ({
            uid: k.uid,
            name: kindrelName(k, db),
            level: k.level,
            types: db.forms.get(k.formId)?.types ?? [],
          })),
          // The real art, as on the Team screen (FIX-MENUS).
          portrait: (p, sizeDp) => {
            const k = this.model.state.party.find((x) => x.uid === p.uid);
            return k
              ? formPortrait(k.formId, { name: p.name, types: p.types, sizeDp })
              : kindrelPortrait(p, sizeDp);
          },
          ...(o.filter ? { filter: (u: string) => o.filter?.(u as KindrelUid) ?? null } : {}),
          onPick: (uid) => {
            d.close();
            resolve(uid as KindrelUid);
          },
        }),
        onCancel: () => {
          d.close();
          resolve(null);
        },
      });
    });
  }
}
