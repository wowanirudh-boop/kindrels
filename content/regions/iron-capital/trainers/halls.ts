/**
 * The Iron Capital's seven halls (track T24; owner answer M4a: the second advanced region has
 * seven). Themes and towns follow the story bible's hall list for chapter 7
 * (`content/story/bible.md`, `content/story/arc.ts`), in its order:
 *
 *   1 Foundry Ward, metal · 2 Canal Ward, electric · 3 Quarrytown, poison · 4 Grainhold,
 *   fighting · 5 Old Quarter, dark tactical · 6 Portwatch, doubles · 7 fire endurance.
 *
 * The bible puts the fire hall in "the Geothermal Field", which has no hall building; the one
 * building left is Timberfall's, whose charcoal kilns carry the theme (logged in
 * `planning/decisions/T24-iron-capital.md`).
 * `region.ts`'s `IRON_CAPITAL_HALLS` is R7's earlier working assignment and is superseded here.
 *
 * Band positions climb with the hall order, above the habitats that lead to each hall; story
 * positions climb with it too, so the masters field second stages from the third hall and
 * final stages in the last. Juniors are route-role trainers (prizes per T28's route row).
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { BattleFormat } from '../../../../src/contracts/battle';
import { type AreaId, crestId, hallId, type TrainerId, type TypeId } from '../../../../src/contracts/ids';
import type { HallDef, TrainerDef } from '../../../../src/contracts/trainer';
import { CLASS, plan, REGION, spot, type TrainerSpot, trainer } from './common';
import { leaderPlan } from './plans';

/** What a hall adds beyond `HallDef` (the engines have no field for these yet). */
export interface HallExtra {
  hallId: HallDef['id'];
  town: AreaId;
  /** Juniors are fought back to back, without healing, before the master (the fire hall). */
  endurance: boolean;
  /** One trainer def stands for two people who battle as one side (the doubles hall). */
  pairedMaster?: readonly [string, string];
}

interface HallSpec {
  key: string;
  area: string;
  town: string;
  identity: TypeId;
  philosophy: string;
  teaches: string;
  format: BattleFormat;
  rel: RelLevel;
  s: number;
  master: TrainerDef;
  juniors: TrainerDef[];
  spots: TrainerSpot[];
  endurance?: boolean;
  pairedMaster?: readonly [string, string];
}

/** Juniors sit this far (per mille) below their master's band position. */
const juniorRel = (rel: RelLevel): RelLevel => [rel[0] - 90, rel[1] - 70];

const SPECS: HallSpec[] = [];

// ---- 1. Foundry Ward: metal ----
{
  const rel: RelLevel = [250, 280];
  const s = 150;
  const j = juniorRel(rel);
  SPECS.push({
    key: 'metal',
    area: 'foundry-hall',
    town: 'foundry-ward',
    identity: 'metal',
    philosophy: 'A forge hall that tests what you are made of.',
    teaches: 'Defence and type matchups: what a hit does to a hard body, and what does not.',
    format: 'singles',
    rel,
    s,
    master: trainer({
      id: 'ic-hall-metal-kessel',
      name: 'Marta Kessel',
      title: 'Forge mistress',
      role: 'hallMaster',
      rel,
      s,
      cls: CLASS.warden,
      ai: 'defensive',
      // Plan (LEADERS-iron-capital): entry hazards. The lead seeds Jagged Ground; the metal walls
      // raise Defence, raise Barrier and heal, so every switch and every replacement bleeds.
      // Their special sides are soft.
      team: [
        plan('ridgetusk', ['jagged-ground', 'quicksand-trap', 'fault-line', 'steady-breath'], 'sight-lens'),
        plan('scrapmutt', ['bulwark-plating', 'plate-up', 'steady-breath', 'fault-line'], 'bark-vest'),
        plan('sablepinch', ['goad', 'crushing-hug', 'magnetic-lance', 'plate-up'], 'thrift-knot'),
        plan('turrivet', ['plate-up', 'steady-breath', 'crushing-hug', 'permafrost-maul'], 'breath-bead'),
        plan('lodestride', ['plate-up', 'steady-breath', 'pulsar-burst', 'crystal-ray'], 'focus-prism'),
      ],
      ladder: 1,
      archetype: 'entry hazards',
      plan: leaderPlan('ic-hall-metal-kessel'),
      intro: 'Every piece that leaves this forge gets struck first. Step up to the anvil.',
      defeat: 'No cracks. You hold your shape under the hammer. Take the crest.',
      after: 'Canal Ward is south of here. Ilian Voss runs electric types. Bring terra moves.',
    }),
    juniors: [
      trainer({
        id: 'ic-hall-metal-pim',
        name: 'Pim',
        title: 'Forge apprentice',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.artificer,
        ai: 'defensive',
        // Shows the first piece: caltrops, then a wall to make the player switch.
        team: [
          plan('fieldbore', ['jagged-ground', 'fault-line', 'steady-breath', 'frost-lance']),
          plan('rivglim', ['plate-up', 'steady-breath', 'magnetic-lance', 'dawn-ray']),
        ],
        intro: 'I sweep the floor and fight the visitors. Today, mostly the second.',
        defeat: 'Back to the broom, then.',
        after: 'The mistress made me sweep for a year first. It helped.',
      }),
      trainer({
        id: 'ic-hall-metal-hanne',
        name: 'Hanne',
        title: 'Smith',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.warden,
        ai: 'attrition',
        // Walls: Barrier and Plate Up; hit the soft special side.
        team: [
          plan('scrapmutt', ['bulwark-plating', 'plate-up', 'steady-breath', 'fault-line']),
          plan('sablepinch', ['plate-up', 'goad', 'crushing-hug', 'magnetic-lance']),
        ],
        intro: 'Heat, strike, quench. Let us see which step you skip.',
        defeat: 'Clean work. The mistress will like that.',
        after: 'Metal laughs at grass and ice. Fire makes it sweat.',
      }),
      trainer({
        id: 'ic-hall-metal-joska',
        name: 'Joska',
        title: 'Rivet setter',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.combat,
        ai: 'defensive',
        // A single wall that traps (Crushing Hug binds) while the caltrops tick.
        team: [plan('turrivet', ['crushing-hug', 'plate-up', 'steady-breath', 'permafrost-maul'])],
        intro: 'One rivet, one blow. I only brought one.',
        defeat: 'It held longer than I thought.',
        after: 'A good rivet holds. A good team holds longer.',
      }),
    ],
    spots: [
      spot('ic-hall-metal-kessel', 'foundry-hall', 8, 4, 'down'),
      spot('ic-hall-metal-pim', 'foundry-hall', 4, 8, 'right'),
      spot('ic-hall-metal-hanne', 'foundry-hall', 12, 7, 'left'),
      spot('ic-hall-metal-joska', 'foundry-hall', 15, 11, 'left'),
    ],
  });
}

