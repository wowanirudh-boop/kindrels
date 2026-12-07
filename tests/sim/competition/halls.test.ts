/** Halls and faction doctrines (TC8; owner answer M4a: hall counts from region data). */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import type { BattleData } from '../../../src/contracts/battle';
import type { ContentDb } from '../../../src/contracts/content';
import {
  ADVANCED_REGION_IDS,
  type AreaId,
  type CrestId,
  familyId,
  type HallId,
  hallId,
  type KindrelUid,
  type RegionId,
  STANDARD_REGION_IDS,
  trainerId,
} from '../../../src/contracts/ids';
import type { Kindrel } from '../../../src/contracts/kindrel';
import type { HallDef } from '../../../src/contracts/trainer';
import type { RegionDef } from '../../../src/contracts/world';
import { createAiAgent } from '../../../src/engine/ai';
import { simulateBattle } from '../../../src/engine/battle/core';
import { presetIdFor } from '../../../src/engine/battle/features';
import { createBattleSettledHub, entrantTrainerDef, trainerOutcome } from '../../../src/engine/competition';
import {
  checkHallParty,
  doctrineCtx,
  expectedHallCount,
  HALL_COUNTS,
  HallPartyError,
  hallBattleRequest,
  hallDoor,
  isHallEligible,
  nextHall,
  regionHallsComplete,
  validateRegionHalls,
} from '../../../src/engine/halls';
import { evolve } from '../../../src/engine/progression/evolution';
import { createKindrel, toBattleKindrel } from '../../../src/engine/progression/kindrel';
import { F, lifecycleDb, testCapture } from '../../../src/engine/progression/kindrel/lifecycle.fixture';
import { createRng } from '../../../src/engine/rng';
import { aiTierFor } from '../../../src/engine/scaling';
import { buildNpcTeam } from '../../../src/engine/trainers';
import { buildBattleSetup } from '../../../src/game/battle/launcher';
import { fixtureDb, member, trainer } from '../trainers/fixture';
import { roster } from './fixtures';

function region(
  id: RegionId,
  tier: 'standard' | 'advanced',
  order: 1 | 2 | 3 | undefined,
  halls: number,
): RegionDef {
  return {
    id,
    tier,
    ...(order !== undefined ? { order } : {}),
    name: id,
    signature: 'coast' as never,
    climateMap: {} as never,
    hubArea: 'hub' as AreaId,
    venueArea: 'venue' as AreaId,
    hallIds: Array.from({ length: halls }, (_, i) => hallId(`${id}-hall-${i + 1}`)),
    travelItems: [],
  };
}

const kindrel = (uid: string, regionId: RegionId, method: Kindrel['capture']['method'] = 'beam') =>
  ({ uid: uid as KindrelUid, capture: { method, regionId } }) as unknown as Kindrel;

describe('hall counts come from region data (M4a)', () => {
  it('expects 6 per standard region and 5, 7, 5 in the advanced ones: 47 in all', () => {
    const regions = [
      ...STANDARD_REGION_IDS.map((id) => region(id, 'standard', undefined, 6)),
      ...ADVANCED_REGION_IDS.map((id, i) =>
        region(id, 'advanced', (i + 1) as 1 | 2 | 3, HALL_COUNTS.advanced[i] ?? 0),
      ),
    ];
    expect(regions.map((r) => expectedHallCount(r))).toEqual([6, 6, 6, 6, 6, 5, 7, 5]);
    expect(regions.reduce((n, r) => n + (expectedHallCount(r) ?? 0), 0)).toBe(47);
    for (const r of regions) expect(validateRegionHalls(r, new Map())).toEqual([]);
  });

  it('flags a region whose data lists the wrong number of halls', () => {
    const r = region('canopy', 'standard', undefined, 8);
    expect(validateRegionHalls(r, new Map()).map((i) => i.code)).toEqual(['hallCount']);
  });

  it('walks whatever halls the data lists: 5, 6 or 7', () => {
    for (const n of [5, 6, 7]) {
      const r = region('fjord', 'standard', undefined, n);
      const crests: HallId[] = [];
      while (!regionHallsComplete(r, crests)) crests.push(nextHall(r, crests) as HallId);
      expect(crests).toHaveLength(n);
    }
    expect(regionHallsComplete(region('fjord', 'standard', undefined, 0), [])).toBe(false);
  });

  it('checks each hall against its region, its master and the leader team size', () => {
    const r = region('tidewater', 'standard', undefined, 6);
    const master = trainer('route', [member('fx-solo')], { id: trainerId('fx-master') });
    const hall: HallDef = {
      id: r.hallIds[0] as HallId,
      regionId: 'terrace',
      areaId: 'a' as AreaId,
      relLevel: [300, 300],
      storyPos: 200,
      philosophy: 'p',
      format: 'doubles',
      leaderTeamSize: 9,
      hallMasterId: master.id,
      juniorTrainerIds: [],
      crestId: 'c' as CrestId,
      teaches: 't',
    };
    const codes = validateRegionHalls(r, new Map([[hall.id, hall]]), new Map([[master.id, master]])).map(
      (i) => i.code,
    );
    expect(codes.sort()).toEqual(['format', 'hallRegion', 'leaderTeamSize', 'masterRole']);
    expect(hallBattleRequest(hall, { weather: 'clear' })).toMatchObject({
      kind: 'hall',
      format: 'doubles',
      trainerIds: [master.id],
      rulesPreset: presetIdFor('hall'),
    });
  });
});

