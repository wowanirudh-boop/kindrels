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
import { type RegionId, TYPE_IDS, type TypeId } from '../../contracts/ids';
import type { HallDef } from '../../contracts/trainer';
import { KIND_RULES } from '../../engine/battle/features/presets';
import { effectiveness } from '../../engine/battle/types';
import type { SliceGame } from '../slice/game';
import { STARTER_FLAG } from '../slice/world';
import { contentAreaSources } from '../world/areas';
import type { CampaignDeps } from './deps';
import {
  type HallReadiness,
  hallReadiness,
  lobbyLines,
  lossLines,
  preBattleLines,
  SHORT_HANDED_ASK,
  SHORT_HANDED_LEAVE,
  SHORT_HANDED_OPTIONS,
  shortHanded,
} from './hallGuidance';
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
  const r = hallReadiness(
    hall,
    {
      hall: areaName ?? hallName(hall),
      region: regionPack(hall.regionId)?.def.name ?? String(hall.regionId),
    },
    { size: team.size, types: team.types, ace: g.trainerTeamTop(hall.hallMasterId) },
    g.party(),
    g.stored(),
  );
  const cap = KIND_RULES.hall.itemPolicy;
  const town = hallTown(hall);
  const wakeElsewhere =
    town && !isUnder(String(g.world.get().respawn), town.id) ? { wakeElsewhere: town.name } : {};
  return {
    ...r,
    ...wakeElsewhere,
    ...(r.mainType ? typeMatchups(g.db.typeChart, r.mainType) : {}),
    ...(cap.kind === 'capped' ? { itemCap: cap.perBattle } : {}),
  };
}

/** `areaId` is the town or one of its buildings (`<town>-mending-house`). */
function isUnder(areaId: string, town: string): boolean {
  return areaId === town || areaId.startsWith(`${town}-`);
}

/** The town a hall's door opens on, when that town has a mending house; else undefined. */
const towns = new Map<string, { id: string; name: string } | undefined>();
export function hallTown(hall: Pick<HallDef, 'areaId'>): { id: string; name: string } | undefined {
  const key = String(hall.areaId);
  if (towns.has(key)) return towns.get(key);
  const t = findHallTown(key);
  towns.set(key, t);
  return t;
}

function findHallTown(hallArea: string): { id: string; name: string } | undefined {
  const areas = contentAreaSources();
  const src = areas.get(hallArea) as { warps?: readonly { to?: { areaId?: string } }[] } | undefined;
  const id = src?.warps?.find((w) => w.to?.areaId)?.to?.areaId;
  if (!id || !areas.has(`${id}-mending-house`)) return undefined;
  return { id, name: areas.get(id)?.name ?? id };
}

/** Attack types that do 2× or more to `t`, and those with no effect on it, in type order. */
export function typeMatchups(
  chart: SliceGame['db']['typeChart'],
  t: TypeId,
): { strongVs: TypeId[]; noEffect: TypeId[] } {
  const strongVs: TypeId[] = [];
  const noEffect: TypeId[] = [];
  for (const a of TYPE_IDS) {
    const m = effectiveness(chart, a, [t]);
    if (m >= 2) strongVs.push(a);
    else if (m === 0) noEffect.push(a);
  }
  return { strongVs, noEffect };
}

/**
 * Before the master's challenge when short-handed: asks whether to challenge now; true to go on.
 * (speedrun-first-wilds: with one eligible Kindrel, say so plainly and offer to leave.)
 */
export async function confirmShortHanded(
  r: HallReadiness,
  ui: Pick<CampaignDeps['ui'], 'say' | 'choose'>,
): Promise<boolean> {
  if (!shortHanded(r)) return true;
  const pick = await ui.choose(undefined, [SHORT_HANDED_ASK], [...SHORT_HANDED_OPTIONS], 1, { guard: true });
  if (pick === 0) return true;
  await ui.say(undefined, [SHORT_HANDED_LEAVE]);
  return false;
}

/** The master's words after a loss: where XP is, what beats the type, and the count if short. */
export function hallLossLines(g: SliceGame, hall: HallDef): string[] {
  return lossLines(gameHallReadiness(g, hall));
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
