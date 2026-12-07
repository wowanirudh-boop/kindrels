/** Talent allocation (CP5): gates, costs, limits, respec, auto-allocation and refunds. */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { archetypeId, classId, type TalentId, talentId } from '../../../src/contracts/ids';
import type { Kindrel } from '../../../src/contracts/kindrel';
import { TALENT_ALLOWANCE } from '../../../src/contracts/talent';
import { evolve } from '../../../src/engine/progression/evolution';
import { formOf } from '../../../src/engine/progression/kindrel';
import {
  allocate,
  allocationProblems,
  allowanceFor,
  autoAllocate,
  autoAllocation,
  evolutionRefund,
  FREE_TALENT_CONTEXT,
  npcAutoTalents,
  offeredNodes,
  pruneKindrel,
  respec,
  setTalents,
  spentOn,
  talentBudget,
} from '../../../src/engine/progression/talents';
import { fid, PILOT_FORM_IDS, pilotDb, pilotKindrel } from './fixture';

const db = pilotDb();
const t = (s: string) => talentId(s);
const LOCKED = { inBattle: false, stageLocked: true };
const BATTLE = { inBattle: true, stageLocked: false };

function value<T>(r: { ok: true; value: T } | { ok: false; error: { text: string } }): T {
  if (!r.ok) throw new Error(r.error.text);
  return r.value;
}

/** Buys nodes one at a time in order. */
function buy(k: Kindrel, ...ids: string[]): Kindrel {
  let out = k;
  for (const id of ids) out = value(allocate(out, t(id), db, FREE_TALENT_CONTEXT));
  return out;
}

const TIER1 = ['bruiser-heavy-hands', 'bruiser-leathered', 'bruiser-close-quarters'];
const TIER2 = ['bruiser-follow-through', 'bruiser-second-wind', 'bruiser-shrug-off'];
const TIER3 = ['bruiser-counterweight', 'bruiser-knockout-swing'];
const TIER4 = ['bruiser-juggernaut', 'bruiser-unbowed'];

describe('points and costs', () => {
  it('points equal the level; nodes cost 5, 15, 30, 60, 100 by tier', () => {
    const k = pilotKindrel(db, 'narwee', 37);
    const offered = offeredNodes(db, formOf(db, k.formId));
    expect(talentBudget(k, offered)).toEqual({ points: 37, spent: 0, free: 37 });
    const costs = [...offered.values()]
      .filter((o) => o.path === archetypeId('bruiser'))
      .map((o) => o.node.cost);
    expect(costs).toEqual([5, 5, 5, 15, 15, 15, 30, 30, 60, 60, 100]);
  });

  it('refuses a node the points do not cover', () => {
    const k = pilotKindrel(db, 'narwee', 4);
    const r = allocate(k, t('bruiser-heavy-hands'), db, FREE_TALENT_CONTEXT);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe('insufficient');
  });
});

describe('tier gates (points spent in the path)', () => {
  const k = pilotKindrel(db, 'narwee', 1000);
  const refused = (k2: Kindrel, id: string) => {
    const r = allocate(k2, t(id), db, FREE_TALENT_CONTEXT);
    expect(r.ok, id).toBe(false);
    return r;
  };

  it('tier 2 opens at 10, tier 3 at 40, tier 4 at 100, the capstone at 200', () => {
    let x = buy(k, TIER1[0] as string);
    refused(x, TIER2[0] as string);
    x = buy(x, TIER1[1] as string, TIER2[0] as string, TIER2[1] as string); // 10 + 30 = 40
    x = buy(x, TIER3[0] as string);
    x = buy(k, ...TIER1, ...TIER2); // 60
    x = buy(x, TIER3[0] as string); // 60 + 30 = 90 below tier 4: not yet 100
    refused(x, TIER4[0] as string);
    x = buy(x, TIER3[1] as string, TIER4[0] as string); // 120 below tier 4
    refused(x, 'bruiser-titan-grip'); // 120 + 60 = 180 < 200
    x = buy(x, TIER4[1] as string, 'bruiser-titan-grip');
    expect(spentOn(x.talents, offeredNodes(db, formOf(db, x.formId)))).toBe(340);
  });

  it('counts only the path’s own points: another path’s nodes do not unlock it', () => {
    const x = buy(k, 'tidecaller-ripple', 'tidecaller-cold-blood', 'tidecaller-undertow');
    refused(buy(x, TIER1[0] as string), TIER2[0] as string);
  });
});

describe('the gate at 40 is exact', () => {
  it('two tier-1 and two tier-2 nodes (40) unlock tier 3; one tier-1 node (5) opens nothing above tier 1', () => {
    const k = pilotKindrel(db, 'narwee', 1000);
    const ok = allocationProblems(
      [TIER1[0], TIER1[1], TIER2[0], TIER2[1], TIER3[0]].map((s) => t(s as string)),
      formOf(db, k.formId),
      1000,
      db,
    );
    expect(ok).toEqual([]);
    const locked = allocationProblems(
      [TIER1[0], TIER2[0], TIER2[1], TIER3[0]].map((s) => t(s as string)),
      formOf(db, k.formId),
      1000,
      db,
    );
    expect(locked.map((p) => p.code)).toEqual(['locked', 'locked', 'locked']);
  });
});

