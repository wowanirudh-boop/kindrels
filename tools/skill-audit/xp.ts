/**
 * The natural route (track SKILL-AUDIT §2): does a player who simply walks a region, fighting
 * its trainers and the wild Kindrels the grass throws at them, arrive at each hall over- or
 * under-levelled? XP comes from the game's own rules (`applyBattle`).
 *
 * The walk, region by region at its k:
 * - every placed trainer (route, faction, story) and each hall's juniors and master, in story
 *   order; the region's rival battles at their slots' story positions; then the championship
 *   bracket (six rounds of the real draw), the High Council and the champion;
 * - `NATURAL_WILD` wild battles before each placed trainer, from the region's walking habitats
 *   in order of progress (the balance harness's assumption: about two per trainer);
 * - the first new species met joins the party while it has room (a catch is assumed);
 * - the party is healed before every trainer (towns and medics are frequent);
 * - the player is the Smart tier (2) with a heal item (no Calls): a competent player who neither
 *   grinds nor mashes; a lost battle is retried up to twice, then skipped.
 *
 * k = 0 starts with the region's first starter at level 5. A later region starts with six
 * Kindrels from the regions before it at the level of the previous region's champion ace: what
 * a player who finished that region brings.
 */
import { CONTENT } from '../../content/index';
import { bandFor, levelAt } from '../../src/contracts/bands';
import type { BattleKindrel, BattleSetup } from '../../src/contracts/battle';
import type { FormId, KindrelUid, RegionId, TrainerId } from '../../src/contracts/ids';
import type { Kindrel } from '../../src/contracts/kindrel';
import type { TrainerDef } from '../../src/contracts/trainer';
import type { HabitatDef } from '../../src/contracts/world';
import { presetIdFor, rulesFor } from '../../src/engine/battle/features';
import { entrantTrainerDef } from '../../src/engine/competition';
import { createKindrel, maxHpOf, toBattleKindrel } from '../../src/engine/progression/kindrel/create';
import { applyBattle } from '../../src/engine/progression/pipeline/applyBattle';
import { createRng, deriveSeed, fnv1a32 } from '../../src/engine/rng';
import { regionPacks } from '../../src/game/campaign/regions';
import { bracketPath, REGION_BY_K } from '../balance/difficulty';
import { STARTER_LEVEL, starterTrio } from '../balance/early';
import { NATURAL_WILD } from '../balance/naive';
import { play } from '../balance/sims';
import { agent, bag } from '../balance/teams';
import { trainerTeam } from './core';
import { playerPool } from './skill';

export const PARTY_MAX = 6;
export const RETRIES = 2;

export interface Checkpoint {
  what: string;
  cat: 'hallLeader' | 'council' | 'champion' | 'bracket';
  /** Party ace level and the mean of its top three at the door. */
  partyAce: number;
  partyTop3: number;
  foeAce: number;
  won: boolean;
}

export interface NaturalRun {
  region: RegionId;
  k: number;
  seed: number;
  startLevel: number;
  trainers: number;
  wildBattles: number;
  losses: number;
  skipped: number;
  checkpoints: Checkpoint[];
}

interface Step {
  def: TrainerDef;
  cat: Checkpoint['cat'] | 'other';
  /** Wild battles walked before it. */
  wild: number;
}

function mk(formId: FormId, level: number, uid: string, regionId: RegionId): Kindrel {
  return createKindrel(
    {
      uid: uid as KindrelUid,
      formId,
      level,
      capture: {
        method: 'beam',
        regionId,
        gameDay: 0,
        realTime: 0,
        level,
        formId,
        originalTrainer: 'player' as TrainerId,
      },
    },
    CONTENT,
  );
}

const healAll = (party: Kindrel[]) =>
  party.map((k) => {
    const f = CONTENT.forms.get(k.formId);
    return f ? { ...k, hp: maxHpOf(f, k.level), status: null } : k;
  });

