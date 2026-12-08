/**
 * The First Wilds leaders' authored kits (track LEADERS-first-wilds): every authored move is one
 * the fielded form learns by the level it is built at, every held item is a held item, and each
 * hall master, faction leader and the champion has a named game plan, distinct hall by hall.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import {
  FIRST_WILDS_CHAMPION,
  FIRST_WILDS_FACTION_TRAINERS,
  FIRST_WILDS_HALLS,
  FIRST_WILDS_TRAINERS,
} from '../../../../content/regions/first-wilds/trainers';
import { bandFor } from '../../../../src/contracts/bands';
import { buildNpcTeam } from '../../../../src/engine/trainers';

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
        for (const [i, m] of t.team.members.entries()) {
          const k = team.kindrels[i];
          const form = k ? CONTENT.forms.get(k.formId) : undefined;
          if (!k || !form) {
            issues.push(`${t.id}: member ${i} not built`);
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
        const items = t.team.members.flatMap((m) => (m.heldItem ? [m.heldItem] : []));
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
    for (const d of leaders) expect(d.team.archetype, d.id).toMatch(/^[a-z-]+$/);
    expect(new Set(masters.map((d) => d.team.archetype)).size).toBe(masters.length);
    // Hall trainers build up to their master's plan.
    for (const h of FIRST_WILDS_HALLS)
      for (const j of h.juniors) expect(j.def.team.archetype, j.def.id).toBe(h.master.def.team.archetype);
  });
});
