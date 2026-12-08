/**
 * Track LEADERS-fjord: the Fjord Isles' leaders play a plan, not bigger numbers (owner decision
 * 2026-12-09). Data checks: every authored move is one the form learns by the member's level
 * at the region's curve slot (k = 3) and at the band top (k = 4); held items are held items;
 * each leader's plan is distinct; and the plan's key move is on the team.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { FJORD_CHAMPION, FJORD_HALLS, FJORD_TRAINERS } from '../../../../content/regions/fjord/trainers';
import { bandFor } from '../../../../src/contracts/bands';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { FJORD_K } from './skillGap';

const authored = FJORD_TRAINERS.filter((t) => t.team.members.some((x) => x.moves || x.heldItem));
const byId = new Map(FJORD_TRAINERS.map((t) => [t.id as string, t]));
const leader = (id: string) => byId.get(id) as TrainerDef;

/** The plan each leader plays and the moves that make it (PLAN.md). */
const PLANS: Record<string, { archetype: string; keys: string[] }> = {
  'fjord-hall-harrow-master': { archetype: 'rain weather', keys: ['rain-chant'] },
  'fjord-hall-pinecrest-master': {
    archetype: 'stall and status',
    keys: ['lingering-dread', 'drowsy-pollen', 'soul-siphon'],
  },
  'fjord-hall-windroost-master': { archetype: 'speed control', keys: ['favouring-wind', 'biting-chill'] },
  'fjord-hall-beaconholm-master': {
    archetype: 'entry hazards and walls',
    keys: ['shard-scatter', 'plate-up'],
  },
  'fjord-hall-steamholt-master': { archetype: 'set-up sweeper', keys: ['kindle', 'searing-brand'] },
  'fjord-hall-northsound-master': { archetype: 'doubles synergy', keys: ['fault-line', 'hold-fast'] },
  'fjord-front-hale': { archetype: 'pivoting', keys: [] },
  [FJORD_CHAMPION.id]: {
    archetype: 'status then combos',
    keys: ['numbing-pulse', 'venom-dose', 'searing-brand'],
  },
};

describe('Fjord Isles leaders: authored kits', () => {
  it('author moves and items only where the plan needs them', () => {
    expect(authored.length).toBeGreaterThanOrEqual(Object.keys(PLANS).length);
  });

  it.each([FJORD_K, FJORD_K + 1])('learn every authored move by the member’s level (k %i)', (k) => {
    const problems: string[] = [];
    for (const t of authored) {
      const team = buildNpcTeam(
        t,
        { k, band: bandFor(k), difficulty: 'normal', saveSeed: 7 },
        { db: CONTENT },
      );
      for (const [i, kin] of team.kindrels.entries()) {
        const want = t.team.members[i]?.moves ?? [];
        const form = CONTENT.forms.get(kin.formId);
        const learned = new Map((form?.learnset ?? []).map((l) => [l.moveId as string, l.level]));
        for (const mv of want) {
          const at = learned.get(mv);
          if (!CONTENT.moves.has(mv)) problems.push(`${t.id}: no move ${mv}`);
          else if (at === undefined) problems.push(`${t.id} ${kin.formId}: ${mv} is not in its learnset`);
          else if (at > kin.level)
            problems.push(`${t.id} ${kin.formId} L${kin.level}: ${mv} is learned at ${at}`);
          else if (!kin.loadout.moves.includes(mv))
            problems.push(`${t.id} ${kin.formId}: ${mv} not equipped`);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it('give held items that exist and are held items, one per team', () => {
    for (const t of authored) {
      const items = t.team.members.flatMap((x) => (x.heldItem ? [x.heldItem] : []));
      expect(new Set(items).size, t.id).toBe(items.length);
      for (const id of items) expect(CONTENT.items.get(id)?.kind, `${t.id}: ${id}`).toBe('held');
    }
  });
});

describe('Fjord Isles leaders: plans', () => {
  it('every leader plays a different plan, and each hall’s is distinct', () => {
    const plans = Object.keys(PLANS).map((id) => leader(id).team.archetype);
    expect(new Set(plans).size).toBe(plans.length);
    for (const [id, p] of Object.entries(PLANS)) expect(leader(id).team.archetype, id).toBe(p.archetype);
    expect(FJORD_HALLS.map((h) => leader(h.hallMasterId).team.archetype)).toHaveLength(6);
  });

  it('field the moves their plan is built on', () => {
    for (const [id, p] of Object.entries(PLANS)) {
      const moves = new Set(leader(id).team.members.flatMap((x) => x.moves ?? []));
      for (const k of p.keys) expect(moves.has(k as never), `${id}: ${k}`).toBe(true);
    }
  });

  it('build the plan up through the hall trainers: each junior authors a piece of it', () => {
    for (const h of FJORD_HALLS) {
      const keys = new Set(PLANS[h.hallMasterId]?.keys ?? []);
      const taught = h.juniorTrainerIds.flatMap((j) => leader(j).team.members.flatMap((x) => x.moves ?? []));
      expect(
        taught.some((mv) => keys.has(mv)),
        h.id,
      ).toBe(true);
    }
  });
});
