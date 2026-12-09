/**
 * The moments after a battle (track UX-W2), over the world:
 *
 * - **Evolution** (GDD v0.21–v0.27): when a Kindrel newly meets every requirement, the player
 *   is asked "Evolve" or "Not now" (v0.24: always voluntary; postponing keeps it eligible).
 *   "Evolve" opens the existing evolution screen (`ui/screens/kindrel/evolution.ts`: branch
 *   cards, the permanent-choice hold) on a shell model built from the game, and a confirmed
 *   evolution plays its animation and sound and is written back to the save.
 *   `openEvolution` is the call the Kindrel details (track UX-W1) can make to reach it later.
 * - **A catch** (FIX-DIALOGUE): one summary panel with the Kindrel, a "New catalog entry"
 *   ribbon on a first catch, every Kindrel that grew in the battle, and an optional nickname
 *   (the kit's text editor: keyboard, the phone's keyboard, or its on-screen keyboard).
 *
 * Every step works by keyboard, mouse and touch: each is a kit dialog or screen with its own
 * focus layer. Battle speed scales the evolution animation (0 skips it); reduced motion keeps
 * it to a cross-fade with no flashes.
 */
import type { FormId, KindrelUid } from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import { getInput } from '../../platform/input';
import { getViewport } from '../../platform/viewport';
import { growthAudio } from '../audio/hooks';
import { growthEntryHeading, growthPanelBody, reducedMotion } from '../battle/growth';
import { createKit, h, type Kit, openDialog } from '../ui/kit';
import { editText } from '../ui/kit/keyboard';
import { formPortrait } from '../ui/screens/art';
import { ScreenHost } from '../ui/screens/host';
import { evolutionScreen } from '../ui/screens/kindrel/evolution';
import { emptyState, ShellModel } from '../ui/screens/model';
import { ensureScreenStyles } from '../ui/screens/styles';
import { typeChip } from '../ui/types';
import { formName } from './catalog';
import { NICKNAME_MAX, type SliceGame } from './game';
import type { GrowthEntry } from './growth';
import { placeOf } from './shellScreens';

/** The evolution animation's length at speed 1, ms (before the reveal). */
export const EVOLVE_ANIM_MS = 2400;

export interface MomentOptions {
  /** Battle speed: 1 normal, 0 skips every wait (browser checks). */
  speed?: number;
}

/** What `openEvolution` did. */
export type EvolutionOutcome = { evolved: true; to: FormId } | { evolved: false };

const MOMENT_CSS = `
.kr-moment{position:fixed;inset:0;z-index:8;pointer-events:none}
.kr-moment .kr-dialog{max-width:min(92vw,520px)}
.kr-entry{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}
.kr-entry__ribbon{font-family:Fredoka,Nunito,sans-serif;font-weight:700;letter-spacing:.04em;text-transform:uppercase;font-size:14px;
  background:#ffd23f;color:#1b1712;border:2px solid #1b1712;border-radius:999px;padding:2px 14px}
.kr-entry__name{font-family:Fredoka,Nunito,sans-serif;font-weight:700;font-size:26px;margin:0}
.kr-entry__no{font-size:14px;opacity:.75}
.kr-entry__types{display:flex;gap:6px;justify-content:center}
.kr-catch__note{margin:0;font-size:15px}
.kr-catch__growth{align-self:stretch;text-align:left;max-height:40vh;overflow:auto}
.kr-catch__growth .kb-grow__stats{list-style:none;margin:0 0 6px;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:2px 16px}
.kr-catch__growth .kb-grow__entryTitle{margin:6px 0 4px;font-size:16px;font-weight:800}
.kr-catch__growth .kb-grow__stat{display:flex;gap:8px}
.kr-entry .kr-portrait{filter:drop-shadow(0 6px 0 rgba(27,23,18,.18))}
.kr-evo{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;
  background:radial-gradient(circle at 50% 45%,#2a3a6a 0,#141a2e 70%);pointer-events:auto;z-index:1}
.kr-evo__stage{position:relative;width:200px;height:200px;display:grid;place-items:center}
.kr-evo__stage>.kr-evo__form{position:absolute;inset:0;display:grid;place-items:center;transition:opacity .4s}
.kr-evo__glow{position:absolute;inset:-30px;border-radius:50%;background:radial-gradient(circle,#fff6c8 0,rgba(255,214,90,.55) 35%,transparent 70%);opacity:0}
.kr-evo__text{font-family:Fredoka,Nunito,sans-serif;font-weight:700;font-size:22px;color:#fffaf0;text-align:center;max-width:86vw;min-height:1.4em}
.kr-evo--run .kr-evo__glow{animation:kr-evo-glow var(--kr-evo-ms,2400ms) ease-in-out forwards}
.kr-evo--run .kr-evo__from{animation:kr-evo-from var(--kr-evo-ms,2400ms) ease-in forwards}
.kr-evo--run .kr-evo__to{animation:kr-evo-to var(--kr-evo-ms,2400ms) ease-in forwards}
.kr-evo--done .kr-evo__from{opacity:0}.kr-evo--done .kr-evo__to{opacity:1;animation:kr-evo-pop .5s cubic-bezier(.2,.9,.3,1.3)}
@keyframes kr-evo-glow{0%{opacity:0;transform:scale(.6)}60%{opacity:.9;transform:scale(1.05)}85%{opacity:1;transform:scale(1.25)}100%{opacity:0;transform:scale(1.6)}}
@keyframes kr-evo-from{0%{opacity:1;filter:none}35%{filter:brightness(0) invert(1)}45%{transform:scale(1.06)}55%{transform:scale(.94)}
  65%{transform:scale(1.06)}75%{opacity:1;transform:scale(.9);filter:brightness(0) invert(1)}85%,100%{opacity:0}}
@keyframes kr-evo-to{0%,70%{opacity:0;filter:brightness(0) invert(1);transform:scale(.8)}85%{opacity:1;filter:brightness(0) invert(1);transform:scale(1.05)}
  100%{opacity:1;filter:none;transform:scale(1)}}
@keyframes kr-evo-pop{0%{transform:scale(.85)}60%{transform:scale(1.08)}100%{transform:scale(1)}}
.kr-evo[data-motion="reduced"] *{animation:none!important}
.kr-evo[data-motion="reduced"].kr-evo--run .kr-evo__from{opacity:0;transition:opacity .6s}
.kr-evo[data-motion="reduced"].kr-evo--run .kr-evo__to{opacity:1;transition:opacity .6s}
@media (prefers-reduced-motion:reduce){.kr-evo *{animation:none!important}}
`;