// ---- 2. Canal Ward: electric ----
{
  const rel: RelLevel = [330, 360];
  const s = 250;
  const j = juniorRel(rel);
  SPECS.push({
    key: 'electric',
    area: 'canal-hall',
    town: 'canal-ward',
    identity: 'electric',
    philosophy: 'The capital’s power, and who it serves.',
    teaches: 'Speed and the first move: who acts before the other can answer.',
    format: 'singles',
    rel,
    s,
    master: trainer({
      id: 'ic-hall-electric-voss',
      name: 'Ilian Voss',
      title: 'Grid keeper',
      role: 'hallMaster',
      rel,
      s,
      cls: CLASS.tactician,
      ai: 'opportunist',
      // Plan: speed control. Paralysis from the lead, Quicksand Trap, Swarm Signal and priority
      // Jolt Dash, so his side always acts first. All five are electric, so terra is the answer
      // a prepared player brings (a mixed team hid it from the type counter-pick).
      team: [
        plan('tinsbill', ['numbing-pulse', 'quick-step', 'arc-lance', 'dawn-ray'], 'breath-bead'),
        plan('ohmbarb', ['numbing-pulse', 'coil-lash', 'jolt-dash', 'static-hum'], 'bark-vest'),
        plan('tanglewisp', ['numbing-pulse', 'jolt-dash', 'phantom-surge', 'umbral-wave'], 'calm-pendant'),
        plan('thrumbit', ['swarm-signal', 'jolt-dash', 'surge-ram', 'husk-breaker'], 'weighted-band'),
        plan('conduray', ['quicksand-trap', 'arc-lance', 'jolt-dash', 'bedrock-pulse'], 'focus-prism'),
      ],
      ladder: 20,
      archetype: 'speed control',
      plan: leaderPlan('ic-hall-electric-voss'),
      intro: 'Half the city’s lamps run through this hall. Tonight they run on whoever wins.',
      defeat: 'You found the gaps in the current. Keep the lights on for someone else.',
      after: 'Quarrytown is next, far east past Grainhold. Get Dune Treads at the co-op.',
    }),
    juniors: [
      trainer({
        id: 'ic-hall-electric-tibor',
        name: 'Tibor',
        title: 'Lineman',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.combat,
        ai: 'aggressor',
        // Paralysis first, then the Stun Coil recipe.
        team: [
          plan('thrumbit', ['numbing-pulse', 'jolt-dash', 'arc-lance', 'husk-breaker']),
          plan('ohmbarb', ['numbing-pulse', 'coil-lash', 'jolt-dash', 'arc-lance']),
        ],
        intro: 'I climb poles for a living. This is the restful part of my day.',
        defeat: 'Fuse blown. My fault.',
        after: 'Terra types shrug off a shock. Remember that.',
      }),
      trainer({
        id: 'ic-hall-electric-ysolde',
        name: 'Ysolde',
        title: 'Lamplighter',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.naturalist,
        ai: 'opportunist',
        // Quicksand Trap: two Speed stages down, and they stay while you stay in.
        team: [
          plan('conduray', ['quicksand-trap', 'arc-lance', 'jolt-dash', 'static-hum']),
          plan('tinsbill', ['numbing-pulse', 'arc-lance', 'dawn-ray', 'quick-step']),
        ],
        intro: 'Every lamp on the towpath is mine. Mind the glare.',
        defeat: 'You walked straight through the light.',
        after: 'I light the ward lamps at dusk. Come and watch some time.',
      }),
      trainer({
        id: 'ic-hall-electric-arno',
        name: 'Arno',
        title: 'Substation clerk',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.tactician,
        ai: 'counterSpecialist',
        // Priority: Jolt Dash and Quick Step finish what is left.
        team: [
          plan('shockbarb', ['jolt-dash', 'quick-step', 'coil-lash', 'sweep-kick']),
          plan('tanglewisp', ['jolt-dash', 'numbing-pulse', 'phantom-surge', 'umbral-wave']),
        ],
        intro: 'I log every surge. You will be a short entry.',
        defeat: 'A longer entry than planned.',
        after: 'Entry noted: one challenger, one win. Yours.',
      }),
    ],
    spots: [
      spot('ic-hall-electric-voss', 'canal-hall', 8, 4, 'down'),
      spot('ic-hall-electric-tibor', 'canal-hall', 4, 8, 'right'),
      spot('ic-hall-electric-ysolde', 'canal-hall', 12, 7, 'left'),
      spot('ic-hall-electric-arno', 'canal-hall', 15, 11, 'left'),
    ],
  });
}

