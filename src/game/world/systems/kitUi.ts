/**
 * The world's dialogue through the UI kit (`textBox`): a kit root laid over the canvas that
 * lets pointer events through except on its own boxes. The text box pushes its own input
 * context, so a confirm press advances the dialogue and never reaches the overworld.
 */
import { getInput } from '../../../platform/input';
import { getViewport } from '../../../platform/viewport';
import { createKit, h, textBox, toast } from '../../ui/kit';
import { playPrefs } from '../../ui/prefs';
import { endSkip, inScene, lineSeen, markLineSeen, skipActive, startSkip } from '../../ui/seenLines';
import { noteSpoken } from '../../ui/spoken';
import type { WorldUi } from './ui';

/**
 * A richer look for one particular choice (UX1): `match` recognises the options, `decorate`
 * fills each button, and `confirm` (optional) asks again before the answer is final.
 */
export interface ChoiceEnhancer {
  match(options: readonly string[]): boolean;
  decorate(button: HTMLButtonElement, index: number): void;
  choicesClass?: string;
  confirm?(index: number): { text: string; yes: string; no: string } | null;
}
let enhancer: ChoiceEnhancer | null = null;
/** Sets (or clears) the enhancer; the play loop sets the starter picker's. */
export function setChoiceEnhancer(e: ChoiceEnhancer | null): void {
  enhancer = e;
}

let portrait: ((speaker: string) => HTMLElement | null) | null = null;
/** Sets (or clears) who has a picture above the dialogue box; the play loop sets the cast's. */
export function setSpeakerPortrait(fn: ((speaker: string) => HTMLElement | null) | null): void {
  portrait = fn;
}
const withPortrait = () => (portrait ? { portrait } : {});

export function createKitUi(doc: Document = document): WorldUi {
  const root = h('div', {
    class: 'kr-world-ui',
    style: { position: 'fixed', inset: '0', 'pointer-events': 'none', 'z-index': '5' },
  });
  doc.body.append(root);
  const kit = createKit(root, getInput(), getViewport());
  /** A box shows its lines as one paragraph. */
  const one = (lines: readonly string[]) => lines.join(' ');
  /**
   * The last line said (UX1): a choice that brings no text of its own (scripts often ask the
   * question in the `say` before the `choose`) shows it again above the buttons, so the player
   * always sees what they are answering.
   */
  let last: { speaker?: string; text: string } | null = null;
  return {
    async say(speaker, lines) {
      const text = one(lines);
      last = { ...(speaker ? { speaker } : {}), text };
      // A battle that starts next leaves out an opening line the player has just read here.
      noteSpoken(text);
      // "Skip scene" (FIX-DIALOGUE): a box read before passes at once while a skip runs; the
      // first box not read before ends the skip and is shown.
      const read = lineSeen(speaker, text);
      if (skipActive()) {
        if (read) return;
        endSkip();
      }
      await textBox(kit, {
        lines: [{ ...(speaker ? { speaker } : {}), text }],
        speed: playPrefs().textSpeed,
        ...withPortrait(),
        ...(read && inScene() ? { onSkip: startSkip } : {}),
      });
      markLineSeen(speaker, text);
    },
    async choose(speaker, lines, options, cancel, how) {
      const own = one(lines).trim();
      const prompt = own
        ? { ...(speaker ? { speaker } : {}), text: own }
        : (last ?? { ...(speaker ? { speaker } : {}), text: '' });
      const repeated = !own && last !== null;
      last = null;
      if (own) noteSpoken(own);
      const e = enhancer?.match(options) ? enhancer : null;
      // The enhanced choice (the first partner) and its "are you sure?" are lasting (FIX3b).
      const guardChoices = !!(how?.guard || e);
      let initialChoice = how?.initial;
      for (let round = 0; ; round++) {
        const i = await textBox(kit, {
          lines: [{ ...prompt, choices: [...options] }],
          // A line repeated from the box before (or after "look again") is shown at once.
          speed: how?.instant || repeated || round > 0 ? 3 : playPrefs().textSpeed,
          ...(initialChoice !== undefined ? { initialChoice } : {}),
          ...withPortrait(),
          guardChoices,
          ...(cancel !== undefined ? { cancelIndex: cancel } : {}),
          ...(e
            ? {
                decorate: (b, ci) => e.decorate(b, ci),
                ...(e.choicesClass ? { choicesClass: e.choicesClass } : {}),
              }
            : {}),
        });
        if (own) markLineSeen(speaker, own);
        const ask = e && i !== null ? e.confirm?.(i) : null;
        if (!ask) return i ?? 0;
        const yes = await textBox(kit, {
          lines: [
            {
              ...(prompt.speaker ? { speaker: prompt.speaker } : {}),
              text: ask.text,
              choices: [ask.yes, ask.no],
            },
          ],
          speed: playPrefs().textSpeed,
          guardChoices: true,
        });
        if (yes === 0) return i ?? 0;
        initialChoice = i ?? 0;
      }
    },
    toast: (text) => void toast(kit, text, 'info'),
    dispose() {
      kit.dispose();
      root.remove();
    },
  };
}