/** The region's trainers in walking order (see the module note). */
export function regionWalk(k: number, rivalId?: string): Step[] {
  const region = REGION_BY_K[k] as RegionId;
  const pack = regionPacks().get(region);
  if (!pack) return [];
  const byId = new Map(pack.trainers.map((t) => [t.id as string, t]));
  const placed = new Set(pack.placements.map((p) => p.trainerId as string));
  const hallOf = new Map<string, 'junior' | 'master'>();
  for (const h of pack.halls) {
    hallOf.set(h.hallMasterId, 'master');
    for (const j of h.juniorTrainerIds) hallOf.set(j, 'junior');
  }
  const steps: Step[] = [];
  for (const t of pack.trainers) {
    if (hallOf.has(t.id)) continue;
    if (!placed.has(t.id)) continue;
    if (['route', 'factionGrunt', 'factionAdmin', 'factionLeader', 'story'].includes(t.role))
      steps.push({ def: t, cat: 'other', wild: NATURAL_WILD });
  }
  // One rival per region: its three slots (standard regions), or the region's story rival.
  for (const t of pack.trainers.filter((x) => x.role === 'rival' && (!rivalId || x.rivalId === rivalId)))
    steps.push({ def: t, cat: 'other', wild: 0 });
  for (const h of pack.halls) {
    for (const j of h.juniorTrainerIds) {
      const d = byId.get(j);
      if (d) steps.push({ def: { ...d, storyPos: Math.min(d.storyPos, h.storyPos) }, cat: 'other', wild: 0 });
    }
    const m = byId.get(h.hallMasterId);
    if (m)
      steps.push({ def: { ...m, storyPos: Math.max(m.storyPos, h.storyPos) }, cat: 'hallLeader', wild: 0 });
  }
  const order = (s: Step) => (s.cat === 'hallLeader' ? 0.5 : 0);
  steps.sort(
    (a, b) =>
      a.def.storyPos - b.def.storyPos ||
      order(a) - order(b) ||
      (a.def.id < b.def.id ? -1 : a.def.id > b.def.id ? 1 : 0),
  );
  return steps;
}

