import { describe, expect, it } from 'vitest';
import { CountingTarget } from '../input/testHost';
import { type AudioContextLike, WindowAudio } from './service';

function setup(autoRuns = true) {
  const win = new CountingTarget();
  const ctx = {
    state: 'suspended',
    resumes: 0,
    async resume() {
      this.resumes++;
      if (autoRuns) this.state = 'running';
    },
  };
  const audio = new WindowAudio({ win, createContext: () => ctx as AudioContextLike });
  return { win, ctx, audio };
}
const flush = () => new Promise((r) => setTimeout(r, 0));

describe('WindowAudio', () => {
  it('starts locked and does not create the context until needed', () => {
    const { ctx, audio } = setup();
    expect(audio.state).toBe('locked');
    expect(ctx.resumes).toBe(0);
  });

  it.each(['touchend', 'pointerup', 'keydown', 'click'])('unlocks on the first %s', async (type) => {
    const { win, ctx, audio } = setup();
    const seen: string[] = [];
    audio.onChange((s) => seen.push(s));
    win.dispatchEvent(new Event(type));
    await flush();
    expect(audio.state).toBe('unlocked');
    expect(ctx.resumes).toBe(1);
    expect(seen).toEqual(['unlocked']);
    // Listeners are gone: later events do nothing.
    win.dispatchEvent(new Event(type));
    await flush();
    expect(ctx.resumes).toBe(1);
    expect(win.removed).toBeGreaterThan(0);
  });

  it('stays locked, and retries on the next gesture, when the context does not start', async () => {
    const { win, ctx, audio } = setup(false);
    win.dispatchEvent(new Event('keydown'));
    await flush();
    expect(audio.state).toBe('locked');
    ctx.state = 'running';
    win.dispatchEvent(new Event('keydown'));
    await flush();
    expect(audio.state).toBe('unlocked');
    expect(ctx.resumes).toBe(2);
  });

  it('ignores gestures while a resume is pending', async () => {
    const { win, ctx, audio } = setup();
    win.dispatchEvent(new Event('keydown'));
    win.dispatchEvent(new Event('keydown'));
    await flush();
    expect(ctx.resumes).toBe(1);
    expect(audio.state).toBe('unlocked');
  });
});
