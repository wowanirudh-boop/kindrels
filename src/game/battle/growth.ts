/**
 * Growth at the end of a battle (track UX-W2): before the result card, each Kindrel that earned
 * XP gets a card over the field with a labelled XP bar that fills, ticking as it goes. When the
 * bar reaches the end of a level, "Level up!" bursts with its sound, and a panel lists every stat
 * old → new and any move learned; Confirm (Enter, a click or a tap) dismisses it.
 *
 * Battle speed scales every wait (0 skips them: the browser checks); reduced motion (the
 * kit's look, the system setting, or the game's own animation preference) keeps the fill and
 * the burst still, so only the numbers change.
 */
import type { StatKey } from '../../contracts/form';
import { growthAudio } from '../audio/hooks';
import type { GrowthEntry, XpSegment } from '../slice/growth';
import { h } from '../ui/kit/dom';
import type { Kit } from '../ui/kit/kit';
import { openDialog } from '../ui/kit/overlays';
import { t } from '../ui/strings';
import { typeChip } from '../ui/types/chip';
import { bt } from './strings';

/** How long a full bar takes to fill at speed 1, ms. */
export const XP_FILL_MS = 900;
/** Ticks per full bar. */
export const XP_TICKS = 10;
/** How long a card stays after its bar stops (no level-up), ms at speed 1. */
export const XP_HOLD_MS = 500;
/** How long "Level up!" shows before the stat panel, ms at speed 1. */
export const LEVEL_UP_MS = 700;

export interface GrowthDeps {
  kit: Kit;
  /** Where the cards go (the battle HUD's frame). */
  frame: HTMLElement;
  /** 1 normal; 0 skips every wait. */
  speed: number;
}

