/**
 * Track gap-combos: combos reach play (GDD §15 v0.33, v0.56, v0.57, v0.59, v0.60). One test per
 * rule the track wires: the progression (basic → custom → reactive → signature), creating and
 * naming at the workshop, equipping 2 combos beside 4 moves, combos in battle (one action, the
 * summed cost, the higher priority, the pairing limits, no back-to-back repeat), Coordinate in
 * the player's Calls, NPC combo kits by kit tier, the reactive refund and the combo cap switch.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content';
import { mendingHouseId, SERVICE_NPCS } from '../../../content/_lib/services';
import { COMBO_WORKSHOP_COMMAND, type TownTrigger } from '../../../content/_lib/townsfolk';
import type { SideView, TurnCommand } from '../../../src/contracts/battle';
import type { FormDef } from '../../../src/contracts/form';
import type { ComboId, FormId, MoveId, TalentId } from '../../../src/contracts/ids';
import type { Kindrel } from '../../../src/contracts/kindrel';
import type { MoveDef } from '../../../src/contracts/move';
import type { TrainerDef } from '../../../src/contracts/trainer';
import { tierCost } from '../../../src/engine/battle/core/stamina';
import { comboModeOf } from '../../../src/engine/battle/features/triggers';
import { ComboMemory } from '../../../src/engine/battle/view';
import {
  type ComboContext,
  comboCandidates,
  comboPairProblem,
  comboStepLock,
  createCombo,
  ownedTalentNodes,
} from '../../../src/engine/progression/combos';
import { createKindrel, formTalentNodes, toBattleKindrel } from '../../../src/engine/progression/kindrel';
import {
  comboMasteryCostMul,
  comboMasteryPoints,
  LOADOUT_SLOTS,
  MASTERY_MAX_PER_USE,
  MASTERY_RANK_POINTS,
  masteryPerUse,
} from '../../../src/engine/progression/library';
import { KIT_UNLOCK } from '../../../src/engine/scaling';
import { buildNpcTeam, NPC_CONDITIONAL_TRIGGER, npcComboName, npcCombos } from '../../../src/engine/trainers';
import { fightOptions, NOTHING_TAKEN, type OptionContext } from '../../../src/game/battle/options';
import { regionPack } from '../../../src/game/campaign/regions';
import {
  createSliceSaveSystem,
  PLAYER_CALLS,
  type PreparedBattle,
  SliceGame,
} from '../../../src/game/slice/game';
import { comboCapOption, DEFAULT_PREFS } from '../../../src/game/ui/prefs';
import { emptyState, ShellModel } from '../../../src/game/ui/screens/model';
import { createMemoryStorage } from '../../../src/platform/storage';
import { k as fk, fSetup, resting, script, use, useCombo } from '../battles/features/helpers';
import { pc, total, tRun } from '../battles/features/t13b';
import { play, wild, wildRequest } from '../slice/helpers';

const db = CONTENT;
const OUT: ComboContext = { inBattle: false, stageLocked: false, atFacility: false, talents: [] };
const AT: ComboContext = { ...OUT, atFacility: true };

function kindrel(formId: string, level: number): Kindrel {
  return createKindrel(
    {
      uid: `u-${formId}-${level}` as never,
      formId: formId as FormId,
      level,
      capture: {
        method: 'beam',
        regionId: 'tidewater',
        gameDay: 0,
        realTime: 0,
        level,
        formId: formId as FormId,
        originalTrainer: 'player',
      } as never,
    },
    db,
  );
}
const mastered = (k: Kindrel, pts: number): Kindrel => ({
  ...k,
  library: k.library.map((e) => ({ ...e, masteryPts: pts })),
});
const nodeWith = (form: FormDef, kind: string, minTier = 1): TalentId | undefined =>
  [...formTalentNodes(db, form).values()].find(
    (n) => n.tier >= minTier && n.effects.some((e) => e.kind === kind),
  )?.id;
const move = (id: string) => db.moves.get(id as MoveId) as MoveDef;

describe('the combo progression (GDD §15 v0.33)', () => {
  it('a new Kindrel knows no combos; basic recipes open at mastery rank 1, anywhere outside battle', () => {
    const k = kindrel('dripseed', 5);
    expect(k.combos).toEqual([]);
    expect(comboCandidates(k, 'basic', OUT, db)).toEqual([]);
    expect(comboStepLock(k, 'basic', OUT, db)?.text).toMatch(/mastery rank 1/);
    const ready = mastered(k, 8);
    const basic = comboCandidates(ready, 'basic', OUT, db);
    expect(basic).toContainEqual(['sticky-sap', 'thorn-flick']);
    const r = createCombo(ready, { tier: 1, components: ['sticky-sap', 'thorn-flick'] as never }, OUT, db);
    expect(r.ok && r.value.combos[0]).toMatchObject({
      comboId: 'snared-thorns',
      name: 'Snared Thorns',
      tier: 1,
    });
    // Not during a battle.
    expect(comboStepLock(ready, 'basic', { ...OUT, inBattle: true }, db)?.code).toBe('inBattle');
  });

  it('custom combos need the workshop, mastery rank 3 on both moves, and a player-given name', () => {
    const k = mastered(kindrel('dripseed', 5), 20);
    expect(comboStepLock(k, 'custom', OUT, db)?.text).toMatch(/workshop/);
    expect(comboStepLock(k, 'custom', AT, db)?.text).toMatch(/rank 3/);
    const ready = mastered(k, 36);
    expect(comboStepLock(ready, 'custom', AT, db)).toBeNull();
    const pairs = comboCandidates(ready, 'custom', AT, db);
    expect(pairs.length).toBeGreaterThan(0);
    // Every candidate follows the pairing limits (v0.56).
    for (const [a, b] of pairs) expect(comboPairProblem(move(a), move(b))).toBeNull();
    const [a, b] = pairs[0] as [MoveId, MoveId];
    expect(createCombo(ready, { tier: 2, components: [a, b] }, AT, db).ok).toBe(false); // no name
    const r = createCombo(ready, { tier: 2, components: [a, b], name: '  Bog Lash ' }, AT, db);
    expect(r.ok && r.value.combos[0]).toMatchObject({ name: 'Bog Lash', tier: 2, components: [a, b] });
  });

  it('reactive combos also need rank 4 and a talent with the reactive combo effect', () => {
    const k = mastered(kindrel('dripseed', 5), 56);
    const form = db.forms.get(k.formId) as FormDef;
    expect(comboStepLock(k, 'reactive', AT, db)?.text).toMatch(/talent/);
    const node = nodeWith(form, 'comboReactive');
    expect(node).toBeDefined();
    const withTalent = { ...k, talents: [node as TalentId] };
    const ctx = { ...AT, talents: ownedTalentNodes(withTalent, db) };
    expect(comboStepLock(withTalent, 'reactive', ctx, db)).toBeNull();
    const [a, b] = comboCandidates(withTalent, 'reactive', ctx, db)[0] as [MoveId, MoveId];
    const r = createCombo(
      withTalent,
      { tier: 3, components: [a, b], name: 'Snapback', trigger: { on: 'hit' } },
      ctx,
      db,
    );
    expect(r.ok).toBe(true);
    if (r.ok) expect(comboModeOf(r.value.combos[0] as never)).toBe('reactive');
  });

  it('signature combos need a final form, rank 5 and a capstone talent; one at a time', () => {
    const young = mastered(kindrel('dripseed', 5), 80);
    const ctxYoung = { ...AT, talents: ownedTalentNodes(young, db) };
    expect(comboStepLock(young, 'signature', ctxYoung, db)?.text).toMatch(/final form/);
    const final = [...db.forms.values()].find(
      (f) => f.final && f.stage > 1 && nodeWith(f, 'comboSignature', 5) !== undefined,
    ) as FormDef;
    const k = mastered(kindrel(final.id, 60), 80);
    expect(comboStepLock(k, 'signature', { ...AT, talents: ownedTalentNodes(k, db) }, db)?.text).toMatch(
      /capstone/,
    );
    const withCap = { ...k, talents: [nodeWith(final, 'comboSignature', 5) as TalentId] };
    const ctx = { ...AT, talents: ownedTalentNodes(withCap, db) };
    const [a, b] = comboCandidates(withCap, 'signature', ctx, db)[0] as [MoveId, MoveId];
    const r = createCombo(withCap, { tier: 4, components: [a, b], name: 'Last Light' }, ctx, db);
    expect(r.ok).toBe(true);
    if (r.ok)
      expect(comboStepLock(r.value, 'signature', ctx, db)?.text).toMatch(/one signature|1 signature/i);
  });
});

describe('creating, naming and equipping outside battle (the shell model)', () => {
  const model = (k: Kindrel) => new ShellModel({ ...emptyState(db), party: [k] });

  it('a created combo is recorded in the history and equipped in the first free slot of 2', () => {
    const k = mastered(kindrel('dripseed', 20), 36);
    const m = model(k);
    const uid = k.uid as never;
    const pairs = comboCandidates(k, 'custom', AT, db);
    const made: string[] = [];
    for (const [i, [a, b]] of pairs.slice(0, 3).entries()) {
      const r = m.createCombo(uid, { tier: 2, components: [a, b], name: `Combo ${i}` }, true);
      expect(r.ok).toBe(true);
      made.push(`c2-${a}-${b}`);
    }
    const after = m.kindrel(uid) as Kindrel;
    expect(after.combos.map((c) => c.name)).toEqual(['Combo 0', 'Combo 1', 'Combo 2']);
    expect(after.history.combosCreated.map((c) => c.comboId)).toEqual(made);
    // Two combo slots beside four move slots (v0.56); the third waits in the library.
    expect(LOADOUT_SLOTS).toEqual({ moves: 4, combos: 2 });
    expect(after.loadout.combos).toEqual([made[0], made[1]]);
    expect(m.equipCombo(uid, made[2] as ComboId, 0).ok).toBe(true);
    expect((m.kindrel(uid) as Kindrel).loadout.combos).toEqual([made[2], made[1]]);
    expect(m.renameCombo(uid, made[2] as ComboId, 'Renamed').ok).toBe(true);
  });

  it('custom combos are refused away from the workshop, and nothing is created in battle', () => {
    const k = mastered(kindrel('dripseed', 20), 36);
    const [a, b] = comboCandidates(k, 'custom', AT, db)[0] as [MoveId, MoveId];
    const away = model(k).createCombo(k.uid as never, { tier: 2, components: [a, b], name: 'X' }, false);
    expect(away.ok).toBe(false);
    const inBattle = new ShellModel({
      ...emptyState(db),
      party: [k],
      ctx: { inBattle: true, championship: null, regionId: 'hub', hallRegion: null },
    });
    expect(inBattle.createCombo(k.uid as never, { tier: 2, components: [a, b], name: 'X' }, true).ok).toBe(
      false,
    );
  });

  it('only equipped combos go into battle', () => {
    const base = mastered(kindrel('dripseed', 20), 36);
    const m = model(base);
    const [p0, p1, p2] = comboCandidates(base, 'custom', AT, db);
    for (const [i, p] of [p0, p1, p2].entries())
      m.createCombo(base.uid as never, { tier: 2, components: p as [MoveId, MoveId], name: `C${i}` }, true);
    const k = m.kindrel(base.uid as never) as Kindrel;
    expect(toBattleKindrel(k, db).combos.map((c) => c.name)).toEqual(['C0', 'C1']);
  });
});

function newGame(): SliceGame {
  const game = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 11, {
    now: () => 1_700_000_000_000,
  });
  game.chooseStarter('dripseed' as FormId);
  return game;
}

/** The starter with the custom combo `sticky-sap` + `thorn-flick`, equipped. */
function withCombo(game: SliceGame): { comboId: ComboId; cost: number; priority: number } {
  // Level 30, so that a level-30 wild foe makes a battle of several turns.
  const starter = mastered({ ...(game.party()[0] as Kindrel), level: 30 }, 36);
  starter.hp = 10_000;
  const m = new ShellModel({ ...emptyState(db), party: [starter] });
  const r = m.createCombo(
    starter.uid as never,
    { tier: 2, components: ['sticky-sap', 'thorn-flick'] as never, name: 'Sap Lash' },
    true,
  );
  if (!r.ok) throw new Error(r.error.text);
  game.setParty([r.value]);
  const a = move('sticky-sap');
  const b = move('thorn-flick');
  return {
    comboId: 'c2-sticky-sap-thorn-flick' as ComboId,
    cost: tierCost(a.staminaTier) + tierCost(b.staminaTier),
    priority: Math.max(a.priority, b.priority),
  };
}

