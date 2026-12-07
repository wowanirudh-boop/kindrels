/**
 * The sound controls (track A1): music and effects volume and mute, built from the UI kit.
 * The shell's Options screen has its own volume sliders bound to Settings and calls
 * `gameAudio().setLevels` too; this panel serves screens without one (the slice's menu).
 */
import { slider, toggle } from '../ui/kit';
import { h } from '../ui/kit/dom';
import { gameAudio } from '.';

export function soundPanel(): HTMLElement {
  const audio = gameAudio();
  const lv = audio.getLevels();
  const vol = (label: string, key: 'music' | 'sfx') => {
    const el = slider({
      label,
      min: 0,
      max: 100,
      step: 5,
      value: lv[key],
      format: (v) => `${v}%`,
      onChange: (v) => {
        audio.setLevels({ [key]: v });
        if (key === 'sfx') audio.sfx('confirm');
      },
    });
    el.dataset.setting = key;
    return el;
  };
  const mute = toggle({
    label: 'Mute all sound',
    value: lv.muted,
    onChange: (v) => audio.setLevels({ muted: v }),
  });
  mute.dataset.setting = 'muted';
  return h(
    'div',
    { class: 'kr-sound', style: { display: 'grid', gap: '12px' } },
    vol('Music', 'music'),
    vol('Sound effects', 'sfx'),
    mute,
  );
}
