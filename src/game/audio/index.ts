/**
 * The game's audio facade (track A1). Scenes call this, never Web Audio:
 * - `area(meta)` from the overworld, `title()` from the title screen;
 * - `battleStart(kind)`, `battleEnd(won, kind)` and `battleLeave()` from the battle view;
 * - `sfx(id)`, `hit(effectiveness)`, `capture(caught)`, `lowHp(on)` and `heal()` for effects;
 * - menu sounds come from `installUiSounds()`, which listens to focus and clicks on the page.
 *
 * Nothing sounds until the browser allows it (the audio port's unlock on the first touch or key);
 * the wanted theme is remembered and starts at the unlock. Safe in Node (no window): it stays idle.
 */
import { MUSIC } from '../../../content/audio/music';
import { SFX, type SfxId } from '../../../content/audio/sfx';
import type { BattleKind } from '../../contracts/battle';
import type { AreaKind } from '../../contracts/world';
import {
  getAudio,
  Mixer,
  type MixLevels,
  MusicPlayer,
  SfxPlayer,
  type WindowAudio,
} from '../../platform/audio';
import { getInput } from '../../platform/input';
import { readPrefs, writePrefs } from './prefs';
import {
  BATTLE_STINGER,
  HEAL_JINGLE,
  hitSfx,
  type RegionOrHub,
  TITLE_THEME,
  themeForArea,
  themeForBattle,
  victoryFor,
} from './themes';

export type { SfxId } from '../../../content/audio/sfx';
export { readPrefs, writePrefs } from './prefs';
export * from './themes';

interface Engine {
  ctx: BaseAudioContext;
  mixer: Mixer;
  music: MusicPlayer;
  sfx: SfxPlayer;
}

/** Seconds from the orb's charge to the catch or break-free sound. */
export const CAPTURE_RESULT_DELAY = 0.75;

export class GameAudio {
  private engine: Engine | null = null;
  private levels: MixLevels = readPrefs();
  /** What should be playing now (null: silence or a one-shot). */
  private wanted: string | null = null;
  /** The overworld theme to return to after a battle or a jingle. */
  private worldTheme: string | null = null;
  private inBattle = false;
  private lowHpOn = false;
  private pinned: string | null = null;
  private readonly warned = new Set<string>();
  /** Every theme request, newest last (browser checks read it). */
  readonly log: string[] = [];

  constructor(private readonly port: WindowAudio | null) {
    port?.onChange((s) => {
      if (s !== 'unlocked') return;
      const e = this.ensure();
      if (e && this.wanted) this.startTheme(this.wanted);
      if (e && this.lowHpOn) e.sfx.startLoop(SFX.lowHp);
    });
  }

  /** The engine, once the context is running. */
  private ensure(): Engine | null {
    if (this.engine) return this.engine;
    if (this.port?.state !== 'unlocked') return null;
    const raw = this.port.context() as unknown;
    if (typeof (raw as Partial<BaseAudioContext> | undefined)?.createGain !== 'function') return null;
    const ctx = raw as BaseAudioContext;
    const mixer = new Mixer(ctx);
    mixer.set(this.levels);
    this.engine = {
      ctx,
      mixer,
      music: new MusicPlayer(ctx, mixer.music),
      sfx: new SfxPlayer(ctx, mixer.sfx),
    };
    return this.engine;
  }

  private song(id: string) {
    const s = MUSIC[id];
    if (!s && !this.warned.has(id)) {
      this.warned.add(id);
      console.warn(`audio: no music "${id}"`);
    }
    return s;
  }

  private startTheme(id: string): void {
    const s = this.song(id);
    const e = this.ensure();
    if (s && e) e.music.play(s);
  }

  schedulerStats(): { ticks: number; busyMs: number; maxMs: number } | null {
    return this.engine ? { ...this.engine.music.stats } : null;
  }

  /** The track the engine is playing, if it runs. */
  get playing(): string | null {
    return this.engine?.music.current ?? null;
  }

  /** The theme that is wanted now (tests). */
  get theme(): string | null {
    return this.wanted;
  }

  /** Test builds only: keep playing `id` whatever the scenes ask for. */
  pin(id: string): void {
    this.music(id);
    this.pinned = id;
  }