describe('hall eligibility and the hall door (TC8)', () => {
  it('admits Kindrels caught or given in the region; the starter belongs to the first region', () => {
    expect(isHallEligible(kindrel('a', 'tidewater'), 'tidewater')).toBe(true);
    expect(isHallEligible(kindrel('b', 'terrace'), 'tidewater')).toBe(false);
    expect(isHallEligible(kindrel('gift', 'terrace', 'gift'), 'terrace')).toBe(true);
    expect(isHallEligible(kindrel('gift', 'terrace', 'gift'), 'tidewater')).toBe(false);
    expect(isHallEligible(kindrel('starter', 'tidewater', 'starter'), 'tidewater')).toBe(true);
    expect(isHallEligible(kindrel('starter', 'tidewater', 'starter'), 'fjord')).toBe(false);
  });

  it('keeps eligibility through evolution, for gifts and the starter too', () => {
    const db = lifecycleDb();
    for (const [method, regionId] of [
      ['gift', 'terrace'],
      ['starter', 'tidewater'],
      ['beam', 'fjord'],
    ] as const) {
      const k = createKindrel(
        {
          uid: 'k00000000000001' as KindrelUid,
          formId: F.seed,
          level: 20,
          capture: { ...testCapture(F.seed, 20), method, regionId },
        },
        db,
      );
      const evolved = evolve(
        { ...k, ep: 100 },
        F.sprig,
        db,
        { inventory: {} },
        { regionId: 'canopy', gameDay: 9 },
      );
      expect(evolved.kindrel.formId).toBe(F.sprig);
      expect(isHallEligible(evolved.kindrel, regionId)).toBe(true);
      expect(isHallEligible(evolved.kindrel, 'canopy')).toBe(false);
    }
  });

  it('builds the door roster: party then storage, ineligible greyed out with the reason', () => {
    const party = [
      kindrel('p1', 'tidewater'),
      kindrel('p2', 'terrace'),
      kindrel('p3', 'tidewater', 'starter'),
    ];
    const storage = Array.from({ length: 9 }, (_, i) =>
      kindrel(`s${i}`, i % 3 === 0 ? 'fjord' : 'tidewater'),
    );
    const door = hallDoor({ id: hallId('tidewater-hall-1'), regionId: 'tidewater' }, party, storage);
    expect(door.entries).toHaveLength(12);
    expect(door.entries[1]).toMatchObject({
      uid: 'p2',
      from: 'party',
      eligible: false,
      reason: 'otherRegion',
      captureRegion: 'terrace',
    });
    expect(door.suggested).toEqual(['p1', 'p3', 's1', 's2', 's4', 's5', 's7', 's8']);
    expect(() => checkHallParty(door, door.suggested)).not.toThrow();
    expect(() => checkHallParty(door, ['p2' as KindrelUid])).toThrow(HallPartyError);
    expect(() => checkHallParty(door, [])).toThrow(HallPartyError);
    expect(() => checkHallParty(door, ['p1', 'p1'] as KindrelUid[])).toThrow(HallPartyError);
    expect(() => checkHallParty(door, ['zz' as KindrelUid])).toThrow(HallPartyError);
  });
});

