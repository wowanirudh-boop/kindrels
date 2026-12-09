/**
 * Town quests and route beats (track TOWNLIFE-CORE, owner direction v0.69) against the script
 * engine: a quest chain with every step kind runs in order, the goal line follows its stages,
 * a roadblock steps the player back until its flag holds, a route beat plays once, the game's
 * "show a Kindrel" matcher, and the region loader picks up `*_BEATS`.
 */
import { describe, expect, it } from 'vitest';
import { questChain, roadblock, routeBeat, SHOW_KINDREL_COMMAND } from '../../../content/_lib/quests';
import type { FlagId, QuestId } from '../../../src/contracts/ids';
import type { FlagState } from '../../../src/contracts/world';
import { type EventRuntime, type QuestDef, ScriptEngine, type TriggerDef } from '../../../src/engine/script';
import { partyShows } from '../../../src/game/campaign/townlife';
import {
  FOLLOW_COMMAND,
  STAGE_ENTER_COMMAND,
  STAGE_LEAVE_COMMAND,
  UNFOLLOW_COMMAND,
} from '../../../src/game/world/systems/WorldSystems';

function harness(
  triggers: readonly unknown[],
  quests: readonly unknown[] = [],
  party: string[] = [],
  outcomes: { battle?: string[]; wild?: string[] } = {},
) {
  const log: string[] = [];
  const items = new Map<string, number>();
  const flags: FlagState = {};
  const progress: Record<string, number> = {};
  const target: Partial<EventRuntime> = {
    say: async (speaker, lines) => void log.push(`${speaker ?? ''}: ${lines.join(' ')}`),
    give: (id, n) => void items.set(id, (items.get(id) ?? 0) + n),
    take: (id, n) => {
      const have = items.get(id) ?? 0;
      if (have < n) return false;
      items.set(id, have - n);
      return true;
    },
    moveActor: async (actor, path) => void log.push(`walk ${actor} ${path.join(' ')}`),
    battle: async (b) => {
      log.push(`battle ${b.trainerId}`);
      return (outcomes.battle?.shift() ?? 'won') as never;
    },
    wildBattle: async (w) => {
      log.push(`wild ${w.formId}`);
      return (outcomes.wild?.shift() ?? 'caught') as never;
    },
  };
  const runtime = new Proxy(target, {
    get: (t, k) => (t as Record<string, unknown>)[k as string] ?? (async () => undefined),
  }) as EventRuntime;
  const e = new ScriptEngine({
    runtime,
    flags,
    quests: progress as never,
    questDefs: quests as QuestDef[],
    triggers: triggers as TriggerDef[],
  });
  e.registerCommand(STAGE_ENTER_COMMAND, (c) => void log.push(`enter ${String(c.actor)}`));
  e.registerCommand(STAGE_LEAVE_COMMAND, (c) => void log.push(`leave ${String(c.actor)}`));
  e.registerCommand(FOLLOW_COMMAND, (c) => void log.push(`follow ${String(c.actor)}`));
  e.registerCommand(UNFOLLOW_COMMAND, () => void log.push('unfollow'));
  e.registerCommand(SHOW_KINDREL_COMMAND, (c) => {
    const m = c.match as { type?: string };
    e.setFlag(String(c.flag) as FlagId, party.includes(m.type ?? ''));
  });
  const run = async (fire: () => void) => {
    log.length = 0;
    fire();
    await e.idle();
    return [...log];
  };
  return {
    e,
    items,
    flags,
    progress,
    party,
    talk: (area: string, npc: string) => run(() => e.interact(area, npc)),
    walk: (area: string, x: number, y: number) => run(() => e.enterTile(area, x, y)),
    enter: (area: string) => run(() => e.enterArea(area)),
  };
}

