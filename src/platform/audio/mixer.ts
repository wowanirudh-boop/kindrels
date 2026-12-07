/**
 * The mix (track A1): master, music and effects gains on the port's single context.
 * master → destination; music → master; sfx → master. Volumes are 0..100 as in Settings and
 * follow a squared curve so the slider feels even; mute silences the master.
 */

export interface MixLevels {
  /** 0..100. */
  music: number;
  sfx: number;
  muted: boolean;
}

export const DEFAULT_LEVELS: MixLevels = Object.freeze({ music: 70, sfx: 80, muted: false });

/** Head-room under full scale: several voices and effects together stay below clipping. */
export const MASTER_HEADROOM = 0.7;

/** A slider value 0..100 to a gain. */
export function volumeGain(v: number): number {
  const x = Math.max(0, Math.min(100, v)) / 100;
  return x * x;
}

export class Mixer {
  readonly master: GainNode;
  readonly music: GainNode;
  readonly sfx: GainNode;
  private levels: MixLevels = { ...DEFAULT_LEVELS };

  constructor(readonly ctx: BaseAudioContext) {
    this.master = ctx.createGain();
    this.music = ctx.createGain();
    this.sfx = ctx.createGain();
    // A gentle limiter keeps loud moments (a fanfare over a hit) from clipping on phone speakers.
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 8;
    comp.ratio.value = 4;
    comp.attack.value = 0.004;
    comp.release.value = 0.15;
    this.music.connect(this.master);
    this.sfx.connect(this.master);
    this.master.connect(comp).connect(ctx.destination);
    this.apply(0);
  }

  get(): MixLevels {
    return { ...this.levels };
  }

  set(levels: Partial<MixLevels>): void {
    this.levels = { ...this.levels, ...levels };
    this.apply(0.05);
  }

  private apply(glide: number): void {
    const t = this.ctx.currentTime;
    const to = (p: AudioParam, v: number) => {
      p.cancelScheduledValues(t);
      p.setValueAtTime(p.value, t);
      if (glide > 0) p.linearRampToValueAtTime(v, t + glide);
      else p.setValueAtTime(v, t);
    };
    to(this.master.gain, this.levels.muted ? 0 : MASTER_HEADROOM);
    to(this.music.gain, volumeGain(this.levels.music));
    to(this.sfx.gain, volumeGain(this.levels.sfx));
  }
}
