/**
 * Menu → Trainer (design document §18 v0.36, §19 v0.37; track CLASS): the trainer rank and
 * the classes, changed here outside battle (the championship lock applies). The primary class
 * is one of the six; the secondary class, from trainer rank 3, is another class with one of
 * its enhanced Calls. Mastery is shown per class and kept when switching.
 */
import type { CallId, ClassId } from '../../contracts/ids';
import { extraTier4Of, SECONDARY_CLASS_MIN_RANK } from '../../engine/trainers/classes';
import {
  classMastery,
  masteryRulesOf,
  TRAINER_RANK_THRESHOLDS,
  trainerRankPoints,
} from '../../engine/trainers/ledger';
import { CLASS_BLURBS, secondaryUnlocked } from '../trainer/playerClass';
import { button, h } from '../ui/kit';
import { enhancedCallsLine } from './classOffer';
import type { SliceGame } from './game';

/** "Rank 2 · 34 / 60 points to rank 3" (or the points alone at the top rank). */
export function rankLine(g: SliceGame): string {
  const rank = g.trainerRank();
  const points = trainerRankPoints(g.ledger());
  const next = TRAINER_RANK_THRESHOLDS[rank];
  return next === undefined
    ? `Rank ${rank} · ${points} points`
    : `Rank ${rank} · ${points} / ${next} points to rank ${rank + 1}`;
}

/** The class's display name ("None" when unset). */
export function className(g: SliceGame, id: ClassId | null): string {
  return id ? (g.db.classes.get(id)?.name ?? id) : 'None';
}

