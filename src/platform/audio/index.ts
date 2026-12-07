/** The page's audio port; `getAudio()` creates it on first use. */
import { type AudioHost, WindowAudio } from './service';

export {
  type AudioContextLike,
  type AudioHost,
  type AudioState,
  UNLOCK_EVENTS,
  WindowAudio,
} from './service';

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
