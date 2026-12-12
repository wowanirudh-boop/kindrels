/**
 * The battle HUD, in DOM over the canvas (ui-ux §3.9): plates, trainer strips, the log ticker
 * and the command panel's frame, positioned from the battle layout in dp.
 *
 * Plates have a fixed height whatever they hold. Their rows: name, level, type chips and status;
 * the HP bar (numbers on the player's side only); the stamina bar; and a badge row (stat stages,
 * volatile statuses, the expertise bonus) that shows at most `MAX_BADGES` and then "+N".
 * Focusing or tapping a plate opens a details sheet that lists everything.
 */

import type { SideId, SlotRef, StageStat } from '../../contracts/battle';
import type { MoveId } from '../../contracts/ids';
import { ABILITY_TEXT } from '../../engine/progression/ability';
import { bar, pips, stageBadge, statusChip } from '../ui/kit/display';
import { h } from '../ui/kit/dom';
import { focusable } from '../ui/kit/focusDom';
import type { Kit } from '../ui/kit/kit';
import { infoSheet } from '../ui/kit/overlays';
import { t } from '../ui/strings';
import { typeChip } from '../ui/types/chip';
import { TYPE_STYLES } from '../ui/types/typeStyle';
import { type BattleLayout, GAP, type Rect, STRIP_H, tickerH } from './layout';
import type { DisplayState, SideDisplay, SlotDisplay } from './state';
import { bt } from './strings';
import { ensureBattleStyles } from './styles';

/** Badges shown on a plate before "+N" (ui-ux §3.4). */
export const MAX_BADGES = 4;

const STAGE_ORDER: StageStat[] = ['atk', 'def', 'spa', 'spd', 'spe', 'accuracy', 'evasion'];

/** One badge: its element and the full text for the details sheet. */
interface Badge {
  el: HTMLElement;
  text: string;
}

function volatileBadge(text: string, kind: string): HTMLElement {
  return h('span', { class: `kr-chip kb-badge kb-badge--${kind}` }, text);
}

/** The badges of a slot, in order: stages, volatile statuses, charging, expertise. */
export function badgesOf(d: SlotDisplay): Badge[] {
  const out: Badge[] = [];
  for (const stat of STAGE_ORDER) {
    const n = d.stages[stat] ?? 0;
    if (n === 0) continue;
    const el = stageBadge(stat, n);
    out.push({ el, text: el.getAttribute('aria-label') ?? '' });
  }
  for (const v of d.volatiles) {
    if (v === 'flinch') continue;
    const text = v === 'windup' ? bt('plate.windup') : bt(`volatile.${v}`);
    out.push({ el: volatileBadge(text, v), text });
  }
  if (d.expertise && d.expertise > 0) {
    const text = bt('plate.expertise', {
      sign: '+',
      n: Math.round(d.expertise * 100),
      types: d.expertiseTypes.map((ty) => t(`type.${ty}`)).join('/'),
    });
    const help = bt('help.expertise', {
      sign: '+',
      n: Math.round(d.expertise * 100),
      types: d.expertiseTypes.map((ty) => t(`type.${ty}`)).join('/'),
    });
    out.push({ el: h('span', { class: 'kr-chip kr-expertise kb-badge', title: help }, text), text: help });
  }
  return out;
}