// ---- 3. Quarrytown: poison ----
{
  const rel: RelLevel = [410, 440];
  const s = 350;
  const j = juniorRel(rel);
  SPECS.push({
    key: 'poison',
    area: 'quarry-hall',
    town: 'quarrytown',
    identity: 'poison',
    philosophy: 'Slow, patient, and fair about it.',
    teaches: 'Status and attrition: damage that keeps working after the turn ends.',
    format: 'singles',
    rel,
    s,
    master: trainer({
      id: 'ic-hall-poison-fenk',
      name: 'Dorota Fenk',
      title: 'Quarry chemist',
      role: 'hallMaster',
      rel,
      s,
      cls: CLASS.artificer,
      ai: 'attrition',
      // Plan: stall and status. Venom, Hold Fast, heals and Goad: the player's stamina and HP
      // run out while she heals.
      team: [
        plan('zoltpillar', ['numbing-pulse', 'hold-fast', 'rot-crush', 'blight-pulse'], 'calm-pendant'),
        plan('zestink', ['venom-dose', 'hold-fast', 'rot-crush', 'riptide-rush'], 'bark-vest'),
        plan('tenebrit', ['goad', 'venom-dose', 'eclipse-rend', 'rot-crush'], 'thrift-knot'),
        plan('ridgetusk', ['quicksand-trap', 'steady-breath', 'iron-stance', 'fault-line'], 'breath-bead'),
        plan('spurbrawl', ['venom-dose', 'iron-stance', 'rot-crush', 'mountain-breaker'], 'weighted-band'),
        plan('tarnewtle', ['venom-dose', 'drowsy-pollen', 'second-wind', 'rot-crush'], 'sight-lens'),
      ],
      ladder: 10,
      archetype: 'stall and status',
      plan: leaderPlan('ic-hall-poison-fenk'),
      intro: 'I tell everyone the same thing: it will be slow. Nobody listens. Sit down.',
      defeat: 'You were patient too. That is rarer than courage.',
      after: 'Grainhold is next, back west. Hannes Pflug fights like he ploughs.',
    }),
    juniors: [
      trainer({
        id: 'ic-hall-poison-liesl',
        name: 'Liesl',
        title: 'Lab assistant',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.artificer,
        ai: 'disruptor',
        // Venom Dose: damage that grows every turn.
        team: [
          plan('sumpcrawl', ['venom-dose', 'corroding-claw', 'steady-breath', 'foul-mist']),
          plan('zestink', ['venom-dose', 'blight-pulse', 'hold-fast', 'purge-draught']),
        ],
        intro: 'Gloves on. Not for me. For you.',
        defeat: 'I will write that one down.',
        after: 'Remedy Tonics clear poison. Carry a few.',
      }),
      trainer({
        id: 'ic-hall-poison-radomir',
        name: 'Radomir',
        title: 'Dust-mask driller',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.warden,
        ai: 'attrition',
        // Hold Fast and heal: do not attack into a guard twice.
        team: [
          plan('nettlepuff', ['hold-fast', 'steady-breath', 'blight-pulse', 'buffeting-wind']),
          plan('tenebrit', ['venom-dose', 'cheap-shot', 'corroding-claw', 'foul-mist']),
        ],
        intro: 'Breathe shallow in here. Fight however you like.',
        defeat: 'Fair. Slow, but fair.',
        after: 'Poison does nothing to metal types. Use that.',
      }),
      trainer({
        id: 'ic-hall-poison-bettina',
        name: 'Bettina',
        title: 'Assayer',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.naturalist,
        ai: 'strategist',
        // Goad: no set-up while she stalls.
        team: [
          plan('tarnewtle', ['goad', 'venom-dose', 'ambush-maul', 'second-wind']),
          plan('spurbrawl', ['venom-dose', 'purge-draught', 'blight-pulse', 'iron-stance']),
        ],
        intro: 'I grade ore by its weight. Let me grade you.',
        defeat: 'High grade. Annoyingly high.',
        after: 'Assay done. You are high grade.',
      }),
    ],
    spots: [
      spot('ic-hall-poison-fenk', 'quarry-hall', 8, 4, 'down'),
      spot('ic-hall-poison-liesl', 'quarry-hall', 4, 8, 'right'),
      spot('ic-hall-poison-radomir', 'quarry-hall', 12, 7, 'left'),
      spot('ic-hall-poison-bettina', 'quarry-hall', 15, 11, 'left'),
    ],
  });
}

