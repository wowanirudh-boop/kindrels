/**
 * The campaign's hooks into the play loop (track I6). `../slice/play.ts` calls these two
 * functions and nothing else of the campaign, so the loop's own code stays the slice's (and
 * I7's story wiring stays in its own functions):
 *
 * - `campaignWorldInputs()`: every region's habitats, triggers, travel items, dig tables, and
 *   the region trainers laid over the areas;
 * - `registerCampaign(...)`: the script commands for halls, the travel desk and the
 *   championship.
 */
import { WOKE_HERE_BOX } from '../../../content/_lib/townsfolk';
import type { ContentDb } from '../../contracts/content';
import type { AreaId, ItemId, RegionId } from '../../contracts/ids';
import type { HabitatDef, RegionDef, WorldState } from '../../contracts/world';
import { credit } from '../../engine/economy/wallet';
import { manualsDueForCrests } from '../../engine/halls';
import { addItem, countOf } from '../../engine/progression/items/inventory';
import type { QuestDef, TriggerDef } from '../../engine/script';
import { type CompiledArea, flagsAt, inBounds, TILE_FLAGS } from '../../engine/world/format';
import type { DigTable } from '../../engine/world/traversal';
import type { SliceGame } from '../slice/game';
import { walletDeltaText } from '../slice/walletToast';
import { healerFor, SLICE_HEALERS } from '../slice/world';
import { championshipTriggers, registerChampionship } from './championship';
import type { CampaignDeps } from './deps';

export type { CampaignDeps } from './deps';

import { registerTrainers } from '../world/render/actors/stage';
import { trainerInfo } from '../world/render/actors/trainerIndex';
import { deskTriggers, registerDesk } from './desk';
import { gradeHallWin, gradeLines, hallGradeFlag, hallTeamTop, recommendedLine } from './hallGrade';
import { FIRST_CREST_EVOLVE_TIP } from './hallGuidance';
import {
  confirmShortHanded,
  gameHallReadiness,
  hallLobbyTriggers,
  hallLossLines,
  hallPreBattleLines,
  registerHallLobby,
} from './hallLobby';
import { crestCount, crestName, hallDef, hallRefusal, hallsComplete, hallWonFlag } from './halls';
import { allHabitats, allRegionQuests, hallOfTrainer as hallOf, regionPack, regionPacks } from './regions';
import { registerTownLife } from './townlife';
import {
  afterLine,
  aliasedTrainers,
  campaignSightTriggers,
  campaignTrainerTriggers,
  HALL_COMMAND,
  speakerOf,
} from './trainers';
import { registerTraining } from './training';
import { allRegionTriggers, allTravelItems, digTableOf, withCampaignPlacements } from './world';

/** A trigger from any source; the script engine takes them as they are. */
type AnyTrigger = { id: string };
type Facing = 'up' | 'down' | 'left' | 'right';

export interface CampaignWorldInputs {
  habitats: readonly HabitatDef[];
  travelItems: RegionDef['travelItems'];
  /** Every region's own triggers and the region trainers' triggers. */
  triggers: readonly TriggerDef[];
  /** The hub's triggers with the campaign's travel desk in place of the slice's. */
  hubTriggers(hub: readonly AnyTrigger[]): TriggerDef[];
  areaSources<S extends { objects?: readonly unknown[] }>(sources: Map<string, S>): Map<string, S>;
  digTable(regionId: RegionId | string | undefined): DigTable;
  /** The region trainers' sight-line challenges, read from the compiled areas. */
  sightTriggers(lookup: (areaId: string) => CompiledArea | undefined): TriggerDef[];
  /** Every region's side quests (track NPC-CORE), for the script engine. */
  quests: readonly QuestDef[];
}