/** Renders a plate's content. Exported for the tests. */
export function plateContent(
  d: SlotDisplay,
  own: boolean,
  ghostCost: number | null,
  xp?: number,
): HTMLElement[] {
  const head = h(
    'div',
    { class: 'kb-plate__head' },
    h('span', { class: 'kb-plate__name' }, d.name),
    h('span', { class: 'kb-plate__lv' }, bt('plate.level', { level: d.level })),
    h('span', { class: 'kb-plate__types' }, ...d.types.map((ty) => typeChip(ty, { size: 'full' }))),
    d.status ? statusChip(d.status) : null,
  );
  const hp = bar({ kind: 'hp', value: Math.max(0, d.hp), max: d.maxHp, numbers: own });
  if (!own) hp.setAttribute('aria-label', bt('plate.foeHp'));
  const ghost = ghostCost !== null ? Math.max(0, d.stamina - ghostCost) : undefined;
  const stamina = bar({
    kind: 'stamina',
    value: d.stamina,
    max: d.staminaMax,
    numbers: own,
    ...(ghost !== undefined ? { ghost } : {}),
  });
  stamina.classList.add('kb-plate__stamina');
  stamina.title = bt('help.stamina');
  // A short label in front of the bar (UX1: the playtester could not tell what the blue bar was).
  stamina.prepend(
    h('span', { class: 'kb-plate__barlabel', 'aria-hidden': 'true' }, bt('plate.staminaLabel')),
  );
  if (!own) stamina.removeAttribute('aria-valuenow');
  const badges = badgesOf(d);
  const shown = badges.length > MAX_BADGES ? badges.slice(0, MAX_BADGES) : badges;
  const more = badges.length - shown.length;
  const row = h(
    'div',
    { class: 'kb-plate__badges' },
    ...shown.map((b) => b.el),
    more > 0 ? h('span', { class: 'kr-chip kb-badge kb-badge--more' }, bt('plate.more', { n: more })) : null,
  );
  // The XP bar (UX1): a thin labelled strip along the plate's bottom edge, outside the plate's rows.
  const xpBar =
    own && xp !== undefined
      ? h(
          'div',
          {
            class: 'kb-plate__xp',
            role: 'progressbar',
            'aria-label': bt('plate.xp'),
            'aria-valuenow': String(Math.round(xp * 100)),
            'aria-valuemax': '100',
          },
          // Labelled (UX-W2): the playtest could not tell what the thin strip was.
          h('b', { class: 'kb-plate__xplabel', 'aria-hidden': 'true' }, bt('plate.xpLabel')),
          h(
            'span',
            { class: 'kb-plate__xptrack' },
            h('span', { style: { width: `${Math.round(Math.min(1, Math.max(0, xp)) * 100)}%` } }),
          ),
        )
      : null;
  return xpBar ? [head, hp, stamina, row, xpBar] : [head, hp, stamina, row];
}

export interface HudHandlers {
  /** A plate or sprite was picked while targeting; returns true if it was a valid target. */
  pickTarget(ref: SlotRef): boolean;
  moveName(id: MoveId): string;
  /**
   * A sheet the HUD opened (the Log, a plate's details) has closed: the commands take the focus
   * back (FIX3b), so the next Confirm acts on them and does not open the sheet again.
   */
  sheetClosed?(): void;
}

const css = (r: Rect): Partial<Record<string, string>> => ({
  left: `calc(var(--kr-dp) * ${r.x})`,
  top: `calc(var(--kr-dp) * ${r.y})`,
  width: `calc(var(--kr-dp) * ${r.w})`,
  height: `calc(var(--kr-dp) * ${r.h})`,
});

export class BattleHud {
  /** The layer over the safe area; everything is positioned in it. */
  readonly frame: HTMLElement;
  readonly panel: HTMLElement;
  readonly commands: HTMLElement;
  readonly ticker: HTMLElement;
  private readonly tickerText: HTMLElement;
  private readonly logButton: HTMLButtonElement;
  readonly playerStrip: HTMLElement;
  readonly foeStrip: HTMLElement;
  private plates: HTMLElement[][] = [[], []];
  private targets: HTMLElement[][] = [[], []];
  private readonly log: { turn: number; lines: string[] }[] = [];
  private ghost: { side: SideId; slot: number; cost: number } | null = null;
  private state: DisplayState | null = null;
  private targeting: SlotRef[] = [];
  /** XP into the current level (0–1) by Kindrel uid, for the player's plates (UX1). */
  xpOf: (uid: string) => number | undefined = () => undefined;
  /** Whether the foe has a trainer (the foe strip shows its party). */
  trainerBattle = true;
  /** Hit numbers, callouts and the capture orb (ux1): over the field, never interactive. */
  private readonly fx: HTMLElement;
  private layout: BattleLayout | null = null;
  private mode = 'idle';

  constructor(
    private readonly kit: Kit,
    private readonly handlers: HudHandlers,
  ) {
    ensureBattleStyles(kit.root.ownerDocument);
    this.frame = h('div', { class: 'kb-frame' });
    this.tickerText = h('span', { class: 'kb-ticker__text', 'aria-live': 'polite', role: 'log' });
    this.logButton = h(
      'button',
      { type: 'button', class: 'kb-ticker__log', onclick: () => this.openLog() },
      bt('log.open'),
    );
    this.ticker = h('div', { class: 'kb-ticker' }, this.tickerText, this.logButton);
    this.playerStrip = h('div', { class: 'kb-strip kb-strip--player', 'aria-label': bt('strip.you') });
    this.foeStrip = h('div', { class: 'kb-strip kb-strip--foe', 'aria-label': bt('strip.foe') });
    this.commands = h('div', { class: 'kb-commands' });
    this.panel = h('div', { class: 'kb-panel' });
    this.fx = h('div', { class: 'kb-fx', 'aria-hidden': 'true' });
    this.frame.append(this.panel, this.ticker, this.playerStrip, this.commands, this.foeStrip, this.fx);
    kit.root.append(this.frame);
  }