  /** Plays a looping theme by id (crossfade). */
  music(id: string): void {
    if (this.pinned) return;
    this.wanted = id;
    this.log.push(id);
    if (this.log.length > 50) this.log.shift();
    this.startTheme(id);
  }

  title(): void {
    this.worldTheme = null;
    this.music(TITLE_THEME);
  }

  /** The overworld entered an area: its region's town or route theme (kept for after battles). */
  area(meta: { regionId: RegionOrHub; kind: AreaKind }): void {
    const id = themeForArea(meta);
    this.worldTheme = id;
    if (!this.inBattle) this.music(id);
  }

  /** A battle begins: the stinger, then the battle's theme on the beat. */
  battleStart(kind: BattleKind): void {
    if (this.pinned) return;
    this.inBattle = true;
    const id = themeForBattle(kind);
    this.wanted = id;
    this.log.push(id);
    const e = this.ensure();
    const stinger = this.song(BATTLE_STINGER);
    const theme = this.song(id);
    if (!e || !theme) return;
    if (stinger) e.music.playThen(stinger, theme);
    else e.music.play(theme, { fade: 0.1 });
  }

  /** The battle is decided: a fanfare on a win, a fade on a loss or an escape. */
  battleEnd(won: boolean, kind: BattleKind): void {
    if (this.pinned) return;
    this.lowHp(false);
    this.wanted = null;
    const e = this.ensure();
    if (!e) return;
    const fanfare = won ? this.song(victoryFor(kind)) : undefined;
    if (fanfare) {
      this.log.push(fanfare.id);
      e.music.playThen(fanfare, null, 0.15);
    } else e.music.stop(0.8);
  }

  /** Back to the overworld: its theme fades back in. */
  battleLeave(): void {
    this.inBattle = false;
    this.lowHp(false);
    if (this.worldTheme) this.music(this.worldTheme);
  }

  /** The healing jingle, then the overworld theme again. */
  heal(): void {
    if (this.pinned) return;
    const e = this.ensure();
    const jingle = this.song(HEAL_JINGLE);
    if (!e || !jingle) return;
    const back = this.wanted ? this.song(this.wanted) : undefined;
    e.music.playThen(jingle, back ?? null, 0.2);
  }

  sfx(id: SfxId, delay = 0): void {
    this.ensure()?.sfx.play(SFX[id], delay);
  }

  /** A damage hit, by type effectiveness (one sound per tier). */
  hit(effectiveness: number): void {
    this.sfx(hitSfx(effectiveness));
  }

  /** The capture beam charges, then the catch holds or breaks. */
  capture(caught: boolean): void {
    this.sfx('captureCharge');
    this.sfx(caught ? 'captureSuccess' : 'captureFail', CAPTURE_RESULT_DELAY);
  }

  /** The low-HP warning loop, on or off. */
  lowHp(on: boolean): void {
    if (on === this.lowHpOn) return;
    this.lowHpOn = on;
    const e = this.ensure();
    if (!e) return;
    if (on) e.sfx.startLoop(SFX.lowHp);
    else e.sfx.stopLoop('lowHp');
  }

  get lowHpActive(): boolean {
    return this.lowHpOn;
  }

  getLevels(): MixLevels {
    return { ...this.levels };
  }

  /** Changes and saves the volumes and mute. */
  setLevels(patch: Partial<MixLevels>): void {
    this.levels = { ...this.levels, ...patch };
    writePrefs(this.levels);
    this.engine?.mixer.set(this.levels);
  }
}

let shared: GameAudio | null = null;