const CHAIN = questChain('tidewater', {
  id: 'torn-nets',
  title: 'The torn nets',
  story: 'Something tears Stiltmoor’s nets at night.',
  giver: { area: 'stiltmoor', npc: 'net-mender', speaker: 'Net mender' },
  ask: [['Our nets tear every night.']],
  carry: { item: 'net-twine' },
  reminder: [['Any news?']],
  steps: [
    {
      kind: 'talk',
      area: 'glasswater-flats',
      npc: 'night-fisher',
      speaker: 'Night fisher',
      otherwise: [['Fine night.']],
      lines: [['Claws, I would say.']],
      label: 'Ask the night fisher.',
    },
    { kind: 'find', area: 'glasswater-flats', x: 5, y: 6, item: 'torn-mesh', label: 'Find the torn mesh.' },
    {
      kind: 'deliver',
      area: 'glasswater-flats',
      npc: 'night-fisher',
      speaker: 'Night fisher',
      item: 'net-twine',
      lines: [['Twine! I will patch the gap.']],
      label: 'Give the fisher the twine.',
    },
    {
      kind: 'show',
      area: 'stiltmoor',
      npc: 'net-mender',
      speaker: 'Net mender',
      match: { type: 'water' },
      ask: [['Show me a Water type.']],
      notYet: [['No Water type with you.']],
      lines: [['So that is the culprit.']],
      label: 'Show the mender a Water type.',
    },
    {
      kind: 'escort',
      area: 'glasswater-flats',
      rect: [10, 2, 2, 2],
      actor: 'net-mender-helper',
      speaker: 'Helper',
      lines: [['Here is the gap.']],
      label: 'Walk the helper to the gap.',
    },
    { kind: 'flag', flag: 'tidewater-guild-met', label: 'Meet the guild.' },
  ],
  returnLabel: 'Tell the mender.',
  thanks: [['Thank you!']],
  reward: { item: 'keen-orb', qty: 2 },
  after: [['The nets hold.']],
});

describe('a quest chain', () => {
  it('describes itself for the quest log: title, story, giver and one stage per step plus the return', () => {
    expect(CHAIN.quest.id).toBe('tidewater-torn-nets');
    expect(CHAIN.quest.giver.speaker).toBe('Net mender');
    expect(CHAIN.quest.story).toMatch(/nets/);
    expect(CHAIN.quest.stages.map((s) => s.label)).toEqual([
      'Ask the night fisher.',
      'Find the torn mesh.',
      'Give the fisher the twine.',
      'Show the mender a Water type.',
      'Walk the helper to the gap.',
      'Meet the guild.',
      'Tell the mender.',
    ]);
    expect(CHAIN.pickupsIn('glasswater-flats')).toHaveLength(1);
    expect(CHAIN.beats).toHaveLength(1);
    // One trigger per person: the mender (giver and show step) and the fisher (talk and deliver).
    expect(CHAIN.triggers.map((t) => t.id).sort()).toEqual([
      'glasswater-flats-night-fisher',
      'stiltmoor-net-mender',
    ]);
  });

  it('runs its steps in order and pays out once', async () => {
    const h = harness([...CHAIN.triggers, ...CHAIN.beats], [CHAIN.quest]);
    const q = 'tidewater-torn-nets' as QuestId;
    // Before the ask, the fisher has nothing to do with it; the escort place is quiet.
    expect(await h.talk('glasswater-flats', 'night-fisher')).toEqual(['Night fisher: Fine night.']);
    expect(await h.walk('glasswater-flats', 10, 2)).toEqual([]);

    expect(await h.talk('stiltmoor', 'net-mender')).toEqual(['Net mender: Our nets tear every night.']);
    expect(h.items.get('net-twine')).toBe(1);
    expect(h.progress[q]).toBe(0);
    expect(await h.talk('stiltmoor', 'net-mender')).toEqual(['Net mender: Any news?']);

    expect(await h.talk('glasswater-flats', 'night-fisher')).toEqual(['Night fisher: Claws, I would say.']);
    expect(h.progress[q]).toBe(1);
    // The find: the game sets the pickup's taken flag.
    const pick = CHAIN.pickupsIn('glasswater-flats')[0];
    expect(pick?.when).toBeDefined();
    h.e.setFlag(`item-glasswater-flats-${pick?.id}-taken` as FlagId, true);
    await h.e.idle();
    expect(h.progress[q]).toBe(2);

    expect(await h.talk('glasswater-flats', 'night-fisher')).toEqual([
      'Night fisher: Twine! I will patch the gap.',
    ]);
    expect(h.items.get('net-twine')).toBe(0);

    expect(await h.talk('stiltmoor', 'net-mender')).toEqual([
      'Net mender: Show me a Water type.',
      'Net mender: No Water type with you.',
    ]);
    h.party.push('water');
    expect(await h.talk('stiltmoor', 'net-mender')).toEqual([
      'Net mender: Show me a Water type.',
      'Net mender: So that is the culprit.',
    ]);
    expect(h.progress[q]).toBe(4);

    expect(await h.walk('glasswater-flats', 11, 3)).toEqual([
      'unfollow',
      'enter net-mender-helper',
      'Helper: Here is the gap.',
      'leave net-mender-helper',
    ]);
    expect(h.progress[q]).toBe(5);
    // Waiting on the story flag: the giver reminds.
    expect(await h.talk('stiltmoor', 'net-mender')).toEqual(['Net mender: Any news?']);
    h.e.setFlag('tidewater-guild-met' as FlagId, true);
    await h.e.idle();
    expect(h.progress[q]).toBe(6);

    expect(await h.talk('stiltmoor', 'net-mender')).toEqual([
      'Net mender: Thank you!',
      'Net mender: The nets hold.',
    ]);
    expect(h.items.get('keen-orb')).toBe(2);
    expect(h.progress[q]).toBe(7);
    expect(await h.talk('stiltmoor', 'net-mender')).toEqual(['Net mender: The nets hold.']);
    expect(h.items.get('keen-orb')).toBe(2);
  });

  it('a giver with offerWhen waits for the story', async () => {
    const c = questChain('tidewater', {
      id: 'later',
      title: 'Later',
      giver: { area: 'stiltmoor', npc: 'elder', speaker: 'Elder' },
      offerWhen: 'tidewater-guild-met',
      before: [['Not now.']],
      ask: [['Now, then.']],
      reminder: [['Go on.']],
      steps: [
        {
          kind: 'talk',
          area: 'stiltmoor',
          npc: 'kid',
          speaker: 'Kid',
          lines: [['Hi.']],
          label: 'Talk to the kid.',
        },
      ],
      returnLabel: 'Back to the elder.',
      thanks: [['Good.']],
      after: [['Thanks again.']],
    });
    const h = harness(c.triggers, [c.quest]);
    expect(await h.talk('stiltmoor', 'elder')).toEqual(['Elder: Not now.']);
    h.e.setFlag('tidewater-guild-met' as FlagId, true);
    expect(await h.talk('stiltmoor', 'elder')).toEqual(['Elder: Now, then.']);
  });

  it('refuses a chain with no steps', () => {
    expect(() =>
      questChain('tidewater', {
        id: 'x',
        title: 'x',
        giver: { area: 'a', npc: 'b', speaker: 'c' },
        ask: [],
        reminder: [],
        steps: [],
        returnLabel: '',
        thanks: [],
        after: [],
      }),
    ).toThrow(/at least one step/);
  });
});

