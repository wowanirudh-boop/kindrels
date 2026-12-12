/**
 * The one Options panel, shared by the title and the in-world menu (tracks UX1, NEWGAME, UX-W1;
 * joined in MERGE-NG): difficulty (kept in the save; GDD R01: chosen at new game, changeable any
 * time outside battle), text speed, text size, type hints, battle speed, battle animations, menu
 * and title animations (kept per browser, ../ui/prefs) and sound.
 */
import { DIFFICULTIES, type Difficulty } from '../../contracts/trainer';
import { soundPanel } from '../audio/panel';
import { h, segmented, setSharedTextScale } from '../ui/kit';
import {
  type AnimationPref,
  COMBO_CAP_CHOICES,
  type ComboCapPref,
  type HintPref,
  playPrefs,
  setPlayPrefs,
  type TextScalePref,
  type TextSpeedPref,
} from '../ui/prefs';
import { DIFFICULTY_INFO } from './profile';

/** The reason the difficulty is disabled on the title when no game is loaded. */
export const DIFFICULTY_AT_NEW_GAME = 'Chosen when you start a game';

export interface OptionsPanelOptions {
  /** Group the settings by purpose on the title. */
  grouped?: boolean;
  /**
   * The saved game's difficulty and how to change it. Absent: the row shows disabled with
   * "Chosen when you start a game" (the title with no save).
   */
  difficulty?: { value: Difficulty; onChange: (d: Difficulty) => void };
  /** When set, the difficulty row is disabled with this reason (for example during a battle). */
  difficultyLocked?: string | null;
  /** A note under the difficulty. */
  difficultyNote?: string;
  /** Called after Animations changes (to restyle an open kit). */
  onAnimations?: (a: AnimationPref) => void;
}

