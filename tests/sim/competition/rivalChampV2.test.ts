/**
 * Track CHAMP v2: rival championship lines, rival talents and old championships.
 *
 * - Every rival has short intro and defeat lines for each regional championship and the World
 *   Arena, in at most two lines a box, passing the story tone lint; the registrar plays them.
 * - Rivals spend talent points as they level, by the engine's `autoAllocation`, and the result
 *   is a legal allocation.
 * - A championship saved without rivals takes them before the player's first match of a draw,
 *   never in the middle of a bracket the player has played in.
 */
import { describe, expect, test } from 'vitest';
import { RIVAL_CHAMPIONSHIP_LINES } from '../../../content/story/rivalChampionshipLines';
import { RIVAL_TEAMS } from '../../../content/story/rivalTeams';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import { REGION_IDS } from '../../../src/contracts/ids';
import type { FlagState } from '../../../src/contracts/world';
import {
  addRivalEntrants,
  type ChampionshipState,
  createChampionship,
  currentBattle,
  register,
} from '../../../src/engine/competition/championship';
import type { EntrantSpec } from '../../../src/engine/competition/entrant';
import { allocationProblems } from '../../../src/engine/progression/talents/rules';
import { lintDialogue } from '../../../src/engine/story';
import { startExpedition } from '../../../src/engine/world/travel';
import {
  championshipOf,
  ensureChampionship,
  type RegistrarEnv,
  registerEntrants,
  talkToRegistrar,
} from '../../../src/game/campaign/championshipRun';
import { hallWonFlag } from '../../../src/game/campaign/halls';
import { regionPack } from '../../../src/game/campaign/regions';
import { CHAMPIONSHIP_SLICE } from '../../../src/game/competition';
import {
  allocateRivalTalents,
  syncRivalCareers,
  withRivalLines,
} from '../../../src/game/competition/rivalCareer';
import { createSliceSaveSystem, SliceGame, STARTER_FORMS } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';

const REGION = 'canopy' as const;

function canopyGame(seed = 11) {
  const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), seed);
  g.chooseStarter(STARTER_FORMS[0] as never);
  g.world.set(startExpedition(g.world.get(), REGION));
  const f = g.flags.get() as Record<string, boolean | number>;
  for (const id of regionPack(REGION)?.def.hallIds ?? []) f[hallWonFlag(id)] = true;
  g.flags.set(f as FlagState);
  return g;
}

function env(g: SliceGame, results: ('won' | 'lost')[] = [], picks: number[] = []) {
  const said: { speaker: string | undefined; lines: readonly string[] }[] = [];
  const fought: string[] = [];
  const e: RegistrarEnv = {
    game: g,
    say: async (speaker, lines) => {
      said.push({ speaker, lines });
    },
    choose: async () => picks.shift() ?? 0,
    battle: async (id) => {
      fought.push(id);
      return results.shift() ?? 'won';
    },
    save: () => undefined,
    complete: () => undefined,
  };
  return { e, said, fought };
}

describe('rival championship lines', () => {
  test('every rival speaks in every region’s championship and the World Arena, briefly and in tone', () => {
    expect(Object.keys(RIVAL_CHAMPIONSHIP_LINES).sort()).toEqual(RIVAL_TEAMS.map((t) => t.rivalId).sort());
    for (const [rival, byPlace] of Object.entries(RIVAL_CHAMPIONSHIP_LINES)) {
      for (const where of [...REGION_IDS, 'world'] as const) {
        const l = byPlace[where];
        expect(l, `${rival} ${where}`).toBeDefined();
        if (!l) continue;
        for (const box of [l.intro, l.defeat]) {
          expect(box.length).toBeGreaterThan(0);
          expect(box.length).toBeLessThanOrEqual(2);
          for (const line of box) expect(line.length).toBeLessThanOrEqual(60);
        }
        expect(
          lintDialogue([l.intro, l.defeat], { banned: STORY_BANNED_WORDS }),
          `${rival} ${where}`,
        ).toEqual([]);
      }
    }
  });

  test('only rivals get lines; the World Arena uses its own', () => {
    const g = canopyGame();
    const s = ensureChampionship(g, REGION);
    registerEntrants(g, s);
    const rival = s.entrants.find((e) => e.source === 'rival');
    if (!rival?.rivalId) throw new Error('no rival entrant');
    const def = g.trainer(rival.id);
    expect(def.intro).toEqual([...(RIVAL_CHAMPIONSHIP_LINES[rival.rivalId]?.[REGION]?.intro ?? [])]);
    expect(withRivalLines(def, 'global').intro).toEqual([
      ...(RIVAL_CHAMPIONSHIP_LINES[rival.rivalId]?.world?.intro ?? []),
    ]);
    const other = s.entrants.find((e) => e.source === 'generated');
    if (!other) throw new Error('no generated entrant');
    expect(withRivalLines(g.trainer(other.id), REGION)).toEqual(g.trainer(other.id));
  });

  test('the registrar plays a rival’s intro before the battle and its defeat lines after a win', async () => {
    const g = canopyGame();
    const { e, said, fought } = env(g);
    expect(await talkToRegistrar(e, REGION)).toBe('complete');
    const s = championshipOf(g, REGION);
    const rivalIds = new Set(
      (s?.entrants ?? []).filter((x) => x.source === 'rival').map((x) => x.id as string),
    );
    const met = fought.filter((id) => rivalIds.has(id));
    expect(met.length).toBeGreaterThan(0);
    for (const id of met) {
      const def = g.trainer(id);
      const i = said.findIndex((x) => x.speaker === def.name && x.lines === def.intro);
      const j = said.findIndex((x) => x.speaker === def.name && x.lines === def.defeat);
      expect(i).toBeGreaterThanOrEqual(0);
      expect(j).toBeGreaterThan(i);
    }
  });
});