describe('route beats and roadblocks', () => {
  const block = roadblock('tidewater', {
    id: 'fallen-tree',
    area: 'rootwater-mangrove',
    rect: [4, 0, 3, 1],
    until: 'tidewater-guild-met',
    speaker: '',
    lines: [['A fallen mangrove blocks the channel.']],
    back: 'down',
  });
  const beat = routeBeat('tidewater', {
    id: 'heron',
    area: 'rootwater-mangrove',
    actor: { id: 'birdwatcher' },
    lines: [
      ['Birdwatcher', ['Shh! A heron Kindrel.']],
      ['', ['It lifts off over the roots.']],
    ],
    sets: ['tidewater-heron-seen'],
  });

  it('a roadblock steps the player back until its flag holds', async () => {
    const h = harness([block]);
    expect(await h.walk('rootwater-mangrove', 5, 0)).toEqual([
      ': A fallen mangrove blocks the channel.',
      'walk player down',
    ]);
    expect(await h.walk('rootwater-mangrove', 5, 0)).toHaveLength(2);
    h.e.setFlag('tidewater-guild-met' as FlagId, true);
    expect(await h.walk('rootwater-mangrove', 5, 0)).toEqual([]);
  });

  it('a route beat plays once and sets its flags', async () => {
    const h = harness([beat]);
    expect(await h.enter('rootwater-mangrove')).toEqual([
      'enter birdwatcher',
      'Birdwatcher: Shh! A heron Kindrel.',
      ': It lifts off over the roots.',
      'leave birdwatcher',
    ]);
    expect(h.flags['tidewater-heron-seen' as FlagId]).toBe(true);
    expect(await h.enter('rootwater-mangrove')).toEqual([]);
  });

  it('a beat with a rect is an enterTile trigger', () => {
    expect(routeBeat('tidewater', { id: 'x', area: 'a', rect: [1, 1, 1, 1], lines: [] }).on).toBe(
      'enterTile',
    );
    expect(beat.on).toBe('enterArea');
  });
});

