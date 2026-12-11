/**
 * The new-game flow (track NEWGAME; owner, 8 December 2026: the game never asked for a name).
 * Three numbered steps and a confirmation, laid over the title:
 *
 * 1. Difficulty: the four levels (GDD §20) as large tiles, each with a plain line on what
 *    changes; Normal is marked Recommended. Choosing a tile goes on.
 * 2. Name: a text field (at most `NAME_MAX` characters) that takes the physical keyboard from
 *    anywhere on the step, name chips, "Surprise me" (a roll from `SURPRISE_NAMES`), and an
 *    on-screen A–Z keyboard with abc/ABC, Space, Delete and Done for touch and the D-pad.
 * 3. Look: the presets (./lookPicker's drawings), with the chosen name shown. Confirm on a card,
 *    or Next, goes on (as FIX3b made the old picker's Enter start).
 * 4. Confirm: "Begin your journey as <name>?", the difficulty and look, [Change] [Start].
 *    Change returns to step 1 with every choice kept.
 *
 * Esc (Cancel, B) and Back go one step back at every step; from step 1 they leave the flow.
 * Everything works by keyboard, mouse, touch and gamepad: one focus layer per step.
 */
import { PLAYER_LOOKS } from '../../../content/art/characters/looks';
import { DIFFICULTIES, type Difficulty } from '../../contracts/trainer';
import {
  cleanName,
  DEFAULT_DIFFICULTY,
  DIFFICULTY_INFO,
  NAME_MAX,
  NAME_SUGGESTIONS,
  nameProblem,
  surpriseName,
} from '../slice/profile';
import {
  BURST_GAP_MS,
  button,
  ConfirmBurst,
  domLayer,
  type FocusLayer,
  focusable,
  focusId,
  h,
  type Kit,
} from '../ui/kit';
import { lookCanvas, lookDescription } from './lookPicker';

/** Short names for the look presets (by id; the descriptions in content/art/characters/looks.ts). */
export const LOOK_NAMES: Readonly<Record<string, string>> = {
  'player-a': 'Field explorer',
  'player-b': 'Coastal walker',
  'player-c': 'Hill rambler',
  'player-d': 'Workshop tinkerer',
};

/** A look preset's short name ("Look n" for one without a name). */
export function lookName(index: number): string {
  const id = PLAYER_LOOKS[index]?.id ?? '';
  return LOOK_NAMES[id] ?? `Look ${index + 1}`;
}

export interface NewGameChoice {
  difficulty: Difficulty;
  name: string;
  /** The look preset's index in `PLAYER_LOOKS`. */
  look: number;
}

export interface NewGameFlowOptions {
  initial?: Partial<NewGameChoice>;
  /** For "Surprise me" (0 ≤ r < 1); the title passes `Math.random`, tests a fixed sequence. */
  random?: () => number;
}

type Step = 'difficulty' | 'name' | 'look' | 'confirm';
const STEPS: readonly Step[] = ['difficulty', 'name', 'look', 'confirm'];
/** Steps that count in "Step n of 3" (the confirmation is not one). */
const NUMBERED = 3;

const TILE_TONE: Readonly<Record<Difficulty, string>> = {
  casual: '#3aa56b',
  normal: '#3f8fd8',
  hard: '#d9653b',
  master: '#8a5cc7',
};

/**
 * Keyboard Confirm waits this long after a step opens (FIX3b's burst guard, `ConfirmBurst`: a
 * press inside the wait extends it), so a burst of Enter presses cannot skip ahead (ms).
 */
export const STEP_GUARD_MS = BURST_GAP_MS;

