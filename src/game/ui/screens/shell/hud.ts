/**
 * The overworld HUD (ui-ux §3.5, UI-4): the area name (shown for 2.5 s on entering an area), a
 * collapsible objective line, the Menu button with a dot when a Kindrel can evolve or has unspent
 * Talent points, and the touch controls on touch devices. Everything sits in the top row, so in
 * portrait it stays clear of the touch band at the bottom. The region accent follows the area.
 */
import { formOf } from '../../../../engine/progression/kindrel';
import { offeredNodes, talentBudget } from '../../../../engine/progression/talents';
import { applyRegionAccent, h, ICONS, type Kit, svgIcon, type TouchControls, touchControls } from '../../kit';
import type { ShellModel } from '../model';
import { st } from '../strings';

/** How long the area name stays (ms). */
export const AREA_NAME_MS = 2500;

export interface AreaInfo {
  id: string;
  name: string;
  regionId: string;
}

export interface HudOptions {
  kit: Kit;
  model: ShellModel;
  openMenu: () => void;
  /** The current area, or null while none is loaded. */
  area: () => AreaInfo | null;
  objective?: () => string | null;
}

export interface Hud {
  el: HTMLElement;
  /** Re-reads the area and the attention dot. */
  refresh(): void;
  dispose(): void;
}

/** True when some Kindrel in the team can evolve or has Talent points to spend. */
export function needsAttention(model: ShellModel): boolean {
  const db = model.db;
  return model.state.party.some((k) => {
    if (model.canEvolve(k)) return true;
    const b = talentBudget(k, offeredNodes(db, formOf(db, k.formId)));
    return b.free >= 5;
  });
}

export function mountHud(o: HudOptions): Hud {
  const { kit, model } = o;
  const areaName = h('div', { class: 'kr-hud__area', role: 'status', 'aria-live': 'polite', hidden: true });
  const objectiveText = h('span', { class: 'kr-hud__objective-text' });
  let collapsed = false;
  const objective = h(
    'button',
    {
      type: 'button',
      class: 'kr-hud__objective',
      'aria-expanded': 'true',
      onclick: () => {
        collapsed = !collapsed;
        objective.setAttribute('aria-expanded', String(!collapsed));
        objectiveText.hidden = collapsed;
      },
    },
    h('span', { class: 'kr-hud__objective-label' }, st('hud.objective')),
    objectiveText,
  );
  const dot = h(
    'span',
    { class: 'kr-hud__dot', hidden: true },
    h('span', { class: 'kr-sr' }, st('hud.attention')),
  );
  const menu = h(
    'button',
    { type: 'button', class: 'kr-hud__menu', 'aria-label': st('hud.menu'), onclick: () => o.openMenu() },
    svgIcon(ICONS.menu),
    dot,
  );
  const saving = h('span', { class: 'kr-hud__saving', hidden: true }, st('hud.saving'));
  const bar = h(
    'div',
    { class: 'kr-hud__bar' },
    h('div', { class: 'kr-hud__left' }, areaName, objective),
    saving,
    menu,
  );
  const el = h('div', { class: 'kr-hud' }, bar);
  kit.root.append(el);

  let touch: TouchControls | null = null;
  const coarse = kit.root.ownerDocument.defaultView?.matchMedia?.('(pointer: coarse)').matches ?? false;
  const syncTouch = () => {
    const want = coarse || kit.input.lastDevice() === 'touch';
    if (want && !touch) {
      touch = touchControls(kit, {
        layout: model.state.settings.touchLayout,
        leftHanded: model.state.settings.leftHanded,
      });
      kit.root.append(touch.el);
    }
  };
  syncTouch();
  const offDevice = kit.input.onDeviceChange(() => syncTouch());

  let lastArea = '';
  let hideTimer = 0;
  const win = kit.root.ownerDocument.defaultView as Window;
  const refresh = () => {
    const a = o.area();
    if (a && a.id !== lastArea) {
      lastArea = a.id;
      areaName.textContent = a.name;
      areaName.hidden = false;
      el.dataset.area = a.id;
      applyRegionAccent(kit.root, a.regionId);
      win.clearTimeout(hideTimer);
      hideTimer = win.setTimeout(() => {
        areaName.hidden = true;
      }, AREA_NAME_MS);
    }
    const obj = o.objective?.() ?? null;
    objective.hidden = !obj;
    objectiveText.textContent = obj ?? '';
    dot.hidden = !needsAttention(model);
    menu.dataset.attention = dot.hidden ? '0' : '1';
  };
  refresh();
  const poll = win.setInterval(refresh, 400);
  const offModel = model.onChange(refresh);
  return {
    el,
    refresh,
    dispose: () => {
      win.clearInterval(poll);
      win.clearTimeout(hideTimer);
      offDevice();
      offModel();
      (touch as TouchControls | null)?.dispose();
      el.remove();
    },
  };
}