/** The world inputs; `db` filters the wild tables to catalog forms. */
export function campaignWorldInputs(db?: Pick<ContentDb, 'forms'>): CampaignWorldInputs {
  return {
    habitats: allHabitats(db?.forms),
    travelItems: allTravelItems(),
    triggers: [
      ...allRegionTriggers(),
      ...campaignTrainerTriggers(),
      ...championshipTriggers(),
      // The hall lobby (track FIX-GUIDANCE).
      ...hallLobbyTriggers(),
    ] as unknown as TriggerDef[],
    hubTriggers: (hub) => {
      const over = deskTriggers();
      const ids = new Set(over.map((t) => t.id));
      return [...hub.filter((t) => !ids.has(t.id)), ...over] as unknown as TriggerDef[];
    },
    areaSources: withCampaignPlacements,
    digTable: digTableOf,
    sightTriggers: (lookup) => campaignSightTriggers(lookup) as unknown as TriggerDef[],
    quests: allRegionQuests() as unknown as QuestDef[],
  };
}

/** The region's display name. */
export function regionName(id: RegionId | string): string {
  return regionPack(id)?.def.name ?? String(id);
}

/**
 * A move manual with every third crest (track ECON; content/items/manual-rewards.ts): gives each
 * manual due for the crests held that the bag lacks, so a save from before the rewards catches
 * up. Returns how many were given.
 */
async function giveCrestManuals(
  d: Pick<CampaignDeps, 'game' | 'ui'>,
  speaker: string | undefined,
): Promise<number> {
  const { game: g, ui } = d;
  const names: string[] = [];
  for (const id of manualsDueForCrests(crestCount(g.flags.get()))) {
    const def = g.db.items.get(id as ItemId);
    if (!def || countOf(g.items(), def.id) > 0) continue;
    g.setItems(addItem(g.items(), def.id, 1));
    names.push(def.name);
  }
  // One box for every manual given (FIX-DIALOGUE; speedrun-first-wilds: a save catching up
  // heard one box per manual, about ten in a row).
  if (names.length === 1)
    await ui.say(speaker, [
      `Take this as well: ${names[0]}. Teach it from the Bag to any Kindrel that can learn it.`,
    ]);
  else if (names.length > 1)
    await ui.say(speaker, [
      `Take these as well: ${listNames(names)}. Teach them from the Bag to any Kindrel that can learn them.`,
    ]);
  return names.length;
}