/** A kit over the world for one moment, and its removal. */
function momentKit(): { kit: Kit; root: HTMLElement; mount: HTMLElement; dispose(): void } {
  ensureScreenStyles(document);
  if (!document.getElementById('kr-moment-css')) {
    const style = h('style', { id: 'kr-moment-css' });
    style.textContent = MOMENT_CSS;
    document.head.append(style);
  }
  const root = h('div', { class: 'kr-shell kr-moment', dataset: { moment: '1' } });
  document.body.append(root);
  const kit = createKit(root, getInput(), getViewport());
  const mount = h('div', { class: 'kr-shell__screens' });
  root.insertBefore(mount, kit.overlay);
  return {
    kit,
    root,
    mount,
    dispose: () => {
      kit.dispose();
      root.remove();
    },
  };
}

const wait = (ms: number) => (ms > 0 ? new Promise<void>((r) => setTimeout(r, ms)) : Promise.resolve());

/** A dialog that resolves with the index of the action pressed (Cancel gives `cancel`). */
function ask(
  kit: Kit,
  o: {
    title: string;
    body: HTMLElement;
    actions: { label: string; primary?: boolean; key: string }[];
    cancel: number;
    /** Classes on the dialog. */
    panelClass?: string;
  },
): Promise<number> {
  return new Promise((resolve) => {
    let done = false;
    const finish = (i: number) => {
      if (done) return;
      done = true;
      d.close();
      resolve(i);
    };
    const d = openDialog(kit, {
      title: o.title,
      body: o.body,
      actions: o.actions.map((a, i) => ({
        label: a.label,
        variant: a.primary ? 'primary' : 'secondary',
        onPress: () => finish(i),
      })),
      onCancel: () => finish(o.cancel),
    });
    if (o.panelClass) d.el.classList.add(...o.panelClass.split(' '));
    d.el.querySelectorAll<HTMLElement>('.kr-dialog__actions > button').forEach((b, i) => {
      const key = o.actions[i]?.key;
      if (key) b.dataset.moment = key;
    });
  });
}

/** The shell model the evolution screen reads, from the game's live state. */
function shellModelOf(g: SliceGame): ShellModel {
  const w = g.world.get();
  const base = emptyState(g.db);
  return new ShellModel({
    ...base,
    party: g.party(),
    storage: g.stored(),
    inventory: g.items(),
    gameDay: w.gameDay,
    ...placeOf(g),
    ctx: { ...base.ctx, regionId: w.activeRegion ?? 'hub' },
  });
}

