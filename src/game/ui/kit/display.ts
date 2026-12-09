/**
 * Chips, bars and display components (ui-ux draft §3.7, §3.9): StatusChip, StageBadge,
 * ExpertiseBadge, Bar, Pips, KeyHint, LockNotice, KindrelPortrait and KindrelPicker.
 * Meaning is never carried by colour alone: every chip has text and a shape.
 */

import type { StageStat } from '../../../contracts/battle';
import type { TypeId } from '../../../contracts/ids';
import type { InputAction, InputDevice } from '../../../contracts/input';
import type { MajorStatusId } from '../../../contracts/statuses';
import { padButton } from '../../../platform/input/bindings';
import { type StringId, t } from '../strings';
import { typeChip } from '../types/chip';
import { TYPE_STYLES } from '../types/typeStyle';
import { inkOn } from './color';
import { h, svgIcon, uid } from './dom';
import { focusable } from './focusDom';
import { ICONS } from './icons';
import type { Kit } from './kit';
import { COLOR } from './tokens';

export type ChipStatus = MajorStatusId | 'confused';

/** Each status: a colour and a glyph whose outline differs from the others. */
export const STATUS_LOOK: Readonly<Record<ChipStatus, { color: string; icon: string }>> = {
  burn: { color: '#D2542A', icon: '<path d="M12 3l8 16H4z"/>' },
  frostbite: {
    color: '#6CC3DA',
    icon: '<path d="M11 3h2v18h-2zM3 11h18v2H3zM5.6 4.2l14.2 14.2l-1.4 1.4L4.2 5.6zM18.4 4.2l1.4 1.4L5.6 19.8l-1.4-1.4z"/>',
  },
  poison: { color: '#8E4BAA', icon: '<circle cx="12" cy="12" r="8"/>' },
  venom: {
    color: '#5E2C74',
    icon: '<path d="M8 3c2 4 5 7 5 10a5 5 0 0 1-10 0c0-3 3-6 5-10zM17 8c1.5 3 4 5 4 7.5a4 4 0 0 1-8 0c0-.5.1-1 .3-1.5"/>',
  },
  paralysis: { color: '#E8B923', icon: '<path d="M13 2L5 13h5l-2 9l9-12h-5l2-8z"/>' },
  sleep: { color: '#7D8AA8', icon: '<path d="M5 4h14v3L9.5 17H19v3H5v-3l9.5-10H5z"/>' },
  confused: {
    color: '#C76B9C',
    icon: '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 12a2 2 0 1 1 2-2a4 4 0 1 1-4-4a6 6 0 1 1-6 6"/>',
  },
};

export function statusChip(s: ChipStatus): HTMLElement {
  const look = STATUS_LOOK[s];
  return h(
    'span',
    {
      class: 'kr-chip kr-status-chip',
      style: { 'background-color': look.color, color: inkOn(look.color, COLOR.dark, COLOR.light) },
      dataset: { status: s },
    },
    svgIcon(look.icon),
    h('span', {}, t(`status.${s}.short`)),
    h('span', { class: 'kr-sr' }, t(`status.${s}`)),
  );
}

/** A stat stage: arrow shape and signed number, never colour alone. */
export function stageBadge(stat: StageStat, stage: number): HTMLElement {
  const up = stage > 0;
  const p = { stat: t(`stat.${stat}`), n: Math.abs(stage) };
  const text = up ? t('kit.stage.up', p) : t('kit.stage.down', p);
  return h(
    'span',
    { class: `kr-chip kr-stage kr-stage--${up ? 'up' : 'down'}`, 'aria-label': text },
    svgIcon(up ? ICONS.stageUp : ICONS.stageDown),
    h('span', { 'aria-hidden': 'true' }, text),
  );
}

export function expertiseBadge(type: TypeId, points: number): HTMLElement {
  return h(
    'span',
    { class: 'kr-chip kr-expertise' },
    typeChip(type),
    h('span', {}, t('kit.expertise', { points })),
  );
}

export type BarKind = 'hp' | 'stamina' | 'xp' | 'ep' | 'expertise';

