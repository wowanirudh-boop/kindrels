/**
 * Track FIX-GUIDANCE, items 1 and 2: the hall lobby and the master's challenge say the
 * local-capture rule with the player's count (more strongly when short-handed, with where to
 * catch), the juniors' rule the same way everywhere, and "Next:" carries a readiness line (the
 * master's main type and the recommended level, NO-GRIND's master ace).
 */
import { describe, expect, it } from 'vitest';
import type { FormId, RegionId, TypeId } from '../../../src/contracts/ids';
import type { Kindrel } from '../../../src/contracts/kindrel';
import type { HallDef } from '../../../src/contracts/trainer';
import { createKindrel } from '../../../src/engine/progression/kindrel/create';
import {
  eligibilityLine,
  goalReadiness,
  hallReadiness,
  JUNIOR_RULE,
  lobbyLines,
  lossLines,
  mainTypeOf,
  matchupLine,
  preBattleLines,
  SHORT_HANDED_ASK,
  SHORT_HANDED_LEAVE,
  SHORT_HANDED_OPTIONS,
  shortHanded,
  wakeLine,
} from '../../../src/game/campaign/hallGuidance';
import {
  catchPlaces,
  confirmShortHanded,
  gameHallReadiness,
  HALL_LOBBY_COMMAND,
  hallLobbyTriggers,
  hallTown,
  registerHallLobby,
} from '../../../src/game/campaign/hallLobby';
import { hallDef, hallWonFlag } from '../../../src/game/campaign/halls';
import { allHalls } from '../../../src/game/campaign/regions';
import { createSliceSaveSystem, SliceGame } from '../../../src/game/slice/game';
import { currentGoal, type GoalData, storyStep } from '../../../src/game/story/goal';
import { createMemoryStorage } from '../../../src/platform/storage';

const IRON = 'iron-capital' as RegionId;

function newGame(): SliceGame {
  const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 7, { now: () => 1 });
  g.flags.set({ ...g.flags.get(), 'hub-chapter-0-done': true } as never);
  return g;
}

let uid = 0;
function kin(g: SliceGame, region: RegionId, level = 30): Kindrel {
  const formId = [...g.db.forms.keys()][0] as FormId;
  return createKindrel(
    {
      uid: `k${uid++}` as Kindrel['uid'],
      formId,
      level,
      capture: {
        method: 'beam',
        regionId: region,
        areaId: 'x' as never,
        habitatId: 'x' as never,
        gameDay: 0,
        realTime: 0,
        level,
        formId,
        orbId: 'field-orb' as never,
        originalTrainer: 'p' as never,
      },
    },
    g.db,
  );
}

const metalHall = () => hallDef('iron-capital-metal') as HallDef;

describe('the hall rule, said with the count', () => {
  it('counts only party members caught in the hall region, and storage separately', () => {
    const g = newGame();
    const hall = metalHall();
    g.setParty([kin(g, IRON), kin(g, 'canopy' as RegionId), kin(g, 'fjord' as RegionId)]);
    g.setStored([kin(g, IRON), kin(g, 'canopy' as RegionId)]);
    const r = gameHallReadiness(g, hall, 'Foundry Hall');
    expect(r.eligible).toBe(1);
    expect(r.storedEligible).toBe(1);
    expect(r.teamSize).toBe(g.trainerTeam(hall.hallMasterId).size);
    expect(r.teamSize).toBeGreaterThan(1);
    expect(r.mainType).toBe('metal');
    expect(r.recommended).toBe(g.trainerTeamTop(hall.hallMasterId));
    expect(eligibilityLine(r)).toBe(
      'Only Kindrels caught in the Iron Capital may battle the master: you have 1.',
    );
  });

  it('warns more strongly when short-handed, names storage and where to catch', () => {
    const g = newGame();
    const hall = metalHall();
    g.setParty([kin(g, IRON)]);
    g.setStored([kin(g, IRON), kin(g, IRON)]);
    const r = gameHallReadiness(g, hall, 'Foundry Hall');
    expect(shortHanded(r)).toBe(true);
    const places = catchPlaces(g.db, IRON, r.mainType);
    expect(places.length).toBeGreaterThan(0);
    const lines = preBattleLines(r, places);
    expect(lines[0]).toContain('you have 1');
    expect(lines[1]).toMatch(/^Warning: the master fields \d+ and you can bring only 1\./);
    expect(lines[2]).toBe('2 caught here wait in storage: add them to your party from Menu, Storage.');
    expect(lines[3]).toContain('Catch more in the Iron Capital, ideally ones strong against Metal,');
    expect(lines[3]).toContain(`Try ${places[0]}`);
  });

  it('says no warning when the party holds enough local Kindrels', () => {
    const g = newGame();
    const hall = metalHall();
    const size = g.trainerTeam(hall.hallMasterId).size;
    g.setParty(Array.from({ length: Math.min(8, size) }, () => kin(g, IRON)));
    const r = gameHallReadiness(g, hall);
    expect(shortHanded(r)).toBe(false);
    expect(preBattleLines(r, ['Anywhere'])).toEqual([eligibilityLine(r)]);
  });

  it('suggests areas with a wild Kindrel strong against the master type, in the hall region', () => {
    const g = newGame();
    const places = catchPlaces(g.db, IRON, 'metal' as TypeId);
    expect(places.length).toBeGreaterThan(0);
    const any = catchPlaces(g.db, IRON, undefined);
    for (const p of places) expect(any).toContain(p);
  });
});

