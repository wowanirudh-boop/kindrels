/**
 * Track STORY1: the goal line, the first-partner safety net, the town shop, and the hub's
 * dialogue against the dialogue standard (planning/guides/dialogue.md).
 */
import { describe, expect, it } from 'vitest';
import { AREA as CAMPUS } from '../../../content/hub/world/campus.area';
import {
  CAMPUS_PEOPLE_TRIGGERS,
  HUB_GATE_NAMES,
  HUB_PARTNER_TIPS,
  HUB_STARTER_FLAG,
  HUB_TRIGGERS,
} from '../../../content/hub/world/scripts';
import { CHAPTER_0_SCENES } from '../../../content/story/hub/chapter0';
import { STORY_BANNED_WORDS } from '../../../content/story/tone';
import { type FormId, REGION_IDS, type RegionId } from '../../../src/contracts/ids';
import type { EventCmd } from '../../../src/contracts/story';
import type { WorldState } from '../../../src/contracts/world';
import { type EventRuntime, ScriptEngine } from '../../../src/engine/script';
import { STORY_COUNT_VAR, sayBoxes } from '../../../src/engine/story';
import { startExpedition } from '../../../src/engine/world/travel/regions';
import { initialWorldState } from '../../../src/engine/world/travel/worldState';
import { DESK_ONE_WAY_LINES, deskOptions, regionsSuiting } from '../../../src/game/campaign/desk';
import { runShop, shopLines } from '../../../src/game/campaign/shop';
import { createSliceSaveSystem, SliceGame, STARTER_FLAG, STARTER_FORMS } from '../../../src/game/slice/game';
import {
  ENSURE_PARTNER_COMMAND,
  ENSURE_PARTNER_LINES,
  registerSliceStory,
  STARTER_PROMPT,
  sliceStoryTriggers,
} from '../../../src/game/slice/story';
import { PRACTICE_LEVEL, practiceEncounter } from '../../../src/game/slice/tutorial';
import { currentGoal, type GoalData, type GoalState, pointer } from '../../../src/game/story/goal';
import { createMemoryStorage } from '../../../src/platform/storage';

// ---- The goal line ------------------------------------------------------------------------

const DATA: GoalData = {
  regionName: (id) => `Region ${id}`,
  gateTo: (id) => HUB_GATE_NAMES[id],
  areaName: (id) => ({ 'a-hall': 'A Hall', 'b-hall': 'B Hall', venue: 'The Venue', town: 'Town' })[id],
  halls: (_id, flags) => [
    { id: 'a', areaId: 'a-hall', won: flags['hall-a-won' as never] === true },
    { id: 'b', areaId: 'b-hall', won: flags['hall-b-won' as never] === true },
  ],
  venue: () => 'venue',
  objectives: (id) => [
    {
      id: 'o1',
      scope: id,
      when: 'true',
      done: 'story-o1',
      text: `objective.${id}.arrive`,
      at: 'town' as never,
    },
  ],
};

const world0 = (): WorldState => initialWorldState({ areaId: 'campus', x: 17, y: 16, facing: 'up' } as never);

function state(o: Partial<GoalState> = {}): GoalState {
  return {
    flags: { 'hub-chapter-0-done': true } as never,
    world: world0(),
    hasPartner: false,
    here: 'hub',
    ...o,
  };
}

