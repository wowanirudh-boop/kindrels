/**
 * The world's dialogue through the UI kit (`textBox`): a kit root laid over the canvas that
 * lets pointer events through except on its own boxes. The text box pushes its own input
 * context, so a confirm press advances the dialogue and never reaches the overworld.
 */
import { getInput } from '../../../platform/input';
import { getViewport } from '../../../platform/viewport';
import { createKit, h, textBox, toast } from '../../ui/kit';
import { playPrefs } from '../../ui/prefs';
import type { WorldUi } from './ui';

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
      last = { ...(speaker ? { speaker } : {}), text: one(lines) };
      await textBox(kit, {
        lines: [{ ...(speaker ? { speaker } : {}), text: one(lines) }],
        speed: playPrefs().textSpeed,
      });
    },
    async choose(speaker, lines, options) {
      const own = one(lines).trim();
      const prompt = own
        ? { ...(speaker ? { speaker } : {}), text: own }
        : (last ?? { ...(speaker ? { speaker } : {}), text: '' });
      const repeated = !own && last !== null;
      last = null;
      const i = await textBox(kit, {
        lines: [{ ...prompt, choices: [...options] }],
        // A line repeated from the box before is shown at once, not typed again.
        speed: repeated ? 3 : playPrefs().textSpeed,
      });
      return i ?? 0;
    },
    toast: (text) => void toast(kit, text, 'info'),
    dispose() {
      kit.dispose();
      root.remove();
    },
  };
}
