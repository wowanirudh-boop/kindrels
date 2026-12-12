/**
 * The first-partner picker (track UX1, from the blind playtest: "the starter choice is a blind
 * coin flip"). This enhancer turns
 * each choice button into a card (the Kindrel's art, its types, what it hits hard and what
 * hits it hard, and its main attack: its own type's first attacking move, else its first) and asks "Bring … along?" before the choice is
 * final. The buttons keep their label first, so a choice is still found by its name.
 */
import { type FormId, TYPE_IDS, type TypeId } from '../../contracts/ids';
import { effectiveness } from '../../engine/battle/types';
import { learnsetUpTo } from '../../engine/progression/kindrel/create';
import { h } from '../ui/kit';
import { formPortrait } from '../ui/screens/art';
import { t } from '../ui/strings';
import { typeChip } from '../ui/types/chip';
import type { ChoiceEnhancer } from '../world/systems/kitUi';
import { formName } from './catalog';
import { type SliceGame, STARTER_FORMS, STARTER_LEVEL } from './game';
import { starterLabel } from './story';

export const STARTER_PICKER_CSS = `
.kr-textbox--cards .kr-textbox__choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,calc(var(--kr-dp) * 250)),1fr));gap:calc(var(--kr-dp) * 10);
  align-content:start;max-height:min(60dvh,calc(100dvh - var(--kr-touch-gutter-bottom,0px) - var(--kr-dp) * 138));
  overflow:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-gutter:stable;padding:calc(var(--kr-dp) * 5);
  scroll-padding:calc(var(--kr-dp) * 5);scrollbar-color:var(--kr-ink-soft) var(--kr-paper-deep)}
.kr-textbox--cards .kr-textbox__text{margin-bottom:calc(var(--kr-dp) * 8)}
.kr-textbox--cards > .kr-textbox__portrait{display:none}
.kr-textbox--cards .kr-textbox__choices .kr-btn{display:grid;grid-template-columns:auto minmax(0,1fr);grid-auto-rows:auto;align-items:center;justify-items:start;
  text-align:left;column-gap:calc(var(--kr-dp) * 10);row-gap:calc(var(--kr-dp) * 2);padding:calc(var(--kr-dp) * 8) calc(var(--kr-dp) * 12)}
.kr-starter__art{grid-row:1/7;grid-column:1}
.kr-starter__art .kr-portrait{background:var(--kr-paper-deep)}
.kr-textbox--cards .kr-btn__label{grid-column:2;font-family:Fredoka,Nunito,sans-serif;font-size:var(--kr-fs-l)}
.kr-starter__types{grid-column:2;display:flex;gap:calc(var(--kr-dp) * 4)}
.kr-starter__lore{grid-column:2;font-weight:600;font-size:var(--kr-fs-s);color:var(--kr-ink-soft);line-height:1.25}
.kr-starter__vs{grid-column:2;font-size:var(--kr-fs-xs);font-weight:700}
.kr-starter__vs--strong{color:#14622c}
.kr-starter__vs--weak{color:#8a1c1c}
.kr-starter__move{grid-column:2;font-size:var(--kr-fs-s);font-weight:700}
.kr-textbox--cards .kr-textbox__choices .kr-btn > *{min-width:0;max-width:100%;overflow-wrap:anywhere}
.kr-starter__types{flex-wrap:wrap}
.kr-root[data-kr-layout="portrait"] .kr-starter__lore{display:none}
.kr-root[data-kr-layout="portrait"] .kr-textbox--cards .kr-textbox__choices{grid-template-columns:minmax(0,1fr)}
.kr-root[data-kr-layout="portrait"] .kr-textbox--cards .kr-textbox__choices .kr-btn{grid-template-columns:auto minmax(0,1fr)}
`;

/** Types an attack of `types` hits for more, and attack types that hit `types` for more. */
function matchups(g: SliceGame, types: readonly TypeId[]): { strong: TypeId[]; weak: TypeId[] } {
  const chart = g.db.typeChart;
  const strong = TYPE_IDS.filter((d) => types.some((a) => effectiveness(chart, a, [d]) > 1));
  const weak = TYPE_IDS.filter((a) => effectiveness(chart, a, types) > 1);
  return { strong, weak };
}

/**
 * A one-line personality per starter, if STORY1 provides one (hook: STORY1 owns the words);
 * until then the card shows matchups only.
 */
let personality: Partial<Record<string, string>> = {};
export function setStarterPersonality(lines: Partial<Record<string, string>>): void {
  personality = lines;
}

/**
 * Matches the labels of the first partners on offer and adds cards and a guarded confirmation.
 * The regional welcome supplies its own choices through a getter before it asks.
 */
export function starterPicker(
  g: SliceGame,
  offered: readonly FormId[] | (() => readonly FormId[]) = STARTER_FORMS,
): ChoiceEnhancer {
  const read = typeof offered === 'function' ? offered : () => offered;
  let forms: readonly FormId[] = read();
  return {
    match: (options) => {
      forms = read();
      const labels = forms.map((id) => starterLabel(g, id));
      return options.length === labels.length && options.every((o, i) => o === labels[i]);
    },
    choicesClass: 'kr-textbox--cards',
    decorate(button, index) {
      const id = forms[index] as FormId | undefined;
      const form = id ? g.db.forms.get(id) : undefined;
      if (!id || !form) return;
      const name = formName(g.db, id);
      const label = button.querySelector('.kr-btn__label');
      if (label) label.textContent = name;
      // Its own type's attack when it knows one (FIX2: Dripseed's card led with Frost Nip, an Ice
      // move that comes first in its learnset, over its Grass Thorn Flick).
      const attacks = learnsetUpTo(form, STARTER_LEVEL)
        .map((m) => g.db.moves.get(m))
        .filter((m) => m && m.category !== 'status' && m.power > 0);
      const firstMove = attacks.find((m) => m && form.types.includes(m.type)) ?? attacks[0];
      const m = matchups(g, form.types);
      const names = (ts: TypeId[]) => ts.map((x) => t(`type.${x}`)).join(', ');
      const line = personality[id];
      button.prepend(
        h('span', { class: 'kr-starter__art' }, formPortrait(id, { name, types: form.types, sizeDp: 68 })),
      );
      button.append(
        h('span', { class: 'kr-starter__types' }, ...form.types.map((x) => typeChip(x))),
        line ? h('span', { class: 'kr-starter__lore' }, line) : '',
        h(
          'span',
          { class: 'kr-starter__vs kr-starter__vs--strong' },
          `▲ Strong against: ${names(m.strong) || 'none'}`,
        ),
        h(
          'span',
          { class: 'kr-starter__vs kr-starter__vs--weak' },
          `▼ Hurt most by: ${names(m.weak) || 'none'}`,
        ),
      );
      if (firstMove)
        button.append(
          h(
            'span',
            { class: 'kr-starter__move' },
            `Main attack: ${firstMove.name} (Power ${firstMove.power})`,
          ),
        );
    },
    confirm(index) {
      const id = forms[index];
      if (!id) return null;
      const name = formName(g.db, id);
      return { text: `Bring ${name} along as your partner?`, yes: `Yes, ${name}`, no: 'Look again' };
    },
  };
}