  setLayout(l: BattleLayout): void {
    this.layout = l;
    const v = this.kit.viewport.get();
    Object.assign(this.frame.style, {
      left: `${v.safe.left}px`,
      top: `${v.safe.top}px`,
      width: `${l.w * v.k}px`,
      height: `${l.h * v.k}px`,
    });
    this.frame.dataset.layout = l.cls;
    this.frame.dataset.format = l.format;
    this.frame.classList.toggle('kb-frame--compact', l.compact);
    const place = (el: HTMLElement, r: Rect) => {
      for (const [k, val] of Object.entries(css(r))) el.style.setProperty(k, val as string);
    };
    this.placePanel(l);
    place(this.foeStrip, l.foeStrip);
    this.lift = 0;
    for (const p of this.plates.flat()) p.remove();
    for (const p of this.targets.flat()) p.remove();
    this.plates = [[], []];
    this.targets = [[], []];
    for (const side of [0, 1] as const) {
      const rects = side === 0 ? l.plates.player : l.plates.foe;
      const boxes = side === 0 ? l.stages.player : l.stages.foe;
      rects.forEach((r, slot) => {
        const el = focusable(
          h('div', {
            class: `kb-plate kb-plate--${side === 0 ? 'player' : 'foe'}`,
            role: 'group',
            dataset: { side: String(side), slot: String(slot) },
            onclick: () => this.plateActivated(side, slot),
          }),
          { activate: () => this.plateActivated(side, slot) },
        );
        place(el, r);
        this.frame.append(el);
        (this.plates[side] as HTMLElement[])[slot] = el;
      });
      boxes.forEach((b, slot) => {
        const el = h('button', {
          type: 'button',
          class: 'kb-target',
          dataset: { side: String(side), slot: String(slot) },
          onclick: () => this.handlers.pickTarget({ side, slot: slot as 0 | 1 }),
        });
        place(el, b);
        this.frame.append(el);
        (this.targets[side] as HTMLElement[])[slot] = el;
      });
    }
    this.frame.append(this.fx);
    if (this.state) this.render(this.state);
    this.setTargets(this.targeting);
  }

  /** Sets the active command mode so wide screens switch cleanly between split root, full narration, and full submenu trays. */
  setMode(mode: string): void {
    this.mode = mode;
    this.frame.dataset.mode = mode;
    if (this.layout) this.placePanel(this.layout);
  }

  private panelRects(l: BattleLayout): { panel: Rect; ticker: Rect; playerStrip: Rect; commands: Rect } {
    if (l.cls !== 'wide' || this.mode === 'root') {
      return { panel: l.panel, ticker: l.ticker, playerStrip: l.playerStrip, commands: l.commands };
    }
    const p = l.panel;
    if (this.mode === 'idle') {
      const stripW = Math.min(260, Math.max(150, p.w * 0.34));
      const playerStrip: Rect = {
        x: p.x + p.w - 12 - stripW,
        y: p.y + p.h - STRIP_H - 8,
        w: stripW,
        h: STRIP_H,
      };
      const ticker: Rect = { x: p.x + 14, y: p.y + 8, w: p.w - 28, h: playerStrip.y - p.y - 12 };
      return { panel: p, ticker, playerStrip, commands: l.commands };
    }
    const th = tickerH(l.k);
    const stripW = Math.min(240, Math.max(150, p.w * 0.32));
    const playerStrip: Rect = {
      x: p.x + p.w - 10 - stripW,
      y: p.y + (th - STRIP_H) / 2,
      w: stripW,
      h: STRIP_H,
    };
    const ticker: Rect = { x: p.x + 10, y: p.y + 2, w: playerStrip.x - GAP - (p.x + 10), h: th - 4 };
    const commands: Rect = { x: p.x, y: p.y + th, w: p.w, h: p.h - th };
    return { panel: p, ticker, playerStrip, commands };
  }

