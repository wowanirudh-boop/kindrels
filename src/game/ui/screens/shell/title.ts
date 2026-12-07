/**
 * Title and New Game (ui-ux §3.5, UI-4; owner answers M5a and M2c). The title offers Continue
 * (with the latest slot's summary, disabled with a reason when there is none), New Game, Options
 * and Credits. New Game is a short sequence of steps, each with Back: name, look, class (the
 * primary class; the secondary shows when it unlocks), difficulty (Normal preselected) and text
 * speed; finishing starts the game in the hub.
 */
import type { ClassId } from '../../../../contracts/ids';
import { GAME_TITLE } from '../../../../contracts/meta';
import { DIFFICULTIES, type Difficulty } from '../../../../contracts/trainer';
import type { Settings } from '../../../../contracts/ui';
import { SECONDARY_CLASS_MIN_RANK } from '../../../../engine/trainers/classes';
import { button, h, openDialog, panel, screen, segmented, textInput } from '../../kit';
import type { ScreenCtx, ScreenView } from '../host';
import { st } from '../strings';
import type { ShellEnv } from './env';

/** The number of look presets (ui-ux §3.5). */
export const LOOK_PRESETS = 8;
/** Trainer names are at most 12 characters (ui-ux §3.5). */
export const NAME_MAX = 12;

export function titleScreen(env: ShellEnv) {
  return (ctx: ScreenCtx): ScreenView => {
    const latest = env.latestSlot();
    const cont = button({
      label: latest
        ? st('title.continueFrom', { name: latest.name ?? '—', minutes: latest.playMinutes ?? 0 })
        : st('title.continue'),
      variant: latest ? 'primary' : 'secondary',
      disabledReason: latest ? null : st('title.noSave'),
      onPress: () => {
        if (latest) void env.loadSlot(latest.slot);
      },
    });
    const newGame = button({
      label: st('title.newGame'),
      variant: latest ? 'secondary' : 'primary',
      onPress: () => void ctx.host.open('newGame'),
    });
    newGame.dataset.key = 'new-game';
    const options = button({ label: st('title.options'), onPress: () => void ctx.host.open('options') });
    const credits = button({ label: st('title.credits'), onPress: () => void ctx.host.open('credits') });
    const el = h(
      'section',
      { class: 'kr-screen kr-title', 'aria-label': GAME_TITLE },
      h('h1', { class: 'kr-title__name' }, GAME_TITLE),
      h('p', { class: 'kr-title__sub' }, st('title.placeholder')),
      h('div', { class: 'kr-title__menu' }, cont, newGame, options, credits),
    );
    return { el, initial: latest ? cont : newGame };
  };
}

export function creditsScreen(ctx: ScreenCtx): ScreenView {
  return {
    el: screen({
      title: st('credits.title'),
      onBack: () => ctx.close(),
      body: [panel({ body: [h('p', {}, st('credits.body'))] })],
    }),
  };
}

type Step = 'name' | 'look' | 'class' | 'difficulty' | 'text';
const STEPS: Step[] = ['name', 'look', 'class', 'difficulty', 'text'];

interface Draft {
  name: string;
  look: number;
  primaryClass: ClassId | null;
  difficulty: Difficulty;
  textSpeed: Settings['textSpeed'];
}

