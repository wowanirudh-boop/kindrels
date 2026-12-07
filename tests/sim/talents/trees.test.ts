/** The 24 shared talent trees and the pilot assignments (CP5; creatures-progression §3.9). */
import { describe, expect, it } from 'vitest';
import { PILOT_TALENTS } from '../../../content/archetypes/pilot';
import { CONTENT } from '../../../content/index';
import { archetypeId } from '../../../src/contracts/ids';
import type { TalentNodeDef } from '../../../src/contracts/talent';
import { DEFAULT_EFFECTS } from '../../../src/engine/battle/effects';
import {
  PATH_FULL_COST,
  pathMaxSpend,
  TALENT_TIERS,
  talentCatalogProblems,
  validateFamilyNodes,
  validateTalentTree,
} from '../../../src/engine/progression/talents';
import { validateArchetype } from '../../../src/engine/trainers';
import { PILOT_FORM_IDS, pilotDb } from './fixture';

const trees = [...CONTENT.archetypes.values()];

describe('the shared trees', () => {
  it('number 24', () => {
    expect(trees).toHaveLength(24);
  });

  it('follow the §3.9 shape and costs, use only registered talent kinds, and every tier unlocks', () => {
    for (const a of trees) {
      expect(validateTalentTree(a, DEFAULT_EFFECTS), a.id).toEqual([]);
      expect(validateArchetype(a, DEFAULT_EFFECTS), a.id).toEqual([]);
    }
    expect(talentCatalogProblems(trees)).toEqual([]);
  });

  it('cost 340 for a full path (less where a tier holds an exclusive pair)', () => {
    expect(PATH_FULL_COST).toBe(340);
    for (const a of trees) {
      const groups = new Set(a.nodes.flatMap((n) => (n.exclusiveGroup ? [n.exclusiveGroup] : [])));
      const cheapest = a.nodes.filter((n) => n.exclusiveGroup).reduce((s, n) => s + n.cost, 0) / 2;
      expect(pathMaxSpend(a), a.id).toBe(groups.size === 0 ? 340 : 340 - cheapest);
    }
  });

  it('let any build reach reactive and signature combos', () => {
    for (const a of trees) {
      const has = (n: TalentNodeDef, kind: string) => n.effects.some((e) => e.kind === kind);
      expect(
        a.nodes.some((n) => has(n, 'comboReactive') && n.tier <= 3),
        a.id,
      ).toBe(true);
      const cap = a.nodes.find((n) => n.tier === 5);
      expect(cap && has(cap, 'comboSignature'), a.id).toBe(true);
    }
  });

  it('keep the provisional paths’ ids used by the NPC team tests (T10)', () => {
    const ids = new Set(trees.flatMap((a) => a.nodes.map((n) => n.id as string)));
    for (const id of [
      'flamekeeper-kindle',
      'flamekeeper-banked-coals',
      'stoneguard-pebble-hide',
      'stoneguard-bedrock',
      'skydancer-updraft',
      'skydancer-lift',
    ])
      expect(ids.has(id), id).toBe(true);
    expect(
      CONTENT.archetypes.get(archetypeId('skydancer'))?.nodes.find((n) => n.id === 'skydancer-lift')?.tier,
    ).toBe(2);
  });

  it('have exclusive groups only in tiers 1 and 2, each a pair', () => {
    for (const a of trees)
      for (const n of a.nodes)
        if (n.exclusiveGroup) {
          expect(n.tier, n.id).toBeLessThanOrEqual(2);
          expect(
            a.nodes.filter((x) => x.exclusiveGroup === n.exclusiveGroup),
            n.id,
          ).toHaveLength(2);
        }
  });

  it('cover every type as a tree’s type', () => {
    const typed = new Set(
      trees.flatMap((a) =>
        a.nodes.flatMap((n) => n.effects.filter((e) => e.kind === 'typeBoost').map((e) => e.type)),
      ),
    );
    expect(typed.size).toBe(19);
  });
});

describe('the pilot forms', () => {
  const db = pilotDb();

  it('each take 3 distinct trees and 2–4 valid family nodes', () => {
    expect(Object.keys(PILOT_TALENTS).sort()).toEqual([...PILOT_FORM_IDS].sort());
    for (const f of db.forms.values()) {
      expect(new Set(f.talentPaths).size, f.id).toBe(3);
      for (const p of f.talentPaths) expect(CONTENT.archetypes.has(p), `${f.id} ${p}`).toBe(true);
      expect(validateFamilyNodes(f, DEFAULT_EFFECTS), f.id).toEqual([]);
    }
  });

  it('use family node ids no tree uses, and one family shares one definition per id', () => {
    const treeNodes = new Set(trees.flatMap((a) => a.nodes.map((n) => n.id as string)));
    const seen = new Map<string, string>();
    for (const f of db.forms.values())
      for (const n of f.talentExtras) {
        expect(treeNodes.has(n.id), n.id).toBe(false);
        const json = JSON.stringify(n);
        expect(seen.get(n.id) ?? json, n.id).toBe(json);
        seen.set(n.id, json);
      }
  });

  it('family nodes cost their tier', () => {
    for (const f of db.forms.values())
      for (const n of f.talentExtras) expect(n.cost, n.id).toBe(TALENT_TIERS[n.tier].cost);
  });
});
