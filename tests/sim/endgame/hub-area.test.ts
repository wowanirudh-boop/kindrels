/**
 * The endgame hub area, the Horizon Quarter (track ENDGAME; GDD §23 v0.45): it compiles, its
 * exits link both ways (the campus's Horizon gate opens after the epilogue), every person can
 * be reached and talked to, every facility has its attendant, and every attendant opens a real
 * section of the Atlas board.
 */
import { describe, expect, it } from 'vitest';
import { FACILITIES } from '../../../content/endgame/facilities';
import { TOURNAMENTS } from '../../../content/endgame/tournaments';
import { AREA as CAMPUS } from '../../../content/hub/world/campus.area';
import { AREA as QUARTER } from '../../../content/hub/world/horizon-quarter.area';
import {
  HORIZON_QUARTER,
  HORIZON_TRIGGERS,
  OPEN_BOARD_COMMAND,
} from '../../../content/hub/world/horizonScripts';
import type { AreaId } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import { checkLinks, floodFill } from '../../../src/engine/world/validate';
import { sectionFacility, sectionTournament } from '../../../src/game/endgame/hub';
import { EPILOGUE_DONE_FLAG, OPEN_ENDGAME_COMMAND } from '../../../src/game/story/hubScenes';
import { allAreas } from '../world/allAreas';

const areas = allAreas();
const quarter = areas.get(HORIZON_QUARTER as AreaId);

describe('the Horizon Quarter (ENDGAME)', () => {
  it('compiles as a hub town and links to the campus both ways', () => {
    expect(quarter?.meta.regionId).toBe('hub');
    expect(quarter?.meta.kind).toBe('town');
    const campus = areas.get('campus' as AreaId);
    expect(checkLinks('hub' as never, [quarter, campus].filter((a) => !!a) as never, areas)).toEqual([]);
    const gate = CAMPUS.gates?.find((x) => x.to.areaId === HORIZON_QUARTER);
    expect(gate?.opensWhen).toBe(EPILOGUE_DONE_FLAG);
    expect(QUARTER.warps?.map((w) => w.to.areaId)).toEqual(['campus']);
  });

  it('every person stands where the player can reach and talk to them', () => {
    if (!quarter) throw new Error('no Horizon Quarter');
    const spawn = QUARTER.spawn ?? { x: 1, y: 7 };
    const start = { areaId: quarter.meta.id as AreaId, x: spawn.x, y: spawn.y };
    const reached = floodFill(start, areas, new Set(), (a) => a.meta.id === quarter.meta.id).get(
      quarter.meta.id as AreaId,
    );
    const w = quarter.width;
    for (const o of quarter.objects.filter((x) => x.kind === 'npc')) {
      const next = [
        [o.x + 1, o.y],
        [o.x - 1, o.y],
        [o.x, o.y + 1],
        [o.x, o.y - 1],
      ].some(([x, y]) => reached?.has((y as number) * w + (x as number)));
      expect(next, `${o.id} cannot be reached`).toBe(true);
    }
  });

  it('every trigger talks to a person of the Quarter; every facility has its attendant', () => {
    const npcs = new Set(QUARTER.objects?.filter((o) => o.kind === 'npc').map((o) => o.id));
    for (const t of HORIZON_TRIGGERS) {
      expect(t.areaId).toBe(HORIZON_QUARTER);
      expect(npcs.has(t.target), t.target).toBe(true);
    }
    for (const f of FACILITIES) expect(HORIZON_TRIGGERS.some((t) => t.target === `hq-${f.id}`)).toBe(true);
    for (const t of TOURNAMENTS) expect(HORIZON_TRIGGERS.some((x) => x.target === `hq-${t.id}`)).toBe(true);
    expect(new Set(HORIZON_TRIGGERS.map((t) => t.target))).toEqual(npcs);
  });

  it('opens real sections of the Atlas board, and offers healing, a store and the ferry', () => {
    expect(OPEN_BOARD_COMMAND).toBe(OPEN_ENDGAME_COMMAND);
    const cmds = HORIZON_TRIGGERS.flatMap((t) => t.script as EventCmd[]);
    const sections = cmds
      .filter((c) => c.cmd === OPEN_BOARD_COMMAND)
      .map((c) => c.section as string | undefined);
    for (const s of sections.filter((x): x is string => !!x && x.startsWith('facility:')))
      expect(sectionFacility(s), s).not.toBeNull();
    for (const s of sections.filter((x): x is string => !!x && x.startsWith('tournament:')))
      expect(sectionTournament(s), s).not.toBeNull();
    expect(sections.some((x) => x?.startsWith('tournament:'))).toBe(true);
    expect(sections).toContain('trials');
    expect(sections).toContain('expeditions');
    expect(sections).toContain(undefined);
    expect(cmds.some((c) => c.cmd === 'heal')).toBe(true);
    expect(cmds.some((c) => c.cmd === 'shop')).toBe(true);
    const ferry = cmds.find((c) => c.cmd === 'warp');
    expect(areas.has(ferry?.area as AreaId)).toBe(true);
  });
});
