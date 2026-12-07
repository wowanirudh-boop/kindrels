/**
 * Static checks over story data (story draft §3.5 rule 1, §5 `lint/`): references resolve,
 * every rival has beats 1–3 once, every flag read is set somewhere, scenes declare what they
 * set, standard regions never touch one another's flags and every standard region opens each
 * rival slot exactly once. Pure; returns issues instead of throwing.
 */
import type { FlagId, RegionId, SceneId } from '../../contracts/ids';
import type { FlagExpr } from '../../contracts/story';
import { flagsReadByScript, flagsSetByScript, slotsOpenedBy } from './commands';
import { flagsReadBy } from './flagExpr';
import { RUNTIME_VARS, sceneSeenFlag } from './runtime';
import { rivalBeatFlag } from './scheduler';
import { BEATS, type StoryData } from './types';

export interface StoryIssue {
  rule:
    | 'duplicate'
    | 'unknown-ref'
    | 'rival-beats'
    | 'bad-expr'
    | 'sets-mismatch'
    | 'flag-unset'
    | 'cross-region'
    | 'scene-namespace'
    | 'rival-slots'
    | 'region-gate'
    | 'constraint'
    | 'roaming-scene';
  where: string;
  message: string;
}

/** The region whose namespace a flag is in (`tidewater-…`), the longest matching id; else null. */
export function flagRegion(flag: string, regions: readonly RegionId[]): RegionId | null {
  let best: RegionId | null = null;
  for (const r of regions) if (flag.startsWith(`${r}-`) && (!best || r.length > best.length)) best = r;
  return best;
}

function safeReads(expr: FlagExpr, where: string, issues: StoryIssue[]): FlagId[] {
  try {
    return flagsReadBy(expr);
  } catch (e) {
    issues.push({ rule: 'bad-expr', where, message: (e as Error).message });
    return [];
  }
}

/** Every flag any part of the data may set, runtime flags included. */
export function flagsSetAnywhere(data: StoryData): Set<FlagId> {
  const set = new Set<FlagId>(RUNTIME_VARS);
  for (const s of data.scenes) {
    set.add(sceneSeenFlag(s.id));
    for (const f of s.sets) set.add(f);
    for (const f of flagsSetByScript(s.script)) set.add(f);
  }
  for (const r of data.rivals) for (const b of BEATS) set.add(rivalBeatFlag(r, b));
  return set;
}

