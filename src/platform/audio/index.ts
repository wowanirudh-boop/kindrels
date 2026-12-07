/** The page's audio port; `getAudio()` creates it on first use. */
import { type AudioHost, WindowAudio } from './service';

export { DEFAULT_LEVELS, Mixer, type MixLevels, volumeGain } from './mixer';
export { MusicPlayer, type PlayOptions, type Timers } from './music';
export {
  type CompiledSong,
  checkSong,
  compileSong,
  freqOf,
  midiOf,
  type ScoreNote,
  songSeconds,
} from './score';
export { SongCursor, type TimedNote } from './sequencer';
export {
  type AudioContextLike,
  type AudioHost,
  type AudioState,
  UNLOCK_EVENTS,
  WindowAudio,
} from './service';
export { SfxPlayer, sfxSeconds } from './sfx';
export { playDrum, playLayer, playVoice } from './synth';

let shared: WindowAudio | undefined;

export function browserAudioHost(): AudioHost {
  return {
    win: window,
    createContext: () => (typeof AudioContext === 'function' ? new AudioContext() : undefined),
  };
}

export function getAudio(): WindowAudio {
  shared ??= new WindowAudio(browserAudioHost());
  return shared;
}