describe('the goal line', () => {
  it('follows the spine from the intro to the next trip', () => {
    expect(currentGoal(state({ flags: {} }), DATA).key).toBe('intro');
    const first = currentGoal(state(), DATA);
    expect(first.text).toBe('Book your first trip at the travel desk.');
    expect(first.detail).toContain('partner');

    const booked = startExpedition(world0(), 'canopy' as RegionId);
    expect(currentGoal(state({ world: booked }), DATA).text).toBe(
      'Go through the Canopy gate to the Region canopy.',
    );
    expect(currentGoal(state({ world: booked, here: 'canopy' }), DATA).key).toBe('partner-canopy');

    const inRegion = { world: booked, here: 'canopy' as const, hasPartner: true };
    const hall = currentGoal(state(inRegion), DATA);
    expect(hall.text).toBe('Win the crest at A Hall.');
    expect(hall.detail).toBe('Side goal (story): arrive in Town.');

    const flags = { 'hub-chapter-0-done': true, 'story-o1': true, 'hall-a-won': true } as never;
    expect(currentGoal(state({ ...inRegion, flags }), DATA).detail).toBe(
      "Crests: 1 of 2. Halls are taken in order; a hall's master gives its crest, its other trainers are optional.",
    );
    const allHalls = { ...(flags as object), 'hall-b-won': true } as never;
    expect(currentGoal(state({ ...inRegion, flags: allHalls }), DATA).text).toBe(
      'Enter the Region canopy championship at The Venue.',
    );
    const champ = { ...(allHalls as object), 'canopy-championship-complete': true } as never;
    expect(currentGoal(state({ ...inRegion, flags: champ }), DATA).key).toBe('return-canopy');
  });

  it('sends a player with a partner to the practice catch, then to the desk', () => {
    const flags0 = {} as never;
    const practice = currentGoal(state({ flags: flags0, hasPartner: true }), DATA);
    expect(practice.key).toBe('practice');
    expect(practice.text).toContain('Theo');
    const first = currentGoal(state({ hasPartner: true }), DATA);
    expect(first.key).toBe('first-trip');
    expect(first.detail).toContain('top of the plaza');
  });

  it('points the way on campus, and stops pointing in another area', () => {
    const data: GoalData = {
      ...DATA,
      spot: () => ({ areaId: 'campus', x: 21, y: 8 }),
      gateSpot: () => ({ areaId: 'campus', x: 35, y: 11 }),
    };
    const g = currentGoal(state({ hasPartner: true }), data);
    expect(g.target).toEqual({ areaId: 'campus', x: 21, y: 8 });
    expect(pointer({ areaId: 'campus', x: 17, y: 16 }, { areaId: 'campus', x: 21, y: 8 })).toBe(
      '↗ 12 steps north-east',
    );
    expect(pointer({ areaId: 'campus', x: 21, y: 16 }, { areaId: 'campus', x: 21, y: 8 })).toBe(
      '↑ 8 steps north',
    );
    expect(pointer({ areaId: 'campus', x: 30, y: 12 }, { areaId: 'campus', x: 35, y: 11 })).toBe(
      '→ 6 steps east',
    );
    expect(pointer({ areaId: 'campus', x: 21, y: 9 }, { areaId: 'campus', x: 21, y: 8 })).toBe('Right here');
    expect(pointer({ areaId: 'cradlewater', x: 1, y: 1 }, { areaId: 'campus', x: 21, y: 8 })).toBeNull();
    const booked = startExpedition(world0(), 'tidewater' as RegionId);
    expect(currentGoal(state({ world: booked, hasPartner: true }), data).target?.x).toBe(35);
  });

  it('every goal is one short sentence', () => {
    const texts = [
      currentGoal(state({ flags: {} }), DATA),
      currentGoal(state(), DATA),
      currentGoal(state({ world: startExpedition(world0(), 'tidewater' as RegionId) }), DATA),
    ];
    for (const g of texts) expect(g.text.length, g.text).toBeLessThanOrEqual(70);
  });
});

// ---- The first-partner safety net ----------------------------------------------------------

interface Log {
  said: string[];
  prompts: string[];
}

function runtime(log: Log): EventRuntime {
  const none = async () => {};
  return {
    say: async (speaker, lines) => void log.said.push(`${speaker ?? ''}: ${lines.join(' ')}`),
    choose: async (_s, lines, options) => {
      log.prompts.push(lines.join(' '));
      return Math.max(0, options.length - 1);
    },
    battle: async () => 'won',
    wildBattle: async () => 'won',
    give: () => {},
    take: () => true,
    moveActor: none,
    face: () => {},
    camera: none,
    fade: none,
    wait: none,
    emote: none,
    music: () => {},
    sfx: () => {},
    warp: none,
    setRespawn: () => {},
    heal: none,
    shop: none,
    cutscene: none,
  };
}

function newGame(): SliceGame {
  const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 11, {
    now: () => 1_700_000_000_000,
  });
  g.flags.set({ ...g.flags.get(), 'hub-chapter-0-done': true } as never);
  return g;
}

function engineFor(g: SliceGame, log: Log): ScriptEngine {
  const scripts = new ScriptEngine({
    runtime: runtime(log),
    flags: g.flags.get(),
    quests: {},
    triggers: sliceStoryTriggers() as never,
  });
  registerSliceStory(scripts, g);
  return scripts;
}

