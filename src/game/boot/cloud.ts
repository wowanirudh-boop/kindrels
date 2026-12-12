import { decode, type SaveSystem } from '../../engine/save';
import { crestCount } from '../campaign/halls';
import { SLICE_SAVE_SLOT, SliceGame } from '../slice/game';
import { formatPlayTime } from '../slice/profile';
import { button, confirmDialog, h, type Kit, openDialog, toast } from '../ui/kit';

type Google = {
  accounts: {
    id: {
      initialize(options: { client_id: string; callback: (result: { credential: string }) => void }): void;
      renderButton(el: HTMLElement, options: { theme: string; size: string }): void;
    };
  };
};

export const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const slot = SLICE_SAVE_SLOT;
let identity: Google | undefined;

async function googleButton(host: HTMLElement, signedIn: (token: string) => void) {
  if (!identity) {
    const script = h('script', { src: 'https://accounts.google.com/gsi/client' });
    await new Promise<void>((resolve, reject) => {
      script.onload = () => resolve();
      script.onerror = reject;
      document.head.append(script);
    });
    identity = (window as Window & { google?: Google }).google;
  }
  if (!identity || !host.isConnected) throw new Error('Google sign-in unavailable.');
  identity.accounts.id.initialize({
    client_id: clientId,
    callback: ({ credential }) => {
      if (host.isConnected) signedIn(credential);
    },
  });
  host.replaceChildren();
  identity.accounts.id.renderButton(host, { theme: 'outline', size: 'large' });
}

type Link = { token: string; revision: string };
let active: Link | undefined;
let pending: string | undefined;
let sending = false;

async function request(link: Link, path: string, text?: string) {
  const response = await fetch(`/api/cloud/${path}`, {
    method: text === undefined ? 'GET' : 'PUT',
    headers: { Authorization: `Bearer ${link.token}`, 'X-Revision': link.revision },
    body: text,
    cache: 'no-store',
    signal: AbortSignal.timeout(30000),
  });
  if (response.status === 409)
    throw new Error('Another device saved. Reopen Cloud saves to compare journeys.');
  if (response.status === 401) {
    if (active?.token === link.token) disconnect();
    throw new Error('Sign in again to sync.');
  }
  if (!response.ok) throw new Error('Cloud save unavailable. Try again later.');
  return response;
}

async function upload(link: Link, text: string) {
  const response = await request(link, 'save', text);
  link.revision = (await response.json()).revision;
}

export function disconnect() {
  active = undefined;
  pending = undefined;
}

// Serialize saves and keep only the newest pending snapshot while offline.
async function flush() {
  if (sending || !navigator.onLine) return;
  sending = true;
  const link = active;
  try {
    while (link && active === link && pending) {
      const text = pending;
      await upload(link, text);
      if (active === link && pending === text) pending = undefined;
    }
  } catch (error) {
    if (!active || active === link) {
      const note = h(
        'div',
        {
          role: 'status',
          style: {
            position: 'fixed',
            bottom: '8px',
            left: '5%',
            'max-width': '90%',
            padding: '12px',
            background: '#183d50',
            color: 'white',
            'z-index': '100',
          },
        },
        `Saved on this device. ${error instanceof Error ? error.message : 'Sync paused.'}`,
      );
      document.body.append(note);
      setTimeout(() => note.remove(), 6500);
    }
  } finally {
    sending = false;
  }
}

export function syncSaves(system: SaveSystem) {
  const save = system.save;
  system.save = async (id, game, time) => {
    await save(id, game, time);
    if (!active || id !== slot) return;
    pending = (await system.exportSlot(slot)) ?? undefined;
    void flush();
  };
}

if (clientId) window.addEventListener('online', () => void flush());

