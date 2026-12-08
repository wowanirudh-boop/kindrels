/**
 * Where Pip's thread plays in the world (track STORY2, content/story/pip.ts):
 *
 * - the opening right after chapter 0 (when `hub-chapter-0-done` turns true), or on the next
 *   campus entry for a save made in between (the hub's story also plays it on a hub entry);
 * - each region's beat right after the region's second story scene (when its flag turns true),
 *   or on entering that scene's area later.
 *
 * Each plays once: it is wrapped like every story scene, behind its gate and its `-seen` flag.
 */
import { when as ifThen } from '../../../content/story/hub/script';
import { PIP_OPENING_ID, PIP_REGION_HOOKS, PIP_SCENES } from '../../../content/story/pip';
import { STAGE_ENTER, STAGE_LEAVE } from '../../../content/story/stage';
import type { RegionId } from '../../contracts/ids';
import type { EventCmd } from '../../contracts/story';
import type { TriggerDef } from '../../engine/script';
import { forWorld } from './runtime';

function wrapped(id: string): { when: string; script: EventCmd[] } {
  const s = PIP_SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`no Pip scene "${id}"`);
  const seen = `${s.id}-seen`;
  const when = `(${s.when}) && !${seen}`;
  return {
    when,
    script: [ifThen(when, [...forWorld(s.script), { cmd: 'setFlag', flag: seen }])],
  };
}

/** The campus area the opening plays in. */
export const PIP_OPENING_AREA = 'campus';

/** Pip's triggers: two per scene (the edge of its cue, and its area as a fallback). */
export function pipStoryTriggers(): TriggerDef[] {
  const out: TriggerDef[] = [
    {
      id: `story-${PIP_OPENING_ID}`,
      region: 'hub',
      on: 'flag',
      expr: 'hub-chapter-0-done',
      ...wrapped(PIP_OPENING_ID),
    },
    {
      id: `story-${PIP_OPENING_ID}-area`,
      region: 'hub',
      on: 'enterArea',
      areaId: PIP_OPENING_AREA,
      ...wrapped(PIP_OPENING_ID),
    },
  ];
  for (const h of PIP_REGION_HOOKS) {
    const region = h.region as RegionId;
    out.push(
      { id: `story-${h.sceneId}`, region, on: 'flag', expr: h.after, ...wrapped(h.sceneId) },
      { id: `story-${h.sceneId}-area`, region, on: 'enterArea', areaId: h.areaId, ...wrapped(h.sceneId) },
    );
  }
  return out;
}

/**
 * The staging commands as a host with no stage plays them (headless checks): actors neither
 * appear nor walk, so they only take no time. The world registers the real ones
 * (`WorldSystems`, `STAGE_ENTER_COMMAND`).
 */
export function registerHeadlessStage(scripts: { registerCommand(name: string, h: () => void): void }): void {
  for (const name of [STAGE_ENTER, STAGE_LEAVE]) scripts.registerCommand(name, () => undefined);
}