/** Whether growth plays without movement (the kit's look, the system, or the game's preference). */
export function reducedMotion(kit: Kit): boolean {
  if (kit.look().motion !== 'full') return true;
  const doc = kit.root.ownerDocument;
  if (doc.documentElement.dataset.krAnim === 'reduced') return true;
  return !!doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Stat labels: the shared table has the battle stages; HP is the battle view's own. */
const statLabel = (s: StatKey): string => (s === 'hp' ? bt('grow.hp') : t(`stat.${s}` as never));

/** The stat panel's body: every stat old → new, then moves learned. Exported for the tests. */
export function growthPanelBody(g: GrowthEntry): HTMLElement {
  const rows = g.stats.map((s) =>
    h(
      'li',
      { class: 'kb-grow__stat', dataset: { stat: s.stat } },
      h('span', { class: 'kb-grow__statname' }, statLabel(s.stat)),
      h('span', { class: 'kb-grow__statval' }, `${s.from} → ${s.to}`),
      h(
        'span',
        { class: 'kb-grow__statdiff' },
        s.to > s.from ? bt('grow.statDiff', { diff: s.to - s.from }) : '',
      ),
    ),
  );
  const moves = g.moves.map((m) =>
    h(
      'p',
      { class: 'kb-grow__move', dataset: { move: m.moveId, equipped: m.equipped ? '1' : '0' } },
      h('strong', {}, bt('grow.learned', { name: g.name, move: m.name })),
      ' ',
      m.equipped
        ? bt('grow.equipped')
        : m.slotsFull
          ? bt('grow.library', { move: m.name })
          : bt('grow.unusable', { move: m.name }),
    ),
  );
  return h(
    'div',
    { class: 'kb-grow__body' },
    rows.length ? h('ul', { class: 'kb-grow__stats' }, ...rows) : null,
    ...moves,
  );
}

/** The panel's title: one Kindrel's new level, or how many grew. */
export function growthPanelTitle(grown: readonly GrowthEntry[]): string {
  const [one] = grown;
  if (grown.length === 1 && one) {
    return one.toLevel > one.fromLevel
      ? bt('grow.title', { name: one.name, level: one.toLevel })
      : bt('grow.learnedTitle', { name: one.name });
  }
  return bt('grow.titleMany', { count: grown.length });
}

/**
 * The level-up panel (FIX-DIALOGUE; blind speedrun starwell: a confirm for every level and every
 * Kindrel): every Kindrel that grew in the battle, each with its levels, stats old → new and moves
 * learned, in one panel with one Continue. Resolves when it is dismissed.
 */
export function showGrowthPanel(kit: Kit, grown: GrowthEntry | readonly GrowthEntry[]): Promise<void> {
  const list: readonly GrowthEntry[] = Array.isArray(grown) ? grown : [grown as GrowthEntry];
  return new Promise((resolve) => {
    let done = false;
    const close = () => {
      if (done) return;
      done = true;
      d.close();
      resolve();
    };
    const body =
      list.length === 1 && list[0]
        ? growthPanelBody(list[0])
        : h(
            'div',
            { class: 'kb-grow__many' },
            ...list.map((g) =>
              h(
                'section',
                { class: 'kb-grow__entry', dataset: { growth: g.uid } },
                h('h3', { class: 'kb-grow__entryTitle' }, growthEntryHeading(g)),
                growthPanelBody(g),
              ),
            ),
          );
    const d = openDialog(kit, {
      title: growthPanelTitle(list),
      body,
      actions: [{ label: bt('grow.continue'), variant: 'primary', onPress: close }],
      onCancel: close,
    });
    d.el.classList.add('kb-grow__panel');
    d.el.dataset.growth = list.map((g) => g.uid).join(' ');
  });
}

/** One Kindrel's line in the panel: "Name  Lv 5 → 8" (or its name alone without a level-up). */
export function growthEntryHeading(g: GrowthEntry): string {
  return g.toLevel > g.fromLevel
    ? bt('grow.entryHeading', { name: g.name, from: g.fromLevel, to: g.toLevel })
    : g.name;
}

/** Whether an entry has something for the level-up panel (levels or moves learned). */
export const grewIn = (g: GrowthEntry): boolean => g.toLevel > g.fromLevel || g.moves.length > 0;

/** One card over the field: name, level, types, the labelled XP bar, the XP and the EP gained. */
function card(g: GrowthEntry): {
  el: HTMLElement;
  fill: HTMLElement;
  level: HTMLElement;
  burst: HTMLElement;
} {
  const fill = h('span', { class: 'kb-grow__fill' });
  const level = h('span', { class: 'kb-grow__lv' }, bt('grow.level', { level: g.fromLevel }));
  const burst = h('div', { class: 'kb-grow__burst', 'aria-live': 'polite' });
  const track = h(
    'div',
    {
      class: 'kb-grow__track',
      role: 'progressbar',
      'aria-label': bt('plate.xp'),
      'aria-valuemax': '100',
      'aria-valuenow': '0',
    },
    fill,
  );
  const el = h(
    'div',
    { class: 'kb-grow', dataset: { growth: g.uid } },
    h(
      'div',
      { class: 'kb-grow__head' },
      h('span', { class: 'kb-grow__name' }, g.name),
      level,
      h('span', { class: 'kb-grow__types' }, ...g.types.map((ty) => typeChip(ty, { size: 'full' }))),
    ),
    h(
      'div',
      { class: 'kb-grow__bar' },
      h('span', { class: 'kb-grow__label' }, bt('plate.xpLabel')),
      track,
      h('span', { class: 'kb-grow__gain' }, bt('grow.xpGain', { xp: g.xp })),
    ),
    // EP gained beside the XP (track EVO): EP is what evolution spends.
    g.ep > 0
      ? h('div', { class: 'kb-grow__ep', dataset: { ep: String(g.ep) } }, bt('grow.epGain', { ep: g.ep }))
      : null,
    burst,
  );
  return { el, fill, level, burst };
}

function setFill(fill: HTMLElement, v: number): void {
  const pct = Math.round(Math.max(0, Math.min(1, v)) * 1000) / 10;
  fill.style.width = `${pct}%`;
  fill.parentElement?.setAttribute('aria-valuenow', String(Math.round(pct)));
}

/** Fills one segment: animated with ticks, or in one step when still or skipped. */
async function fillSegment(
  win: Window,
  fill: HTMLElement,
  seg: XpSegment,
  speed: number,
  still: boolean,
): Promise<void> {
  const span = Math.max(0, seg.to - seg.from);
  const ms = speed > 0 ? (XP_FILL_MS * span) / speed : 0;
  if (still || ms < 16) {
    setFill(fill, seg.to);
    if (speed > 0 && span > 0) growthAudio.tick();
    if (speed > 0 && still) await sleep(win, Math.min(ms, 300));
    return;
  }
  setFill(fill, seg.from);
  const start = win.performance.now();
  let ticks = 0;
  const every = 1 / XP_TICKS;
  await new Promise<void>((resolve) => {
    const step = () => {
      const p = Math.min(1, (win.performance.now() - start) / ms);
      const v = seg.from + span * p;
      setFill(fill, v);
      const n = Math.floor((v - seg.from) / every);
      if (n > ticks) {
        ticks = n;
        growthAudio.tick();
      }
      if (p >= 1) resolve();
      else win.requestAnimationFrame(step);
    };
    win.requestAnimationFrame(step);
  });
}

const sleep = (win: Window, ms: number) =>
  ms > 0 ? new Promise<void>((r) => win.setTimeout(r, ms)) : Promise.resolve();

/**
 * Plays the growth of each entry in turn: the XP bar fills and every level-up bursts with its
 * sound. Then one panel lists every Kindrel that grew and waits for Confirm (FIX-DIALOGUE), unless
 * `panel` is false: a catch shows the growth in its own summary (../slice/moments). Entries
 * without XP (only newly ready to evolve) are skipped here; the evolution offer comes after the
 * battle. Resolves with the entries that grew.
 */
export async function playGrowth(
  d: GrowthDeps,
  entries: readonly GrowthEntry[],
  o: { panel?: boolean } = {},
): Promise<GrowthEntry[]> {
  const grown: GrowthEntry[] = [];
  const win = d.kit.root.ownerDocument.defaultView as Window;
  const still = reducedMotion(d.kit);
  /** The last card stays under the panel until it is dismissed. */
  let shown: HTMLElement | null = null;
  try {
    for (const g of entries) {
      if (g.xp <= 0 || g.segments.length === 0) continue;
      shown?.remove();
      const c = card(g);
      shown = c.el;
      c.el.dataset.motion = still ? 'reduced' : 'full';
      d.frame.append(c.el);
      try {
        setFill(c.fill, g.segments[0]?.from ?? 0);
        for (const seg of g.segments) {
          await fillSegment(win, c.fill, seg, d.speed, still);
          if (!seg.levelUp) continue;
          c.level.textContent = bt('grow.level', { level: seg.level + 1 });
          c.burst.replaceChildren(h('span', { class: 'kb-grow__burstText' }, bt('grow.levelUp')));
          c.el.classList.remove('kb-grow--up');
          void c.el.offsetWidth;
          c.el.classList.add('kb-grow--up');
          growthAudio.levelUp();
          await sleep(win, d.speed > 0 ? LEVEL_UP_MS / d.speed : 0);
          setFill(c.fill, 0);
        }
        if (grewIn(g)) grown.push(g);
        await sleep(win, d.speed > 0 ? XP_HOLD_MS / d.speed : 0);
      } catch (e) {
        c.el.remove();
        throw e;
      }
    }
    if (grown.length && o.panel !== false) await showGrowthPanel(d.kit, grown);
  } finally {
    shown?.remove();
  }
  return grown;
}
