/**
 * The First Wilds leaders' authored kits (track LEADERS-first-wilds): every authored move is one
 * the fielded form learns by the level it is built at, every held item is a held item, and each
 * hall master, faction leader and the champion has a named game plan, distinct hall by hall; and
 * every hall has a trial keeper whose question teaches the counter (`world/hall-trials.ts`).
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  FIRST_WILDS_CHAMPION,
  FIRST_WILDS_FACTION_TRAINERS,
  FIRST_WILDS_HALLS,
  FIRST_WILDS_TRAINERS,
} from '../../../../content/regions/first-wilds/trainers';
import {
  FIRST_WILDS_HALL_TRIALS,
  FIRST_WILDS_HALL_TRIALS_DATA,
  trialKeeperId,
  trialReadFlag,
} from '../../../../content/regions/first-wilds/world/hall-trials';
import { bandFor } from '../../../../src/contracts/bands';
import type { AreaId, RegionId } from '../../../../src/contracts/ids';
import { buildNpcTeam, teamOnDifficulty } from '../../../../src/engine/trainers';
import { regionPacks } from '../../../../src/game/campaign/regions';
import { compileAreas } from './region';

const K = 7;

describe('First Wilds leader kits', () => {
  it('equips only moves the fielded form learns by its level, and real held items', () => {
    const issues: string[] = [];
    for (const t of FIRST_WILDS_TRAINERS) {
      if (!t.team.members.some((m) => m.moves || m.heldItem)) continue;
      for (const difficulty of ['normal', 'master'] as const) {
        const team = buildNpcTeam(
          t,
          { k: K, band: bandFor(K), difficulty, saveSeed: 7 },
          { db: CONTENT, firstLegCut: false },
        );
        for (const m of teamOnDifficulty(t, difficulty)) {
          // A plan's lead goes out first, so members are matched by family, not by index.
          const k = team.kindrels.find((x) => CONTENT.forms.get(x.formId)?.familyId === m.familyId);
          const form = k ? CONTENT.forms.get(k.formId) : undefined;
          if (!k || !form) {
            issues.push(`${t.id}: ${m.familyId} not built`);
            continue;
          }
          for (const id of m.moves ?? []) {
            const entry = form.learnset.find((e) => e.moveId === id);
            if (!CONTENT.moves.has(id)) issues.push(`${t.id}: no move ${id}`);
            else if (!entry) issues.push(`${t.id}: ${form.id} does not learn ${id}`);
            else if (entry.level > k.level)
              issues.push(`${t.id}: ${form.id} learns ${id} at ${entry.level} > L${k.level}`);
          }
          if (m.moves && new Set(m.moves).size !== m.moves.length)
            issues.push(`${t.id}: ${form.id} repeats a move`);
          if (m.heldItem !== undefined && CONTENT.items.get(m.heldItem)?.kind !== 'held')
            issues.push(`${t.id}: ${m.heldItem} is not a held item`);
        }
        const items = teamOnDifficulty(t, difficulty).flatMap((m) => (m.heldItem ? [m.heldItem] : []));
        if (new Set(items).size !== items.length)
          issues.push(`${t.id}: an item twice (the second is dropped)`);
      }
    }
    expect([...new Set(issues)]).toEqual([]);
  });

  it('gives every hall master, the faction leader and the champion a plan, one per hall', () => {
    const masters = FIRST_WILDS_HALLS.map((h) => h.master.def);
    const leaders = [
      ...masters,
      ...FIRST_WILDS_FACTION_TRAINERS.map((p) => p.def).filter((d) => d.role === 'factionLeader'),
      FIRST_WILDS_CHAMPION.def,
    ];
    for (const d of leaders) {
      expect(d.plan, d.id).toBeDefined();
      expect(d.plan?.counter?.length ?? 0, d.id).toBeGreaterThan(20);
    }
    expect(new Set(masters.map((d) => d.plan?.archetype)).size).toBe(masters.length);
    // Hall trainers build up to their master's plan.
    for (const h of FIRST_WILDS_HALLS)
      for (const j of h.juniors) expect(j.def.plan?.archetype, j.def.id).toBe(h.master.def.plan?.archetype);
  });
});

describe('First Wilds hall trials', () => {
  it('puts a trial keeper in every hall, picked up by the region loader', () => {
    const pack = regionPacks().get('first-wilds' as RegionId);
    const areas = compileAreas();
    expect(FIRST_WILDS_HALL_TRIALS_DATA.map((t) => t.area)).toEqual(
      FIRST_WILDS_HALLS.map((h) => h.def.areaId),
    );
    for (const t of FIRST_WILDS_HALL_TRIALS_DATA) {
      const hall = FIRST_WILDS_HALLS.find((h) => h.def.areaId === t.area);
      expect(hall?.def.id, t.area).toBe(`first-wilds-${t.town}`);
      const area = areas.get(t.area as AreaId);
      const npc = area?.objects.find((o) => o.kind === 'npc' && o.id === trialKeeperId(t.area));
      expect(npc, t.area).toBeDefined();
      // Nobody else stands on the keeper's tile.
      const spots = hall ? [hall.master, ...hall.juniors].map((p) => p.spot) : [];
      expect(
        spots.some((s) => s?.x === npc?.x && s?.y === npc?.y),
        t.area,
      ).toBe(false);
      expect(pack?.triggers.some((g) => g.areaId === t.area && g.target === trialKeeperId(t.area))).toBe(
        true,
      );
    }
  });

  it('sets the trial flag only on the right answer, in short boxes', () => {
    for (const trigger of FIRST_WILDS_HALL_TRIALS) {
      const t = FIRST_WILDS_HALL_TRIALS_DATA.find((d) => `${d.area}-trial` === trigger.id);
      if (!t) throw new Error(`no data for ${trigger.id}`);
      const top = trigger.script[0] as {
        cmd: string;
        when: string;
        else: { cmd: string; branches?: unknown }[];
      };
      expect(top.cmd).toBe('if');
      expect(top.when).toBe(trialReadFlag(t.town));
      const choose = top.else.find((c) => c.cmd === 'choose') as {
        branches: { cmd: string; flag?: string }[][];
      };
      for (const [i, b] of choose.branches.entries()) {
        const sets = b.some((c) => c.cmd === 'setFlag' && c.flag === trialReadFlag(t.town));
        expect(sets, `${t.town} option ${i}`).toBe(i === t.answer);
      }
      for (const box of [...t.lesson, t.right, t.wrong, t.reminder, [t.question], t.options]) {
        expect(box.length).toBeLessThanOrEqual(3);
        for (const line of box) expect([...line].length, line).toBeLessThanOrEqual(60);
      }
    }
  });
});