// ---- 4. Grainhold: fighting ----
{
  const rel: RelLevel = [480, 510];
  const s = 450;
  const j = juniorRel(rel);
  SPECS.push({
    key: 'fighting',
    area: 'grainhold-hall',
    town: 'grainhold',
    identity: 'fighting',
    philosophy: 'Farmers who fight like they work.',
    teaches: 'Stamina: steady blows, and knowing when to rest a Kindrel.',
    format: 'singles',
    rel,
    s,
    master: trainer({
      id: 'ic-hall-fighting-pflug',
      name: 'Hannes Pflug',
      title: 'Co-op foreman',
      role: 'hallMaster',
      rel,
      s,
      cls: CLASS.beastmaster,
      ai: 'adaptive',
      // Plan: set-up sweeper. The leads slow and weaken the player; the closers brace with Iron
      // Stance and Battle Cry and heal with Second Wind, and one boosted sweeper cleans up.
      team: [
        plan('eonfern', ['drowsy-pollen', 'jagged-ground', 'tremor-stomp', 'gentle-glow'], 'bark-vest'),
        plan('sedgejab', ['sweep-kick', 'stare-down', 'mountain-breaker', 'steady-breath'], 'calm-pendant'),
        plan('rushpip', ['favouring-wind', 'iron-stance', 'skyfall-strike', 'guard-breaker'], 'thrift-knot'),
        plan('tuffcub', ['granite-set', 'plate-up', 'monolith-drop', 'stare-down'], 'sight-lens'),
        plan('twigjab', ['swarm-signal', 'iron-stance', 'mountain-breaker', 'bolide-crash'], 'breath-bead'),
        plan('tongpinch', ['iron-stance', 'second-wind', 'mountain-breaker', 'blaze-rush'], 'weighted-band'),
      ],
      ladder: 10,
      archetype: 'set-up sweeper',
      plan: leaderPlan('ic-hall-fighting-pflug'),
      intro: 'Harvest does not wait for anyone to feel ready. Neither do I.',
      defeat: 'Good honest work. The co-op stands behind you.',
      after: 'The Old Quarter is next, east of Foundry Ward. Sabin Graue keeps the dark hall.',
    }),
    juniors: [
      trainer({
        id: 'ic-hall-fighting-wenzel',
        name: 'Wenzel',
        title: 'Thresher',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.combat,
        ai: 'aggressor',
        // Battle Cry, then swing.
        team: [
          plan('sedgejab', ['battle-cry', 'mountain-breaker', 'sweep-kick', 'steady-breath']),
          plan('tongpinch', ['battle-cry', 'mountain-breaker', 'blaze-rush', 'steady-breath']),
        ],
        intro: 'Up at four, fighting by five. You are late.',
        defeat: 'Back to the barn.',
        after: 'Air moves knock fighters flat. I learned that today.',
      }),
      trainer({
        id: 'ic-hall-fighting-agnes',
        name: 'Agnes',
        title: 'Dairy hand',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.beastmaster,
        ai: 'adaptive',
        // Iron Stance stacks Attack and Defence.
        team: [
          plan('lunspur', ['iron-stance', 'second-wind', 'talon-dive', 'deluge-beam']),
          plan('sunpray', ['iron-stance', 'radiant-mend', 'mountain-breaker', 'dawn-ray']),
        ],
        intro: 'My Kindrels carry milk churns. They can carry a fight.',
        defeat: 'They will want extra feed after that.',
        after: 'Fresh milk at the co-op. Best after a battle.',
      }),
      trainer({
        id: 'ic-hall-fighting-bogdan',
        name: 'Bogdan',
        title: 'Fieldhand',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.warden,
        ai: 'attrition',
        // Swarm Signal: +2 Speed, then outrun the player.
        team: [
          plan('twigjab', ['swarm-signal', 'iron-stance', 'mountain-breaker', 'bolide-crash']),
          plan('shockbarb', ['iron-stance', 'mountain-breaker', 'coil-lash', 'jolt-dash']),
        ],
        intro: 'Long rows, long days, long fights.',
        defeat: 'Shorter than I hoped.',
        after: 'Psychic moves rattle us. Do not tell Pflug I said so.',
      }),
    ],
    spots: [
      spot('ic-hall-fighting-pflug', 'grainhold-hall', 7, 5, 'down'),
      spot('ic-hall-fighting-wenzel', 'grainhold-hall', 3, 9, 'right'),
      spot('ic-hall-fighting-agnes', 'grainhold-hall', 12, 8, 'left'),
      spot('ic-hall-fighting-bogdan', 'grainhold-hall', 15, 10, 'left'),
    ],
  });
}