/** HP turns amber at 50 % and red at 20 %, with notches at both marks and a pattern per band. */
export const HP_MID = 0.5;
export const HP_LOW = 0.2;

export interface BarOptions {
  kind: BarKind;
  value: number;
  max: number;
  /** A preview value (damage or gain), drawn as a ghost segment. */
  ghost?: number;
  /** Show "HP 84/120" (the player's side); the foe's bars show no numbers. */
  numbers?: boolean;
}

export function hpBand(f: number): 'good' | 'mid' | 'low' {
  return f <= HP_LOW ? 'low' : f <= HP_MID ? 'mid' : 'good';
}

export function bar(o: BarOptions): HTMLElement {
  const f = o.max > 0 ? Math.min(1, Math.max(0, o.value / o.max)) : 0;
  const g = o.ghost === undefined || o.max <= 0 ? null : Math.min(1, Math.max(0, o.ghost / o.max));
  const label = t(`kit.bar.${o.kind}`, { value: o.value, max: o.max });
  const band = o.kind === 'hp' ? hpBand(f) : null;
  return h(
    'div',
    {
      class: `kr-bar kr-bar--${o.kind}`,
      role: 'meter',
      'aria-label': label,
      'aria-valuenow': o.value,
      'aria-valuemin': 0,
      'aria-valuemax': o.max,
      dataset: band ? { band } : {},
    },
    h(
      'div',
      { class: 'kr-bar__track' },
      g !== null
        ? h('div', {
            class: 'kr-bar__ghost',
            style: { left: `${Math.min(f, g) * 100}%`, width: `${Math.abs(g - f) * 100}%` },
          })
        : null,
      h('div', { class: 'kr-bar__fill', style: { width: `${f * 100}%` } }),
      o.kind === 'hp' ? h('i', { class: 'kr-bar__notch', style: { left: `${HP_MID * 100}%` } }) : null,
      o.kind === 'hp' ? h('i', { class: 'kr-bar__notch', style: { left: `${HP_LOW * 100}%` } }) : null,
    ),
    o.numbers ? h('span', { class: 'kr-bar__num', 'aria-hidden': 'true' }, label) : null,
  );
}

export function pips(o: { kind: 'cp' | 'mastery' | 'party'; filled: number; total: number }): HTMLElement {
  const label = t(`kit.pips.${o.kind}`, { filled: o.filled, total: o.total });
  return h(
    'span',
    { class: `kr-pips kr-pips--${o.kind}`, role: 'img', 'aria-label': label, title: label },
    ...Array.from({ length: o.total }, (_, i) =>
      h('i', { class: i < o.filled ? 'kr-pip kr-pip--on' : 'kr-pip' }),
    ),
  );
}

const KEY_NAMES: Record<string, Extract<StringId, `key.${string}`>> = {
  Enter: 'key.enter',
  NumpadEnter: 'key.enter',
  Escape: 'key.escape',
  ShiftLeft: 'key.shift',
  ShiftRight: 'key.shift',
  Space: 'key.space',
  Backspace: 'key.backspace',
  PageUp: 'key.pageUp',
  PageDown: 'key.pageDown',
  ArrowUp: 'key.up',
  ArrowDown: 'key.down',
  ArrowLeft: 'key.left',
  ArrowRight: 'key.right',
};

/** The glyph text for one binding string. */
export function bindingLabel(b: string): string {
  const n = padButton(b);
  if (n !== null) return n <= 15 ? t(`pad.${n as PadIndex}`) : t('pad.other', { n });
  const named = KEY_NAMES[b];
  if (named) return t(named);
  const m = /^(?:Key|Digit)(.)$/.exec(b);
  return m ? (m[1] as string) : b;
}
type PadIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;

export function hintGlyph(kit: Kit, a: InputAction, device: InputDevice): string {
  if (device === 'touch') return t(`touch.${a}`);
  const list = kit.input.bindingsFor(a);
  const b = list.find((x) => (padButton(x) !== null) === (device === 'gamepad'));
  return b ? bindingLabel(b) : t(`touch.${a}`);
}