/** Plays the evolution: the old form glows, pulses and turns into the new one; then Continue. */
async function playEvolution(
  kit: Kit,
  from: Kindrel,
  to: Kindrel,
  g: SliceGame,
  speed: number,
): Promise<void> {
  const fromName = from.nickname ?? formName(g.db, from.formId);
  const toForm = g.db.forms.get(to.formId);
  const toName = toForm?.name ?? String(to.formId);
  const still = reducedMotion(kit);
  const text = h('p', { class: 'kr-evo__text', 'aria-live': 'polite' }, `${fromName} is evolving…`);
  const stage = h(
    'div',
    { class: 'kr-evo__stage' },
    h('div', { class: 'kr-evo__glow' }),
    h(
      'div',
      { class: 'kr-evo__form kr-evo__from' },
      formPortrait(from.formId, {
        name: fromName,
        types: g.db.forms.get(from.formId)?.types ?? [],
        sizeDp: 150,
      }),
    ),
    h(
      'div',
      { class: 'kr-evo__form kr-evo__to', style: { opacity: '0' } },
      formPortrait(to.formId, { name: toName, types: toForm?.types ?? [], sizeDp: 150 }),
    ),
  );
  const ms = speed > 0 ? EVOLVE_ANIM_MS / speed : 0;
  const scene = h(
    'div',
    { class: 'kr-evo', dataset: { motion: still ? 'reduced' : 'full', evolving: '1' } },
    stage,
    text,
  );
  scene.style.setProperty('--kr-evo-ms', `${Math.max(1, ms)}ms`);
  kit.root.insertBefore(scene, kit.overlay);
  try {
    growthAudio.evolution();
    void scene.offsetWidth;
    scene.classList.add('kr-evo--run');
    await wait(still ? Math.min(ms, 700) : ms);
    scene.classList.remove('kr-evo--run');
    scene.classList.add('kr-evo--done');
    (stage.querySelector('.kr-evo__to') as HTMLElement).style.opacity = '1';
    text.textContent = `${fromName} evolved into ${toName}!`;
    growthAudio.levelUp();
    await ask(kit, {
      title: `${fromName} evolved into ${toName}!`,
      body: h(
        'div',
        { class: 'kr-entry', dataset: { evolved: to.formId } },
        formPortrait(to.formId, { name: toName, types: toForm?.types ?? [], sizeDp: 140 }),
        h('div', { class: 'kr-entry__types' }, ...(toForm?.types ?? []).map((t) => typeChip(t))),
        h('p', {}, 'Its learned moves stay in its library. New moves may now be within reach.'),
      ),
      actions: [{ label: 'Continue', primary: true, key: 'evolved-continue' }],
      cancel: 0,
    });
  } finally {
    scene.remove();
  }
}

/**
 * The evolution screen for one owned Kindrel (track UX-W1's Kindrel details can call this):
 * branch cards and the hold to confirm; a confirmed evolution is written to the game, then
 * its animation plays. "Not now" (or Back) changes nothing.
 */
export async function openEvolution(
  g: SliceGame,
  uid: KindrelUid,
  o: MomentOptions = {},
): Promise<EvolutionOutcome> {
  const m = momentKit();
  try {
    return await evolutionIn(m, g, uid, o.speed ?? 1);
  } finally {
    m.dispose();
  }
}

async function evolutionIn(
  m: ReturnType<typeof momentKit>,
  g: SliceGame,
  uid: KindrelUid,
  speed: number,
): Promise<EvolutionOutcome> {
  const before = [...g.party(), ...g.stored()].find((k) => k.uid === uid);
  if (!before) return { evolved: false };
  const model = shellModelOf(g);
  const host = new ScreenHost(m.kit, model, m.mount);
  host.register('evolution', evolutionScreen);
  let to: unknown;
  try {
    to = await host.open('evolution', { uid });
  } finally {
    host.closeAll();
  }
  const after = model.kindrel(uid);
  if (typeof to !== 'string' || !after || after.formId === before.formId) return { evolved: false };
  g.replaceKindrels([after]);
  g.setItems(model.state.inventory);
  await playEvolution(m.kit, before, after, g, speed);
  return { evolved: true, to: after.formId };
}

/**
 * The offer after a battle (GDD v0.24): "{name} can evolve!" with Evolve or Not now. Evolve opens
 * the evolution screen; Not now (or Cancel) keeps the Kindrel eligible.
 */