/** The panel; `refresh` redraws it after a change, `onError` shows a refusal. */
export function trainerPanel(
  g: SliceGame,
  o: { busy: boolean; refresh(): void; onError(text: string): void },
): HTMLElement {
  const c = g.classes();
  const lock = o.busy ? 'Classes cannot change now.' : g.classLock();
  const ledger = g.ledger();
  const unlocked = secondaryUnlocked(ledger);
  const attempt = (f: () => void) => () => {
    try {
      f();
      o.refresh();
    } catch (e) {
      o.onError(String((e as Error).message ?? e));
    }
  };
  const callName = (id: CallId) => g.db.calls.get(id)?.name ?? id;
  const classes = [...g.db.classes.values()];

  const primaryRows = classes.map((def) => {
    const current = c.primary === def.id;
    const mastery = classMastery(ledger, def.id, masteryRulesOf(def));
    return h(
      'li',
      { class: 'kr-trainer__class', dataset: { class: def.id, current: current ? '1' : '0' } },
      h(
        'div',
        { class: 'kr-trainer__classhead' },
        h('strong', {}, def.name),
        h('span', { class: 'kr-muted', dataset: { mastery: String(mastery) } }, `Mastery ${mastery}`),
      ),
      h('p', { class: 'kr-trainer__blurb' }, CLASS_BLURBS[def.id] ?? ''),
      h(
        'p',
        { class: 'kr-muted', dataset: { calls: def.enhancedCalls.join(' ') } },
        enhancedCallsLine(g, def.id),
      ),
      current
        ? h('span', { class: 'kr-trainer__badge', dataset: { slice: 'primary-current' } }, 'Your class')
        : button({
            label: c.primary ? `Switch to ${def.name}` : `Register as ${def.name}`,
            ...(lock ? { disabledReason: lock } : {}),
            onPress: attempt(() => g.setPrimaryClass(def.id)),
          }),
    );
  });

  let secondary: HTMLElement;
  if (!unlocked)
    secondary = h(
      'p',
      { class: 'kr-muted', dataset: { slice: 'secondary-locked' } },
      `A secondary class unlocks at trainer rank ${SECONDARY_CLASS_MIN_RANK}. Rank grows with hall wins, championships, hidden habitats, evolutions and wins over stronger teams.`,
    );
  else if (!c.primary) secondary = h('p', { class: 'kr-muted' }, 'Register a primary class first.');
  else
    secondary = h(
      'ul',
      { class: 'kr-list kr-trainer__secondary', dataset: { slice: 'secondary-open' } },
      ...classes
        .filter((def) => def.id !== c.primary)
        .flatMap((def) =>
          def.enhancedCalls.map((call) => {
            const current = c.secondary === def.id && c.secondaryCall === call;
            return h(
              'li',
              { class: 'kr-trainer__option', dataset: { secondary: `${def.id}:${call}` } },
              h('span', {}, `${def.name} · ${callName(call)}`),
              current
                ? h('span', { class: 'kr-trainer__badge' }, 'Chosen')
                : button({
                    label: 'Choose',
                    ...(lock ? { disabledReason: lock } : {}),
                    onPress: attempt(() => g.setSecondaryClass(def.id, call)),
                  }),
            );
          }),
        ),
    );

  // The Beastmaster's designated Kindrel (extra tier-4 talent allowance), from the party.
  const extra = extraTier4Of(g.db.classes, c.primary, c.secondary);
  const designated = g.designatedKindrel();
  const designate = extra
    ? h(
        'section',
        { dataset: { slice: 'designate' } },
        h('h3', {}, 'Designated Kindrel'),
        h(
          'p',
          { class: 'kr-muted' },
          `Beastmaster: one Kindrel may own ${extra} more tier-4 talent${extra === 1 ? '' : 's'}.`,
        ),
        h(
          'ul',
          { class: 'kr-list' },
          ...g.party().map((k) =>
            h(
              'li',
              { class: 'kr-trainer__option', dataset: { designate: k.uid } },
              h('span', {}, k.nickname ?? g.db.forms.get(k.formId)?.name ?? k.formId),
              designated === k.uid
                ? h('span', { class: 'kr-trainer__badge' }, 'Designated')
                : button({
                    label: 'Designate',
                    ...(lock ? { disabledReason: lock } : {}),
                    onPress: attempt(() => g.setDesignated(k.uid)),
                  }),
            ),
          ),
        ),
      )
    : null;

  return h(
    'div',
    { class: 'kr-trainer', dataset: { slice: 'trainer-panel' } },
    h(
      'dl',
      { class: 'kr-trainer__facts' },
      h('dt', {}, 'Trainer rank'),
      h('dd', { dataset: { slice: 'rank', rank: String(g.trainerRank()) } }, rankLine(g)),
      h('dt', {}, 'Primary class'),
      h('dd', { dataset: { slice: 'primary' } }, className(g, c.primary)),
      h('dt', {}, 'Secondary class'),
      h(
        'dd',
        { dataset: { slice: 'secondary' } },
        c.secondary && c.secondaryCall
          ? `${className(g, c.secondary)} (${callName(c.secondaryCall)}, half-strength passive)`
          : unlocked
            ? 'Open: choose one below'
            : `Locked until rank ${SECONDARY_CLASS_MIN_RANK}`,
      ),
    ),
    lock ? h('p', { class: 'kr-lock', role: 'note' }, lock) : null,
    h('h3', {}, 'Primary class'),
    h('ul', { class: 'kr-list kr-trainer__classes' }, ...primaryRows),
    h('h3', {}, 'Secondary class'),
    secondary,
    c.secondary
      ? button({
          label: 'Drop the secondary class',
          ...(lock ? { disabledReason: lock } : {}),
          onPress: attempt(() => g.clearSecondaryClass()),
        })
      : null,
    designate,
  );
}

/** The panel's styles (added once with the menu's). */
export const TRAINER_PANEL_CSS = `
.kr-trainer{display:flex;flex-direction:column;gap:8px;max-width:640px}
.kr-trainer__facts{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;margin:0}
.kr-trainer__facts dt{font-weight:700}
.kr-trainer__facts dd{margin:0}
.kr-trainer h3{margin:6px 0 0}
.kr-trainer__class{display:flex;flex-direction:column;gap:2px;padding:6px 0;border-bottom:1px solid rgba(0,0,0,.12)}
.kr-trainer__class[data-current="1"]{background:rgba(90,45,130,.07)}
.kr-trainer__classhead{display:flex;justify-content:space-between;gap:8px}
.kr-trainer__blurb{margin:0}
.kr-trainer__class p{margin:0}
.kr-trainer__option{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:4px 0}
.kr-trainer__badge{font-weight:800;color:#5a2d82}
`;