const optionCtx = (p: PreparedBattle): OptionContext => ({
  data: p.data,
  rules: p.setup.rules,
  items: p.items,
  bag: {},
  itemsUsed: 0,
  comboMemory: new ComboMemory(),
  nameOf: (_u, f) => f,
});

describe('combos in battle (GDD v0.56)', () => {
  it('one action at the summed cost and the higher priority, shown in the move menu; never twice in a row', () => {
    const game = newGame();
    const c = withCombo(game);
    const p = game.prepare(wildRequest(wild('stiltsprout', 30)));
    const seen: { turn: number; cost?: number; priority?: number; reason?: string }[] = [];
    let used = 0;
    let staminaBefore = 0;
    let staminaAfter = 0;
    const result = play(p, (view: SideView, turn) => {
      const me = view.own.active[0];
      if (!me || turn > 3) return null;
      const opt = fightOptions(view, 0, optionCtx(p), NOTHING_TAKEN).find((o) => o.comboId === c.comboId);
      seen.push({
        turn,
        ...(opt?.cost !== undefined ? { cost: opt.cost } : {}),
        ...(opt?.priority !== undefined ? { priority: opt.priority } : {}),
        ...(opt?.disabledReason ? { reason: opt.disabledReason } : {}),
      });
      if (turn === 1) {
        used++;
        staminaBefore = me.kindrel.stamina;
        return { actions: [{ kind: 'combo', slot: 0, comboId: c.comboId }] } as TurnCommand;
      }
      if (turn === 2) staminaAfter = me.kindrel.stamina;
      return null;
    });
    expect(used).toBe(1);
    // Combo mastery (v2): one use against an equal-level foe earns 1 point, as a move use does.
    game.afterBattle(p, result);
    const trained = (game.party()[0] as Kindrel).combos.find((x) => x.comboId === c.comboId);
    expect(trained?.masteryPts).toBe(1);
    expect(seen[0]?.cost).toBe(c.cost);
    expect(seen[0]?.priority ?? 0).toBe(c.priority);
    expect(seen[0]?.reason).toBeUndefined();
    // The repeat rule: locked on the next turn, with the reason.
    expect(seen[1]?.reason).toBeTruthy();
    // Paid the sum once (stamina regenerates a little at the end of the turn).
    expect(staminaBefore - staminaAfter).toBeGreaterThanOrEqual(c.cost - 15);
    expect(staminaBefore - staminaAfter).toBeLessThanOrEqual(c.cost);
  });

  it('the combo cap is off by default, and when set the side may resolve only that many combos', () => {
    expect(DEFAULT_PREFS.comboCap).toBe(0);
    expect(comboCapOption(0)).toEqual({});
    expect(comboCapOption(2)).toEqual({ comboCap: 2 });
    const run = (cap: 0 | 1) => {
      const game = newGame();
      const c = withCombo(game);
      const p0 = game.prepare(wildRequest(wild('stiltsprout', 30)));
      const p = { ...p0, features: { ...p0.features, ...comboCapOption(cap) } };
      const offered: boolean[] = [];
      play(p, (view, turn) => {
        if (turn > 4) return null;
        const has = view.own.active[0]?.kindrel.combos.some((x) => x.comboId === c.comboId) ?? false;
        offered.push(has);
        return turn === 1
          ? ({ actions: [{ kind: 'combo', slot: 0, comboId: c.comboId }] } as TurnCommand)
          : null;
      });
      return offered;
    };
    expect(run(0).slice(1)).not.toContain(false);
    expect(
      run(1)
        .slice(1)
        .every((x) => x === false),
    ).toBe(true);
  });
});