describe('faction doctrines (TC8)', () => {
  it('applies the doctrine stage bias to team building', () => {
    const db = fixtureDb();
    const t = trainer('factionAdmin', [member('fx-tri')], { storyPos: 0 });
    const ctx = { k: 0, difficulty: 'normal' as const, saveSeed: 3 };
    const plain = buildNpcTeam(t, ctx, { db }).kindrels[0]?.formId;
    const biased = buildNpcTeam(t, doctrineCtx(ctx, { stageBias: 1, preferredFormats: ['singles'] }), { db })
      .kindrels[0]?.formId;
    expect(plain).toBe('tri-1');
    expect(biased).toBe('tri-2');
    expect(() => doctrineCtx(ctx, { stageBias: 2, preferredFormats: [] })).toThrow(RangeError);
  });
});

describe('settling battles for the economy (M6)', () => {
  it('a hub delivers one outcome per settled battle to each subscriber', () => {
    const hub = createBattleSettledHub();
    const got: unknown[] = [];
    const off = hub.onBattleSettled((o) => got.push(o));
    const t = trainer('hallMaster', [member('fx-solo')]);
    hub.settle(trainerOutcome(t, false, 'hall'));
    off();
    hub.settle(trainerOutcome(t, true, 'hall'));
    expect(got).toEqual([
      {
        trainerId: t.id,
        role: 'hallMaster',
        won: false,
        prizeKey: `trainer:${t.id}`,
        regionId: 'tidewater',
        kind: 'hall',
      },
    ]);
  });
});

describe('a championship battle through the launcher and the AI tiers', () => {
  it('builds an entrant team with T10 and plays it headless at the tier T10 gives', () => {
    const db = { ...CONTENT, ...fixtureDb(), items: CONTENT.items } as ContentDb;
    const data: BattleData = {
      moves: db.moves,
      combos: db.combos,
      calls: db.calls,
      typeChart: db.typeChart,
      items: db.items,
    };
    const fx = ['fx-tri', 'fx-duo', 'fx-solo', 'fx-fork', 'fx-stone', 'fx-wisp'];
    const spec = roster(2).find((e) => e.tier === 'S' && e.source === 'generated');
    expect(spec).toBeDefined();
    if (!spec) return;
    // The fixture world has seven families; give the entrant six of them.
    const e = { ...spec, team: { members: fx.map((f) => ({ familyId: familyId(f) })) } };
    const def = entrantTrainerDef(e, 'tidewater');
    const ctx = { k: 1, band: bandFor(1), difficulty: 'normal' as const, saveSeed: 2 };
    const team = buildNpcTeam(def, ctx, { db });
    expect(team.aiTier).toBe(aiTierFor('entrantS', 1, 'normal'));
    expect(team.kindrels[0]?.level).toBe(levelAt(bandFor(1), e.relPos));
    const player = buildNpcTeam(trainer('route', [member('fx-drake'), member('fx-duo')]), ctx, { db });
    const setup = buildBattleSetup(
      {
        kind: 'championship',
        format: 'singles',
        trainerIds: [def.id],
        rulesPreset: presetIdFor('championship'),
        environment: { weather: 'clear' },
      },
      {
        seed: 7,
        player: { roster: player.kindrels.map((k) => toBattleKindrel(k, db)), callIds: [] },
        trainerSide: () => ({
          trainerId: def.id,
          roster: team.kindrels.map((k) => toBattleKindrel(k, db)),
          controllers: [`npc:${def.id}`],
          callIds: team.callIds,
          items: team.items,
        }),
        wildSide: () => {
          throw new Error('no wild side');
        },
      },
    );
    expect(setup.rules.canRun).toBe(false);
    const agents = [
      createAiAgent('player', { tier: 1, data, seed: 1 }),
      createAiAgent(`npc:${def.id}`, { tier: team.aiTier, data, seed: 2 }),
    ] as const;
    const { result } = simulateBattle(setup, agents, data, { createRng });
    expect(['draw', 0, 1]).toContain(result.winner);
    expect(result.kind).toBe('championship');
  }, 60_000);
});