describe('the game side', () => {
  const forms = new Map<string, { familyId: string; types: readonly string[] }>([
    ['ripplet', { familyId: 'ripplet', types: ['water'] }],
    ['emberkit', { familyId: 'emberkit', types: ['fire', 'normal'] }],
  ]);
  const db = { get: (id: never) => forms.get(id) } as never;

  it('shows a Kindrel by form, family or type; every given field must match', () => {
    const party = [{ formId: 'ripplet' }, { formId: 'emberkit' }];
    expect(partyShows(party, db, { type: 'water' })).toBe(true);
    expect(partyShows(party, db, { type: 'normal' })).toBe(true);
    expect(partyShows(party, db, { family: 'emberkit', type: 'water' })).toBe(false);
    expect(partyShows(party, db, { form: 'ripplet', family: 'ripplet' })).toBe(true);
    expect(partyShows(party, db, { type: 'ice' })).toBe(false);
    expect(partyShows(party, db, {})).toBe(false);
    expect(partyShows([], db, { type: 'water' })).toBe(false);
  });

  it('content names the game’s staging commands', async () => {
    const q = await import('../../../content/_lib/quests');
    expect(q.STAGE_ENTER).toBe(STAGE_ENTER_COMMAND);
    expect(q.STAGE_LEAVE).toBe(STAGE_LEAVE_COMMAND);
    expect(q.FOLLOW_COMMAND).toBe(FOLLOW_COMMAND);
    expect(q.UNFOLLOW_COMMAND).toBe(UNFOLLOW_COMMAND);
  });
});

describe('the region loader', () => {
  it('gives every region pack its beats (`*_BEATS` in world/scripts.ts), all of them world triggers', async () => {
    const { regionPacks } = await import('../../../src/game/campaign/regions');
    for (const p of regionPacks().values()) {
      expect(Array.isArray(p.beats), p.id).toBe(true);
      for (const b of p.beats) expect(['enterTile', 'enterArea', 'flag']).toContain(b.on);
    }
  });
});

describe('region keepsakes', () => {
  it('are kept key items with the region prefix, as a content pack', async () => {
    const { keepsakes } = await import('../../../content/_lib/quests');
    const { isContentPack } = await import('../../../content/_lib/registry');
    const pack = keepsakes('tidewater', [
      { id: 'tidewater-torn-mesh', name: 'Torn Mesh', description: 'Net.' },
    ]);
    expect(isContentPack(pack)).toBe(true);
    expect(pack.kind).toBe('item');
    expect(pack.entries[0]).toMatchObject({ kind: 'key', consumable: false, effects: [] });
    expect(() => keepsakes('tidewater', [{ id: 'torn-mesh', name: 'x', description: 'x' }])).toThrow(
      /start with/,
    );
  });
});

describe('battle and catch steps', () => {
  const chain = questChain('terrace', {
    id: 'runaway',
    title: 'The runaway',
    giver: { area: 'ropehang', npc: 'farmer', speaker: 'Farmer' },
    ask: [['Help!']],
    reminder: [['Well?']],
    steps: [
      {
        kind: 'battle',
        area: 'ropehang',
        npc: 'bully',
        speaker: 'Bully',
        trainer: 'terrace-quest-bully',
        ask: [['Fight me.']],
        lines: [['Fine, fine.']],
        label: 'Beat the bully.',
      },
      {
        kind: 'catch',
        area: 'cloudwood',
        npc: 'herder',
        speaker: 'Herder',
        form: 'fieldbore',
        level: 9,
        ask: [['There it goes!']],
        lines: [['Got it!']],
        escaped: [['It got away.']],
        label: 'Catch the runaway.',
      },
    ],
    returnLabel: 'Back to the farmer.',
    thanks: [['Thanks.']],
    after: [['Bye.']],
  });

  it('a lost battle and an escape keep the step open; a win and a catch close it', async () => {
    const h = harness(chain.triggers, [chain.quest], [], {
      battle: ['lost', 'won'],
      wild: ['fled', 'won', 'caught'],
    });
    await h.talk('ropehang', 'farmer');
    expect(await h.talk('ropehang', 'bully')).toEqual([
      'Bully: Fight me.',
      'battle terrace-quest-bully',
      'Bully: Rest up and come back. It will keep.',
    ]);
    expect(await h.talk('ropehang', 'bully')).toEqual([
      'Bully: Fight me.',
      'battle terrace-quest-bully',
      'Bully: Fine, fine.',
    ]);
    expect(await h.talk('cloudwood', 'herder')).toEqual([
      'Herder: There it goes!',
      'wild fieldbore',
      'Herder: It got away.',
    ]);
    // Beaten, not caught, without winCounts: still open.
    expect(await h.talk('cloudwood', 'herder')).toEqual([
      'Herder: There it goes!',
      'wild fieldbore',
      'Herder: It got away.',
    ]);
    expect(await h.talk('cloudwood', 'herder')).toEqual([
      'Herder: There it goes!',
      'wild fieldbore',
      'Herder: Got it!',
    ]);
    expect(await h.talk('ropehang', 'farmer')).toEqual(['Farmer: Thanks.', 'Farmer: Bye.']);
  });
});