export function lintStory(data: StoryData): StoryIssue[] {
  const issues: StoryIssue[] = [];
  const std = data.standardRegions;
  const sceneIds = new Set<SceneId>();
  for (const s of data.scenes) {
    if (sceneIds.has(s.id))
      issues.push({ rule: 'duplicate', where: s.id, message: `scene "${s.id}" is defined twice` });
    sceneIds.add(s.id);
  }
  const ref = (id: SceneId, where: string) => {
    if (!sceneIds.has(id))
      issues.push({ rule: 'unknown-ref', where, message: `scene "${id}" does not exist` });
  };
  ref(data.epilogueSceneId, 'epilogue');

  // Chapters.
  const chapterNos = new Set<number>();
  for (const c of data.chapters) {
    const where = `chapter ${c.chapter}`;
    if (chapterNos.has(c.chapter))
      issues.push({ rule: 'duplicate', where, message: 'chapter defined twice' });
    chapterNos.add(c.chapter);
    for (const id of c.sceneIds) ref(id, where);
    const max = std.length + data.advancedRegions.length;
    if (c.atCount !== undefined && (!Number.isInteger(c.atCount) || c.atCount < 0 || c.atCount > max))
      issues.push({ rule: 'unknown-ref', where, message: `atCount ${c.atCount} is outside 0..${max}` });
  }

  // Rivals and beats.
  const beatScenes = new Set<SceneId>();
  for (const r of data.rivals)
    for (const b of BEATS) {
      const n = data.rivalBeats.filter((x) => x.rivalId === r && x.beat === b).length;
      if (n !== 1)
        issues.push({
          rule: 'rival-beats',
          where: r,
          message: `rival "${r}" has ${n} definitions of beat ${b}`,
        });
    }
  for (const b of data.rivalBeats) {
    const where = `rival ${b.rivalId} beat ${b.beat}`;
    if (!data.rivals.includes(b.rivalId))
      issues.push({ rule: 'rival-beats', where, message: `rival "${b.rivalId}" is not in the roster` });
    ref(b.sceneId, where);
    beatScenes.add(b.sceneId);
  }
  for (const c of data.constraints) {
    const where = `constraint ${c.rivalId} beat ${c.beat}`;
    if (!data.rivals.includes(c.rivalId))
      issues.push({ rule: 'constraint', where, message: `rival "${c.rivalId}" is not in the roster` });
    for (const ch of [c.before, c.after])
      if (ch !== undefined && data.chapters.find((x) => x.chapter === ch)?.atCount === undefined)
        issues.push({ rule: 'constraint', where, message: `chapter ${ch} has no expedition count` });
  }

  // Region gates.
  for (const r of [...std, ...data.advancedRegions]) {
    const n = data.regions.filter((g) => g.regionId === r).length;
    if (n !== 1)
      issues.push({ rule: 'region-gate', where: r, message: `region "${r}" has ${n} story gates` });
  }

  // Flags: reads, sets, isolation.
  const setAnywhere = flagsSetAnywhere(data);
  const checkReads = (reads: readonly FlagId[], where: string) => {
    for (const f of reads)
      if (!setAnywhere.has(f))
        issues.push({ rule: 'flag-unset', where, message: `flag "${f}" is read but never set` });
  };
  /** `owner` is the standard region the reader is in, or 'roaming' for rival beats. */
  const checkIsolation = (
    flags: readonly FlagId[],
    owner: RegionId | 'roaming',
    where: string,
    verb: string,
  ) => {
    for (const f of flags) {
      const ns = flagRegion(f, std);
      if (ns && ns !== owner)
        issues.push({
          rule: 'cross-region',
          where,
          message:
            owner === 'roaming'
              ? `rival beat ${verb} region flag "${f}"; beats play in any region`
              : `${verb} flag "${f}" of another standard region`,
        });
    }
  };

  for (const s of data.scenes) {
    const where = `scene ${s.id}`;
    const reads = [...safeReads(s.when, where, issues)];
    let scriptSets: FlagId[] = [];
    try {
      reads.push(...flagsReadByScript(s.script));
      scriptSets = flagsSetByScript(s.script);
    } catch (e) {
      issues.push({ rule: 'bad-expr', where, message: (e as Error).message });
    }
    checkReads(reads, where);
    for (const f of scriptSets)
      if (!s.sets.includes(f))
        issues.push({
          rule: 'sets-mismatch',
          where,
          message: `script sets "${f}" but \`sets\` does not list it`,
        });
    for (const f of s.sets)
      if (!scriptSets.includes(f))
        issues.push({
          rule: 'sets-mismatch',
          where,
          message: `\`sets\` lists "${f}" but the script never sets it`,
        });

    const isBeat = beatScenes.has(s.id);
    const roaming = s.regionId === 'roaming';
    const region = s.regionId === 'hub' || s.regionId === 'roaming' ? null : s.regionId;
    const standard = region !== null && std.includes(region);
    if (roaming && !isBeat)
      issues.push({
        rule: 'roaming-scene',
        where,
        message: "only rival beat scenes may be 'roaming'; nothing else would ever play it",
      });
    if (isBeat || roaming) {
      checkIsolation(reads, 'roaming', where, 'reads');
      checkIsolation(scriptSets, 'roaming', where, 'sets');
    } else if (standard) {
      checkIsolation(reads, region, where, 'reads');
      checkIsolation(scriptSets, region, where, 'sets');
      if (!s.id.startsWith(`${region}-`))
        issues.push({
          rule: 'scene-namespace',
          where,
          message: `scene ids in "${region}" must start with "${region}-"`,
        });
    }
    const slots = slotsOpenedBy(s.script);
    if (slots.length && (isBeat || !standard))
      issues.push({
        rule: 'rival-slots',
        where,
        message: 'only standard-region scenes may open rival slots',
      });
  }

  for (const r of std) {
    const opened = data.scenes
      .filter((s) => s.regionId === r && !beatScenes.has(s.id))
      .flatMap((s) => slotsOpenedBy(s.script));
    for (const slot of data.rivalSlots) {
      const n = opened.filter((x) => x === slot).length;
      if (n !== 1)
        issues.push({ rule: 'rival-slots', where: r, message: `slot "${slot}" is opened ${n} times` });
    }
    for (const slot of opened)
      if (!data.rivalSlots.includes(slot))
        issues.push({ rule: 'rival-slots', where: r, message: `slot "${slot}" is not a rival slot` });
  }

  for (const o of data.objectives) {
    const where = `objective ${o.id}`;
    const reads = [...safeReads(o.when, where, issues), ...safeReads(o.done, where, issues)];
    checkReads(reads, where);
    if (o.scope !== undefined && o.scope !== 'hub' && std.includes(o.scope))
      checkIsolation(reads, o.scope, where, 'reads');
  }
  for (const g of data.regions) {
    const where = `gate ${g.regionId}`;
    const reads = safeReads(g.coreDone, where, issues);
    checkReads(reads, where);
    if (std.includes(g.regionId)) checkIsolation(reads, g.regionId, where, 'reads');
  }
  return issues;
}
