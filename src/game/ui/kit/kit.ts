/** The kit context: the services every component that needs more than its own element uses. */
import type { Unsubscribe } from '../../../contracts/input';
import type { Viewport, ViewportService } from '../../../contracts/ui';
import type { WindowInput } from '../../../platform/input';
import { h } from './dom';
import { FocusManager } from './focus';
import { trackInputKind } from './focusDom';
import { ensureKitStyles } from './styles';
import { applyTokens, DEFAULT_LOOK, type KitLook } from './tokens';

export interface Kit {
  readonly root: HTMLElement;
  readonly input: WindowInput;
  readonly focus: FocusManager;
  readonly viewport: ViewportService;
  /** Dialogs, sheets, toasts and tooltips go here, above the content. */
  readonly overlay: HTMLElement;
  look(): KitLook;
  setLook(look: Partial<KitLook>): void;
  /** CSS px per dp now. */
  k(): number;
  /** Removes listeners; the root's content is left to the caller. */
  dispose(): void;
}

/**
 * The player's text size for every kit on the page (UX-W1: the in-world menu's Options): kits
 * created later start with it, and live kits take it at once. A kit's own `setLook` still wins.
 */
let sharedTextScale: KitLook['textScale'] | null = null;
const liveKits = new Set<(textScale: KitLook['textScale']) => void>();

export function setSharedTextScale(textScale: KitLook['textScale']): void {
  sharedTextScale = textScale;
  for (const fn of liveKits) fn(textScale);
}

export function createKit(root: HTMLElement, input: WindowInput, viewport: ViewportService): Kit {
  ensureKitStyles(root.ownerDocument);
  trackInputKind(root.ownerDocument);
  root.classList.add('kr-root');
  const overlay = h('div', { class: 'kr-overlay' });
  const toasts = h('div', { class: 'kr-toasts', 'aria-live': 'polite', role: 'status' });
  overlay.append(toasts);
  root.append(overlay);
  let look = {
    ...DEFAULT_LOOK,
    motion: prefersReducedMotion(root) ? 'reduced' : 'full',
    ...(sharedTextScale !== null ? { textScale: sharedTextScale } : {}),
  } as KitLook;
  const apply = (v: Viewport) => {
    applyTokens(root, v.k, look);
    root.dataset.krLayout = v.layout;
    const s = v.safe;
    root.style.setProperty('--kr-safe', `${s.top}px ${s.right}px ${s.bottom}px ${s.left}px`);
    for (const side of ['top', 'right', 'bottom', 'left'] as const)
      root.style.setProperty(`--kr-safe-${side}`, `${s[side]}px`);
  };
  apply(viewport.get());
  const unsub: Unsubscribe = viewport.onChange(apply);
  // Subscribe once per kit so the input service never keeps a closed dialog alive through its hints.
  const offDevice = input.onDeviceChange(() => {
    for (const hint of root.querySelectorAll('.kr-keyhint'))
      hint.dispatchEvent(new Event('kr-device-change'));
  });
  const onShared = (textScale: KitLook['textScale']) => {
    look = { ...look, textScale };
    apply(viewport.get());
  };
  liveKits.add(onShared);
  return {
    root,
    input,
    focus: new FocusManager(input),
    viewport,
    overlay,
    look: () => look,
    setLook: (l) => {
      look = { ...look, ...l };
      apply(viewport.get());
    },
    k: () => viewport.get().k,
    dispose: () => {
      unsub();
      offDevice();
      liveKits.delete(onShared);
    },
  };
}

function prefersReducedMotion(el: HTMLElement): boolean {
  // The player's Animations option (src/game/ui/prefs.ts marks <html>), or the system setting.
  if (el.ownerDocument.documentElement.getAttribute('data-kr-anim') === 'reduced') return true;
  const w = el.ownerDocument.defaultView;
  return !!w?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** The toast region inside the overlay. */
export const toastRegion = (kit: Kit): HTMLElement => kit.overlay.querySelector('.kr-toasts') as HTMLElement;
