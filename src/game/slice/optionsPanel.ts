/**
 * The Options controls shared by the title and the in-world menu (tracks UX1, NEWGAME): text
 * speed, animations, type hints (kept per browser, ../ui/prefs), the difficulty (kept in the
 * save; GDD §20: change it any time outside battle) and sound.
 */
import { DIFFICULTIES, type Difficulty } from '../../contracts/trainer';
import { soundPanel } from '../audio/panel';
import { h, segmented } from '../ui/kit';
import { type AnimationPref, type HintPref, playPrefs, setPlayPrefs, type TextSpeedPref } from '../ui/prefs';
import { DIFFICULTY_INFO } from './profile';

export interface OptionsPanelOptions {
  /** The saved game's difficulty and how to change it; absent: the control is not shown. */
  difficulty?: { value: Difficulty; onChange: (d: Difficulty) => void };
  /** A note under the difficulty (or in its place when there is none). */
  difficultyNote?: string;
  /** Called after Animations changes (to restyle an open kit). */
  onAnimations?: (a: AnimationPref) => void;
}

export function optionsPanel(o: OptionsPanelOptions = {}): HTMLElement {
  const p = playPrefs();
  const speed = segmented<TextSpeedPref>({
    label: 'Text speed',
    value: p.textSpeed,
    options: [
      { value: 0, label: 'Slow' },
      { value: 1, label: 'Normal' },
      { value: 2, label: 'Fast' },
      { value: 3, label: 'Instant' },
    ],
    onChange: (v) => setPlayPrefs({ textSpeed: v }),
  });
  speed.dataset.setting = 'textSpeed';
  const anim = segmented<AnimationPref>({
    label: 'Animations',
    value: p.animations,
    options: [
      { value: 'full', label: 'Full' },
      { value: 'reduced', label: 'Reduced' },
    ],
    onChange: (v) => {
      setPlayPrefs({ animations: v });
      o.onAnimations?.(v);
    },
  });
  anim.dataset.setting = 'animations';
  const hints = segmented<HintPref>({
    label: 'Type hints on moves',
    value: p.hints,
    options: [
      { value: 'always', label: 'Always' },
      { value: 'learned', label: 'Once seen' },
      { value: 'off', label: 'Never' },
    ],
    onChange: (v) => setPlayPrefs({ hints: v }),
  });
  hints.dataset.setting = 'hints';
  let diff: HTMLElement | null = null;
  let diffAbout: HTMLElement | null = null;
  if (o.difficulty) {
    const d = o.difficulty;
    diffAbout = h('p', { class: 'kr-slice-note', dataset: { setting: 'difficulty-about' } });
    const about = (v: Difficulty) => {
      if (diffAbout) diffAbout.textContent = DIFFICULTY_INFO[v].about;
    };
    about(d.value);
    diff = segmented<Difficulty>({
      label: 'Difficulty',
      value: d.value,
      options: DIFFICULTIES.map((v) => ({ value: v, label: DIFFICULTY_INFO[v].name })),
      onChange: (v) => {
        about(v);
        d.onChange(v);
      },
    });
    diff.dataset.setting = 'difficulty';
  }
  return h(
    'div',
    { class: 'kr-slice-list kr-options' },
    speed,
    anim,
    diff,
    diffAbout,
    o.difficultyNote ? h('p', { class: 'kr-slice-note' }, o.difficultyNote) : null,
    hints,
    h(
      'p',
      { class: 'kr-slice-note' },
      '“Once seen” shows ▲ Strong or ▼ Weak after you have seen that matchup.',
    ),
    soundPanel(),
  );
}