/** "[Z] Confirm": the glyph follows the last device used. */
export function keyHint(kit: Kit, a: InputAction, label: string): HTMLElement {
  const glyph = h('kbd', { class: 'kr-keyhint__glyph' });
  const el = h('span', { class: 'kr-keyhint' }, glyph, h('span', {}, label));
  const render = (d: InputDevice) => {
    glyph.textContent = hintGlyph(kit, a, d);
    el.dataset.device = d;
  };
  render(kit.input.lastDevice());
  const off = kit.input.onDeviceChange((d) => {
    if (!el.isConnected && el.dataset.mounted) off();
    else render(d);
  });
  queueMicrotask(() => {
    el.dataset.mounted = '1';
  });
  return el;
}

/** A padlock and the reason; locked controls are shown disabled, never hidden. */
export function lockNotice(reason: string): HTMLElement {
  return h('div', { class: 'kr-lock', role: 'note' }, svgIcon(ICONS.lock), h('span', {}, reason));
}

export interface KindrelPreview {
  uid: string;
  name: string;
  level: number;
  types: readonly TypeId[];
}

/**
 * Flat placeholder art (a rounded body in the first type's colour) until creature art lands.
 * Replace with the art renderer's output; the size and frame stay.
 */
export function kindrelPortrait(k: Pick<KindrelPreview, 'name' | 'types'>, sizeDp = 72): HTMLElement {
  const a = TYPE_STYLES[k.types[0] ?? 'normal'].color;
  const b = TYPE_STYLES[k.types[1] ?? k.types[0] ?? 'normal'].color;
  const art = svgIcon(
    [
      `<ellipse cx="12" cy="15" rx="8" ry="6.5" fill="${a}"/><ellipse cx="12" cy="17" rx="4.5" ry="3.4" fill="${b}"/>`,
      `<path d="M6 10l-1.5-5l4.5 3zM18 10l1.5-5l-4.5 3z" fill="${a}"/>`,
      '<circle cx="9.3" cy="13" r="1.1" fill="#1B1712"/><circle cx="14.7" cy="13" r="1.1" fill="#1B1712"/>',
    ].join(''),
    k.name,
    'kr-portrait__art',
  );
  return h('span', { class: 'kr-portrait', style: { '--kr-size': String(sizeDp) } }, art);
}

/**
 * A grid of Kindrel cards. The filter returns why one cannot be picked (it stays visible,
 * dimmed, with the reason), or null.
 */
export function kindrelPicker(o: {
  entries: readonly KindrelPreview[];
  filter?: (uid: string) => string | null;
  onPick: (uid: string) => void;
  /**
   * The Kindrel's picture (FIX-MENUS: the item target picker showed placeholder shapes while the
   * party screen showed the real art). Default: the flat placeholder.
   */
  portrait?: (k: KindrelPreview, sizeDp: number) => HTMLElement;
}): HTMLElement {
  const cards = o.entries.map((k) => {
    const reason = o.filter?.(k.uid) ?? null;
    const reasonId = uid('kr-reason');
    const card = h(
      'button',
      {
        type: 'button',
        class: 'kr-kcard',
        'aria-disabled': reason ? 'true' : undefined,
        'aria-describedby': reason ? reasonId : undefined,
      },
      o.portrait ? o.portrait(k, 56) : kindrelPortrait(k, 56),
      h(
        'span',
        { class: 'kr-kcard__text' },
        h('span', { class: 'kr-kcard__name' }, k.name),
        h('span', { class: 'kr-kcard__lv' }, t('kit.level', { level: k.level })),
        h('span', { class: 'kr-kcard__types' }, ...k.types.map((ty) => typeChip(ty))),
        reason ? h('span', { class: 'kr-reason', id: reasonId }, reason) : null,
      ),
    );
    card.addEventListener('click', () => {
      if (!reason) o.onPick(k.uid);
    });
    return focusable(card);
  });
  return h('div', { class: 'kr-picker', role: 'group' }, ...cards);
}