describe('the first-partner safety net', () => {
  it('offers the partner in any region’s first area, caught in that region', async () => {
    const g = newGame();
    g.world.set(startExpedition(g.world.get(), 'canopy' as RegionId));
    const log: Log = { said: [], prompts: [] };
    const scripts = engineFor(g, log);
    expect(await scripts.run([{ cmd: ENSURE_PARTNER_COMMAND }], { region: 'canopy' })).toBe('done');
    expect(log.said[0]).toContain(ENSURE_PARTNER_LINES[0]);
    expect(log.prompts).toEqual([STARTER_PROMPT]);
    expect(g.party()).toHaveLength(1);
    expect(g.party()[0]?.formId).toBe(STARTER_FORMS[STARTER_FORMS.length - 1] as FormId);
    // Owner question m1: the starter counts as caught in the first region entered.
    expect(g.party()[0]?.capture.regionId).toBe('canopy');
    expect(g.flags.get()[STARTER_FLAG as never]).toBe(true);
    // A second run does nothing.
    await scripts.run([{ cmd: ENSURE_PARTNER_COMMAND }], { region: 'canopy' });
    expect(log.prompts).toHaveLength(1);
  });

  it('stays silent after a region’s own offer (scripts run in order)', async () => {
    const g = newGame();
    g.world.set(startExpedition(g.world.get(), 'tidewater' as RegionId));
    const log: Log = { said: [], prompts: [] };
    const scripts = engineFor(g, log);
    // Tidewater's own arrival (and its offer) plays in its gate village, Cradlewater (ENTRY-tidewater).
    scripts.enterArea('cradlewater');
    void scripts.run([{ cmd: ENSURE_PARTNER_COMMAND }], { region: 'tidewater' });
    await scripts.idle();
    expect(log.prompts.filter((p) => p === STARTER_PROMPT)).toHaveLength(1);
    expect(log.said.some((l) => l.includes(ENSURE_PARTNER_LINES[0]))).toBe(false);
    expect(g.party()[0]?.capture.regionId).toBe('tidewater');
  });
});

// ---- The practice catch -------------------------------------------------------------------

describe('first trips and partners', () => {
  it('suggests a standard region for every first partner, and says it in the intro', () => {
    for (const f of STARTER_FORMS) {
      expect(regionsSuiting(f).length, f).toBeGreaterThan(0);
      expect(HUB_PARTNER_TIPS[f], f).toBeDefined();
    }
  });

  it('labels each desk option with its flavour, its levels and whether it suits the partner', () => {
    const opts = deskOptions(world0(), { formId: 'brimbub', name: 'Brimbub' });
    const canopy = opts.find((o) => o.action.kind === 'book' && o.action.region === 'canopy');
    expect(canopy?.label).toContain('forest ruins');
    expect(canopy?.label).toContain('★ suits Brimbub');
    const tide = opts.find((o) => o.action.kind === 'book' && o.action.region === 'tidewater');
    expect(tide?.label).not.toContain('★');
  });
});

describe('the practice catch', () => {
  it('meets an easy level-2 Kindrel the catalog has', () => {
    const enc = practiceEncounter(newGame());
    expect(enc).not.toBeNull();
    expect(enc?.level).toBe(PRACTICE_LEVEL);
    expect(enc?.level).toBeLessThan(5);
  });

  it('settles the first region once, for every Kindrel met on campus', () => {
    const g = newGame();
    g.chooseStarter(STARTER_FORMS[0] as FormId);
    g.settleFirstRegion('canopy' as RegionId);
    expect(g.party()[0]?.capture.regionId).toBe('canopy');
    g.settleFirstRegion('fjord' as RegionId);
    expect(g.party()[0]?.capture.regionId).toBe('canopy');
  });
});

// ---- The town shop -------------------------------------------------------------------------