// ---- 5. Old Quarter: dark tactical ----
{
  const rel: RelLevel = [550, 580];
  const s = 550;
  const j = juniorRel(rel);
  SPECS.push({
    key: 'dark',
    area: 'old-quarter-hall',
    town: 'old-quarter',
    identity: 'dark',
    philosophy: 'An old spy who plays the long game.',
    teaches: 'Reading the opponent: what they have shown, what they hide, and switching on it.',
    format: 'singles',
    rel,
    s,
    master: trainer({
      id: 'ic-hall-dark-graue',
      name: 'Sabin Graue',
      title: 'Retired listener',
      role: 'hallMaster',
      rel,
      s,
      cls: CLASS.tactician,
      ai: 'strategist',
      // Plan: pivoting. He switches (Withdraw is a Tactician's enhanced Call) to whichever of his
      // team resists the move he expects; Foul Mist, Sneer and Stare Down wear down a Kindrel
      // that stays in, and Cheap Shot finishes it.
      team: [
        plan('tarnewtle', ['goad', 'foul-mist', 'guard-breaker', 'gloom-pulse']),
        plan('tenebrit', ['foul-mist', 'cheap-shot', 'corroding-claw', 'gloom-pulse']),
        plan(
          'twillow>taupillow',
          ['cheap-shot', 'biting-chill', 'ambush-maul', 'bedrock-pulse'],
          'sight-lens',
        ),
        plan('sablepinch', ['dig-in', 'stare-down', 'magnetic-lance', 'umbral-wave']),
        plan('impkin>impshade', ['sneer', 'grapple-throw', 'shade-swipe', 'frost-lance'], 'bark-vest'),
        plan('slinkpaw', ['cheap-shot', 'ambush-maul', 'stare-down', 'iron-stance'], 'weighted-band'),
      ],
      archetype: 'pivoting',
      ladder: 90, // LEADERS-iron-capital: the pivots sit lower than the ace (measured, STATUS.md)
      plan: leaderPlan('ic-hall-dark-graue'),
      intro: 'I have watched you since the gate. You have not watched me. Shall we begin?',
      defeat: 'You learned to look back. Keep doing it; this city is full of watchers.',
      after: 'Portwatch is next. Take your skiff down Tideway Cut. The Marrows fight in pairs.',
    }),
    juniors: [
      trainer({
        id: 'ic-hall-dark-nela',
        name: 'Nela',
        title: 'Courier',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.tactician,
        ai: 'opportunist',
        // Two dark Kindrels with different coverage: watch which one comes in.
        team: [
          plan('slinkpaw', ['cheap-shot', 'ambush-maul', 'bolide-crash', 'sneer']),
          plan('cowlwhip', ['cheap-shot', 'riptide-rush', 'eclipse-rend', 'goad']),
        ],
        intro: 'I carry letters nobody reads twice. You first.',
        defeat: 'Delivered. To the wrong door.',
        after: 'Fighting moves beat dark types. So does a steady head.',
      }),
      trainer({
        id: 'ic-hall-dark-oskar',
        name: 'Oskar',
        title: 'Locksmith',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.artificer,
        ai: 'counterSpecialist',
        // Switches to the resist: metal takes poison, poison takes fighting.
        team: [
          plan('sablepinch', ['cheap-shot', 'magnetic-lance', 'umbral-wave', 'goad']),
          plan('tenebrit', ['cheap-shot', 'corroding-claw', 'eclipse-rend', 'foul-mist']),
        ],
        intro: 'Every plan has a keyhole. Let me find yours.',
        defeat: 'You changed the lock mid-turn. Clever.',
        after: 'Every lock has a trick. Every team does too.',
      }),
      trainer({
        id: 'ic-hall-dark-petra',
        name: 'Petra',
        title: 'Cipher clerk',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.tactician,
        ai: 'counterSpecialist',
        // Three-way pivot with priority finishes.
        team: [
          plan('tanglewisp>tanglemurk', ['sneer', 'umbral-wave', 'arc-lance', 'inner-force']),
          plan('twillow>taupillow', ['cheap-shot', 'tremor-stomp', 'permafrost-maul', 'ambush-maul']),
          plan('impkin>impshade', ['cheap-shot', 'grapple-throw', 'eclipse-rend', 'frost-lance']),
        ],
        intro: 'Your moves are a code. I have broken harder.',
        defeat: 'Not this one, it seems.',
        after: 'Psychic moves do nothing to us. Bring something else.',
      }),
    ],
    spots: [
      spot('ic-hall-dark-graue', 'old-quarter-hall', 10, 4, 'down'),
      spot('ic-hall-dark-nela', 'old-quarter-hall', 4, 8, 'right'),
      spot('ic-hall-dark-oskar', 'old-quarter-hall', 12, 7, 'left'),
      spot('ic-hall-dark-petra', 'old-quarter-hall', 15, 11, 'left'),
    ],
  });
}

