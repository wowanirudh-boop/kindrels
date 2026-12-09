/**
 * Notes over the battle screen (track FIX-GUIDANCE): the practice catch's tip and the first-use
 * explanations of battle terms (ST, CP, Calls, settling in, the capture and run chances, the
 * lead). They stack in one small column at the top right, never take input, and step aside while
 * a banner, the growth card, the result card or a dialog shows.
 */

const STACK_ID = 'kr-battle-notes';
const CSS_ID = 'kr-battle-tip-css';

/** How long a first-use note stays (it can also be read again in Menu → Glossary). */
export const NOTE_MS = 9000;

function ensureCss(): void {
  if (document.getElementById(CSS_ID)) return;
  const style = document.createElement('style');
  style.id = CSS_ID;
  // The battle's banners ("Broke free!", "Captured!") show over the field where the notes sit:
  // they step aside while one plays (FIX2; playtest hplay-2 048/050), and for the result card,
  // the growth card and any dialog (UX-W2).
  style.textContent = `${[
    'body:has(.kb-callout) .kr-battle-notes',
    'body:has(.kb-grow) .kr-battle-notes',
    'body:has(.kr-scrim) .kr-battle-notes',
    'body:has(.kb-commands[data-mode="end"]) .kr-battle-notes',
  ].join(',')}{visibility:hidden}`;
  document.head.append(style);
}

/** The notes' column (made on first use). */
function stack(): HTMLElement {
  const found = document.getElementById(STACK_ID);
  if (found) return found;
  ensureCss();
  const el = document.createElement('div');
  el.id = STACK_ID;
  el.className = 'kr-battle-notes';
  Object.assign(el.style, {
    // Top right, small (UX-W2): over the centre it covered the foe and the result card.
    position: 'fixed',
    top: 'calc(var(--kr-safe-top, 0px) + 8px)',
    right: 'calc(var(--kr-safe-right, 0px) + 8px)',
    maxWidth: 'min(40vw, 300px)',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    zIndex: '20',
    pointerEvents: 'none',
  });
  document.body.append(el);
  return el;
}

/**
 * Shows a note; `kind` sets its data attribute (`tip` for the practice tip, `term` for a first-use
 * explanation). Removed after `ms` when given; the caller may remove it sooner.
 */
export function showBattleNote(
  text: string,
  o: { kind: 'tip' | 'term'; term?: string; ms?: number },
): HTMLElement {
  const el = document.createElement('div');
  el.className = o.kind === 'tip' ? 'kr-battle-tip' : 'kr-battle-tip kr-battle-term';
  el.dataset.guide = o.kind === 'tip' ? 'battle-tip' : 'battle-term';
  if (o.term) el.dataset.term = o.term;
  el.setAttribute('role', 'note');
  el.textContent = text;
  Object.assign(el.style, {
    fontFamily: "Nunito, 'Fredoka', system-ui, sans-serif",
    background: o.kind === 'tip' ? 'rgba(244, 239, 230, 0.95)' : 'rgba(255, 250, 236, 0.95)',
    color: '#1b1712',
    border: `2px solid ${o.kind === 'tip' ? '#c9a24a' : '#8a5cc7'}`,
    borderRadius: '10px',
    padding: '4px 10px',
    fontSize: '13px',
    lineHeight: '1.3',
    textAlign: 'left',
  });
  const s = stack();
  // The practice tip stays on top; explanations go under it.
  if (o.kind === 'tip') s.prepend(el);
  else s.append(el);
  if (o.ms !== undefined) window.setTimeout(() => el.remove(), o.ms);
  return el;
}

/** Removes every first-use note (the battle ended). */
export function clearBattleTerms(): void {
  for (const el of document.querySelectorAll('.kr-battle-term')) el.remove();
}
