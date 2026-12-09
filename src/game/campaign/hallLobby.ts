/**
 * The hall lobby (track FIX-GUIDANCE): on entering a hall whose crest is not yet won, a short
 * card says the master's main type, the recommended level, the local-capture rule with the
 * player's count, the juniors' rule, and, when the player is short-handed, where to catch. The
 * words are `./hallGuidance`'s; this file binds them to the game.
 *
 * - The whole card shows on the first entry of a session; later entries repeat it only while the
 *   player is short-handed (the warning matters on every retry; the rest would be noise).
 * - The master's challenge repeats the rule and the warning (`hallPreBattleLines`).
 */
import type { RegionId, TypeId } from '../../contracts/ids';
import type { HallDef } from '../../contracts/trainer';
import { effectiveness } from '../../engine/battle/types';
import type { SliceGame } from '../slice/game';
import { STARTER_FLAG } from '../slice/world';
import { contentAreaSources } from '../world/areas';
import type { CampaignDeps } from './deps';
import { type HallReadiness, hallReadiness, lobbyLines, preBattleLines, shortHanded } from './hallGuidance';
import { hallDef, hallName, hallWonFlag } from './halls';
import { allHalls, regionPack } from './regions';

/** The script command the lobby triggers run. */
export const HALL_LOBBY_COMMAND = 'campaign.hallLobby';

/** One `enterArea` trigger per hall area: the lobby, while the crest is not won. */
export function hallLobbyTriggers(): {
  id: string;
  on: 'enterArea';
  areaId: string;
  region: RegionId;
  when: string;
  script: { cmd: string; hall: string }[];
}[] {
  return allHalls().map((h) => ({
    id: `campaign-hall-lobby-${h.id}`,
    on: 'enterArea' as const,
    areaId: String(h.areaId),
    region: h.regionId,
    when: `!${hallWonFlag(h.id)} && ${STARTER_FLAG}`,
    script: [{ cmd: HALL_LOBBY_COMMAND, hall: String(h.id) }],
  }));
}

/** The hall's readiness facts for this save. */
export function gameHallReadiness(g: SliceGame, hall: HallDef, areaName?: string): HallReadiness {
  const team = g.trainerTeam(hall.hallMasterId);
  return hallReadiness(
    hall,
    {
      hall: areaName ?? hallName(hall),
      region: regionPack(hall.regionId)?.def.name ?? String(hall.regionId),
    },
    { size: team.size, types: team.types, ace: g.trainerTeamTop(hall.hallMasterId) },
    g.party(),
    g.stored(),
  );
}

let habitatAreas: Map<string, { name: string; regionId: string; kind?: string }[]> | null = null;

/** Areas placing each habitat (built once from the authored areas). */
function areasByHabitat(): Map<string, { name: string; regionId: string; kind?: string }[]> {
  if (habitatAreas) return habitatAreas;
  const out = new Map<string, { name: string; regionId: string; kind?: string }[]>();
  for (const a of contentAreaSources().values())
    for (const x of (a as { habitats?: readonly { habitatId: string }[] }).habitats ?? []) {
      const list = out.get(x.habitatId) ?? [];
      if (!list.some((y) => y.name === a.name))
        list.push({ name: a.name, regionId: String(a.regionId), kind: a.kind });
      out.set(x.habitatId, list);
    }
  habitatAreas = out;
  return out;
}

/**
 * Where to catch for a hall (in the hall's region): areas whose wild Kindrels include one with a
 * type strong against the master's main type, else any area with wild Kindrels. In area order.
 */
export function catchPlaces(
  db: Pick<SliceGame['db'], 'forms' | 'typeChart'>,
  regionId: RegionId,
  mainType: TypeId | undefined,
): string[] {
  const habitats = regionPack(regionId)?.habitats ?? [];
  const index = areasByHabitat();
  const strong: string[] = [];
  const any: string[] = [];
  const add = (list: string[], names: readonly string[]) => {
    for (const n of names) if (!list.includes(n)) list.push(n);
  };
  for (const h of habitats) {
    const names = (index.get(String(h.id)) ?? []).filter((a) => a.regionId === regionId).map((a) => a.name);
    if (names.length === 0) continue;
    add(any, names);
    if (!mainType) continue;
    const hits = h.slots.some((s) => {
      const f = db.forms.get(s.formId);
      return f?.types.some((t) => effectiveness(db.typeChart, t, [mainType]) >= 2) === true;
    });
    if (hits) add(strong, names);
  }
  return strong.length ? strong : any;
}

/** The lines the master's challenge starts with (the rule and, when short-handed, the warning). */
export function hallPreBattleLines(g: SliceGame, hall: HallDef): string[] {
  const r = gameHallReadiness(g, hall);
  return preBattleLines(r, catchPlaces(g.db, hall.regionId, r.mainType));
}

/** The readiness facts of a hall by id, for the "Next:" goal; undefined for an unknown hall. */
export function hallReadinessById(
  g: SliceGame,
  hallId: string,
  areaName?: string,
): HallReadiness | undefined {
  const hall = hallDef(hallId);
  return hall ? gameHallReadiness(g, hall, areaName) : undefined;
}

/** Registers the lobby command. `areaName` gives the hall area's display name. */
export function registerHallLobby(d: Pick<CampaignDeps, 'game' | 'systems' | 'ui'>): void {
  const shown = new Set<string>();
  d.systems.scripts.registerCommand(HALL_LOBBY_COMMAND, async (c) => {
    const hall = hallDef(String(c.hall));
    if (!hall) return;
    const g = d.game;
    if (g.flags.get()[hallWonFlag(hall.id)] === true) return;
    const r = gameHallReadiness(g, hall);
    if (shown.has(String(hall.id)) && !shortHanded(r)) return;
    shown.add(String(hall.id));
    await d.ui.say(undefined, lobbyLines(r, catchPlaces(g.db, hall.regionId, r.mainType)));
  });
}