export function optionsPanel(o: OptionsPanelOptions = {}): HTMLElement {
  const p = playPrefs();
  const setting = <V extends string | number>(
    key: string,
    label: string,
    value: V,
    options: { value: V; label: string }[],
    onChange: (v: V) => void,
    disabledReason: string | null = null,
  ) => {
    const el = segmented<V>({
      label,
      value,
      options,
      onChange,
      disabledReason,
    });
    el.dataset.setting = key;
    return el;
  };

  const d = o.difficulty;
  const diffAbout = h('p', {
    class: 'kr-slice-note',
    dataset: { setting: 'difficulty-about' },
  });
  const about = (v: Difficulty) => {
    diffAbout.textContent = DIFFICULTY_INFO[v].about;
  };
  about(d?.value ?? 'normal');
  const diff = setting<Difficulty>(
    'difficulty',
    'Difficulty',
    d?.value ?? 'normal',
    DIFFICULTIES.map((v) => ({ value: v, label: DIFFICULTY_INFO[v].name })),
    (v) => {
      about(v);
      d?.onChange(v);
    },
    d ? (o.difficultyLocked ?? null) : DIFFICULTY_AT_NEW_GAME,
  );

  const speed = setting<TextSpeedPref>(
    'textSpeed',
    'Text speed',
    p.textSpeed,
    [
      { value: 0, label: 'Slow' },
      { value: 1, label: 'Normal' },
      { value: 2, label: 'Fast' },
      { value: 3, label: 'Instant' },
    ],
    (v) => setPlayPrefs({ textSpeed: v }),
  );
  const textSize = setting<TextScalePref>(
    'textScale',
    'Text size',
    p.textScale,
    [
      { value: 1, label: '100%' },
      { value: 1.25, label: '125%' },
      { value: 1.5, label: '150%' },
    ],
    (v) => {
      setPlayPrefs({ textScale: v });
      setSharedTextScale(v);
    },
  );
  const hints = setting<HintPref>(
    'hints',
    'Type hints on moves',
    p.hints,
    [
      { value: 'always', label: 'Always' },
      { value: 'learned', label: 'Once seen' },
      { value: 'off', label: 'Never' },
    ],
    (v) => setPlayPrefs({ hints: v }),
  );
  // What the two battle rows add up to, in words (FIX-MENUS; playtest: "Battle animations is still
  // On after I tried to switch it off blind"). Skip animations on Battle speed also turns them off.
  const animsNote = h('p', {
    class: 'kr-slice-note',
    role: 'status',
    'aria-live': 'polite',
    dataset: { setting: 'battleAnims-state' },
  });
  const sayAnims = () => {
    const now = playPrefs();
    animsNote.textContent =
      now.battleSpeed === 'skip'
        ? 'Now: animations off, because Battle speed is set to Skip animations.'
        : now.battleAnims
          ? 'Now: moves play their animations.'
          : 'Now: animations off, so battles run faster.';
  };
  const battleSpeed = setting<string>(
    'battleSpeed',
    'Battle speed',
    String(p.battleSpeed),
    [
      { value: '1', label: '1×' },
      { value: '2', label: '2×' },
      { value: 'skip', label: 'Skip animations' },
    ],
    (v) => {
      setPlayPrefs({
        battleSpeed: v === 'skip' ? 'skip' : (Number(v) as 1 | 2),
      });
      sayAnims();
    },
  );
  const battleAnims = setting<string>(
    'battleAnims',
    'Battle animations',
    p.battleAnims ? 'on' : 'off',
    [
      { value: 'on', label: 'On' },
      { value: 'off', label: 'Off' },
    ],
    (v) => {
      setPlayPrefs({ battleAnims: v === 'on' });
      sayAnims();
    },
  );
  sayAnims();
  const offer = setting<string>(
    'switchOffer',
    'Switch offer',
    p.switchOffer ? 'on' : 'off',
    [
      { value: 'on', label: 'On' },
      { value: 'off', label: 'Off' },
    ],
    (v) => setPlayPrefs({ switchOffer: v === 'on' }),
  );
  // After a catch (FIX-DIALOGUE): the summary offers a nickname; "Always" opens the name editor.
  const nickname = setting<string>(
    'nicknameAsk',
    'Nickname after a catch',
    p.nicknameAsk ? 'always' : 'offer',
    [
      { value: 'offer', label: 'Offer' },
      { value: 'always', label: 'Always ask' },
    ],
    (v) => setPlayPrefs({ nicknameAsk: v === 'always' }),
  );
  // The per-battle combo cap (GDD v0.57: a switch, off by default; track gap-combos).
  const comboCap = setting<string>(
    'comboCap',
    'Combo cap',
    String(p.comboCap),
    COMBO_CAP_CHOICES.map((n) => ({ value: String(n), label: n === 0 ? 'Off' : `${n} per battle` })),
    (v) => setPlayPrefs({ comboCap: Number(v) as ComboCapPref }),
  );
  // A persistent run toggle (track FIX-MOVEMENT; speedrun-canopy: "no run toggle").
  const alwaysRun = setting<string>(
    'alwaysRun',
    'Always run',
    p.alwaysRun ? 'on' : 'off',
    [
      { value: 'off', label: 'Off' },
      { value: 'on', label: 'On' },
    ],
    (v) => setPlayPrefs({ alwaysRun: v === 'on' }),
  );
  const anim = setting<AnimationPref>(
    'animations',
    'Menu animations',
    p.animations,
    [
      { value: 'full', label: 'Full' },
      { value: 'reduced', label: 'Reduced' },
    ],
    (v) => {
      setPlayPrefs({ animations: v });
      o.onAnimations?.(v);
    },
  );

  const difficulty = [
    diff,
    diffAbout,
    o.difficultyNote ? h('p', { class: 'kr-slice-note' }, o.difficultyNote) : null,
  ];
  const battle = [
    hints,
    h(
      'p',
      { class: 'kr-slice-note' },
      '“Once seen” shows ▲ Strong or ▼ Weak after you have seen that matchup.',
    ),
    battleSpeed,
    battleAnims,
    animsNote,
    offer,
    h(
      'p',
      { class: 'kr-slice-note' },
      'When a trainer is about to send in its next Kindrel, offer a free switch.',
    ),
    comboCap,
    h('p', { class: 'kr-slice-note' }, 'The most combos each side may use in one battle.'),
  ];
  const exploration = [
    alwaysRun,
    h('p', { class: 'kr-slice-note' }, 'Run without holding Shift. While it is on, hold Shift to walk.'),
    nickname,
    h(
      'p',
      { class: 'kr-slice-note' },
      'Offer: a Nickname button on the catch summary. Always ask: the name editor opens.',
    ),
  ];
  const sound = soundPanel();
  const section = (title: string, ...rows: (HTMLElement | null)[]) =>
    h('section', { class: 'kr-options__section' }, h('h3', {}, title), ...rows);

  return h(
    'div',
    { class: 'kr-slice-list kr-options' },
    ...(o.grouped
      ? [
          section('General', ...difficulty, speed, textSize, anim),
          section('Battle', ...battle),
          section('Travel & catching', ...exploration),
          section('Sound', sound),
        ]
      : [...difficulty, speed, textSize, ...battle, ...exploration, anim, sound]),
  );
}
