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
/** Comfortable music bus trim so BGM sits warmly beneath SFX without fatigue. */
const MUSIC_HEADROOM = 0.78;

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
    comp.threshold.value = -14;
    comp.knee.value = 10;
    comp.ratio.value = 3;
    comp.attack.value = 0.005;
    comp.release.value = 0.18;

    // Warm ear-comfort EQ on the music bus (tames harsh 3.5–5 kHz ear-fatigue frequencies and
    // softly rolls off brittle top-end above 8.5 kHz) plus a subtle stereo room echo for width.
    let musicOut: AudioNode = this.music;
    if (typeof ctx.createBiquadFilter === 'function') {
      const dip = ctx.createBiquadFilter();
      dip.type = 'peaking';
      dip.frequency.value = 3800;
      dip.Q.value = 0.9;
      dip.gain.value = -3.5;
      const shelf = ctx.createBiquadFilter();
      shelf.type = 'lowpass';
      shelf.frequency.value = 8500;
      shelf.Q.value = 0.5;
      this.music.connect(dip).connect(shelf);
      musicOut = shelf;
    }
    musicOut.connect(this.master);

    if (
      typeof ctx.createDelay === 'function' &&
      typeof ctx.createStereoPanner === 'function' &&
      typeof ctx.createBiquadFilter === 'function'
    ) {
      const dL = ctx.createDelay(0.5);
      const dR = ctx.createDelay(0.5);
      dL.delayTime.value = 0.155;
      dR.delayTime.value = 0.215;
      const lpL = ctx.createBiquadFilter();
      const lpR = ctx.createBiquadFilter();
      lpL.type = 'lowpass';
      lpR.type = 'lowpass';
      lpL.frequency.value = 2100;
      lpR.frequency.value = 2100;
      const fbL = ctx.createGain();
      const fbR = ctx.createGain();
      fbL.gain.value = 0.09;
      fbR.gain.value = 0.09;
      const wetL = ctx.createGain();
      const wetR = ctx.createGain();
      wetL.gain.value = 0.055;
      wetR.gain.value = 0.055;
      const panL = ctx.createStereoPanner();
      const panR = ctx.createStereoPanner();
      panL.pan.value = -0.65;
      panR.pan.value = 0.65;

      musicOut.connect(dL);
      musicOut.connect(dR);
      dL.connect(lpL);
      dR.connect(lpR);
      // Gentle ping-pong cross-feed for warm, spacious stereo ambience.
      lpL.connect(fbL).connect(dR);
      lpR.connect(fbR).connect(dL);
      lpL.connect(wetL).connect(panL).connect(this.master);
      lpR.connect(wetR).connect(panR).connect(this.master);
    }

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
    to(this.music.gain, volumeGain(this.levels.music) * MUSIC_HEADROOM);
    to(this.sfx.gain, volumeGain(this.levels.sfx));
  }
}