  private placePanel(l: BattleLayout): void {
    const r = this.panelRects(l);
    const set = (el: HTMLElement, rect: Rect) => {
      for (const [k, val] of Object.entries(css(rect))) el.style.setProperty(k, val as string);
    };
    set(this.panel, r.panel);
    set(this.ticker, r.ticker);
    set(this.playerStrip, r.playerStrip);
    set(this.commands, r.commands);
  }

  /** CSS px the command panel is raised by to show a whole party picker (gap-party8). */
  private lift = 0;

  /**
   * A party picker (the Switch list, the replacement after a faint, the switch offer) shows
   * every Kindrel of a party of eight at once (GDD §17, R10; track gap-party8). Its cards are
   * compact rows (styles: `[data-picker]`); where they still overflow the command area (phones
   * in landscape, large text), the panel, its top row and the commands are raised by just the
   * overflow, up to half the screen above the panel's normal top. Off again for other modes.
   */
  fitCommands(picker: boolean): void {
    const l = this.layout;
    if (!l) return;
    if (picker) this.frame.dataset.picker = 'party';
    else delete this.frame.dataset.picker;
    if (this.lift) {
      this.lift = 0;
      for (const [el, r] of this.lifted(l)) {
        el.style.top = `calc(var(--kr-dp) * ${r.y})`;
        el.style.height = `calc(var(--kr-dp) * ${r.h})`;
      }
    }
    if (!picker || l.cls === 'portrait') return;
    const over = this.commands.scrollHeight - this.commands.clientHeight;
    if (over <= 1) return;
    const k = this.kit.viewport.get().k;
    this.lift = Math.min(Math.ceil(over), Math.floor((l.panel.y * k) / 2));
    for (const [el, r] of this.lifted(l)) {
      const grows = el === this.panel || el === this.commands;
      el.style.top = `calc(var(--kr-dp) * ${r.y} - ${this.lift}px)`;
      el.style.height = grows
        ? `calc(var(--kr-dp) * ${r.h} + ${this.lift}px)`
        : `calc(var(--kr-dp) * ${r.h})`;
    }
  }

  private lifted(l: BattleLayout): [HTMLElement, Rect][] {
    const r = this.panelRects(l);
    return [
      [this.panel, r.panel],
      [this.ticker, r.ticker],
      [this.playerStrip, r.playerStrip],
      [this.commands, r.commands],
    ];
  }

  // ---- hit feedback (ux1) ------------------------------------------------------------------

  /** A point in a slot's stage box, dp: `fy` 0 is its top, 1 its ground. */
  private stagePoint(side: SideId, slot: number, fy: number): { x: number; y: number } | null {
    const l = this.layout;
    const b = l ? (side === 0 ? l.stages.player : l.stages.foe)[slot] : undefined;
    return b ? { x: b.x + b.w / 2, y: b.y + (b.ground.y - b.y) * fy } : null;
  }

  private place(el: HTMLElement, p: { x: number; y: number }): HTMLElement {
    this.fx.dataset.motion = this.kit.look().motion;
    el.style.left = `calc(var(--kr-dp) * ${p.x})`;
    el.style.top = `calc(var(--kr-dp) * ${p.y})`;
    this.fx.append(el);
    return el;
  }

  /** How long an effect lasts at the current motion level; `minimal` keeps it still and short. */
  private fxMs(ms: number): number {
    return this.kit.look().motion === 'minimal' ? Math.min(ms, 600) : ms;
  }

  /** Removes an effect once its animation ends (or after `ms`, whichever comes first). */
  private expire(el: HTMLElement, ms: number): void {
    const win = this.kit.root.ownerDocument.defaultView as Window;
    win.setTimeout(() => el.remove(), ms);
  }

  /**
   * A number or word that rises from a Kindrel and fades: damage, a miss, "No effect". Its kind
   * sets the colour and size; the text always says what happened (never colour alone).
   */
  pop(
    side: SideId,
    slot: number,
    text: string,
    kind: 'damage' | 'strong' | 'weak' | 'crit' | 'miss' | 'immune',
  ): void {
    const p = this.stagePoint(side, slot, 0.35);
    if (!p) return;
    const el = this.place(h('div', { class: `kb-pop kb-pop--${kind}` }, text), p);
    el.style.setProperty('--kb-fx-ms', `${this.fxMs(950)}ms`);
    this.expire(el, this.fxMs(950));
  }