export async function offerEvolution(
  g: SliceGame,
  uid: KindrelUid,
  o: MomentOptions = {},
): Promise<EvolutionOutcome> {
  const k = g.party().find((p) => p.uid === uid);
  if (!k) return { evolved: false };
  const name = k.nickname ?? formName(g.db, k.formId);
  const m = momentKit();
  try {
    const choice = await ask(m.kit, {
      title: `${name} can evolve!`,
      body: h(
        'div',
        { class: 'kr-entry' },
        formPortrait(k.formId, { name, types: g.db.forms.get(k.formId)?.types ?? [], sizeDp: 110 }),
        h(
          'p',
          {},
          'It has gathered enough experience to change. Evolving is permanent. You can also wait: it stays ready, and you can evolve it later from its details.',
        ),
      ),
      actions: [
        { label: 'Evolve', primary: true, key: 'evolve' },
        { label: 'Not now', key: 'not-now' },
      ],
      cancel: 1,
    });
    if (choice !== 0) return { evolved: false };
    return await evolutionIn(m, g, uid, o.speed ?? 1);
  } finally {
    m.dispose();
  }
}

/** What a catch summary shows besides the Kindrel itself. */
export interface CatchSummary {
  /** A first catch of its form: a new catalog entry. */
  first: boolean;
  /** Where it went. */
  to: 'party' | 'storage';
  /** The player's Kindrels that grew in the battle (levels, stats, moves learned). */
  grown: readonly GrowthEntry[];
  /** Other lines the battle left (marks found). */
  lines: readonly string[];
}

/**
 * One panel after a catch (FIX-DIALOGUE; blind speedrun canopy: the result card, the level-up
 * panel, the catalog entry and the nickname offer came as four pop-ups in a row): the Kindrel
 * caught, a "New catalog entry" ribbon on a first catch, where it went, every Kindrel that grew,
 * and the battle's other lines. Continue is focused; "Nickname" is there for those who want one.
 * With the "Ask for a nickname" setting on (`nicknameAsk`), the name editor opens after it.
 * Resolves with the nickname given, or null.
 */
export async function catchSummary(
  g: SliceGame,
  k: Kindrel,
  c: CatchSummary,
  o: MomentOptions & { alwaysAskNickname?: boolean } = {},
): Promise<string | null> {
  const form = g.db.forms.get(k.formId);
  const species = form?.name ?? String(k.formId);
  const m = momentKit();
  try {
    if (c.first && (o.speed ?? 1) > 0) growthAudio.newEntry();
    const body = h(
      'div',
      {
        class: 'kr-entry kr-catch',
        dataset: c.first ? { catch: k.formId, entry: k.formId } : { catch: k.formId },
      },
      c.first
        ? h('span', { class: 'kr-entry__ribbon', dataset: { ribbon: 'entry' } }, 'New catalog entry')
        : null,
      formPortrait(k.formId, { name: species, types: form?.types ?? [], sizeDp: 120 }),
      form ? h('span', { class: 'kr-entry__no' }, `No. ${String(form.index).padStart(3, '0')}`) : null,
      h('div', { class: 'kr-entry__types' }, ...(form?.types ?? []).map((t) => typeChip(t))),
      c.to === 'storage'
        ? h('p', { class: 'kr-catch__note' }, 'Your party is full, so it went to storage.')
        : null,
      ...c.lines.map((line) => h('p', { class: 'kr-catch__note' }, line)),
      c.grown.length
        ? h(
            'div',
            { class: 'kr-catch__growth', dataset: { growth: c.grown.map((x) => x.uid).join(' ') } },
            ...c.grown.map((x) =>
              h(
                'section',
                { class: 'kb-grow__entry' },
                h('h3', { class: 'kb-grow__entryTitle' }, growthEntryHeading(x)),
                growthPanelBody(x),
              ),
            ),
          )
        : null,
    );
    const choice = await ask(m.kit, {
      title: `Caught ${species}!`,
      body,
      actions: [
        { label: 'Continue', primary: true, key: 'catch-continue' },
        { label: 'Nickname', key: 'nickname' },
      ],
      cancel: 0,
      panelClass: 'kb-grow__panel kr-catch__panel',
    });
    if (choice !== 1 && !o.alwaysAskNickname) return null;
    return await nameKindrel(g, k, m.kit, species);
  } finally {
    m.dispose();
  }
}

/** The name editor for a caught Kindrel; null when left empty, unchanged or cancelled. */
async function nameKindrel(g: SliceGame, k: Kindrel, kit: Kit, species: string): Promise<string | null> {
  const name = await editText(kit, {
    title: `Nickname for ${species}`,
    value: '',
    maxLength: NICKNAME_MAX,
  });
  const clean = name?.trim() ?? '';
  if (!clean || clean === species) return null;
  g.setNickname(k.uid, clean);
  return clean;
}
