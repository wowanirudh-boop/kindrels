/**
 * Stage directions for story scenes (track STORY2): camera pans, emotes over a person, fades,
 * and story actors who walk in and off. Plain data, like ./hub/script.ts; the world plays them
 * (`src/game/world/systems/WorldSystems.ts`, `WorldScene.ts`), and a host without a stage only
 * waits. The story engine passes them through untouched (they are not story commands).
 *
 * Actor ids: `player`; an NPC of the area by its id (`campus-ashdown`); or a story actor that
 * `enter` brings in, dressed by its id (`cassia` wears Cassia's look).
 */
import type { EventCmd } from '../../src/contracts/story';

export type Dir = 'up' | 'down' | 'left' | 'right';

/** The world's staging commands (`STAGE_ENTER_COMMAND`, `STAGE_LEAVE_COMMAND`). */
export const STAGE_ENTER = 'stage.enter';
export const STAGE_LEAVE = 'stage.leave';
/** The game's command that shows a Kindrel beside the dialogue (`SHOW_KINDREL_COMMAND`). */
export const SHOW_KINDREL = 'slice.showKindrel';
export const HIDE_KINDREL = 'slice.hideKindrel';

/** A story actor appears up to `steps` tiles away on the `from` side and walks up to the player. */
export const enter = (actor: string, from: Dir = 'left', steps = 4): EventCmd => ({
  cmd: STAGE_ENTER,
  actor,
  from,
  steps,
});

/** A story actor walks `steps` tiles away (back the way it came, or towards `dir`) and is gone. */
export const leave = (actor: string, steps = 4, dir?: Dir): EventCmd =>
  dir ? { cmd: STAGE_LEAVE, actor, steps, dir } : { cmd: STAGE_LEAVE, actor, steps };

/** An emote over a person: '!', '?', '♥', '…'. */
export const emote = (actor: string, mark: '!' | '?' | '♥' | '…'): EventCmd => ({
  cmd: 'emote',
  actor,
  emote: mark,
});

/** Pans the camera to a person and holds it there. */
export const panTo = (actor: string, ms = 600): EventCmd => ({ cmd: 'camera', actor, ms });
/** Pans the camera back to the player, who it follows again. */
export const panBack = (ms = 500): EventCmd => ({ cmd: 'camera', reset: true, ms });

export const fadeOut = (ms = 400): EventCmd => ({ cmd: 'fade', to: 'out', ms });
export const fadeIn = (ms = 400): EventCmd => ({ cmd: 'fade', to: 'in', ms });
export const pause = (ms: number): EventCmd => ({ cmd: 'wait', ms });
export const walk = (actor: string, path: Dir[]): EventCmd => ({ cmd: 'moveActor', actor, path });
export const face = (actor: string, dir: Dir): EventCmd => ({ cmd: 'face', actor, dir });

/** Shows a Kindrel on screen beside the dialogue, or hides it. */
export const showKindrel = (form: string, name: string): EventCmd => ({
  cmd: SHOW_KINDREL,
  data: { form, name },
});
export const hideKindrel = (): EventCmd => ({ cmd: HIDE_KINDREL });

/** The staging commands a scene uses (STATUS.md's beat list and the staging test read this). */
export const STAGE_COMMANDS: readonly string[] = [
  'camera',
  'emote',
  'fade',
  'moveActor',
  STAGE_ENTER,
  STAGE_LEAVE,
];