export function cloudDialog(kit: Kit, system: SaveSystem, refreshed: () => void) {
  const body = h('div', {
    style: { display: 'grid', gap: '12px', 'text-align': 'left', 'overflow-wrap': 'anywhere' },
  });
  const dialog = openDialog(kit, { title: 'Cloud saves', body, onCancel: () => dialog.close() });
  const fail = (error: unknown) => {
    dialog.close();
    toast(
      kit,
      error instanceof Error ? error.message : 'Cloud unavailable. Your local save is safe.',
      'warn',
    );
  };
  if (active) {
    void compare(active).catch(fail);
  } else {
    const host = h('div', {}, 'Loading Google sign-in…');
    body.append(
      h(
        'p',
        {},
        'Keep a private copy with your Google account. You choose which journey to use before syncing.',
      ),
      host,
    );
    void googleButton(host, (token) => void compare({ token, revision: '' }).catch(fail)).catch(fail);
  }

  function summary(text: string) {
    const result = decode(system.registry, text);
    if (!result.ok) return null;
    const game = new SliceGame(result.game, system);
    return [
      game.playerName(),
      game.world.get().activeRegion ?? 'University',
      `${crestCount(game.flags.get())} crests`,
      formatPlayTime(game.playSeconds()),
      new Date(result.envelope.savedAt).toLocaleString(),
    ].join(' · ');
  }

  async function compare(session: Link) {
    body.textContent = 'Checking journeys…';
    const status = await (await request(session, 'status')).json();
    const link: Link = { token: session.token, revision: status.revision };
    const local = await system.exportSlot(slot);
    const remote = link.revision === 'empty' ? null : await (await request(link, 'save')).text();
    const here = local && summary(local);
    const there = remote && summary(remote);
    if (!body.isConnected) return;
    function journey(label: string, info: string) {
      return h(
        'div',
        { style: { padding: '12px', background: '#f0eadb', 'border-radius': '12px' } },
        h('strong', { style: { display: 'block', color: '#15645f', 'margin-bottom': '4px' } }, label),
        info,
      );
    }
    body.replaceChildren(
      h('strong', {}, status.email),
      journey('This device', here || (local ? 'Unreadable' : 'No save')),
      journey('Cloud', there || (remote ? 'Unreadable' : 'No save')),
    );
    body.append(
      h(
        'p',
        {},
        'Saves sync in this tab until sign-out or expiry. Sign in again after reloading. Your local copy stays on this device.',
      ),
    );
    function action(label: string, run: () => Promise<void>) {
      body.append(
        button({
          label,
          variant:
            label === 'Load from cloud' || (!remote && label === 'Save to cloud') ? 'primary' : 'secondary',
          onPress: () => void run().catch(fail),
        }),
      );
    }
    if (local && here)
      action('Save to cloud', async () => {
        if (
          !(await confirmDialog(kit, {
            title: 'Save to cloud?',
            body: remote
              ? 'Replace the cloud journey with this device’s save? The current cloud copy becomes your backup.'
              : 'Upload this journey and sync future saves?',
            confirmLabel: 'Save to cloud',
          }))
        )
          return;
        body.textContent = 'Uploading…';
        await upload(link, local);
        disconnect();
        active = link;
        dialog.close();
        toast(kit, 'Cloud save confirmed.');
      });
    async function restore(text: string, backup: boolean) {
      const info = summary(text);
      if (!info) throw new Error('This copy could not be read. Nothing changed.');
      if (
        !(await confirmDialog(kit, {
          title: backup ? 'Recover backup?' : 'Use cloud journey?',
          body:
            info +
            (local ? ' This replaces the save on this device.' : '') +
            (backup ? ' Sync will be paused.' : ''),
          confirmLabel: 'Load journey',
        }))
      )
        return;
      body.textContent = 'Loading…';
      if ((await system.importText(slot, text)).status !== 'ok') throw new Error('Unable to load save.');
      disconnect();
      if (!backup) active = link;
      dialog.close();
      refreshed();
      toast(kit, 'Journey loaded. Choose Continue.');
    }
    if (remote && there) action('Load from cloud', () => restore(remote, false));
    if (status.backup)
      action('Review backup', async () => restore(await (await request(link, 'backup')).text(), true));
    action('Sign out', async () => {
      disconnect();
      dialog.close();
    });
  }
}
