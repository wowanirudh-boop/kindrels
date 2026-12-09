/**
 * The dialogue boxes this device has shown and the player has read (track FIX-DIALOGUE; blind
 * speedruns canopy, iron-capital and starwell: the campus intro took 70–100 presses again on
 * every new game, and every healer visit replayed the same lines).
 *
 * A box counts as read once the player has advanced past it. The world's dialogue offers
 * "Skip scene" only on a box that was read before, and a skip passes over read boxes only: text
 * shown for the first time is never skipped. Choices, battles and other actions in the scene
 * still happen.
 *
 * Kept per browser in localStorage as short hashes of the speaker and text, like the play
 * preferences (./prefs). Storage failures fall back to this session's memory.
 */

const KEY = 'kindrels.seenLines.v1';
/** The most boxes remembered; the oldest are forgotten first. */
export const SEEN_LINES_KEEP = 20_000;

let seen: Set<string> | null = null;
let writeQueued = false;

/** A short, stable hash of a box (FNV-1a, 32 bits, base 36). */
export function lineKey(speaker: string | undefined, text: string): string {
  const s = `${speaker ?? ''}\u0001${text.trim()}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

function load(): Set<string> {
  if (seen) return seen;
  seen = new Set();
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    if (Array.isArray(list)) for (const k of list) if (typeof k === 'string') seen.add(k);
  } catch {
    // Unreadable or blocked storage: start empty.
  }
  return seen;
}

function write(): void {
  if (writeQueued) return;
  writeQueued = true;
  queueMicrotask(() => {
    writeQueued = false;
    const s = load();
    try {
      globalThis.localStorage?.setItem(KEY, JSON.stringify([...s]));
    } catch {
      // Storage blocked or full: the memory lasts for this session only.
    }
  });
}

/** Whether this box was read before on this device. */
export function lineSeen(speaker: string | undefined, text: string): boolean {
  return load().has(lineKey(speaker, text));
}

/** Notes that the player has read this box. */
export function markLineSeen(speaker: string | undefined, text: string): void {
  const s = load();
  const k = lineKey(speaker, text);
  if (s.has(k)) return;
  s.add(k);
  while (s.size > SEEN_LINES_KEEP) {
    const first = s.values().next().value;
    if (first === undefined) break;
    s.delete(first);
  }
  write();
}

/** Forgets every read box (tests; a future "reset" option). */
export function forgetSeenLines(): void {
  seen = new Set();
  write();
}

// ---- Skipping ----------------------------------------------------------------------------

let skipping = false;
/** World scripts running now (the world's script engine tells `sceneBegin` and `sceneEnd`). */
let scenes = 0;

/** A world script started: its read boxes may be skipped. */
export function sceneBegin(): void {
  scenes++;
}

/** A world script ended; when none runs, a skip ends with it. */
export function sceneEnd(): void {
  scenes = Math.max(0, scenes - 1);
  if (scenes === 0) skipping = false;
}

/** A new world starts with no script running (a world torn down mid-script). */
export function resetScenes(): void {
  scenes = 0;
  skipping = false;
}

/** Whether a scene plays now, so "Skip scene" can be offered. */
export function inScene(): boolean {
  return scenes > 0;
}

/**
 * The player chose "Skip scene": read boxes pass at once until the scene's script ends
 * (`sceneEnd`) or a box that was not read before comes up (`endSkip`).
 */
export function startSkip(): void {
  if (scenes > 0) skipping = true;
}

export function skipActive(): boolean {
  return skipping;
}

export function endSkip(): void {
  skipping = false;
}