describe('Coordinate (GDD v0.59)', () => {
  it('is one of the player’s Calls, costs 2 CP and works in doubles only', () => {
    // All eight (GDD §18): track CLASS added Brace, Disrupt and Recover.
    expect(PLAYER_CALLS).toEqual([
      'analyse',
      'focus',
      'rally',
      'withdraw',
      'brace',
      'disrupt',
      'recover',
      'coordinate',
    ]);
    const def = db.calls.get('coordinate' as never);
    expect(def?.cpCost).toBe(2);
    expect(def?.formats).toEqual(['doubles']);
    const game = newGame();
    const p = game.prepare(wildRequest(wild('stiltsprout', 3)));
    expect(p.setup.sides[0].callIds).toContain('coordinate');
  });
});

describe('the reactive refund (GDD v0.60)', () => {
  it('a reactive combo whose trigger never comes still acts at the end of the turn, at full price', () => {
    const c = pc('tap', 'hammer', 3, { on: 'hit' });
    const s = fSetup(
      [fk('a', { moves: ['tap', 'hammer'], combos: [c] })],
      [fk('w', { stats: { hp: 100_000 } })],
    );
    const { events } = tRun(s, [script('a', [useCombo(c)]), resting('w')]);
    expect(events.filter((e) => e.kind === 'combo')).toHaveLength(1);
    // tap (10) + hammer (25): the full price, not the reactive discount.
    expect(total(events, 'stamina', 'cost', (e) => (e as { who?: { uid?: string } }).who?.uid === 'a')).toBe(
      35,
    );
    expect(use).toBeDefined();
  });
});