// ---- 6. Portwatch: doubles ----
{
  const rel: RelLevel = [620, 650];
  const s = 650;
  const j = juniorRel(rel);
  SPECS.push({
    key: 'doubles',
    area: 'portwatch-hall',
    town: 'portwatch',
    identity: 'water',
    philosophy: 'Two dock captains who share one plan.',
    teaches: 'Doubles: two Kindrels, one plan, and covering each other’s weakness.',
    format: 'doubles',
    rel,
    s,
    pairedMaster: ['Odile Marrow', 'Breck Marrow'],
    master: trainer({
      id: 'ic-hall-doubles-marrow',
      name: 'Odile and Breck',
      title: 'Dock captains',
      role: 'hallMaster',
      rel,
      s,
      cls: CLASS.combat,
      ai: 'comboSpecialist',
      format: 'doubles',
      // Plan: doubles synergy. The lead pair sets it up: one guards (Hold Fast) and calls Rain,
      // the other raises Following Wind, and both strike into the same target; the back four
      // hit hard under the rain. A fuller guard-and-set-up kit was measured and was too strong
      // for any player (planning/leaders-iron-capital/STATUS.md), so the back four keep their
      // usual strongest moves.
      team: [
        plan('zestink>zestoxin', ['hold-fast', 'rain-chant', 'blight-pulse', 'riptide-rush']),
        plan('nimbdip>nimbstorm', ['favouring-wind', 'riptide-rush', 'talon-dive', 'piston-drive']),
        plan('tuskpup>tuskfloe', ['riptide-rush', 'frost-lance', 'all-in-rush', 'bulwark-plating']),
        plan('shockbarb', ['surge-ram', 'mountain-breaker', 'all-in-rush', 'storm-call']),
        plan('sheenink', ['mind-spike', 'deluge-beam', 'pulsar-burst', 'tidal-mend']),
        plan('shoalgill', ['deluge-beam', 'locust-storm', 'echo-burst', 'bulwark-plating']),
      ],
      ladder: 40,
      archetype: 'doubles pivot',
      plan: leaderPlan('ic-hall-doubles-marrow'),
      intro: 'Two hulls, one wake. Bring two of yours and keep up.',
      defeat: 'You steered both at once. Come aboard any time.',
      after: 'One hall left: Timberfall, east on the Sawmill Trail. Bring water and salves.',
    }),
    juniors: [
      trainer({
        id: 'ic-hall-doubles-kuba',
        name: 'Kuba',
        title: 'Stevedore',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.warden,
        ai: 'defensive',
        format: 'doubles',
        // A guard and a striker: one holds fast while the other hits.
        team: [
          plan('ebbpinch', ['tide-pull', 'breaker-slam', 'steady-breath', 'quicksand-trap']),
          plan('lunspur>lunbrute', ['mountain-breaker', 'talon-dive', 'deluge-beam', 'battle-cry']),
          plan('tuskpup>tuskfloe', ['hold-fast', 'crag-crash', 'riptide-rush', 'frost-armour']),
        ],
        intro: 'Two crates at once or none at all. Same with Kindrels.',
        defeat: 'Dropped one. Then the other.',
        after: 'Two at once is hard. You lift like a pro.',
      }),
      trainer({
        id: 'ic-hall-doubles-hedda',
        name: 'Hedda',
        title: 'Harbour pilot',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.naturalist,
        ai: 'comboSpecialist',
        format: 'doubles',
        // A setter and a sweeper: Rain and Following Wind, then water from both sides.
        team: [
          plan('nimbdip', ['rain-chant', 'favouring-wind', 'riptide-rush', 'talon-dive']),
          plan('orbwade', ['nebula-ray', 'gravity-tug', 'star-alignment', 'deluge-beam']),
          plan('shoalgill', ['hold-fast', 'deluge-beam', 'locust-storm', 'tidal-mend']),
        ],
        intro: 'I bring ships in two at a time. Watch the channel.',
        defeat: 'Run aground. Fair enough.',
        after: 'Watch both sides of the field. Like steering a ship.',
      }),
      trainer({
        id: 'ic-hall-doubles-lenz',
        name: 'Lenz',
        title: 'Crane operator',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.combat,
        ai: 'aggressor',
        format: 'doubles',
        // Spread and focus: both hit one target, then a spread move.
        team: [
          plan('tinsbill', ['numbing-pulse', 'arc-lance', 'dawn-ray', 'quick-step']),
          plan('shockbarb', ['coil-lash', 'mountain-breaker', 'jolt-dash', 'numbing-pulse']),
          plan('ohmbarb>ohmgulper', ['miasma-wave', 'arc-lance', 'hold-fast', 'deluge-beam']),
        ],
        intro: 'Left lever, right lever. Both at once. Ready?',
        defeat: 'You worked the levers better.',
        after: 'Pick one target and lift together. That is doubles.',
      }),
    ],
    spots: [
      spot('ic-hall-doubles-marrow', 'portwatch-hall', 9, 7, 'down'),
      spot('ic-hall-doubles-kuba', 'portwatch-hall', 4, 8, 'right'),
      spot('ic-hall-doubles-hedda', 'portwatch-hall', 12, 7, 'left'),
      spot('ic-hall-doubles-lenz', 'portwatch-hall', 15, 11, 'left'),
    ],
  });
}

