/**
 * The overworld's guidance (track STORY1; ui-ux §3.5 "Overworld HUD"): what tells a player
 * where they are and what to do next, without a word of tutorial in the characters' mouths.
 *
 * - The goal pill (top left): the current goal in one line, from `../story/goal.ts`. A tap or
 *   click folds it to "Goal" and back. When the goal changes it pulses and a toast says so.
 * - The area banner: the area's name (and its region's) for a few seconds on entering it.
 * - Control hints: a small panel of key glyphs for the actions just taught ("Move", "Talk"…).
 *   The glyphs follow the last device used (the UI kit's `hintGlyph`). The panel never takes
 *   pointer or key input, so it cannot block play; it fades on its own.
 */
import type { InputAction } from '../../contracts/input';
import { h, hintGlyph, type Kit, toast } from '../ui/kit';

export interface GoalView {
  key: string;
  text: string;
  detail?: string;
}

export interface Guide {
  /** Shows this goal; a new key pulses the pill and toasts "New goal". */
  setGoal(goal: GoalView | null, announce: boolean): void;
  /** The area's name banner. */
  showArea(name: string, sub?: string): void;
  /** A hint panel: each row is the actions' glyphs and a label. */
  showHints(rows: readonly { actions: readonly InputAction[]; label: string }[], ms?: number): void;
  setVisible(on: boolean): void;
  el: HTMLElement;
  dispose(): void;
}

const PAPER = 'rgba(244, 239, 230, 0.94)';
const INK = '#1b1712';

export function createGuide(kit: Kit, o: { top: string }): Guide {
  const el = h('div', {
    class: 'kr-guide',
    style: { position: 'absolute', inset: '0', 'pointer-events': 'none' },
  });

  // ---- Goal pill -------------------------------------------------------------------------
  const goalLabel = h('span', { style: { 'font-weight': '700', 'margin-right': '6px' } }, 'Goal');
  const goalText = h('span', { class: 'kr-guide__goal-text' });
  const goalDetail = h('div', {
    class: 'kr-guide__goal-detail',
    style: { 'font-size': '0.85em', opacity: '0.8', 'margin-top': '2px' },
  });
  const pill = h(
    'button',
    {
      class: 'kr-guide__goal',
      type: 'button',
      dataset: { guide: 'goal' },
      'aria-label': 'Current goal',
      style: {
        position: 'absolute',
        top: o.top,
        left: 'calc(var(--kr-safe-left, 0px) + 8px)',
        'max-width': 'min(62vw, 440px)',
        'text-align': 'left',
        background: PAPER,
        color: INK,
        border: '2px solid #c9a24a',
        'border-radius': '10px',
        padding: '6px 10px',
        font: 'inherit',
        'font-size': '15px',
        'line-height': '1.3',
        'pointer-events': 'auto',
        cursor: 'pointer',
        'box-shadow': '0 2px 6px rgba(0,0,0,0.25)',
        transition: 'transform 200ms ease',
      },
    },
    h('div', {}, goalLabel, goalText),
    goalDetail,
  );
  pill.hidden = true;
  let folded = false;
  let current: GoalView | null = null;
  const render = () => {
    goalText.textContent = folded || !current ? '' : current.text;
    goalDetail.textContent = folded || !current?.detail ? '' : current.detail;
    goalDetail.style.display = goalDetail.textContent ? '' : 'none';
    goalLabel.textContent = folded ? 'Goal ▸' : 'Goal';
  };
  pill.addEventListener('click', () => {
    folded = !folded;
    render();
    pill.blur();
  });
  // Never let the pill hold keyboard focus: the overworld reads keys.
  pill.tabIndex = -1;
  el.append(pill);

  // ---- Area banner -----------------------------------------------------------------------
  const bannerName = h('div', { style: { 'font-size': '22px', 'font-weight': '700' } });
  const bannerSub = h('div', { style: { 'font-size': '14px', opacity: '0.85' } });
  const banner = h(
    'div',
    {
      class: 'kr-guide__area',
      dataset: { guide: 'area' },
      'aria-live': 'polite',
      style: {
        position: 'absolute',
        top: '22%',
        left: '50%',
        transform: 'translateX(-50%)',
        'text-align': 'center',
        background: 'rgba(27, 23, 18, 0.72)',
        color: '#f4efe6',
        padding: '8px 22px',
        'border-radius': '12px',
        opacity: '0',
        transition: 'opacity 400ms ease',
        'white-space': 'nowrap',
      },
    },
    bannerName,
    bannerSub,
  );
  el.append(banner);
  let bannerTimer = 0;

  // ---- Hints -----------------------------------------------------------------------------
  const hints = h('div', {
    class: 'kr-guide__hints',
    dataset: { guide: 'hints' },
    role: 'note',
    style: {
      position: 'absolute',
      left: '50%',
      bottom: 'calc(var(--kr-safe-bottom, 0px) + 18%)',
      transform: 'translateX(-50%)',
      display: 'grid',
      gap: '6px',
      background: PAPER,
      color: INK,
      padding: '10px 14px',
      'border-radius': '12px',
      'box-shadow': '0 2px 8px rgba(0,0,0,0.3)',
      opacity: '0',
      transition: 'opacity 400ms ease',
      'font-size': '15px',
    },
  });
  el.append(hints);
  let hintTimer = 0;
  const glyph = (a: InputAction) =>
    h(
      'kbd',
      {
        style: {
          display: 'inline-block',
          'min-width': '1.6em',
          padding: '1px 6px',
          'margin-right': '3px',
          border: '1px solid rgba(0,0,0,0.35)',
          'border-bottom-width': '3px',
          'border-radius': '6px',
          background: '#fff',
          'text-align': 'center',
          'font-family': 'inherit',
          'font-weight': '700',
        },
      },
      hintGlyph(kit, a, kit.input.lastDevice()),
    );

  return {
    el,
    setGoal(goal, announce) {
      const changed = goal?.key !== current?.key;
      const textChanged = goal?.text !== current?.text || goal?.detail !== current?.detail;
      current = goal;
      pill.hidden = !goal;
      if (!textChanged && !changed) return;
      render();
      if (goal && changed && announce) {
        folded = false;
        render();
        pill.style.transform = 'scale(1.06)';
        window.setTimeout(() => {
          pill.style.transform = '';
        }, 600);
        toast(kit, `New goal: ${goal.text}`, 'info');
      }
    },
    showArea(name, sub) {
      bannerName.textContent = name;
      bannerSub.textContent = sub ?? '';
      bannerSub.style.display = sub ? '' : 'none';
      banner.style.opacity = '1';
      window.clearTimeout(bannerTimer);
      bannerTimer = window.setTimeout(() => {
        banner.style.opacity = '0';
      }, 2500);
    },
    showHints(rows, ms = 9000) {
      hints.replaceChildren(
        ...rows.map((r) =>
          h(
            'div',
            { style: { display: 'flex', 'align-items': 'center', gap: '8px' } },
            h('span', { style: { 'white-space': 'nowrap' } }, ...r.actions.map(glyph)),
            h('span', {}, r.label),
          ),
        ),
      );
      hints.style.opacity = '1';
      window.clearTimeout(hintTimer);
      hintTimer = window.setTimeout(() => {
        hints.style.opacity = '0';
      }, ms);
    },
    setVisible(on) {
      el.style.display = on ? '' : 'none';
    },
    dispose() {
      window.clearTimeout(bannerTimer);
      window.clearTimeout(hintTimer);
      el.remove();
    },
  };
}
