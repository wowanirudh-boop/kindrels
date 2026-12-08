/**
 * Opens a T26 screen (Catalog or Map), or T20's Team, Storage or Bag (UX-W1), over a kit that has no shell around it: the playable
 * loop's in-world menu (`src/game/slice/menu.ts`). A one-screen `ScreenHost` gives the screen the
 * same focus layer, Back and redraw rules as in the shell; the promise settles when it closes.
 */
import type { ContentDb } from '../../../../contracts/content';
import { applyRegionAccent, h, type Kit } from '../../kit';
import { type ScreenFactory, ScreenHost, type ShellScreenId } from '../host';
import { emptyState, ShellModel } from '../model';
import { ensureScreenStyles } from '../styles';

export function openScreenOver(
  kit: Kit,
  o: {
    db: ContentDb;
    id: ShellScreenId;
    factory: ScreenFactory;
    params?: unknown;
    regionId?: string;
    /** The model the screens read and edit (UX-W1: the team, storage and bag on live game data). */
    model?: ShellModel;
    /** More screens the first one can open (the team opens storage and a Kindrel). */
    more?: readonly (readonly [ShellScreenId, ScreenFactory])[];
  },
): Promise<void> {
  const doc = kit.root.ownerDocument;
  ensureScreenStyles(doc);
  const mount = h('div', { class: 'kr-shell kr-shell__screens', dataset: { over: o.id } });
  mount.style.zIndex = '1';
  applyRegionAccent(mount, o.regionId ?? 'hub');
  kit.root.insertBefore(mount, kit.overlay);
  const host = new ScreenHost(kit, o.model ?? new ShellModel(emptyState(o.db)), mount);
  host.register(o.id, o.factory);
  for (const [id, f] of o.more ?? []) host.register(id, f);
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