describe('limits (C25)', () => {
  const full = (path: string, k: Kindrel) => {
    const offered = offeredNodes(db, formOf(db, k.formId));
    return [...offered.values()].filter((o) => o.path === archetypeId(path)).map((o) => o.node.id as string);
  };

  it('one capstone and two tier-4 nodes in total', () => {
    const k = pilotKindrel(db, 'narwee', 1000);
    const x = buy(k, ...full('bruiser', k));
    const tc = full('tidecaller', k).filter((id) => !id.endsWith('rime')); // its tier-1 pair is exclusive
    const r = setTalents(x, [...x.talents, ...tc].map(t), db, FREE_TALENT_CONTEXT);
    expect(r.ok).toBe(false);
    const codes = allocationProblems([...x.talents, ...tc.map(t)], formOf(db, k.formId), 1000, db).map(
      (p) => p.code,
    );
    expect(codes).toContain('capstones');
    expect(codes).toContain('tier4');
  });

  it('owning every node is impossible, even at level 1000', () => {
    for (const id of PILOT_FORM_IDS) {
      const form = formOf(db, fid(id));
      const all = [...offeredNodes(db, form).keys()];
      expect(allocationProblems(all, form, 1000, db).length, id).toBeGreaterThan(0);
    }
  });

  it('the Beastmaster allows a third tier-4 node on its designated Kindrel only', () => {
    const passive = CONTENT.classes.get(classId('beastmaster'))?.passive ?? [];
    expect(allowanceFor(passive, true)).toEqual({ capstones: 1, tier4: 3 });
    expect(allowanceFor(passive, false)).toEqual(TALENT_ALLOWANCE);
    const k = pilotKindrel(db, 'narwee', 1000);
    const x = buy(k, ...full('bruiser', k));
    const marathon = [
      'big-lungs',
      'grit',
      'slow-burn',
      'marathon',
      'hardened',
      'last-stand',
      'iron-will',
    ].map((s) => `marathoner-${s}`);
    const y = buy(x, ...marathon);
    expect(allocate(y, t('marathoner-bottomless'), db, FREE_TALENT_CONTEXT).ok).toBe(false);
    const z = value(
      allocate(y, t('marathoner-bottomless'), db, FREE_TALENT_CONTEXT, allowanceFor(passive, true)),
    );
    // The designation moves away: the extra tier-4 node outside the capstone's path is refunded.
    const pruned = pruneKindrel(z, db);
    expect(pruned.refunded).toEqual([t('marathoner-bottomless')]);
    expect(pruned.refundedPoints).toBe(60);
    expect(allocationProblems(pruned.kindrel.talents, formOf(db, z.formId), 1000, db)).toEqual([]);
  });

  it('exclusive groups allow one node', () => {
    const k = pilotKindrel(db, 'narwee', 1000);
    const x = buy(k, 'tidecaller-ripple');
    expect(allocate(x, t('tidecaller-rime'), db, FREE_TALENT_CONTEXT).ok).toBe(false);
  });

  it('stage-gated family nodes need the stage', () => {
    const k = pilotKindrel(db, 'dripseed', 100);
    expect(allocate(k, t('dripseed-family-tidal-roots'), db, FREE_TALENT_CONTEXT).ok).toBe(false);
    const s = pilotKindrel(db, 'stiltsprout', 100);
    expect(allocate(s, t('dripseed-family-tidal-roots'), db, FREE_TALENT_CONTEXT).ok).toBe(true);
  });

  it('family nodes need no points in a path', () => {
    const k = pilotKindrel(db, 'brimbub', 30);
    expect(allocate(k, t('brimbub-family-crater-born'), db, FREE_TALENT_CONTEXT).ok).toBe(true);
  });
});

describe('respec and locks', () => {
  const k = buy(pilotKindrel(db, 'narwee', 60), ...TIER1);

  it('respec is free and instant outside battle', () => {
    const r = value(respec(k, FREE_TALENT_CONTEXT));
    expect(r.talents).toEqual([]);
    expect(r.level).toBe(k.level);
  });

  it('respec is refused under a championship lock and in battle', () => {
    const locked = respec(k, LOCKED);
    expect(locked.ok).toBe(false);
    if (!locked.ok) expect(locked.error.code).toBe('championshipStage');
    const battle = respec(k, BATTLE);
    if (!battle.ok) expect(battle.error.code).toBe('inBattle');
    expect(battle.ok).toBe(false);
  });

  it('allocation and auto-allocation follow the same locks (§5 v0.10: talents locked in endurance stages)', () => {
    expect(allocate(k, t(TIER2[0] as string), db, LOCKED).ok).toBe(false);
    expect(allocate(k, t(TIER2[0] as string), db, BATTLE).ok).toBe(false);
    expect(autoAllocate(k, archetypeId('bruiser'), db, LOCKED).ok).toBe(false);
  });
});