export function newGameScreen(env: ShellEnv) {
  return (ctx: ScreenCtx): ScreenView => {
    const { model } = ctx;
    const db = model.db;
    if (!ctx.state.draft) {
      const fresh: Draft = {
        name: '',
        look: 0,
        primaryClass: null,
        difficulty: 'normal',
        textSpeed: model.state.settings.textSpeed,
      };
      ctx.state.draft = fresh;
    }
    const draft = ctx.state.draft as Draft;
    const step = (ctx.state.step as number) ?? 0;
    const go = (i: number) => {
      ctx.state.step = i;
      ctx.redraw();
    };
    const id = STEPS[step] as Step;
    let body: HTMLElement;
    let next: string | null = null;
    switch (id) {
      case 'name':
        body = textInput(ctx.kit, {
          label: st('newGame.name'),
          value: draft.name,
          maxLength: NAME_MAX,
          onChange: (v) => {
            draft.name = v;
            ctx.redraw();
          },
        });
        next = draft.name.trim() ? null : st('newGame.nameNeeded');
        break;
      case 'look':
        body = h(
          'div',
          { class: 'kr-looks', role: 'radiogroup', 'aria-label': st('newGame.look') },
          ...Array.from({ length: LOOK_PRESETS }, (_, i) => {
            const b = button({
              label: st('newGame.lookN', { n: i + 1 }),
              variant: draft.look === i ? 'primary' : 'secondary',
              onPress: () => {
                draft.look = i;
                ctx.redraw();
              },
            });
            b.setAttribute('aria-pressed', String(draft.look === i));
            b.dataset.key = `look-${i}`;
            return b;
          }),
        );
        break;
      case 'class':
        body = h(
          'div',
          { class: 'kr-classes' },
          ...[...db.classes.values()].map((c) => {
            const chosen = draft.primaryClass === c.id;
            const b = button({
              label: c.name,
              variant: chosen ? 'primary' : 'secondary',
              onPress: () => {
                draft.primaryClass = c.id;
                ctx.redraw();
              },
            });
            b.setAttribute('aria-pressed', String(chosen));
            b.dataset.key = `class-${c.id}`;
            b.dataset.class = c.id;
            return h('div', { class: 'kr-classcard' }, b, h('p', { class: 'kr-muted' }, c.fieldPerk));
          }),
          h(
            'div',
            { class: 'kr-classcard' },
            button({
              label: st('newGame.secondary'),
              disabledReason: st('newGame.secondaryLocked', { rank: SECONDARY_CLASS_MIN_RANK }),
            }),
          ),
        );
        next = draft.primaryClass ? null : st('newGame.classNeeded');
        break;
      case 'difficulty':
        body = h(
          'div',
          { class: 'kr-diffs', role: 'radiogroup', 'aria-label': st('newGame.difficulty') },
          ...DIFFICULTIES.map((d) => {
            const b = button({
              label: st(`difficulty.${d}`),
              variant: draft.difficulty === d ? 'primary' : 'secondary',
              onPress: () => {
                draft.difficulty = d;
                ctx.redraw();
              },
            });
            b.setAttribute('aria-pressed', String(draft.difficulty === d));
            b.dataset.key = `diff-${d}`;
            return h(
              'div',
              { class: 'kr-classcard' },
              b,
              h('p', { class: 'kr-muted' }, st(`difficulty.${d}.about`)),
            );
          }),
          h('p', { class: 'kr-muted' }, st('newGame.difficultyLater')),
        );
        break;
      case 'text':
        body = segmented<Settings['textSpeed']>({
          label: st('options.textSpeed'),
          options: [0, 1, 2, 3].map((v) => ({
            value: v as Settings['textSpeed'],
            label: st(`options.textSpeed.${v as 0}`),
          })),
          value: draft.textSpeed,
          onChange: (v) => {
            draft.textSpeed = v;
          },
        });
        break;
    }
    const last = step === STEPS.length - 1;
    const nextBtn = button({
      label: last ? st('newGame.begin') : st('newGame.next'),
      variant: 'primary',
      disabledReason: next,
      onPress: () => {
        if (!last) go(step + 1);
        else
          env.startNewGame({
            name: draft.name.trim(),
            look: draft.look,
            primaryClass: draft.primaryClass,
            difficulty: draft.difficulty,
            textSpeed: draft.textSpeed,
          });
      },
    });
    nextBtn.dataset.key = 'next';
    const back = () => (step > 0 ? go(step - 1) : ctx.close());
    const el = screen({
      title: st('newGame.title'),
      onBack: back,
      body: [
        h(
          'p',
          { class: 'kr-steps', role: 'status' },
          st('newGame.step', { n: step + 1, total: STEPS.length, name: st(`newGame.step.${id}`) }),
        ),
        panel({ title: st(`newGame.step.${id}`), body: [body] }),
        h(
          'div',
          { class: 'kr-row kr-row--end' },
          button({ label: st('newGame.back'), onPress: back }),
          nextBtn,
        ),
      ],
    });
    el.dataset.step = id;
    const first = el.querySelector<HTMLElement>('.kr-panel [data-kr-f]') ?? nextBtn;
    return { el, initial: first, onCancel: back };
  };
}

/** A short notice dialog. */
export function notice(ctx: ScreenCtx, title: string, body: string): void {
  const d = openDialog(ctx.kit, {
    title,
    body: h('p', {}, body),
    actions: [{ label: st('common.ok'), variant: 'primary', onPress: () => d.close() }],
    onCancel: () => d.close(),
  });
}