describe('the lobby', () => {
  it('has one enterArea trigger per hall, guarded by the crest', () => {
    const ts = hallLobbyTriggers();
    expect(ts).toHaveLength(allHalls().length);
    const t = ts.find((x) => x.areaId === 'foundry-hall');
    expect(t?.on).toBe('enterArea');
    expect(t?.when).toContain(`!${hallWonFlag('iron-capital-metal')}`);
    expect(t?.script[0]).toEqual({ cmd: HALL_LOBBY_COMMAND, hall: 'iron-capital-metal' });
  });

  it('says type, recommended level, the rule with the count, the warning and the juniors rule', async () => {
    const g = newGame();
    g.setParty([kin(g, IRON), kin(g, 'canopy' as RegionId)]);
    const cmds = new Map<string, (c: Record<string, unknown>) => unknown>();
    const said: string[][] = [];
    registerHallLobby({
      game: g,
      systems: { scripts: { registerCommand: (id: string, f: never) => cmds.set(id, f) } } as never,
      ui: { say: async (_s: unknown, l: readonly string[]) => void said.push([...l]) } as never,
    });
    const run = cmds.get(HALL_LOBBY_COMMAND) as (c: Record<string, unknown>) => Promise<void>;
    await run({ hall: 'iron-capital-metal' });
    const lines = said[0] ?? [];
    const ace = g.trainerTeamTop(metalHall().hallMasterId);
    expect(
      lines[0]?.startsWith(`Foundry Hall. Metal master; recommended level ${ace}. Strong against Metal: `),
    ).toBe(true);
    expect(lines[1]).toBe('Only Kindrels caught in the Iron Capital may battle the master: you have 1.');
    expect(lines.some((l) => l.startsWith('Warning:'))).toBe(true);
    expect(lines).toContain(
      `${JUNIOR_RULE} The hall steward heals your team after each win against the hall’s other trainers. In the master’s battle you may use at most 2 items.`,
    );
    // Short-handed: it says it again on the next entry; once enough, only the first entry speaks.
    await run({ hall: 'iron-capital-metal' });
    expect(said).toHaveLength(2);
    g.setParty(Array.from({ length: 8 }, () => kin(g, IRON)));
    await run({ hall: 'iron-capital-metal' });
    expect(said).toHaveLength(2);
    // A won hall says nothing.
    g.flags.set({ ...g.flags.get(), [hallWonFlag('iron-capital-electric')]: true } as never);
    await run({ hall: 'iron-capital-electric' });
    expect(said).toHaveLength(2);
  });

  it('keeps the juniors rule: their battles are ordinary trainer battles that field the whole party', () => {
    const g = newGame();
    const hall = metalHall();
    const party = [kin(g, IRON), kin(g, 'canopy' as RegionId)];
    g.setParty(party);
    const junior = hall.juniorTrainerIds[0] as string;
    expect(g.battleParty({ kind: 'trainer', trainerIds: [junior] } as never)).toHaveLength(2);
    expect(g.battleParty({ kind: 'hall', trainerIds: [hall.hallMasterId] } as never)).toHaveLength(1);
    expect(lobbyLines(gameHallReadiness(g, hall), []).some((l) => l.startsWith(JUNIOR_RULE))).toBe(true);
  });
});