describe('the town shop', () => {
  it('sells the tier-1 stock at k = 0 and takes marks for it', async () => {
    const g = newGame();
    const lines = shopLines(g);
    const orb = lines.find((l) => l.id === 'field-orb');
    expect(orb?.price).toBeGreaterThan(0);
    const marks = g.marks();
    const before = g.items()['field-orb' as never] ?? 0;
    // Pick the orb, then "5", then "Done" (after "Sell finds").
    const picks = [lines.indexOf(orb as never), 1, lines.length + 1];
    const said: string[] = [];
    const asked: string[] = [];
    const toasts: string[] = [];
    await runShop(g, {
      say: async (_s, l) => void said.push(l.join(' ')),
      choose: async (_s, l) => {
        asked.push(l.join(' '));
        return picks.shift() ?? 0;
      },
      toast: (text) => void toasts.push(text),
    });
    expect(g.marks()).toBe(marks - 5 * (orb?.price ?? 0));
    expect(g.items()['field-orb' as never]).toBe(before + 5);
    // FIX3b: no box of its own; a notice, and the list comes back saying so with the new balance.
    expect(toasts).toEqual(['You bought 5 Field Orbs.']);
    expect(said).not.toContain('You bought 5 Field Orbs.');
    expect(asked[2]).toBe(`You bought 5 Field Orbs. You have ${g.marks()} marks. What would you like?`);
  });
});

// ---- Hub dialogue and data -----------------------------------------------------------------

/** Every `say` box in a script, with `choose` prompts as boxes too. */
function boxes(script: readonly EventCmd[]): string[][] {
  const out: string[][] = [];
  const visit = (l: readonly EventCmd[]) => {
    for (const c of l) {
      if ((c.cmd === 'say' || c.cmd === 'choose') && Array.isArray(c.lines) && c.lines.length)
        out.push(c.lines as string[]);
      for (const k of ['then', 'else', 'win', 'lose'] as const)
        if (Array.isArray(c[k])) visit(c[k] as EventCmd[]);
      if (Array.isArray(c.branches)) for (const b of c.branches as EventCmd[][]) visit(b);
    }
  };
  visit(script);
  return out;
}

describe('hub dialogue and data (the dialogue standard)', () => {
  it('names the game’s flags as the game does', () => {
    expect(HUB_STARTER_FLAG).toBe(STARTER_FLAG);
    expect(STORY_COUNT_VAR).toBe('story-count');
  });

  it('names a campus gate for every region, as its sign does', () => {
    for (const id of REGION_IDS) {
      const gate = CAMPUS.gates?.find((x) => x.leadsTo === id);
      expect(gate, id).toBeDefined();
      expect(gate?.closedText, id).toContain(`The ${HUB_GATE_NAMES[id]} opens`);
      // The gate's sign names the same gate (the playtest found two "south-west" gates).
      const sign = (CAMPUS.objects ?? []).find(
        (o) => o.kind === 'sign' && 'text' in o && String(o.text).startsWith(`${HUB_GATE_NAMES[id]}:`),
      );
      expect(sign, id).toBeDefined();
    }
  });

  it('gives every campus person a script, and every script a person', () => {
    const npcs = new Set((CAMPUS.objects ?? []).filter((o) => o.kind === 'npc').map((o) => o.id));
    for (const t of CAMPUS_PEOPLE_TRIGGERS) expect(npcs.has(t.target), t.target).toBe(true);
    const talkers = new Set(HUB_TRIGGERS.map((t) => t.target));
    for (const id of npcs) if (id.startsWith('campus-')) expect(talkers.has(id), id).toBe(true);
  });

  it('keeps hub and intro boxes short: at most two lines of at most 90 characters', () => {
    const all = [
      ...HUB_TRIGGERS.flatMap((t) => boxes(t.script)),
      ...CHAPTER_0_SCENES.flatMap((s) => sayBoxes(s.script).map((b) => b.lines)),
      ...DESK_ONE_WAY_LINES.map((l) => [l]),
      ...ENSURE_PARTNER_LINES.map((l) => [l]),
    ];
    expect(all.length).toBeGreaterThan(20);
    for (const b of all) {
      expect(b.length, b.join(' / ')).toBeLessThanOrEqual(2);
      for (const l of b) expect(l.length, l).toBeLessThanOrEqual(90);
    }
  });

  it('keeps tutorial words out of characters’ mouths', () => {
    for (const t of HUB_TRIGGERS)
      for (const b of boxes(t.script)) {
        const text = b.join(' ').toLowerCase();
        for (const w of STORY_BANNED_WORDS) expect(text, t.id).not.toMatch(new RegExp(`\\b${w}\\b`));
      }
  });
});