// ---- 7. Timberfall: fire endurance ----
{
  const rel: RelLevel = [690, 720];
  const s = 750;
  const j = juniorRel(rel);
  SPECS.push({
    key: 'fire',
    area: 'timberfall-hall',
    town: 'timberfall',
    identity: 'fire',
    philosophy: 'The forges’ heat, battle after battle.',
    teaches: 'Endurance: managing stamina and health across several battles without rest.',
    format: 'singles',
    rel,
    s,
    endurance: true,
    master: trainer({
      id: 'ic-hall-fire-brand',
      name: 'Aurel Brand',
      title: 'Kiln master',
      role: 'hallMaster',
      rel,
      s,
      cls: CLASS.warden,
      ai: 'attrition',
      // Plan: weather (sun). Sun Call turns fire ×1.5 and water ×0.5; Kindle and burns stack on
      // top, after four kilns that wear the team down without a heal.
      team: [
        plan('scaldwade', ['sun-call', 'searing-brand', 'furnace-breath', 'crystal-ray'], 'breath-bead'),
        plan('sootflit', ['hollowing-gaze', 'searing-brand', 'magma-surge', 'eerie-whisper'], 'calm-pendant'),
        plan('charlug>chartusk', ['blaze-rush', 'flare-lash', 'furrow-charge', 'ash-cloud'], 'weighted-band'),
        plan('ignitad>ignaugur', ['calm-focus', 'searing-brand', 'magma-surge', 'mind-spike'], 'thrift-knot'),
        plan('logcub', ['blaze-rush', 'fault-line', 'stare-down', 'steady-breath'], 'bark-vest'),
        plan('impkin>impcinder', ['sun-call', 'kiln-crash', 'grapple-throw', 'searing-brand'], 'sight-lens'),
        plan('sparkflue', ['sun-call', 'kiln-crash', 'eclipse-rend', 'ash-cloud'], 'damp-moss'),
        plan('torchkin', ['kindle', 'pyre-burst', 'dawn-ray', 'steady-breath'], 'focus-prism'),
      ],
      archetype: 'weather: sun',
      ladder: 10,
      plan: leaderPlan('ic-hall-fire-brand'),
      intro: 'Four kilns, then mine. No water between. Still standing?',
      defeat: 'You kept your fire banked to the end. That is the whole craft.',
      after: 'That is all seven crests. The Citadel in the Old Quarter is waiting.',
    }),
    juniors: [
      trainer({
        id: 'ic-hall-fire-ruprecht',
        name: 'Ruprecht',
        title: 'Kiln keeper',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.warden,
        ai: 'attrition',
        // The first kiln: plain fire. Note what a heal-less run costs.
        team: [
          plan('charlug>chartusk', ['blaze-rush', 'flare-lash', 'furrow-charge', 'ash-cloud']),
          plan('logcub', ['blaze-rush', 'fault-line', 'steady-breath', 'bramble-swipe']),
        ],
        intro: 'First kiln. The easy one. Do not get used to it.',
        defeat: 'On to the second. It is hotter.',
        after: 'Each kiln is hotter than the last. Rest when you can.',
      }),
      trainer({
        id: 'ic-hall-fire-elsbeth',
        name: 'Elsbeth',
        title: 'Charcoal burner',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.naturalist,
        ai: 'disruptor',
        // Smoke: burns and stamina drain.
        team: [
          plan('sootflit', ['searing-brand', 'hollowing-gaze', 'magma-surge', 'phantom-surge']),
          plan('tektibun>tektiflare', ['searing-brand', 'magma-surge', 'pulsar-burst', 'kindle']),
        ],
        intro: 'Smoke first, then flame. Hold your breath.',
        defeat: 'Burned clean. Go on.',
        after: 'Water and terra moves put out fires. Rock too.',
      }),
      trainer({
        id: 'ic-hall-fire-mateusz',
        name: 'Mateusz',
        title: 'Stoker',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.combat,
        ai: 'aggressor',
        // The sun comes up: Sun Call, then boosted fire.
        team: [
          plan('scaldwade', ['sun-call', 'furnace-breath', 'crystal-ray', 'searing-brand']),
          plan('torchkin', ['kindle', 'magma-surge', 'dawn-ray', 'steady-breath']),
        ],
        intro: 'More coal! Oh, you are the coal. Hello.',
        defeat: 'Fire is out. One more door.',
        after: 'You did not flinch. The master will notice.',
      }),
      trainer({
        id: 'ic-hall-fire-ida',
        name: 'Ida',
        title: 'Ash warden',
        role: 'route',
        rel: j,
        s,
        cls: CLASS.warden,
        ai: 'defensive',
        // Sun and Kindle together, as the master plays it.
        team: [
          plan('ignitad>ignaugur', ['calm-focus', 'searing-brand', 'magma-surge', 'mind-spike']),
          plan('sparkflue', ['sun-call', 'blaze-rush', 'eclipse-rend', 'rising-knee']),
        ],
        intro: 'Last kiln before the master. Most turn back here.',
        defeat: 'You did not turn back. He is waiting.',
        after: 'He is just ahead. Keep your fire banked.',
      }),
    ],
    spots: [
      spot('ic-hall-fire-brand', 'timberfall-hall', 8, 4, 'down'),
      spot('ic-hall-fire-ruprecht', 'timberfall-hall', 15, 11, 'left'),
      spot('ic-hall-fire-elsbeth', 'timberfall-hall', 12, 7, 'left'),
      spot('ic-hall-fire-mateusz', 'timberfall-hall', 4, 8, 'right'),
      spot('ic-hall-fire-ida', 'timberfall-hall', 6, 2, 'down'),
    ],
  });
}