describe('rival talents (autoAllocation)', () => {
  test('rivals own talents once they level, and every allocation is legal', () => {
    const g = canopyGame();
    const rivals = syncRivalCareers(g);
    let owned = 0;
    for (const r of rivals)
      for (const m of r.members) {
        owned += m.talents.length;
        const fam = g.db.families.get(m.familyId as never);
        const form = fam ? g.db.forms.get(fam.root) : undefined;
        if (!form) throw new Error(`no form for ${m.familyId}`);
        expect(allocationProblems(m.talents, form, m.level, g.db)).toEqual([]);
      }
    expect(owned).toBeGreaterThan(0);
    // Applied once: a second pass changes nothing.
    for (const r of rivals) expect(allocateRivalTalents(g.db, r)).toBe(r);
  });

  test('higher levels buy at least as many talents, keeping the earlier ones', () => {
    const g = canopyGame();
    const r = syncRivalCareers(g)[0];
    if (!r) throw new Error('no rival');
    const up = allocateRivalTalents(g.db, {
      ...r,
      members: r.members.map((m) => ({ ...m, level: m.level + 40 })),
    });
    up.members.forEach((m, i) => {
      const before = r.members[i]?.talents ?? [];
      expect(m.talents.slice(0, before.length)).toEqual(before);
      expect(m.talents.length).toBeGreaterThanOrEqual(before.length);
    });
  });
});

/** The region's championship as a save from before the rivals: generated entrants in their place. */
function oldChampionship(g: SliceGame): ChampionshipState {
  const s = ensureChampionship(g, REGION);
  const entrants = s.entrants.map((e, i): EntrantSpec => {
    if (e.source !== 'rival') return e;
    const { rivalId: _r, ...rest } = e;
    return { ...rest, id: `old-entrant-${i}` as never, name: `Old Entrant ${i}`, source: 'generated' };
  });
  const old = register(
    createChampionship({
      regionId: s.regionId,
      k: s.k,
      band: s.band,
      saveSeed: s.saveSeed,
      entrants,
      councilIds: s.councilIds,
      championId: s.championId,
    }),
  );
  const h = g.system.handle(g.save, CHAMPIONSHIP_SLICE);
  h.set({ ...h.get(), byRegion: { ...h.get().byRegion, [REGION]: old } });
  return old;
}

describe('old championships (saved without rivals)', () => {
  test('the engine adds rivals only before the player’s first match of a draw', () => {
    const g = canopyGame();
    const rivals = ensureChampionship(g, REGION).entrants.filter((e) => e.source === 'rival');
    const old = oldChampionship(g);
    const added = addRivalEntrants(old, rivals);
    if (!added) throw new Error('not added');
    expect(added.entrants).toHaveLength(63);
    expect(added.entrants.filter((e) => e.source === 'rival')).toHaveLength(5);
    expect(added.attempt).toBe(old.attempt);
    expect(currentBattle(added)?.label).toBe('r64');
    // Tier counts are kept.
    const tiers = (list: readonly EntrantSpec[]) => {
      const out: Record<string, number> = {};
      for (const e of list) out[e.tier] = (out[e.tier] ?? 0) + 1;
      return out;
    };
    expect(tiers(added.entrants)).toEqual(tiers(old.entrants));
    expect(addRivalEntrants(added, rivals)).toBeNull();
    expect(addRivalEntrants({ ...old, stage: 'council' }, rivals)).toBeNull();
  });

  test('in the game: added at once when no match was played; after a played match, only at the next bracket reset', async () => {
    const g = canopyGame();
    oldChampionship(g);
    // At once: the player has not played in this draw.
    const first = env(g, ['won'], [1]);
    expect(await talkToRegistrar(first.e, REGION)).toBe('left');
    expect(first.said.some((x) => x.lines.some((l) => l.includes('joined the field')))).toBe(true);
    expect(championshipOf(g, REGION)?.entrants.filter((e) => e.source === 'rival')).toHaveLength(5);

    // Again from an old state, after one won match: not added; a bracket loss redraws and adds.
    const g2 = canopyGame(12);
    oldChampionship(g2);
    const h = g2.system.handle(g2.save, CHAMPIONSHIP_SLICE);
    const s0 = h.get().byRegion[REGION] as ChampionshipState;
    // Play one match the old way, without the upgrade, by playing it with the engine.
    const { beginBattle, reportBattle } = await import('../../../src/engine/competition/championship');
    const s1 = reportBattle(
      beginBattle(
        s0,
        g2.party().map((k) => k.uid),
      ),
      true,
    ).state;
    h.set({ ...h.get(), byRegion: { ...h.get().byRegion, [REGION]: s1 } });
    const second = env(g2, ['lost'], [1]);
    expect(await talkToRegistrar(second.e, REGION)).toBe('left');
    const after = championshipOf(g2, REGION);
    expect(second.fought[0]?.startsWith('rival-')).toBe(false);
    expect(after?.entrants.filter((e) => e.source === 'rival')).toHaveLength(5);
    expect(second.said.findIndex((x) => x.lines.some((l) => l.includes('joined the field')))).toBeGreaterThan(
      second.said.findIndex((x) => x.lines.some((l) => l.includes('new draw'))),
    );
  });
});