const BASE_URL = () => (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');

/** Painted cel-shaded RPG protagonist portrait (with procedural overworld sprite fallback). */
function playerPortrait(look: (typeof PLAYER_LOOKS)[number], size: 'card' | 'sum' = 'card'): HTMLElement {
  const frame = h('div', { class: `kr-ng__portrait kr-ng__portrait--${size}` });
  const img = h('img', {
    class: 'kr-ng__portrait-img',
    src: `${BASE_URL()}art/portraits/${look.id}.webp`,
    alt: '',
    'aria-hidden': 'true',
  });
  img.addEventListener('error', () => {
    frame.replaceChildren(lookCanvas(look));
  });
  frame.append(img);
  return frame;
}

export const NEW_GAME_CSS = `
.kr-ng{position:absolute;inset:0;pointer-events:auto;overflow:auto;display:flex;justify-content:center;align-items:flex-start;
  background:rgba(14,20,28,.72);backdrop-filter:blur(4px);padding:calc(var(--kr-safe-top,0px) + 12px) calc(var(--kr-safe-right,0px) + 12px) calc(var(--kr-safe-bottom,0px) + 12px) calc(var(--kr-safe-left,0px) + 12px);box-sizing:border-box}
.kr-ng__card{width:min(100%,960px);margin:auto 0;background-color:#243240;color:#FFFDF8;border:3px solid #121b24;border-radius:18px;
  box-shadow:inset 0 2px 0 rgba(255,255,255,.12),0 10px 28px rgba(0,0,0,.55);padding:18px 20px;display:flex;flex-direction:column;gap:14px;box-sizing:border-box}
.kr-ng__top{display:flex;align-items:center;gap:12px;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.14)}
.kr-ng__top .kr-btn{flex:none}
.kr-ng__heads{flex:1;min-width:0;text-align:center}
.kr-ng__step{margin:0;font-weight:800;font-size:var(--kr-fs-s,13px);letter-spacing:.1em;text-transform:uppercase;color:#A9C0D4}
.kr-ng__title{margin:2px 0 0;font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:clamp(22px,4.2vmin,30px);line-height:1.15;overflow-wrap:anywhere;color:#FFFDF8}
.kr-ng__dots{display:flex;gap:7px;flex:none}
.kr-ng__dots i{width:11px;height:11px;border-radius:50%;background:#35485B;border:2px solid #121b24}
.kr-ng__dots i.on{background:#FFD23F;box-shadow:0 0 8px rgba(255,210,63,.55)}
.kr-ng__note{margin:0;color:#D6E3EE;font-weight:700;text-align:center;font-size:15px}
.kr-ng__hint{margin:0;color:#A9C0D4;font-size:var(--kr-fs-s,13px);text-align:center}
.kr-ng__error:empty{display:none}
.kr-ng__error{margin:0;color:#FF8A80;font-weight:800;text-align:center}
.kr-ng__row{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}
.kr-ng__row .kr-btn{min-width:128px;font-size:18px}
.kr-ng__tiles{display:grid;gap:12px;grid-template-columns:repeat(4,minmax(0,1fr))}
.kr-ng__tile{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:16px 12px 14px;border-radius:14px;cursor:pointer;
  border:3px solid #121b24;border-top:7px solid var(--tone);background-color:#FFFDF8;
  background-image:linear-gradient(180deg,#FFFDF8 0%,#FFFDF8 calc(100% - 8px),#EFE6D3 calc(100% - 8px),#EFE6D3 100%);
  color:#1F2D3A;font:inherit;min-height:190px;position:relative;box-shadow:inset 0 2px 0 rgba(255,255,255,.7),0 4px 0 rgba(10,16,22,.45);
  transition:transform 120ms ease,box-shadow 120ms ease}
.kr-ng__tile:hover{transform:translateY(-2px)}
.kr-ng__tile[aria-checked="true"]{background-color:#FFF9EB;
  background-image:linear-gradient(180deg,color-mix(in srgb,var(--tone) 12%,#FFFDF8) 0%,#FFFDF8 calc(100% - 8px),#EFE6D3 calc(100% - 8px),#EFE6D3 100%);
  box-shadow:0 0 0 3px #FFD23F,0 5px 0 rgba(10,16,22,.5)}
.kr-ng__crest{width:76px;height:76px;object-fit:contain;flex:none;filter:drop-shadow(0 3px 4px rgba(18,27,36,.28))}
.kr-ng__tile-name{font-family:Fredoka,Nunito,sans-serif;font-weight:700;font-size:21px;display:flex;flex-direction:column;align-items:center;gap:4px;color:#1F2D3A;line-height:1.15}
.kr-ng__tile-about{font-weight:600;font-size:14px;line-height:1.35;color:#415160}
.kr-ng__tag{background:#1F2D3A;color:#FFD23F;border-radius:999px;padding:2px 10px;font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase}
.kr-ng__field{display:flex;align-items:center;gap:10px;border:3px solid #121b24;border-radius:12px;background-color:#FFFDF8;color:#1F2D3A;padding:4px 12px}
.kr-ng__input{flex:1;min-width:0;border:0;background:transparent;font:inherit;font-family:Fredoka,Nunito,sans-serif;font-weight:600;font-size:28px;padding:6px 0;color:#1F2D3A;outline:none}
.kr-ng__field:focus-within{box-shadow:0 0 0 3px var(--kr-focus,#FFD23F)}
.kr-ng__count{font-weight:800;color:#4A5662;white-space:nowrap}
.kr-ng__chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.kr-ng__chip{border-radius:999px;border:2px solid #121b24;background-color:#FFFDF8;color:#1F2D3A;font:inherit;font-weight:800;padding:6px 14px;min-height:44px;min-width:44px;cursor:pointer;box-shadow:0 2px 0 rgba(10,16,22,.35)}
.kr-ng__chip[aria-pressed="true"]{background-color:var(--kr-accent,#a8441f);color:#FFFDF8}
.kr-ng__chip--roll{background-color:#FFE2A8;color:#1F2D3A}
.kr-ng__keys{display:grid;gap:6px;grid-template-columns:repeat(13,minmax(0,1fr))}
.kr-ng__key{min-height:44px;min-width:0;border-radius:8px;border:2px solid #121b24;background-color:#FFFDF8;color:#1F2D3A;font:inherit;font-weight:800;font-size:18px;cursor:pointer;padding:0;box-shadow:0 2px 0 rgba(10,16,22,.35)}
.kr-ng__keyrow{display:grid;gap:6px;grid-template-columns:1fr 2fr 1fr 1fr}
.kr-ng__key--wide{font-size:16px}
.kr-ng__key--done{background-color:var(--kr-accent,#a8441f);color:#FFFDF8}
.kr-ng__looks{display:grid;gap:12px;grid-template-columns:repeat(4,minmax(0,1fr))}
.kr-ng__look{display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 10px 12px;border-radius:14px;border:3px solid #121b24;
  background-color:#FFFDF8;background-image:linear-gradient(180deg,#FFFDF8 0%,#FFFDF8 calc(100% - 8px),#EFE6D3 calc(100% - 8px),#EFE6D3 100%);
  cursor:pointer;font:inherit;color:#1F2D3A;box-shadow:inset 0 2px 0 rgba(255,255,255,.7),0 4px 0 rgba(10,16,22,.45);transition:transform 120ms ease}
.kr-ng__look:hover{transform:translateY(-2px)}
.kr-ng__look[aria-checked="true"]{background-color:#FFF9EB;box-shadow:0 0 0 3px #FFD23F,0 5px 0 rgba(10,16,22,.5)}
.kr-ng__portrait{width:100%;aspect-ratio:1/1;border-radius:11px;background-color:#E4F3E2;background-image:radial-gradient(circle at 50% 35%,#F5FBF3 0%,#D7ECD3 100%);
  border:2px solid #BDD7BA;display:flex;align-items:flex-end;justify-content:center;overflow:hidden;padding:6px 4px 0;box-sizing:border-box}
.kr-ng__portrait--sum{width:156px;height:156px;flex:none}
.kr-ng__portrait-img{width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 3px 4px rgba(18,27,36,.22))}
.kr-ng__look-name{font-family:Fredoka,Nunito,sans-serif;font-weight:700;font-size:17px;color:#1F2D3A;text-align:center;line-height:1.2}
.kr-ng__sum{display:flex;gap:20px;align-items:center;justify-content:center;flex-wrap:wrap;background-color:#FFFDF8;color:#1F2D3A;border:3px solid #121b24;border-radius:14px;padding:16px 20px;box-shadow:0 4px 0 rgba(10,16,22,.35)}
.kr-ng__sum canvas{max-height:min(28vh,160px)!important;width:auto!important}
.kr-ng__facts{display:grid;grid-template-columns:auto auto;gap:8px 18px;margin:0;font-size:18px;color:#1F2D3A}
.kr-ng__facts dt{font-weight:800;color:#4A5662}
.kr-ng__facts dd{margin:0;font-weight:800;color:#1F2D3A}
.kr-root[data-kr-layout="phone-portrait"] .kr-ng__keys,.kr-ng--narrow .kr-ng__keys{grid-template-columns:repeat(7,minmax(0,1fr))}
@media (max-width:720px){.kr-ng__tiles,.kr-ng__looks{grid-template-columns:repeat(2,minmax(0,1fr))}.kr-ng__tile{min-height:0}.kr-ng__crest{width:56px;height:56px}}
@media (max-width:560px){.kr-ng__keys{grid-template-columns:repeat(7,minmax(0,1fr))}.kr-ng__card{padding:12px}}
@media (max-height:500px){.kr-ng__tile{min-height:0;padding:10px 8px;gap:4px}.kr-ng__crest{width:46px;height:46px}.kr-ng__tile-name{font-size:17px}.kr-ng__tile-about{font-size:12px}.kr-ng__card{gap:8px;padding:10px}
  .kr-ng__portrait{max-height:110px}.kr-ng__input{font-size:22px;padding:2px 0}.kr-ng__keys{grid-template-columns:repeat(13,minmax(0,1fr))}}
`;

function ensureCss(doc: Document): void {
  if (doc.getElementById('kr-ng-css')) return;
  const style = doc.createElement('style');
  style.id = 'kr-ng-css';
  style.textContent = NEW_GAME_CSS;
  doc.head.append(style);
}

/**
 * Runs the flow in `host` (the title's root). Resolves with the choices on Start, or null when
 * the player backs out of step 1.
 */
export function runNewGameFlow(
  kit: Kit,
  host: HTMLElement,
  o: NewGameFlowOptions = {},
): Promise<NewGameChoice | null> {
  ensureCss(host.ownerDocument);
  const random = o.random ?? Math.random;
  const lookMax = PLAYER_LOOKS.length - 1;
  const state: NewGameChoice = {
    difficulty: o.initial?.difficulty ?? DEFAULT_DIFFICULTY,
    name: cleanName(o.initial?.name ?? ''),
    look: Math.min(Math.max(0, o.initial?.look ?? 0), lookMax),
  };
  const el = h('div', { class: 'kr-ng', role: 'dialog', 'aria-modal': 'true', dataset: { newGame: '' } });
  host.append(el);
  let layer: FocusLayer | null = null;
  let step: Step = 'difficulty';
  const burst = new ConfirmBurst();
  let renders = 0;
  /** Removes listeners a step added (the name step's typing). */
  let stepCleanup: (() => void) | null = null;
  const win = host.ownerDocument.defaultView as Window;

  return new Promise((resolve) => {
    const finish = (v: NewGameChoice | null) => {
      stepCleanup?.();
      layer?.pop();
      layer = null;
      el.remove();
      resolve(v);
    };
    const go = (s: Step) => {
      step = s;
      render();
    };
    const back = () => {
      const i = STEPS.indexOf(step);
      if (i <= 0) finish(null);
      else go(STEPS[i - 1] as Step);
    };
    /** A keyboard or gamepad Confirm that may act now (not part of the burst that opened the step). */
    const keyOk = () => burst.pass();
    /** Marks `b` so keyboard Confirm on it waits out the step guard; a click always acts. */
    const guarded = <E extends HTMLElement>(b: E, act: () => void): E =>
      focusable(b, {
        activate: () => {
          if (keyOk()) act();
        },
      });

    const touch = () => kit.input.lastDevice() === 'touch';
    const hint = (keys: string) =>
      h('p', { class: 'kr-ng__hint', dataset: { ngHint: '' } }, touch() ? 'Tap to choose' : keys);

    const header = (title: string) => {
      const n = STEPS.indexOf(step) + 1;
      const backBtn = button({ label: '‹ Back', onPress: back });
      backBtn.dataset.ng = 'back';
      return h(
        'div',
        { class: 'kr-ng__top' },
        backBtn,
        h(
          'div',
          { class: 'kr-ng__heads' },
          h(
            'p',
            { class: 'kr-ng__step', dataset: { ngStep: String(n) } },
            n <= NUMBERED ? `Step ${n} of ${NUMBERED}` : 'Ready?',
          ),
          h('h2', { class: 'kr-ng__title', id: 'kr-ng-title' }, title),
        ),
        h(
          'div',
          { class: 'kr-ng__dots', 'aria-hidden': 'true' },
          ...Array.from({ length: NUMBERED }, (_, i) => h('i', { class: i < n ? 'on' : '' })),
        ),
      );
    };

    // ---- Step 1: difficulty --------------------------------------------------------------
    const difficultyStep = (): { body: HTMLElement[]; initial: HTMLElement } => {
      const tiles = DIFFICULTIES.map((d) => {
        const info = DIFFICULTY_INFO[d];
        const tile = h(
          'button',
          {
            type: 'button',
            class: 'kr-ng__tile',
            role: 'radio',
            'aria-checked': String(state.difficulty === d),
            dataset: { difficulty: d },
            style: { '--tone': TILE_TONE[d] },
          },
          h('img', {
            class: 'kr-ng__crest',
            src: `${BASE_URL()}art/ui/diff-${d}.webp`,
            alt: '',
            'aria-hidden': 'true',
          }),
          h(
            'span',
            { class: 'kr-ng__tile-name' },
            info.name,
            d === DEFAULT_DIFFICULTY ? h('span', { class: 'kr-ng__tag' }, 'Recommended') : null,
          ),
          h('span', { class: 'kr-ng__tile-about' }, info.about),
        );
        const pick = () => {
          state.difficulty = d;
          go('name');
        };
        tile.addEventListener('click', pick);
        return guarded(tile, pick);
      });
      const grid = h(
        'div',
        { class: 'kr-ng__tiles', role: 'radiogroup', 'aria-labelledby': 'kr-ng-title' },
        ...tiles,
      );
      const initial = tiles[DIFFICULTIES.indexOf(state.difficulty)] ?? (tiles[0] as HTMLElement);
      return {
        body: [
          grid,
          h('p', { class: 'kr-ng__note' }, 'You can change this later in Options.'),
          hint('Arrows choose · Enter confirm · Esc back'),
        ],
        initial,
      };
    };

    // ---- Step 2: name ----------------------------------------------------------------------
    const nameStep = (): { body: HTMLElement[]; initial: HTMLElement } => {
      const input = h('input', {
        class: 'kr-ng__input',
        type: 'text',
        maxlength: NAME_MAX,
        autocomplete: 'off',
        autocapitalize: 'words',
        spellcheck: 'false',
        enterkeyhint: 'done',
        'aria-label': 'Your name',
        placeholder: 'Your name',
        dataset: { ng: 'name' },
      });
      input.value = state.name;
      const count = h('span', { class: 'kr-ng__count', 'aria-hidden': 'true' });
      const error = h('p', {
        class: 'kr-ng__error',
        role: 'status',
        'aria-live': 'polite',
        dataset: { ng: 'error' },
      });
      const chips: HTMLButtonElement[] = [];
      const sync = (from: 'input' | 'set') => {
        const v = cleanName(input.value);
        if (from === 'input' && v !== input.value) input.value = v;
        state.name = v;
        count.textContent = `${[...v].length}/${NAME_MAX}`;
        for (const c of chips) c.setAttribute('aria-pressed', String(c.dataset.name === v.trim()));
        error.textContent = '';
      };
      const setName = (v: string) => {
        input.value = cleanName(v);
        sync('set');
      };
      input.addEventListener('input', () => sync('input'));
      const done = () => {
        const problem = nameProblem(state.name);
        if (problem) {
          error.textContent = problem;
          return;
        }
        state.name = cleanName(state.name).trim();
        go('look');
      };
      const focusEl = (e: Element | null | undefined) => {
        const id = e && focusId(e);
        if (id) layer?.focus(id, true);
      };
      input.addEventListener('keydown', (e) => {
        // The input service leaves keys in a text field alone; the field answers these itself.
        if (e.key === 'Enter') {
          e.preventDefault();
          if (!e.repeat && keyOk()) done();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          back();
        } else if (e.key === 'ArrowDown' || e.key === 'Tab') {
          if (e.key === 'Tab' && e.shiftKey) return;
          e.preventDefault();
          focusEl(chips[0]);
        }
      });
      focusable(input);

      const chip = (label: string, name: string | null) => {
        const b = h(
          'button',
          {
            type: 'button',
            class: `kr-ng__chip${name === null ? ' kr-ng__chip--roll' : ''}`,
            dataset: name === null ? { ng: 'surprise' } : { name },
            'aria-pressed': name === null ? undefined : 'false',
          },
          label,
        );
        b.addEventListener('click', () => setName(name ?? surpriseName(random, state.name.trim())));
        return focusable(b);
      };
      for (const n of NAME_SUGGESTIONS) chips.push(chip(n, n));
      const roll = chip('🎲 Surprise me', null);

      // The on-screen keyboard: A–Z, then abc/ABC, Space, Delete and Done.
      let lower = false;
      const letterKeys: HTMLButtonElement[] = [];
      const key = (label: string, onPress: () => void, cls = 'kr-ng__key', aria?: string) => {
        const k = h('button', { type: 'button', class: cls, 'aria-label': aria }, label);
        k.addEventListener('click', onPress);
        return focusable(k);
      };
      const typeChar = (ch: string) => setName(state.name + ch);
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => {
        const k = key(ch, () => typeChar(lower ? ch.toLowerCase() : ch));
        k.dataset.key = ch;
        letterKeys.push(k);
        return k;
      });
      const shift = key(
        'abc',
        () => {
          lower = !lower;
          for (const k of letterKeys) {
            const ch = k.dataset.key ?? '';
            k.textContent = lower ? ch.toLowerCase() : ch;
          }
          shift.textContent = lower ? 'ABC' : 'abc';
        },
        'kr-ng__key kr-ng__key--wide',
        'Switch letter case',
      );
      shift.dataset.key = 'case';
      const space = key('Space', () => typeChar(' '), 'kr-ng__key kr-ng__key--wide');
      space.dataset.key = 'space';
      const del = key(
        '⌫ Delete',
        () => setName([...state.name].slice(0, -1).join('')),
        'kr-ng__key kr-ng__key--wide',
      );
      del.dataset.key = 'delete';
      const oskDone = key('Done', done, 'kr-ng__key kr-ng__key--wide kr-ng__key--done');
      oskDone.dataset.key = 'done';
      oskDone.dataset.ng = 'next';
      guarded(oskDone, done);

      // Typing on a physical keyboard works anywhere on the step: a printable key (not Space,
      // which presses the focused key) goes into the field, and Backspace deletes.
      const onKey = (e: KeyboardEvent) => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.target === input) return;
        const printable = e.key.length === 1 && e.key !== ' ';
        if (!printable && e.key !== 'Backspace') return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.key === 'Backspace') setName([...state.name].slice(0, -1).join(''));
        else typeChar(e.key);
        input.focus({ preventScroll: true });
        const id = focusId(input);
        if (id) layer?.note(id);
      };
      win.addEventListener('keydown', onKey, true);
      stepCleanup = () => win.removeEventListener('keydown', onKey, true);

      sync('set');
      return {
        body: [
          h('div', { class: 'kr-ng__field' }, input, count),
          error,
          h('div', { class: 'kr-ng__chips', role: 'group', 'aria-label': 'Name ideas' }, ...chips, roll),
          h(
            'div',
            {
              class: 'kr-ng__osk',
              role: 'group',
              'aria-label': 'On-screen keyboard',
              dataset: { ng: 'keyboard' },
            },
            h('div', { class: 'kr-ng__keys' }, ...letters),
            h('div', { class: 'kr-ng__keyrow', style: { 'margin-top': '6px' } }, shift, space, del, oskDone),
          ),
          hint('Type a name or pick one · Enter confirm · Esc back'),
        ],
        // A keyboard player types at once; a touch or gamepad player starts on the chips (a
        // focused field would raise the phone's own keyboard over the step).
        initial: kit.input.lastDevice() === 'keyboard' ? input : (chips[0] as HTMLElement),
      };
    };

    // ---- Step 3: look ----------------------------------------------------------------------
    const lookStep = (): { body: HTMLElement[]; initial: HTMLElement } => {
      const cards = PLAYER_LOOKS.map((look, i) => {
        const label = lookName(i);
        const card = h(
          'button',
          {
            type: 'button',
            class: 'kr-ng__look',
            role: 'radio',
            'aria-label': `${label}: ${lookDescription(look)}`,
            dataset: { look: String(i) },
          },
          playerPortrait(look, 'card'),
          h('span', { class: 'kr-ng__look-name' }, label),
        );
        card.addEventListener('click', () => choose(i));
        // A radio group: moving the focus chooses the card; Confirm on it goes on.
        card.addEventListener('focus', () => choose(i));
        return guarded(card, () => {
          choose(i);
          go('confirm');
        });
      });
      const choose = (i: number) => {
        state.look = i;
        for (const [j, c] of cards.entries()) c.setAttribute('aria-checked', String(j === i));
      };
      choose(state.look);
      const nextBtn = button({ label: 'Next', variant: 'primary', onPress: () => go('confirm') });
      nextBtn.dataset.ng = 'next';
      guarded(nextBtn, () => go('confirm'));
      return {
        body: [
          h('div', { class: 'kr-ng__looks', role: 'radiogroup', 'aria-labelledby': 'kr-ng-title' }, ...cards),
          hint('Arrows choose · Enter confirm · Esc back'),
          h('div', { class: 'kr-ng__row' }, nextBtn),
        ],
        initial: cards[state.look] as HTMLElement,
      };
    };

    // ---- Confirm ---------------------------------------------------------------------------
    const confirmStep = (): { body: HTMLElement[]; initial: HTMLElement } => {
      const look = PLAYER_LOOKS[state.look] ?? PLAYER_LOOKS[0];
      const change = button({ label: 'Change', onPress: () => go('difficulty') });
      change.dataset.ng = 'change';
      const start = button({ label: 'Start!', variant: 'primary', onPress: () => finish({ ...state }) });
      start.dataset.ng = 'start';
      guarded(start, () => finish({ ...state }));
      const fact = (k: string, v: string, id: string) => [
        h('dt', {}, k),
        h('dd', { dataset: { ngFact: id } }, v),
      ];
      return {
        body: [
          h(
            'div',
            { class: 'kr-ng__sum' },
            look ? playerPortrait(look, 'sum') : null,
            h(
              'dl',
              { class: 'kr-ng__facts' },
              ...fact('Name', state.name, 'name'),
              ...fact('Difficulty', DIFFICULTY_INFO[state.difficulty].name, 'difficulty'),
              ...fact('Look', lookName(state.look), 'look'),
            ),
          ),
          hint('Enter start · Esc back'),
          h('div', { class: 'kr-ng__row' }, change, start),
        ],
        initial: start,
      };
    };

    function render() {
      stepCleanup?.();
      stepCleanup = null;
      layer?.pop();
      layer = null;
      const title =
        step === 'difficulty'
          ? 'Choose a difficulty'
          : step === 'name'
            ? 'Your name'
            : step === 'look'
              ? `Choose how ${state.name} looks`
              : `Begin your journey as ${state.name}?`;
      const view =
        step === 'difficulty'
          ? difficultyStep()
          : step === 'name'
            ? nameStep()
            : step === 'look'
              ? lookStep()
              : confirmStep();
      const card = h(
        'div',
        { class: 'kr-ng__card', 'aria-labelledby': 'kr-ng-title' },
        header(title),
        ...view.body,
      );
      el.dataset.step = step;
      el.replaceChildren(card);
      el.scrollTop = 0;
      burst.hold();
      // `data-ready` marks when keyboard Confirm works on this step (browser checks wait for it).
      delete el.dataset.ready;
      const shown = ++renders;
      win.setTimeout(() => {
        if (renders === shown && el.isConnected) el.dataset.ready = '';
      }, STEP_GUARD_MS);
      layer = domLayer(kit.focus, el, { name: `new-game-${step}`, onCancel: back, initialEl: view.initial });
      const id = focusId(view.initial);
      if (id) layer.focus(id, kit.input.lastDevice() !== 'touch');
    }
    render();
  });
}