/** The page's audio facade (idle in Node and where Web Audio is missing). */
export function gameAudio(): GameAudio {
  if (!shared) {
    // Browser checks run silent (no engine, no scheduling) so audio cannot skew other specs'
    // timing; a spec that wants sound passes `&audio=1`. Themes are still chosen and logged.
    // A performance build (`VITE_E2E_AUDIO=<theme id> vite build --mode e2e`) instead plays that
    // theme throughout, so the existing frame-rate gates can be measured with music on.
    const forced = __TEST_HOOKS__ ? (import.meta.env.VITE_E2E_AUDIO as string | undefined) : undefined;
    const silent =
      __TEST_HOOKS__ &&
      !forced &&
      typeof navigator !== 'undefined' &&
      navigator.webdriver === true &&
      !new URLSearchParams(location.search).has('audio');
    shared = new GameAudio(typeof window === 'undefined' || silent ? null : getAudio());
    if (__TEST_HOOKS__ && forced) {
      shared.pin(forced);
      // Measurement runs launch the browser without the autoplay gesture rule, so this starts
      // the theme even in specs that never press a key; elsewhere it fails quietly.
      getAudio().tryUnlock();
    }
    if (__TEST_HOOKS__ && typeof window !== 'undefined') installAudioTestApi(shared);
  }
  return shared;
}

/** What the browser checks read (`__TEST_HOOKS__` builds only). */
export interface AudioTestApi {
  theme(): string | null;
  /** The track the engine is actually playing (null when silent or locked). */
  playing(): string | null;
  /** The music scheduler's main-thread cost so far. */
  schedulerStats(): { ticks: number; busyMs: number; maxMs: number } | null;
  log(): string[];
  lowHp(): boolean;
  levels(): MixLevels;
  /** Plays a theme now (tests that measure a particular piece). */
  play(id: string): void;
  /** Renders a piece (or `sfx:<id>`) offline and returns its level, notes and onsets. */
  render(id: string, seconds: number, withWav?: boolean): Promise<import('./render').RenderStats>;
}

declare global {
  interface Window {
    __kindrelsAudio?: AudioTestApi;
  }
}

function installAudioTestApi(a: GameAudio): void {
  window.__kindrelsAudio = {
    theme: () => a.theme,
    playing: () => a.playing,
    play: (id) => a.music(id),
    schedulerStats: () => a.schedulerStats(),
    log: () => [...a.log],
    lowHp: () => a.lowHpActive,
    levels: () => a.getLevels(),
    render: (id, seconds, withWav) => import('./render').then((m) => m.renderOffline(id, seconds, withWav)),
  };
}

// ---- menu sounds --------------------------------------------------------------------------

const CANCEL_LABEL = /^(back|close|cancel|no|not now|quit)\b/i;
const PRESSABLE = 'button, [role="button"], [role="tab"], [role="option"], [role="menuitem"], a[href]';

let uiInstalled = false;

/**
 * Menu move, confirm and cancel for every DOM menu, from page events: focus moving between
 * controls is a move, a press is a confirm (a Back or Close control is a cancel), and the Cancel
 * action while a control has focus is a cancel. No screen needs its own hook.
 */
export function installUiSounds(doc: Document = document): () => void {
  if (uiInstalled) return () => undefined;
  uiInstalled = true;
  const audio = gameAudio();
  let quietUntil = 0;
  const now = () => performance.now();
  const onPointer = () => {
    // A click focuses its control: that is a press, not a move.
    quietUntil = now() + 150;
  };
  const onFocus = (e: FocusEvent) => {
    const t = e.target as Element | null;
    if (!t || t === doc.body || t.tagName === 'CANVAS' || now() < quietUntil) return;
    audio.sfx('menuMove');
  };
  const onClick = (e: MouseEvent) => {
    const t = (e.target as Element | null)?.closest?.(PRESSABLE);
    if (!t || (t as HTMLButtonElement).disabled) return;
    const label = (t.getAttribute('aria-label') ?? t.textContent ?? '').trim();
    audio.sfx(CANCEL_LABEL.test(label) ? 'cancel' : 'confirm');
    // The next screen's first focus is not a move.
    quietUntil = now() + 200;
  };
  doc.addEventListener('pointerdown', onPointer, true);
  doc.addEventListener('focusin', onFocus, true);
  doc.addEventListener('click', onClick, true);
  const offCancel = getInput().onPress('cancel', () => {
    const a = doc.activeElement;
    if (a && a !== doc.body && a.tagName !== 'CANVAS') audio.sfx('cancel');
  });
  return () => {
    uiInstalled = false;
    offCancel();
    doc.removeEventListener('pointerdown', onPointer, true);
    doc.removeEventListener('focusin', onFocus, true);
    doc.removeEventListener('click', onClick, true);
  };
}