describe('NPC combo kits by kit tier (KIT_UNLOCK)', () => {
  const dripseed = db.forms.get('dripseed' as FormId) as FormDef;
  const npc = mastered(kindrel('dripseed', 20), 0);

  it('below the predefined-combo tier an NPC has none', () => {
    expect(npcCombos(npc, dripseed, (KIT_UNLOCK.predefinedCombos - 1) as never, db).combos).toEqual([]);
  });

  it('kit 4 equips the basic recipes of its equipped moves; kit 6 adds a custom combo; kit 7 a conditional or signature one', () => {
    const k4 = npcCombos(npc, dripseed, KIT_UNLOCK.predefinedCombos as never, db);
    expect(k4.combos.every((c) => c.tier === 1)).toBe(true);
    for (const c of k4.combos) for (const m of c.components) expect(npc.loadout.moves).toContain(m);
    const k6 = npcCombos(npc, dripseed, KIT_UNLOCK.customCombos as never, db);
    expect(k6.combos[0]?.tier).toBe(2);
    const k7 = npcCombos(npc, dripseed, KIT_UNLOCK.signatureCombos as never, db);
    expect(k7.combos[0]).toMatchObject({ tier: 3, trigger: NPC_CONDITIONAL_TRIGGER });
    const finalForm = { ...dripseed, final: true };
    expect(npcCombos(npc, finalForm, KIT_UNLOCK.signatureCombos as never, db).combos[0]?.tier).toBe(4);
    for (const k of [k4, k6, k7]) {
      expect(k.combos.length).toBeLessThanOrEqual(LOADOUT_SLOTS.combos);
      expect(k.loadout.combos.filter(Boolean)).toEqual(k.combos.map((c) => c.comboId));
      for (const c of k.combos) {
        expect(comboPairProblem(move(c.components[0]), move(c.components[1]))).toBeNull();
        expect(c.name.length).toBeLessThanOrEqual(20);
      }
    }
    expect(npcComboName({ name: 'Sticky Sap' }, { name: 'Thorn Flick' })).toBe('Sticky Flick');
  });

  it('built teams carry them into battle: none on the eased first leg, equipped later', () => {
    const trainers = (regionPack('tidewater')?.trainers ?? []) as TrainerDef[];
    const hall = trainers.find((t) => t.role === 'hallMaster') as TrainerDef;
    const deps = { db };
    const late = buildNpcTeam(
      hall,
      { saveSeed: 5, k: 4, difficulty: 'normal', regionId: 'tidewater' } as never,
      deps,
    );
    expect(late.kitTier).toBeGreaterThanOrEqual(KIT_UNLOCK.predefinedCombos);
    const withCombos = late.kindrels.filter((k) => k.loadout.combos.some(Boolean));
    expect(withCombos.length).toBeGreaterThan(0);
    for (const k of withCombos) expect(toBattleKindrel(k, db).combos.length).toBeGreaterThan(0);
    const rival = trainers.find((t) => t.role === 'rival' && t.storyPos <= 60);
    if (rival) {
      const early = buildNpcTeam(
        rival,
        { saveSeed: 5, k: 0, difficulty: 'normal', regionId: 'tidewater' } as never,
        deps,
      );
      expect(early.kindrels.every((k) => k.combos.length === 0)).toBe(true);
    }
  });

  it('an AI side with a combo kit uses its combos in battle', () => {
    const c = pc('tap', 'hammer', 2);
    const s = fSetup(
      [fk('a', { moves: ['tap', 'hammer'], combos: [c] })],
      [fk('w', { stats: { hp: 100_000 } })],
    );
    const { events } = tRun(s, [script('a', [useCombo(c), use('tap'), useCombo(c)]), resting('w')]);
    expect(events.filter((e) => e.kind === 'combo')).toHaveLength(2);
  });
});

