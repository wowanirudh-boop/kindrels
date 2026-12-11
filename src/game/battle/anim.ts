/**
 * Plays battle events (combat's event stream) on the field and the HUD, in order: each event
 * moves the display state, redraws what changed, plays the art clip it calls for and shows its
 * log line. Clips and fades follow the motion level (./scene); bar changes are CSS transitions
 * timed by the kit's motion tokens, which are zero at "minimal". Holding Confirm fast-forwards.
 */

import type { ClipId } from '../../contracts/art';
import type { BattleData, BattleEvent, SideId } from '../../contracts/battle';
import type { MoveId } from '../../contracts/ids';
import type { InputAction } from '../../contracts/input';
import { STATUS_LOOKS } from '../../contracts/statuses';
import { battleEventAudio, lowHpAudio } from '../audio/hooks';
import { TYPE_STYLES } from '../ui/types/typeStyle';
import { type DescribeContext, describeEvent } from './describe';
import type { BattleHud } from './hud';
import type { BattleScene } from './scene';
import type { BattleDisplay } from './state';
import { bt } from './strings';

/** How long a log line stays before the next event, ms (at battle speed 1). */
export const LINE_MS = 700;
/** The same while Confirm is held. */
export const LINE_MS_FAST_FORWARD = 140;

type W = { side: SideId; slot: number; uid: string };

export interface AnimatorDeps {
  scene: BattleScene;
  hud: BattleHud;
  display: BattleDisplay;
  data: BattleData;
  describe: DescribeContext;
  held(a: InputAction): boolean;
  /** 0 skips every wait (tests); 1 is normal; 2 is twice as fast. */
  speed(): number;
  /** Trainer busts on the intro (./portraitArt): in with the start line, out at each send-out. */
  portraits?: {
    show(): Promise<void>;
    hideFor(side: SideId, slot: number): Promise<void>;
  };
}

const wait = (ms: number) => (ms > 0 ? new Promise<void>((r) => setTimeout(r, ms)) : Promise.resolve());

export class Animator {
  /** Events played so far. */
  played = 0;

  constructor(private readonly d: AnimatorDeps) {}

  private lineMs(): number {
    const s = this.d.speed();
    if (s <= 0) return 0;
    return (this.d.held('confirm') ? LINE_MS_FAST_FORWARD : LINE_MS) / s;
  }

  /** Effects run only when the battle is watched (speed above 0; tests at speed 0 skip them). */
  private feedback(fn: () => void): void {
    if (this.d.speed() > 0) fn();
  }

  /** The time scale of a staged effect: 0 skips it, holding Confirm runs it fast. */
  private fxScale(): number {
    const s = this.d.speed();
    if (s <= 0) return 0;
    return (this.d.held('confirm') ? 0.25 : 1) / s;
  }

  private render(): void {
    this.d.hud.render(this.d.display.state);
  }

  private say(lines: string[]): Promise<void> {
    const ms = this.lineMs();
    let p = Promise.resolve();
    for (const line of lines)
      p = p.then(() => {
        this.d.hud.say(line, this.d.display.state.turn);
        return wait(ms);
      });
    return p;
  }

  async play(events: readonly BattleEvent[]): Promise<void> {
    for (let i = 0; i < events.length; i++) {
      await this.one(events[i] as BattleEvent, events.slice(i + 1));
      lowHpAudio([this.d.display.slot(0, 0), this.d.display.slot(0, 1)]);
      this.played++;
    }
  }

  /** Where an attack aims: the target of the next event that has one, else the first foe. */
  private aim(who: W, next: readonly BattleEvent[]): [number, number] | undefined {
    const t = next.find((e) => e.target && typeof e.target === 'object')?.target as W | undefined;
    const side = (t?.side ?? (who.side === 0 ? 1 : 0)) as SideId;
    return this.d.scene.groundOf(side, t?.slot ?? 0);
  }