describe('readiness', () => {
  it('names the main type from the hall identity, else the team commonest type', () => {
    expect(mainTypeOf({ identity: 'fire' as TypeId }, { types: [['water' as TypeId]] })).toBe('fire');
    expect(mainTypeOf({}, { types: [['water', 'ice'], ['ice'], ['rock']] as unknown as TypeId[][] })).toBe(
      'ice',
    );
  });

  it('adds a readiness line to the "Next:" hall goal', () => {
    const r = hallReadiness(
      { id: 'h' as never, regionId: IRON, identity: 'metal' as TypeId },
      { hall: 'Foundry Hall', region: 'Iron Capital' },
      { size: 5, types: [], ace: 262 },
      [],
      [],
    );
    const line = goalReadiness(r);
    expect(line).toBe(
      'Ready? Metal master; recommended level 262. Eligible: 0 of 5 (catch more in the Iron Capital).',
    );
    const data: GoalData = {
      regionName: () => 'Iron Capital',
      gateTo: () => undefined,
      areaName: (id) => (id === 'foundry-hall' ? 'Foundry Hall' : undefined),
      halls: () => [{ id: 'iron-capital-metal', areaId: 'foundry-hall', won: false }],
      hallReadiness: () => line,
      venue: () => undefined,
      objectives: () => [],
    };
    const goal = currentGoal(
      {
        flags: { 'hub-chapter-0-done': true } as never,
        world: { activeRegion: IRON, regions: {} } as never,
        hasPartner: true,
        here: IRON,
      },
      data,
    );
    expect(goal.text).toBe('Win the crest at Foundry Hall.');
    expect(goal.detail?.startsWith(line)).toBe(true);
  });
});

describe('the type warning, the leave offer and the loss words', () => {
  it('names what beats the master type and what has no effect on it', () => {
    const g = newGame();
    const ghost = allHalls().find((h) => h.identity === 'ghost') as HallDef;
    const r = gameHallReadiness(g, ghost);
    expect(r.noEffect?.length, 'some type has no effect on ghost').toBeGreaterThan(0);
    expect(matchupLine(r)).toMatch(/moves have no effect on Ghost Kindrels\./);
    expect(lobbyLines(r, [])[0]).toContain(matchupLine(r) as string);
  });

  it('offers to leave when short-handed, and goes straight on when not', async () => {
    const g = newGame();
    const hall = metalHall();
    g.setParty([kin(g, IRON)]);
    const asked: string[][] = [];
    const said: string[][] = [];
    const ui = (pick: number) => ({
      say: async (_s: unknown, l: readonly string[]) => void said.push([...l]),
      choose: async (_s: unknown, l: readonly string[], o: readonly string[]) => {
        asked.push([...l, ...o]);
        return pick;
      },
    });
    expect(await confirmShortHanded(gameHallReadiness(g, hall), ui(1) as never)).toBe(false);
    expect(asked[0]).toEqual([SHORT_HANDED_ASK, ...SHORT_HANDED_OPTIONS]);
    expect(said[0]).toEqual([SHORT_HANDED_LEAVE]);
    expect(await confirmShortHanded(gameHallReadiness(g, hall), ui(0) as never)).toBe(true);
    g.setParty(Array.from({ length: 8 }, () => kin(g, IRON)));
    expect(await confirmShortHanded(gameHallReadiness(g, hall), ui(1) as never)).toBe(true);
    expect(asked).toHaveLength(2);
  });

  it('after a loss, points to trainers for XP, names what beats the type, and the count when short', () => {
    const g = newGame();
    const hall = metalHall();
    g.setParty([kin(g, IRON)]);
    const lines = lossLines(gameHallReadiness(g, hall));
    expect(lines[0]).toContain('give far more XP than wild Kindrels');
    expect(lines[1]).toMatch(/^Strong against Metal: /);
    expect(lines[2]).toMatch(/^And catch more in the Iron Capital: only 1 of yours may battle me/);
  });
});

describe('speedrun-terrace follow-ups', () => {
  it('reminds the player to visit the hall town mending house until it is the respawn point', () => {
    const g = newGame();
    const hall = allHalls().find((h) => String(h.areaId) === 'mistcloister-hall') as HallDef;
    expect(hallTown(hall)?.id).toBe('mistcloister');
    g.world.set({ ...g.world.get(), respawn: 'barleygate-mending-house' as never });
    const r = gameHallReadiness(g, hall);
    expect(r.wakeElsewhere).toBe(hallTown(hall)?.name);
    expect(lobbyLines(r, []).at(-1)).toBe(wakeLine(r));
    g.world.set({ ...g.world.get(), respawn: 'mistcloister-mending-house' as never });
    expect(gameHallReadiness(g, hall).wakeElsewhere).toBeUndefined();
  });

  it('a story side goal reads "you are in" once the player stands there', () => {
    const objectives = [
      {
        id: 'o',
        scope: IRON,
        when: 'true',
        done: 'never-set',
        text: 'objective.x.keepers',
        at: 'old-quarter',
      },
    ];
    const d = {
      areaName: (id: string) => (id === 'old-quarter' ? 'Old Quarter' : undefined),
      objectives: () => objectives,
    } as unknown as GoalData;
    const s = { flags: {}, world: {}, hasPartner: true, here: IRON } as never;
    expect(storyStep(s, d, IRON)).toBe('head to Old Quarter.');
    expect(storyStep({ ...(s as object), areaId: 'old-quarter' } as never, d, IRON)).toBe(
      'you are in Old Quarter: talk to the people here.',
    );
  });
});