describe('auto-allocation', () => {
  it('is deterministic and legal at every level for every pilot form and path', () => {
    for (const id of PILOT_FORM_IDS) {
      const form = formOf(db, fid(id));
      for (const path of form.talentPaths)
        for (let level = 1; level <= 1000; level += 37) {
          const a = autoAllocation(form, level, [], path, db);
          expect(autoAllocation(form, level, [], path, db)).toEqual(a);
          expect(allocationProblems(a, form, level, db), `${id} ${path} ${level}`).toEqual([]);
        }
    }
  });

  it('levelling up one level at a time gives the same build as allocating at once', () => {
    const form = formOf(db, fid('narwee'));
    let owned: TalentId[] = [];
    for (let level = 1; level <= 700; level++) {
      owned = autoAllocation(form, level, owned, archetypeId('bruiser'), db);
      expect(owned).toEqual(autoAllocation(form, level, [], archetypeId('bruiser'), db));
    }
  });

  it('reaches the chosen path’s capstone at level 340 (§3.9 pacing)', () => {
    const form = formOf(db, fid('narwee'));
    const cap = t('bruiser-titan-grip');
    expect(autoAllocation(form, 339, [], archetypeId('bruiser'), db)).not.toContain(cap);
    expect(autoAllocation(form, 340, [], archetypeId('bruiser'), db)).toContain(cap);
  });

  it('saturates around the planned 580–650 useful maximum; points beyond buy nothing', () => {
    for (const id of PILOT_FORM_IDS) {
      const form = formOf(db, fid(id));
      const offered = offeredNodes(db, form);
      const at1000 = npcAutoTalents(form, 1000, db);
      const spent = spentOn(at1000, offered);
      expect(spent, id).toBeGreaterThanOrEqual(560);
      expect(spent, id).toBeLessThanOrEqual(700);
      expect(npcAutoTalents(form, spent, db)).toEqual(at1000);
    }
  });

  it('autoAllocate keeps owned nodes and refuses a path the form lacks', () => {
    const k = buy(pilotKindrel(db, 'narwee', 50), 'marathoner-big-lungs');
    const r = value(autoAllocate(k, archetypeId('bruiser'), db, FREE_TALENT_CONTEXT));
    expect(r.talents[0]).toBe(t('marathoner-big-lungs'));
    expect(allocationProblems(r.talents, formOf(db, k.formId), 50, db)).toEqual([]);
    expect(autoAllocate(k, archetypeId('hexer'), db, FREE_TALENT_CONTEXT).ok).toBe(false);
  });
});

describe('refunds on evolution', () => {
  const place = { regionId: 'tidewater' as const, gameDay: 3 };
  const ctx = { inventory: {} };

  it('a branch refunds exactly the nodes of the tree the new form lacks', () => {
    let k = pilotKindrel(db, 'echolet', 120);
    k = value(autoAllocate(k, archetypeId('skirmisher'), db, FREE_TALENT_CONTEXT));
    k = { ...k, ep: 100 };
    const before = talentBudget(k, offeredNodes(db, formOf(db, k.formId)));
    expect(before.free).toBeLessThan(60); // saving for the next tier-4 node

    const toChoir = evolve(k, fid('choirwing'), db, ctx, place);
    const refund = evolutionRefund(k, toChoir.kindrel, db);
    expect(refund.refunded).toEqual(toChoir.refundedTalents);
    expect(refund.refunded.every((id) => id.startsWith('skirmisher-'))).toBe(true);
    expect(refund.refundedPoints).toBe(spentOn(refund.refunded, offeredNodes(db, formOf(db, k.formId))));
    expect(refund.freeAfter).toBe(refund.freeBefore + refund.refundedPoints);
    expect(allocationProblems(toChoir.kindrel.talents, formOf(db, fid('choirwing')), 120, db)).toEqual([]);

    const toHush = evolve(k, fid('hushfang'), db, ctx, place);
    const keep = evolutionRefund(k, toHush.kindrel, db);
    expect(keep.refunded.every((id) => id.startsWith('tempo-'))).toBe(true);
    expect(toHush.kindrel.talents.some((id) => id.startsWith('skirmisher-'))).toBe(true);
  });

  it('a linear evolution that changes one tree refunds only that tree', () => {
    let k = pilotKindrel(db, 'sandsift', 200);
    k = value(autoAllocate(k, archetypeId('predator'), db, FREE_TALENT_CONTEXT));
    k = { ...k, ep: 100 };
    const mid = evolve(k, fid('duneloop'), db, ctx, place);
    expect(mid.refundedTalents).toEqual([]);
    const top = evolve({ ...mid.kindrel, ep: 100 }, fid('starcoil'), db, ctx, place);
    const r = evolutionRefund(mid.kindrel, top.kindrel, db);
    expect(r.refunded.length).toBeGreaterThan(0);
    expect(r.refunded.every((id) => id.startsWith('predator-'))).toBe(true);
    expect(r.freeAfter - r.freeBefore).toBe(r.refundedPoints);
  });
});
