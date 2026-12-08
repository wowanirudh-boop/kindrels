/**
 * The new-game look picker (track C1): the player chooses one of the presets (`PLAYER_LOOKS`)
 * before the game starts. Each preset is drawn by the overworld painter, front and side, at
 * three times the world's scale. A dialog of the UI kit: arrow keys, the D-pad or a tap move
 * between the cards and choose the one focused, Confirm on a card starts with it (FIX3b), a tap
 * chooses a card and Start confirms; Back (Esc, B) returns to the title.
 */
import { PLAYER_LOOKS } from '../../../content/art/characters/looks';
import type { CharacterLook } from '../../../content/art/characters/types';
import { focusable, h, type Kit, openDialog } from '../ui/kit';
import { CELL_H, CELL_W, type Facing, paintFrame, STILL } from '../world/render/actors/paint';

/**
 * Pixels per cell unit in the picker's drawings: three times the world's scale, more on
 * high-density screens so the figures stay sharp at the card's size.
 */
function pickerScale(): number {
  const dpr = typeof devicePixelRatio === 'number' ? devicePixelRatio : 1;
  return Math.min(8, Math.max(3, Math.round(3 * dpr)));
}
const VIEWS: readonly Facing[] = ['down', 'left'];
/** Cell units between the views (a figure is about 22 wide), and the empty margins cropped. */
const STEP = 24;
const TRIM_X = 4;
const TRIM_TOP = 2;

/** A canvas with `look` drawn in each of `VIEWS`, side by side. */
export function lookCanvas(look: CharacterLook, scale = pickerScale()): HTMLCanvasElement {
  const w = CELL_W + STEP * (VIEWS.length - 1) - 2 * TRIM_X;
  const canvas = h('canvas', {
    width: String(w * scale),
    height: String((CELL_H - TRIM_TOP) * scale),
    'aria-hidden': 'true',
    style: {
      width: '100%',
      height: 'auto',
      'max-height': 'min(32vh, 200px)',
      'object-fit': 'contain',
      display: 'block',
    },
  });
  const ctx = canvas.getContext('2d');
  if (ctx)
    VIEWS.forEach((facing, i) => {
      const x = (i * STEP - TRIM_X) * scale;
      paintFrame({ ctx, x, y: -TRIM_TOP * scale, scale }, look, facing, STILL);
    });
  return canvas;
}

const words = (id: string) => id.replace(/-/g, ' ');

/** What a screen reader hears for a preset: its hair, headwear and outfit. */
export function lookDescription(look: CharacterLook): string {
  const parts = [`${words(look.hair)} hair`];
  if (look.headwear !== 'none') parts.push(words(look.headwear));
  parts.push(words(look.outfit));
  if (look.accessory !== 'none') parts.push(words(look.accessory));
  return parts.join(', ');
}

/**
 * Opens the picker; resolves with the chosen preset's index, or null when the player backs
 * out. `initial` is the preset chosen when it opens.
 */
export function pickPlayerLook(kit: Kit, initial = 0): Promise<number | null> {
  return new Promise((resolve) => {
    let chosen = Math.min(Math.max(0, initial), PLAYER_LOOKS.length - 1);
    const cards = PLAYER_LOOKS.map((look, i) => {
      const label = `Look ${i + 1}`;
      const card = h(
        'button',
        {
          type: 'button',
          class: 'kr-kcard kr-look',
          role: 'radio',
          'aria-label': `${label}: ${lookDescription(look)}`,
          dataset: { look: String(i) },
          style: {
            display: 'flex',
            'flex-direction': 'column',
            'align-items': 'center',
            gap: '4px',
            padding: '8px 6px',
            'text-align': 'center',
          },
        },
        lookCanvas(look),
        h('span', { class: 'kr-kcard__name' }, label),
      );
      card.addEventListener('click', () => choose(i));
      // A radio group: moving the keyboard focus chooses the card, and Confirm on it starts the
      // game (FIX3b: Enter on the highlighted look did nothing; the player had to click Start).
      card.addEventListener('focus', () => choose(i));
      return focusable(card, {
        activate: () => {
          choose(i);
          done(i);
        },
      });
    });
    const render = () =>
      cards.forEach((c, i) => {
        const on = i === chosen;
        c.setAttribute('aria-checked', String(on));
        c.style.background = on ? 'var(--kr-paper-deep)' : '';
        c.style.borderColor = on ? 'var(--kr-accent)' : '';
        c.style.boxShadow = on ? 'inset 0 0 0 3px var(--kr-accent)' : '';
      });
    const choose = (i: number) => {
      chosen = i;
      render();
    };
    render();
    const grid = h(
      'div',
      {
        class: 'kr-look-grid',
        role: 'radiogroup',
        'aria-label': 'Looks',
        style: {
          display: 'grid',
          gap: '8px',
          'grid-template-columns': 'repeat(auto-fit, minmax(min(100%, 136px), 1fr))',
        },
      },
      ...cards,
    );
    const done = (v: number | null) => {
      d.close();
      resolve(v);
    };
    const d = openDialog(kit, {
      title: 'Choose your look',
      body: grid,
      actions: [
        { label: 'Back', onPress: () => done(null) },
        { label: 'Start', variant: 'primary', onPress: () => done(chosen) },
      ],
      onCancel: () => done(null),
      initial: cards[chosen],
    });
    d.el.style.width = 'min(100%, 720px)';
    d.el.dataset.lookPicker = '';
    const [back, start] = d.el.querySelectorAll<HTMLElement>('.kr-dialog__actions button');
    if (back) back.dataset.look = 'back';
    if (start) start.dataset.look = 'start';
  });
}