/** "A, B and C". */
function listNames(names: readonly string[]): string {
  return names.length < 2
    ? (names[0] ?? '')
    : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** `campaign.hall { hall }`: a hall master's battle, in order, with the hall party. */
export function registerHallCommand(d: CampaignDeps): void {
  const { game: g, systems: s, ui } = d;
  s.scripts.registerCommand(HALL_COMMAND, async (c) => {
    const hall = hallDef(String(c.hall));
    if (!hall) return;
    const master = g.trainer(hall.hallMasterId);
    const speaker = speakerOf(master);
    const flags = g.flags.get();
    if (flags[hallWonFlag(hall.id)] === true) {
      await ui.say(speaker, [afterLine(master)]);
      // A save from before the manual rewards catches up here (track ECON).
      if (await giveCrestManuals(d, speaker)) s.requestSave();
      return;
    }
    const refusal = hallRefusal(hall, flags, g.party(), regionName);
    if (refusal) {
      await ui.say(speaker, [refusal]);
      return;
    }
    // The hall grade (owner decision v0.70): the master's ace, the recommended level, and the hall
    // team's top level as the battle starts.
    const masterAce = g.trainerTeamTop(hall.hallMasterId);
    // The local-capture rule with the player's count, and the warning when short-handed (track
    // FIX-GUIDANCE), said with the recommended level before the challenge.
    await ui.say(undefined, [recommendedLine(masterAce), ...hallPreBattleLines(g, hall)]);
    // Short-handed: say it plainly and offer to leave (track FIX-GUIDANCE).
    if (!(await confirmShortHanded(gameHallReadiness(g, hall), ui))) return;
    await ui.say(speaker, master.intro);
    const teamTop = hallTeamTop(hall, g.party());
    const r = await s.trainerBattle(hall.hallMasterId, 'hall', hall.format);
    if (r !== 'won') {
      await ui.say(speaker, hallLossLines(g, hall));
      return;
    }
    s.scripts.setFlag(hallWonFlag(hall.id), true);
    const graded = gradeHallWin(master, g.k(), teamTop, masterAce);
    s.scripts.setFlag(hallGradeFlag(hall.id), graded.grade);
    await ui.say(speaker, master.defeat);
    await ui.say(undefined, [`You received the ${crestName(hall)}.`]);
    if (graded.bonus > 0) {
      const before = g.marks();
      g.wallet.set(credit(g.wallet.get(), graded.bonus));
      ui.toast(walletDeltaText(before, g.marks()) ?? `+${graded.bonus} coins`);
    }
    await ui.say(undefined, gradeLines(graded));
    // The first crest of the game: evolution, the biggest power jump (track FIX-GUIDANCE).
    if (crestCount(g.flags.get()) === 1) await ui.say(undefined, [FIRST_CREST_EVOLVE_TIP]);
    await giveCrestManuals(d, speaker);
    if (hallsComplete(g.flags.get(), hall.regionId)) {
      const venue = regionPack(hall.regionId)?.def.venueArea;
      await ui.say(undefined, [
        `Every hall of the ${regionName(hall.regionId)} is won. The regional championship${venue ? ' at the venue' : ''} is open to you.`,
      ]);
    }
    s.requestSave();
  });
}

/**
 * Each region town's healer, by area: an interact trigger whose script sets the respawn
 * (`content/_lib/townsfolk.ts`), with the speaker of its first line. The slice's own healers
 * are `SLICE_HEALERS`. Since owner direction v0.62 the healers stand inside mending houses
 * (`content/_lib/services.ts`), so the area is the mending house's interior.
 */
let townHealers: ReadonlyMap<string, { npc: string; speaker: string }> | null = null;
function townHealer(areaId: string): { npc: string; speaker: string } | undefined {
  if (!townHealers) {
    const m = new Map<string, { npc: string; speaker: string }>();
    for (const t of allRegionTriggers()) {
      const sets = t.script.some((c) => (c as { cmd?: unknown }).cmd === 'setRespawn');
      if (t.on === 'interact' && sets && typeof t.areaId === 'string' && typeof t.target === 'string') {
        const first = t.script.find((c) => (c as { cmd?: unknown }).cmd === 'say') as
          | { speaker?: unknown }
          | undefined;
        m.set(t.areaId, {
          npc: t.target,
          speaker: typeof first?.speaker === 'string' ? first.speaker : 'Healer',
        });
      }
    }
    townHealers = m;
  }
  return townHealers.get(areaId);
}
const townHealerOf = (areaId: string): string | undefined => townHealer(areaId)?.npc;

/**
 * The mending house of a town (the area one of its warps leads into whose healer sets the
 * respawn), or undefined. A respawn saved as the town itself (the region's arrival town, or a
 * save from before v0.62) wakes the player inside it.
 */
export function careHouseOf(
  areaId: string,
  areaOf: (areaId: string) => CompiledArea | undefined,
): string | undefined {
  if (townHealerOf(areaId)) return undefined;
  return areaOf(areaId)?.warps.find((w) => townHealerOf(w.to.areaId) !== undefined)?.to.areaId;
}

/**
 * What the healer says to a player who wakes beside them after a lost battle, or null where no
 * region healer stands (the campus medic, an area's spawn).
 */
export function wakeGreeting(areaId: string): { speaker: string; lines: readonly string[] } | null {
  const h = townHealer(areaId);
  return h ? { speaker: h.speaker, lines: WOKE_HERE_BOX } : null;
}

/** Whether an area has a healer (the slice's or a region town's). */
export function hasHealer(areaId: string): boolean {
  return SLICE_HEALERS.some((h) => h.areaId === areaId) || townHealerOf(areaId) !== undefined;
}

/** A free tile beside the NPC `npcId` of `area`, facing it; undefined when there is none. */
function besideNpc(area: CompiledArea, npcId: string): { x: number; y: number; facing: Facing } | undefined {
  const npc = area.objects.find((o) => o.kind === 'npc' && o.id === npcId);
  if (!npc) return undefined;
  const sides: [number, number, Facing][] = [
    [0, 1, 'up'],
    [1, 0, 'left'],
    [-1, 0, 'right'],
    [0, -1, 'down'],
  ];
  for (const [dx, dy, facing] of sides) {
    const x = npc.x + dx;
    const y = npc.y + dy;
    if (!inBounds(area, x, y)) continue;
    if ((flagsAt(area, x, y) & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER)) !== 0) continue;
    if (area.objects.some((o) => o.x === x && o.y === y)) continue;
    if (area.warps.some((w) => w.x === x && w.y === y)) continue;
    return { x, y, facing };
  }
  return undefined;
}