const hallIdOf = (key: string) => hallId(`iron-capital-${key}`);

/** The seven halls in story order. */
export const IRON_CAPITAL_HALL_DEFS: readonly HallDef[] = SPECS.map((h) => ({
  id: hallIdOf(h.key),
  regionId: REGION,
  areaId: h.area as AreaId,
  relLevel: h.rel,
  storyPos: h.s,
  identity: h.identity,
  philosophy: h.philosophy,
  format: h.format,
  leaderTeamSize: h.master.team.members.length,
  hallMasterId: h.master.id,
  juniorTrainerIds: h.juniors.map((t) => t.id),
  crestId: crestId(`iron-capital-${h.key}-crest`),
  teaches: h.teaches,
}));

export const IRON_CAPITAL_HALL_EXTRAS: readonly HallExtra[] = SPECS.map((h) => ({
  hallId: hallIdOf(h.key),
  town: h.town as AreaId,
  endurance: h.endurance ?? false,
  ...(h.pairedMaster ? { pairedMaster: h.pairedMaster } : {}),
}));

export const IRON_CAPITAL_HALL_TRAINERS: readonly TrainerDef[] = SPECS.flatMap((h) => [
  ...h.juniors,
  h.master,
]);

export const IRON_CAPITAL_HALL_SPOTS: readonly TrainerSpot[] = SPECS.flatMap((h) => h.spots);

/** Hall masters in hall order (the championship's returning entrants draw from these). */
export const IRON_CAPITAL_HALL_MASTERS: readonly TrainerId[] = SPECS.map((h) => h.master.id);
