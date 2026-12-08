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
  return {
    async say(speaker, lines) {
      await textBox(kit, {
        lines: [{ ...(speaker ? { speaker } : {}), text: one(lines) }],
        speed: playPrefs().textSpeed,
      });
    },
    async choose(speaker, lines, options) {
      const i = await textBox(kit, {
        lines: [{ ...(speaker ? { speaker } : {}), text: one(lines), choices: [...options] }],
        speed: playPrefs().textSpeed,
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