/** One natural walk through region k. */
export function naturalRun(k: number, seed: number, starterIndex = 0): NaturalRun {
  const region = REGION_BY_K[k] as RegionId;
  const pack = regionPacks().get(region);
  if (!pack) throw new Error(`no region ${region}`);
  const rng = createRng(seed);
  const band = bandFor(k);
  const rivalIdx = (seed >>> 0) % 5;
  const rivalId = ['cassia', 'theo', 'nadia', 'kasimir', 'rafe'][rivalIdx];
  const walk = regionWalk(k, k < 5 ? rivalId : undefined);
  let n = 0;
  let party: Kindrel[];
  let startLevel: number;
  if (k === 0) {
    startLevel = STARTER_LEVEL;
    party = [mk(starterTrio(region)[starterIndex] as FormId, STARTER_LEVEL, 'p0', region)];
  } else {
    const prev = regionPacks().get(REGION_BY_K[k - 1] as RegionId);
    const champ = prev?.trainers.find((t) => t.id === prev.championId);
    startLevel = levelAt(bandFor(k - 1), champ ? champ.relLevel[1] : 950);
    const pool = playerPool(k - 1);
    const fams: string[] = [];
    const left = [...pool];
    while (fams.length < PARTY_MAX && left.length > 0)
      fams.push(left.splice(rng.int(0, left.length - 1), 1)[0] as string);
    party = fams.map((f, i) => {
      const fam = CONTENT.families.get(f as never);
      const forms = fam?.forms ?? [];
      return mk(forms[forms.length - 1] as FormId, startLevel, `p${i}`, region);
    });
  }
  const out: NaturalRun = {
    region,
    k,
    seed,
    startLevel,
    trainers: 0,
    wildBattles: 0,
    losses: 0,
    skipped: 0,
    checkpoints: [],
  };
  const errors: string[] = [];
  const walkHabitats = pack.habitats.filter((h) => h.method === 'walk');
  const able = () => party.filter((x) => x.hp > 0);
  const top = () => Math.max(...party.map((x) => x.level));
  const top3 = () => {
    const l = party
      .map((x) => x.level)
      .sort((a, b) => b - a)
      .slice(0, 3);
    return l.reduce((a, b) => a + b, 0) / l.length;
  };

  const battle = (
    foe: BattleKindrel[],
    kind: 'wild' | 'trainer',
    foeTier: number,
    def?: TrainerDef,
    extra: Partial<BattleSetup['sides'][1]> = {},
  ) => {
    const roster = able().map((x) => toBattleKindrel(x, CONTENT));
    if (roster.length === 0) return null;
    const s = deriveSeed(seed, ++n);
    const format = def?.format ?? 'singles';
    const ctl = format === 'doubles' ? ['a', 'a'] : ['a'];
    const setup = {
      kind,
      format,
      seed: s,
      sides: [
        { trainerId: 'player' as never, roster, controllers: ctl, callIds: [], items: bag() },
        { trainerId: 'foe' as never, roster: foe, controllers: ctl, callIds: [], ...extra },
      ],
      environment: { weather: 'clear' },
      rules: rulesFor(presetIdFor(kind)),
    } as BattleSetup;
    const sim = play(
      setup,
      [agent(2, 'player', s + 1), agent(foeTier as 0 | 1 | 2 | 3 | 4, 'npc', s + 2, def?.aiProfile)],
      errors,
    );
    if (!sim) return null;
    const prog = applyBattle(able(), sim.result, CONTENT, { side: 0, regionId: region, gameDay: 0 });
    const byUid = new Map(prog.party.map((x) => [x.uid, x]));
    party = party.map((x) => byUid.get(x.uid) ?? x);
    return sim.result;
  };

  const wild = (progress: number) => {
    const h: HabitatDef | undefined =
      walkHabitats[Math.min(walkHabitats.length - 1, Math.floor(progress * walkHabitats.length))];
    if (!h) return;
    const totalW = h.slots.reduce((s, x) => s + x.weight, 0);
    const roll = rng.int(1, Math.max(1, totalW));
    let acc = 0;
    const slot =
      h.slots.find((x) => {
        acc += x.weight;
        return acc >= roll;
      }) ?? h.slots[0];
    if (!slot) return;
    const level = levelAt(band, rng.int(slot.relLevel[0], slot.relLevel[1]));
    const w = {
      ...toBattleKindrel(mk(slot.formId, level, `w${n}`, region), CONTENT),
      uid: `w${n}` as KindrelUid,
    };
    if (able().length === 0) party = healAll(party);
    const res = battle([w], 'wild', 0);
    out.wildBattles++;
    if (res?.winner === 0 && party.length < PARTY_MAX && !party.some((x) => x.formId === slot.formId))
      party.push(mk(slot.formId, level, `p${party.length}`, region));
  };

  const trainer = (def: TrainerDef, cat: Checkpoint['cat'] | 'other') => {
    const team = trainerTeam(def, k, 'normal', seed);
    const foeAce = Math.max(...team.kindrels.map((x) => x.level));
    const ace = top();
    const t3 = top3();
    let won = false;
    for (let t = 0; t <= RETRIES && !won; t++) {
      party = healAll(party);
      const foe = team.kindrels.map((x, i) => ({
        ...toBattleKindrel(x, CONTENT),
        uid: `f${n}-${i}` as KindrelUid,
      }));
      // The foe's agent carries the balance harness's bag (one heal item), so its side does too.
      const res = battle(foe, 'trainer', team.aiTier, def, { callIds: team.callIds, items: bag() });
      won = res?.winner === 0;
      if (!won) out.losses++;
    }
    if (!won) out.skipped++;
    out.trainers++;
    if (cat !== 'other')
      out.checkpoints.push({ what: def.id, cat, partyAce: ace, partyTop3: t3, foeAce, won });
  };

  for (const [i, step] of walk.entries()) {
    for (let w = 0; w < step.wild; w++) wild(i / Math.max(1, walk.length));
    trainer(step.def, step.cat);
  }
  // The championship: six bracket rounds of the real draw, the High Council and the champion.
  const path = bracketPath(k, deriveSeed(seed, 99));
  for (const e of path) trainer(entrantTrainerDef(e, region), 'bracket');
  const byId = new Map(pack.trainers.map((t) => [t.id as string, t]));
  for (const id of pack.councilIds) {
    const d = byId.get(id);
    if (d) trainer(d, 'council');
  }
  const champ = pack.championId ? byId.get(pack.championId) : undefined;
  if (champ) trainer(champ, 'champion');
  if (errors.length) console.error(`[xp] ${region}: ${errors.length} errors, first: ${errors[0]}`);
  return out;
}

export function naturalRuns(
  runs: number,
  seed: number,
  ks: readonly number[] = [0, 1, 2, 3, 4, 5, 6, 7],
): NaturalRun[] {
  const out: NaturalRun[] = [];
  for (const k of ks)
    for (let r = 0; r < runs; r++) {
      const s = deriveSeed(seed, fnv1a32(`xp:${k}`) + r);
      out.push(naturalRun(k, s, r % 3));
    }
  return out;
}