  private async one(e: BattleEvent, next: readonly BattleEvent[]): Promise<void> {
    const { scene, display, hud } = this.d;
    const lines = describeEvent(e, this.d.describe);
    const who = e.who as W | undefined;
    const target = e.target as W | undefined;
    battleEventAudio(e);
    switch (e.kind) {
      case 'battleStart':
        await Promise.all([this.d.portraits?.show(), this.say(lines)]);
        return;
      case 'switchIn': {
        if (!who) break;
        display.apply(e);
        this.render();
        const d = display.slot(who.side, who.slot);
        if (d) {
          await scene.show(who.side, who.slot, d.formId);
          scene.setStatusLook(who.side, who.slot, d.status ? STATUS_LOOKS[d.status] : 'none');
          await Promise.all([
            scene.clip(who.side, who.slot, 'enter'),
            this.say(lines),
            this.d.portraits?.hideFor(who.side, who.slot),
          ]);
        }
        return;
      }
      case 'switchOut':
        if (who) await Promise.all([scene.clip(who.side, who.slot, 'switchOut'), this.say(lines)]);
        display.apply(e);
        this.render();
        return;
      case 'move':
      case 'strain': {
        if (!who) break;
        const def = e.moveId ? this.d.data.moves.get(e.moveId as MoveId) : undefined;
        const clip: ClipId =
          !def || def.category === 'physical'
            ? 'attackPhysical'
            : def.category === 'special'
              ? 'attackSpecial'
              : 'status';
        display.apply(e);
        if (clip === 'attackSpecial' && def) {
          const nextTarget = next.find((ev) => ev.target && typeof ev.target === 'object')?.target as
            | W
            | undefined;
          const dest: { side: SideId; slot: number } = nextTarget ?? {
            side: (who.side === 0 ? 1 : 0) as SideId,
            slot: 0,
          };
          const color = TYPE_STYLES[def.type].color;
          this.feedback(() => hud.specialBeam(who, dest, color));
        }
        await Promise.all([scene.clip(who.side, who.slot, clip, this.aim(who, next)), this.say(lines)]);
        return;
      }
      case 'damage': {
        display.apply(e);
        this.render();
        if (target) {
          const eff = Number(e.effectiveness ?? 1);
          const kind = e.crit ? 'crit' : eff > 1 ? 'strong' : eff > 0 && eff < 1 ? 'weak' : 'damage';
          this.feedback(() => {
            hud.pop(target.side, target.slot, bt('fx.damage', { amount: Number(e.amount ?? 0) }), kind);
            hud.hitPlate(target.side, target.slot);
            if (kind === 'crit') hud.callout(bt('fx.crit'), 'crit');
            else if (kind === 'strong') hud.callout(bt('fx.strong'), 'strong');
            else if (kind === 'weak') hud.callout(bt('fx.weak'), 'weak');
            if (kind === 'crit' || kind === 'strong') scene.shake(kind === 'crit');
          });
          await scene.clip(target.side, target.slot, e.crit ? 'hitCritical' : 'hit');
        }
        await this.say(lines);
        return;
      }
      case 'miss':
      case 'immune':
        if (target)
          this.feedback(() =>
            hud.pop(
              target.side,
              target.slot,
              bt(e.kind === 'miss' ? 'fx.miss' : 'fx.immune'),
              e.kind === 'miss' ? 'miss' : 'immune',
            ),
          );
        await this.say(lines);
        return;
      case 'faint':
        if (who) await Promise.all([scene.clip(who.side, who.slot, 'faint'), this.say(lines)]);
        display.apply(e);
        this.render();
        return;
      case 'capture': {
        if (target) {
          // Suspense before the result: more pulses the closer the odds came (three on a catch).
          const odds = Number(e.odds ?? 0);
          const pulses = e.caught ? 3 : Math.max(1, Math.min(2, Math.round(odds * 3)));
          await hud.captureOrb(target, pulses, this.fxScale(), Boolean(e.caught));
          if (e.caught) await scene.clip(target.side, target.slot, 'capture');
          this.feedback(() =>
            hud.callout(bt(e.caught ? 'fx.caught' : 'fx.free'), e.caught ? 'caught' : 'free'),
          );
          if (!e.caught) await wait(420 * this.fxScale());
        }
        await this.say(lines);
        return;
      }
      case 'status':
      case 'cure':
        display.apply(e);
        this.render();
        if (who)
          scene.setStatusLook(
            who.side,
            who.slot,
            e.kind === 'status' ? STATUS_LOOKS[e.status as 'burn'] : 'none',
          );
        await this.say(lines);
        return;
      case 'volatile':
        display.apply(e);
        this.render();
        if (who && e.status === 'confused') scene.setStatusLook(who.side, who.slot, 'confused');
        await this.say(lines);
        return;
      default:
        break;
    }
    if (display.apply(e).length) this.render();
    await this.say(lines);
  }
}