  /** Jolts a plate when its Kindrel is hit (not at the `minimal` motion level). */
  hitPlate(side: SideId, slot: number): void {
    const el = this.plates[side]?.[slot];
    if (!el || this.kit.look().motion !== 'full') return;
    el.classList.remove('kb-plate--hit');
    void el.offsetWidth;
    el.classList.add('kb-plate--hit');
  }

  /** A short banner across the field ("Strong hit!", "Critical!", "Captured!"). */
  callout(text: string, kind: 'strong' | 'weak' | 'crit' | 'caught' | 'free'): void {
    for (const old of this.fx.querySelectorAll('.kb-callout')) old.remove();
    const l = this.layout;
    if (!l) return;
    const fieldH = l.panel.y;
    const el = this.place(h('div', { class: `kb-callout kb-callout--${kind}` }, text), {
      x: l.w / 2,
      y: fieldH * 0.42,
    });
    el.style.setProperty('--kb-fx-ms', `${this.fxMs(1100)}ms`);
    this.expire(el, this.fxMs(1100));
  }

  /**
   * The capture light-beam (GDD §22 v0.82: orb stays on the player's side and captures strictly
   * through a projected beam of light — nothing is thrown). The orb channels a sustained beam
   * to the target, enveloping it in a pulsing light ring for `pulses` beats; on catch, a light
   * mote is drawn back along the beam into the orb.
   */
  async captureOrb(
    target: { side: SideId; slot: number },
    pulses: number,
    scale: number,
    caught = true,
  ): Promise<void> {
    const from = this.stagePoint(target.side === 1 ? 0 : 1, 0, 0.4);
    const to = this.stagePoint(target.side, target.slot, 0.55);
    if (!from || !to || scale <= 0) return;
    const minimal = this.kit.look().motion === 'minimal';
    const win = this.kit.root.ownerDocument.defaultView as Window;
    const sleep = (ms: number) => new Promise<void>((r) => win.setTimeout(r, ms * scale));
    const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');
    const orb = this.place(
      h('img', {
        class: 'kb-orb kb-orb--channel',
        src: `${base}art/items/orb-field.webp`,
        alt: '',
        'aria-hidden': 'true',
      }),
      from,
    );
    const beam = h('div', { class: 'kb-beam kb-beam--capture' });
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    beam.style.width = `calc(var(--kr-dp) * ${Math.hypot(dx, dy)})`;
    beam.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
    this.place(beam, from);
    await sleep(minimal ? 140 : 280);
    const ring = this.place(h('div', { class: 'kb-capture-ring' }), to);
    for (let i = 0; i < pulses; i++) {
      ring.classList.remove('kb-capture-ring--pulse');
      orb.classList.remove('kb-orb--pulse');
      void ring.offsetWidth;
      ring.classList.add('kb-capture-ring--pulse');
      orb.classList.add('kb-orb--pulse');
      await sleep(340);
    }
    if (caught) {
      if (!minimal) {
        const mote = this.place(h('div', { class: 'kb-capture-mote' }), to);
        if (typeof mote.animate === 'function') {
          mote.animate(
            [
              { left: `calc(var(--kr-dp) * ${to.x})`, top: `calc(var(--kr-dp) * ${to.y})`, opacity: 1 },
              { left: `calc(var(--kr-dp) * ${from.x})`, top: `calc(var(--kr-dp) * ${from.y})`, opacity: 0.9 },
            ],
            { duration: 340 * scale, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' },
          );
        }
        await sleep(340);
        mote.remove();
      }
      ring.remove();
      beam.remove();
      orb.classList.add('kb-orb--done');
      this.expire(orb, 360 * Math.max(scale, 0.25));
    } else {
      ring.classList.add('kb-capture-ring--break');
      beam.remove();
      this.expire(ring, 280 * Math.max(scale, 0.25));
      orb.classList.add('kb-orb--done');
      this.expire(orb, 280 * Math.max(scale, 0.25));
    }
  }

  /** Type-colored energy beam for special attacks (Phase C VFX). */
  specialBeam(
    fromSlot: { side: SideId; slot: number },
    toSlot: { side: SideId; slot: number },
    color: string,
  ): void {
    if (this.kit.look().motion === 'minimal') return;
    const from = this.stagePoint(fromSlot.side, fromSlot.slot, 0.45);
    const to = this.stagePoint(toSlot.side, toSlot.slot, 0.45);
    if (!from || !to) return;
    const beam = h('div', { class: 'kb-beam kb-beam--attack' });
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    beam.style.width = `calc(var(--kr-dp) * ${Math.hypot(dx, dy)})`;
    beam.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
    beam.style.setProperty('--kb-beam-color', color);
    this.place(beam, from);
    this.expire(beam, 440);
  }

  private plateActivated(side: SideId, slot: number): void {
    if (this.targeting.some((r) => r.side === side && r.slot === slot)) {
      this.handlers.pickTarget({ side, slot: slot as 0 | 1 });
      return;
    }
    const d = this.state?.sides[side].slots[slot];
    if (d) void this.openDetails(d, side === 0).then(() => this.handlers.sheetClosed?.());
  }

  /** Redraws every plate and strip. */
  render(s: DisplayState): void {
    this.state = s;
    for (const side of [0, 1] as const) {
      const plates = this.plates[side] as HTMLElement[];
      plates.forEach((el, slot) => {
        this.renderPlate(side, slot, el, s.sides[side].slots[slot] ?? null);
      });
    }
    this.renderStrip(this.playerStrip, s.sides[0], true);
    this.renderStrip(this.foeStrip, s.sides[1], this.trainerBattle);
  }

  private renderPlate(side: SideId, slot: number, el: HTMLElement, d: SlotDisplay | null): void {
    if (!d) {
      el.replaceChildren();
      el.classList.add('kb-plate--empty');
      el.setAttribute('aria-label', '');
      return;
    }
    el.classList.remove('kb-plate--empty');
    el.classList.toggle('kb-plate--fainted', d.fainted);
    const primary = d.types[0];
    if (primary) el.style.setProperty('--kb-plate-type', TYPE_STYLES[primary].color);
    const g = this.ghost && this.ghost.side === side && this.ghost.slot === slot ? this.ghost.cost : null;
    // Keep the bars' elements so their widths can transition.
    const fresh = plateContent(d, side === 0, g, side === 0 ? this.xpOf(d.uid) : undefined);
    const old = el.children;
    if (old.length === fresh.length && el.dataset.uid === d.uid) {
      fresh.forEach((n, i) => {
        const o = old[i] as HTMLElement;
        if (n.classList.contains('kr-bar')) patchBar(o, n);
        else o.replaceWith(n);
      });
    } else el.replaceChildren(...fresh);
    el.dataset.uid = d.uid;
    el.setAttribute('aria-label', `${d.name}, ${bt('plate.level', { level: d.level })}`);
  }

  private renderStrip(el: HTMLElement, s: SideDisplay, show: boolean): void {
    if (!show) {
      el.replaceChildren();
      return;
    }
    const ok = s.party.filter((p) => p !== 'fainted').length;
    el.replaceChildren(
      h('span', { class: 'kb-strip__label' }, bt('strip.party')),
      h(
        'span',
        {
          class: 'kb-party',
          role: 'img',
          'aria-label': t('kit.pips.party', { filled: ok, total: s.party.length }),
        },
        ...s.party.map((p) => h('i', { class: `kb-party__pip kb-party__pip--${p}` })),
      ),
      h('span', { class: 'kb-strip__label', title: bt('help.cp') }, bt('strip.cp')),
      pips({ kind: 'cp', filled: s.cp, total: Math.max(s.cp, 5) }),
    );
  }

  /** Ghosts a stamina cost on a plate (focusing a Move), or clears it. */
  previewCost(side: SideId, slot: number, cost: number | null): void {
    this.ghost = cost === null ? null : { side, slot, cost };
    if (this.state) this.render(this.state);
  }

  /** Marks valid targets on plates and over sprites; an empty list clears it. */
  setTargets(refs: SlotRef[]): void {
    this.targeting = refs;
    for (const side of [0, 1] as const) {
      (this.plates[side] as HTMLElement[]).forEach((el, slot) => {
        el.classList.toggle(
          'kb-plate--target',
          refs.some((r) => r.side === side && r.slot === slot),
        );
      });
      (this.targets[side] as HTMLElement[]).forEach((el, slot) => {
        const on = refs.some((r) => r.side === side && r.slot === slot);
        el.classList.toggle('kb-target--on', on);
        el.tabIndex = -1;
      });
    }
  }

  /** Shows a line in the ticker and records it in the log. */
  say(line: string, turn: number): void {
    this.tickerText.textContent = line;
    let last = this.log.at(-1);
    if (!last || last.turn !== turn) {
      last = { turn, lines: [] };
      this.log.push(last);
    }
    last.lines.push(line);
  }

  /** A prompt in the ticker (not logged). */
  prompt(line: string): void {
    this.tickerText.textContent = line;
  }

  /** The ticker's text now (a move's line replaces it while focused, then it comes back). */
  currentPrompt(): string {
    return this.tickerText.textContent ?? '';
  }

  logLines(): string[] {
    return this.log.flatMap((g) => g.lines);
  }

  private openLog(): void {
    const body = h(
      'div',
      { class: 'kb-log' },
      ...this.log.map((g) =>
        h(
          'section',
          {},
          h('h3', { class: 'kb-log__turn' }, g.turn > 0 ? bt('log.turn', { turn: g.turn }) : bt('log.start')),
          ...g.lines.map((l) => h('p', {}, l)),
        ),
      ),
    );
    void infoSheet(this.kit, { title: bt('log.title'), body }).then(() => this.handlers.sheetClosed?.());
  }

  private openDetails(d: SlotDisplay, own: boolean): Promise<void> {
    const rows: Node[] = [
      h(
        'p',
        { class: 'kb-detail__row' },
        bt('plate.level', { level: d.level }),
        ' ',
        ...d.types.map((ty) => typeChip(ty, { size: 'full' })),
      ),
      bar({ kind: 'hp', value: Math.max(0, d.hp), max: d.maxHp, numbers: own }),
      bar({ kind: 'stamina', value: d.stamina, max: d.staminaMax, numbers: own }),
    ];
    if (d.status) rows.push(h('p', {}, statusChip(d.status)));
    if (d.ability)
      rows.push(
        h(
          'p',
          {},
          h('strong', {}, d.ability),
          d.abilityUsed ? ' · Used this battle. ' : ' · ',
          ABILITY_TEXT[d.ability],
        ),
      );
    const badges = badgesOf(d);
    if (badges.length)
      rows.push(h('ul', { class: 'kb-detail__badges' }, ...badges.map((b) => h('li', {}, b.text))));
    if (!own)
      rows.push(
        h(
          'p',
          {},
          d.revealedMoves.length
            ? bt('plate.revealed', {
                moves: d.revealedMoves.map((m) => this.handlers.moveName(m)).join(', '),
              })
            : bt('plate.noneKnown'),
        ),
      );
    return infoSheet(this.kit, { title: d.name, body: h('div', { class: 'kb-detail' }, ...rows) });
  }

  /** Screen rects (CSS px) of the HUD parts, for the layout checks. */
  rects(): { plates: DOMRect[]; strips: DOMRect[]; panel: DOMRect; ticker: DOMRect } {
    return {
      plates: this.plates.flat().map((p) => p.getBoundingClientRect()),
      strips: [this.foeStrip.getBoundingClientRect(), this.playerStrip.getBoundingClientRect()],
      panel: this.panel.getBoundingClientRect(),
      ticker: this.ticker.getBoundingClientRect(),
    };
  }

  plateEl(side: SideId, slot: number): HTMLElement | undefined {
    return this.plates[side]?.[slot];
  }

  destroy(): void {
    this.fx.replaceChildren();
    this.frame.remove();
  }
}

/** Updates a bar in place so the fill's width transitions (motion tokens set the duration). */
function patchBar(old: HTMLElement, next: HTMLElement): void {
  for (const a of ['aria-label', 'aria-valuenow', 'aria-valuemax', 'data-band']) {
    const v = next.getAttribute(a);
    if (v === null) old.removeAttribute(a);
    else old.setAttribute(a, v);
  }
  const of = old.querySelector('.kr-bar__fill') as HTMLElement | null;
  const nf = next.querySelector('.kr-bar__fill') as HTMLElement | null;
  if (of && nf) of.style.width = nf.style.width;
  const og = old.querySelector('.kr-bar__ghost');
  const ng = next.querySelector('.kr-bar__ghost');
  if (og || ng) {
    og?.remove();
    if (ng) old.querySelector('.kr-bar__track')?.prepend(ng);
  }
  const on = old.querySelector('.kr-bar__num');
  const nn = next.querySelector('.kr-bar__num');
  if (on && nn) on.textContent = nn.textContent;
}