describe('reach steps, caught-here and battle beats', () => {
  it('a reach step closes on arrival, only while open', async () => {
    const c = questChain('fjord', {
      id: 'lamp',
      title: 'Lamp',
      giver: { area: 'pinecrest', npc: 'keeper', speaker: 'Keeper' },
      ask: [['Go see the lamp.']],
      reminder: [['Well?']],
      steps: [
        {
          kind: 'reach',
          area: 'kelp-sound',
          rect: [3, 3, 2, 2],
          lines: [['', ['The lamp is lit.']]],
          label: 'Reach the lamp.',
        },
      ],
      returnLabel: 'Back.',
      thanks: [['Good.']],
      after: [['Bye.']],
    });
    const h = harness([...c.triggers, ...c.beats], [c.quest]);
    expect(await h.walk('kelp-sound', 3, 3)).toEqual([]);
    await h.talk('pinecrest', 'keeper');
    expect(await h.walk('kelp-sound', 4, 4)).toEqual([': The lamp is lit.']);
    expect(await h.walk('kelp-sound', 4, 4)).toEqual([]);
    expect(await h.talk('pinecrest', 'keeper')).toEqual(['Keeper: Good.', 'Keeper: Bye.']);
  });

  it('a battle beat comes back after a loss and ends with a win', async () => {
    const b = routeBeat('tidewater', {
      id: 'rival',
      area: 'leeward-dunes',
      lines: [['Rival', ['Again!']]],
      battle: { trainer: 'rival-1', lost: [['Rival', ['Ha.']]] },
      sets: ['tidewater-rival-dunes'],
    });
    const h = harness([b], [], [], { battle: ['lost', 'won'] });
    expect(await h.enter('leeward-dunes')).toEqual(['Rival: Again!', 'battle rival-1', 'Rival: Ha.']);
    expect(await h.enter('leeward-dunes')).toEqual(['Rival: Again!', 'battle rival-1']);
    expect(h.flags['tidewater-rival-dunes' as FlagId]).toBe(true);
    expect(await h.enter('leeward-dunes')).toEqual([]);
  });

  it('shows a Kindrel caught in a region', () => {
    const db = { get: () => ({ familyId: 'f', types: ['water'] }) } as never;
    const party = [{ formId: 'x', capture: { regionId: 'fjord' } }];
    expect(partyShows(party, db, { caughtIn: 'fjord' })).toBe(true);
    expect(partyShows(party, db, { caughtIn: 'canopy', type: 'water' })).toBe(false);
  });
});

describe('an escort with a pickup', () => {
  it('the person joins at home, follows, and arrives', async () => {
    const c = questChain('terrace', {
      id: 'walk-home',
      title: 'Walk home',
      giver: { area: 'ropehang', npc: 'mother', speaker: 'Mother' },
      ask: [['Bring Linnea home?']],
      reminder: [['Is she back?']],
      steps: [
        {
          kind: 'escort',
          area: 'ropehang',
          rect: [5, 5, 1, 1],
          actor: 'linnea',
          speaker: 'Linnea',
          pickup: { area: 'cloudwood', npc: 'linnea', speaker: 'Linnea', lines: [['Fine, I’ll come.']] },
          lines: [['Home again.']],
          label: 'Walk Linnea home.',
        },
      ],
      returnLabel: 'Tell her mother.',
      thanks: [['Thank you.']],
      after: [['She is home.']],
    });
    const h = harness([...c.triggers, ...c.beats], [c.quest]);
    await h.talk('ropehang', 'mother');
    expect(await h.talk('cloudwood', 'linnea')).toEqual(['Linnea: Fine, I’ll come.', 'follow linnea']);
    expect(await h.walk('ropehang', 5, 5)).toEqual([
      'unfollow',
      'enter linnea',
      'Linnea: Home again.',
      'leave linnea',
    ]);
    expect(await h.talk('ropehang', 'mother')).toEqual(['Mother: Thank you.', 'Mother: She is home.']);
  });
});
