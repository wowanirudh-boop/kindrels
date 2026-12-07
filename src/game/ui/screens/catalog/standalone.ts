/**
 * Opens a T26 screen (Catalog or Map) over a kit that has no shell around it: the playable
 * loop's in-world menu (`src/game/slice/menu.ts`). A one-screen `ScreenHost` gives the screen the
 * same focus layer, Back and redraw rules as in the shell; the promise settles when it closes.
 */
import type { ContentDb } from '../../../../contracts/content';
import { applyRegionAccent, h, type Kit } from '../../kit';
import { type ScreenFactory, ScreenHost } from '../host';
import { emptyState, ShellModel } from '../model';
import { ensureScreenStyles } from '../styles';

export function openScreenOver(
  kit: Kit,
  o: { db: ContentDb; id: 'catalog' | 'map'; factory: ScreenFactory; params?: unknown; regionId?: string },
): Promise<void> {
  const doc = kit.root.ownerDocument;
  ensureScreenStyles(doc);
  const mount = h('div', { class: 'kr-shell kr-shell__screens', dataset: { over: o.id } });
  mount.style.zIndex = '1';
  applyRegionAccent(mount, o.regionId ?? 'hub');
  kit.root.insertBefore(mount, kit.overlay);
  const host = new ScreenHost(kit, new ShellModel(emptyState(o.db)), mount);
  host.register(o.id, o.factory);
  return new Promise((resolve) => {
    host.onEmpty = () => {
      host.onEmpty = null;
      host.dispose();
      mount.remove();
      resolve();
    };
    void host.open(o.id, o.params);
  });
}