describe('the combo workshop is in every mending house', () => {
  it('each mending house holds the coach, whose choice opens the workshop', async () => {
    const { allRegionTriggers } = await import('../../../src/game/campaign/world');
    const triggers = allRegionTriggers() as unknown as TownTrigger[];
    const houses = new Set(
      triggers
        .filter((t) => t.role === 'healer' && String(t.areaId).endsWith('-mending-house'))
        .map((t) => t.areaId),
    );
    expect(houses.size).toBeGreaterThan(10);
    for (const area of houses) {
      const coach = triggers.find((t) => t.areaId === area && t.target === SERVICE_NPCS.coach);
      expect(coach, String(area)).toBeDefined();
      // The coach's choice: training (track ECON) or the combo workshop.
      expect(JSON.stringify(coach?.script)).toContain(`"cmd":"${COMBO_WORKSHOP_COMMAND}"`);
    }
    expect(mendingHouseId('x')).toBe('x-mending-house');
    expect(COMBO_WORKSHOP_COMMAND).toBe('slice.comboWorkshop');
  });
});

describe('combo mastery (track gap-combos v2; provisional ruling mirroring GDD v0.32)', () => {
  it('earns like a move: by the level ratio, negligible against much weaker foes', () => {
    expect(comboMasteryPoints(3, 1)).toBe(3);
    expect(comboMasteryPoints(1, 2)).toBe(MASTERY_MAX_PER_USE);
    expect(comboMasteryPoints(1, 0.5)).toBeCloseTo(0.0625, 6);
    expect(comboMasteryPoints(1, 0.5)).toBe(masteryPerUse(0.5));
  });

  it('ranks on the move table; each rank takes 4% off the cost, 20% at rank 5', () => {
    expect(MASTERY_RANK_POINTS).toEqual([8, 20, 36, 56, 80]);
    expect(comboMasteryCostMul(0)).toBe(1);
    expect(comboMasteryCostMul(7.99)).toBe(1);
    expect(comboMasteryCostMul(8)).toBeCloseTo(0.96, 10);
    expect(comboMasteryCostMul(80)).toBeCloseTo(0.8, 10);
    expect(comboMasteryCostMul(1000)).toBeCloseTo(0.8, 10);
  });

  it('a mastered combo costs less in battle, and hits the same', () => {
    const run = (masteryPts: number) => {
      const c = { ...pc('tap', 'hammer', 2), masteryPts };
      const s = fSetup(
        [fk('a', { moves: ['tap', 'hammer'], combos: [c] })],
        [fk('w', { stats: { hp: 100_000 } })],
      );
      const { events } = tRun(s, [script('a', [useCombo(c)]), resting('w')]);
      const mine = (e: unknown) => (e as { who?: { uid?: string } }).who?.uid === 'a';
      return { cost: total(events, 'stamina', 'cost', mine), dmg: total(events, 'damage', 'amount', mine) };
    };
    const fresh = run(0);
    const master = run(80);
    // tap (10) + hammer (25).
    expect(fresh.cost).toBe(35);
    expect(master.cost).toBe(Math.round(35 * 0.8));
    expect(master.dmg).toBe(fresh.dmg);
  });
});