/**
 * Where a beaten player wakes (track FIX1): beside the healer of the respawn area, which is the
 * last mending house or region arrival town the player reached (`campaignAreaEntered`); a town
 * respawn wakes the player inside the town's mending house (track WD-CORE); else at
 * that area's spawn. During an expedition the player never wakes outside its region (the
 * campus lawn): a respawn elsewhere falls back to the region's arrival town.
 */
export function campaignWake(
  world: Pick<WorldState, 'respawn' | 'activeRegion'>,
  areaOf: (areaId: string) => CompiledArea | undefined,
): { areaId: AreaId; x: number; y: number; facing: Facing } {
  let respawn: string = world.respawn;
  const active = world.activeRegion;
  if (active && areaOf(respawn)?.meta.regionId !== active) {
    const arrival = regionPack(active)?.def.hubArea;
    if (arrival && areaOf(arrival)) respawn = arrival;
  }
  const healer = SLICE_HEALERS.find((h) => h.areaId === respawn);
  if (healer) return { areaId: healer.areaId, ...healer.wake };
  respawn = careHouseOf(respawn, areaOf) ?? respawn;
  const area = areaOf(respawn);
  const npc = townHealerOf(respawn);
  const beside = area && npc ? besideNpc(area, npc) : undefined;
  if (beside) return { areaId: respawn as AreaId, ...beside };
  if (area) return { areaId: respawn as AreaId, ...area.spawn };
  const medic = healerFor(undefined);
  return { areaId: medic.areaId, ...medic.wake };
}

/**
 * On entering an area: an area with a healer (a mending house), or a region's arrival town,
 * becomes the respawn point, so a beaten player goes back to the last one reached (talking to a
 * healer also sets it).
 */
export function campaignAreaEntered(g: SliceGame, areaId: string): void {
  const w = g.world.get();
  if (w.respawn === areaId) return;
  const isHub = [...regionPacks().values()].some((p) => p.def.hubArea === areaId);
  if (isHub || hasHealer(areaId)) g.world.set({ ...w, respawn: areaId as AreaId });
}

/** Registers every campaign command on a fresh world systems instance. */
export function registerCampaign(d: CampaignDeps): void {
  // Trainers who are a person the world already placed are dressed as that trainer (C1's stage).
  registerTrainers(
    aliasedTrainers().map(({ def, npcId }) => ({ ...trainerInfo(def, hallOf(def.id)), id: npcId })),
  );
  registerHallCommand(d);
  registerDesk(d);
  // The mending house coach (track ECON).
  registerTraining(d);
  registerChampionship(d);
  // The hall lobby's card (track FIX-GUIDANCE).
  registerHallLobby(d);
  // Town quests' "show a Kindrel" step (track TOWNLIFE-CORE).
  registerTownLife(d);
}
