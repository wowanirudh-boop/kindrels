/**
 * TextInput and its editor. The editor has a real text box (keyboard, IME, phone keyboard);
 * after gamepad or touch use it also shows an on-screen keyboard reachable with the D-pad.
 */
import { t } from '../strings';
import { type Disableable, field } from './controls';
import { h, svgIcon } from './dom';
import { focusable } from './focusDom';
import { ICONS } from './icons';
import type { Kit } from './kit';
import { openDialog } from './overlays';

/** On-screen keyboard keys in reading order (alphabetical, not a physical layout). */
export const OSK_ROWS: readonly string[] = ['ABCDEFGHIJ', 'KLMNOPQRST', "UVWXYZ-'.!", '0123456789'];

export interface EditTextOptions {
  title: string;
  value: string;
  maxLength: number;
}

/** Resolves with the new text, or null if cancelled. */
export function editText(kit: Kit, o: EditTextOptions): Promise<string | null> {
  return new Promise((resolve) => {
    const showOsk = kit.input.lastDevice() !== 'keyboard';
    const box = h('input', {
      class: 'kr-input',
      type: 'text',
      maxlength: o.maxLength,
      autocomplete: 'off',
      spellcheck: 'false',
      'aria-label': o.title,
    });
    box.value = o.value;
    const counter = h('span', { class: 'kr-input__count', 'aria-live': 'polite' });
    let lower = false;
    const update = () => {
      counter.textContent = t('kit.charsLeft', { count: o.maxLength - box.value.length });
    };
    box.addEventListener('input', update);
    update();
    const insert = (s: string) => {
      if (box.value.length >= o.maxLength) return;
      box.value += s;
      update();
    };
    const keyFor = (
      label: string,
      onPress: () => void,
      cls = 'kr-osk__key',
      aria?: string,
      icon?: string,
    ) => {
      const k = h('button', { type: 'button', class: cls, 'aria-label': aria }, icon ? svgIcon(icon) : label);
      k.addEventListener('click', onPress);
      return focusable(k);
    };
    const letterKeys: HTMLButtonElement[] = [];
    // One grid that wraps to the dialog's width, so keys stay ≥ 44 px on a phone.
    const keys = h(
      'div',
      { class: 'kr-osk__keys' },
      ...OSK_ROWS.join('')
        .split('')
        .map((ch) => {
          const k = keyFor(ch, () => insert(lower ? ch.toLowerCase() : ch));
          if (/[A-Z]/.test(ch)) letterKeys.push(k);
          return k;
        }),
    );
    const shift = keyFor(
      t('kit.shift'),
      () => {
        lower = !lower;
        for (const k of letterKeys)
          k.textContent = lower ? (k.textContent ?? '').toLowerCase() : (k.textContent ?? '').toUpperCase();
        shift.setAttribute('aria-pressed', String(lower));
      },
      'kr-osk__key kr-osk__key--wide',
    );
    const special = h(
      'div',
      { class: 'kr-osk__row' },
      shift,
      keyFor('', () => insert(' '), 'kr-osk__key kr-osk__key--space', t('kit.space'), ICONS.space),
      keyFor(
        '',
        () => {
          box.value = box.value.slice(0, -1);
          update();
        },
        'kr-osk__key kr-osk__key--wide',
        t('kit.backspace'),
        ICONS.backspace,
      ),
    );
    const osk = showOsk ? h('div', { class: 'kr-osk' }, keys, special) : null;
    const finish = (v: string | null) => {
      d.close();
      resolve(v);
    };
    box.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== 'Escape') return;
      // Without this, the key's default action lands on the control that gets focus back once
      // the dialog closes (a text field's button would open the editor again).
      e.preventDefault();
      finish(e.key === 'Enter' ? box.value.trim() : null);
    });
    const d = openDialog(kit, {
      title: o.title,
      body: h(
        'div',
        { class: 'kr-editor' },
        h('div', { class: 'kr-input__row' }, focusable(box), counter),
        osk,
      ),
      actions: [
        { label: t('kit.cancel'), onPress: () => finish(null) },
        { label: t('kit.done'), variant: 'primary', onPress: () => finish(box.value.trim()) },
      ],
      onCancel: () => finish(null),
      initial: showOsk ? (keys.firstElementChild as HTMLElement) : box,
    });
  });
}

export interface TextInputOptions extends Disableable {
  label: string;
  value: string;
  maxLength: number;
  onChange?: (v: string) => void;
}

export function textInput(kit: Kit, o: TextInputOptions): HTMLElement {
  let value = o.value;
  const shown = h('span', { class: 'kr-text__value' });
  const render = () => {
    shown.textContent = value || t('kit.empty');
    shown.classList.toggle('kr-text__value--empty', !value);
  };
  render();
  const el = h('button', { type: 'button', class: 'kr-text' }, shown, svgIcon(ICONS.edit));
  el.addEventListener('click', async () => {
    if (o.disabledReason) return;
    const next = await editText(kit, { title: o.label, value, maxLength: o.maxLength });
    if (next !== null && next !== value) {
      value = next;
      render();
      o.onChange?.(value);
    }
  });
  return field(o.label, focusable(el), o);
}
