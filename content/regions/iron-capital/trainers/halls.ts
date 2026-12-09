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
import { CLASS, REGION, spot, type TrainerSpot, trainer } from './common';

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
      team: ['scrapmutt', 'rivglim', 'sablepinch', 'lodestride', 'turrivet'],
      ladder: true,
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
        team: ['scrapmutt', 'rivglim'],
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
        team: ['tongpinch', 'sablepinch'],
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
        ai: 'aggressor',
        team: ['turrivet'],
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
      team: ['tinsbill', 'ohmbarb', 'tanglewisp', 'thrumbit', 'conduray'],
      ladder: true,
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
        team: ['thrumbit', 'ohmbarb'],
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
        team: ['tinsbill', 'tizzfly'],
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
        team: ['shockbarb', 'tanglewisp'],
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
      team: ['nettlepuff', 'zestink', 'tenebrit', 'sumpcrawl', 'spurbrawl', 'tarnewtle'],
      ladder: true,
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
        team: ['sumpcrawl', 'zestink'],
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
        team: ['tenebrit', 'nettlepuff'],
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
        team: ['tarnewtle', 'spurbrawl'],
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
      ai: 'aggressor',
      team: ['tongpinch', 'sunpray', 'twigjab', 'impkin>impugil', 'ridgetusk', 'sedgejab'],
      ladder: true,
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
        team: ['sedgejab', 'tongpinch'],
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
        team: ['lunspur', 'sunpray'],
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
        team: ['twigjab', 'shockbarb'],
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
      team: [
        'cowlwhip',
        'tenebrit',
        'twillow>taupillow',
        'tanglewisp>tanglemurk',
        'impkin>impshade',
        'slinkpaw',
      ],
      ladder: 40, // T25c: six Kindrels and a steeper climb (was 7 and 10‰), so the doubles hall can be 6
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
        team: ['tanglewisp', 'cowlwhip'],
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
        ai: 'disruptor',
        team: ['sablepinch', 'tenebrit'],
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
        team: ['tanglewisp', 'twillow'],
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
      team: [
        'zestink>zestoxin',
        'nimbdip>nimbstorm',
        'tuskpup>tuskfloe',
        'shockbarb',
        'sheenink',
        'shoalgill',
      ],
      ladder: 40, // T25c: a steeper climb (was 10‰), retuned to the halls' 55–85% band
      archetype: 'doubles pivot',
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
        team: ['ebbpinch', 'lunspur>lunbrute', 'tuskpup'],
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
        team: ['nimbdip', 'orbwade', 'shoalgill'],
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
        team: ['tinsbill', 'shockbarb', 'ohmbarb>ohmgulper'],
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
      team: [
        'scaldwade',
        'sootflit',
        'charlug>chartusk',
        'ignitad>ignaugur',
        'logcub',
        'impkin>impcinder',
        'sparkflue',
        'torchkin',
      ],
      ladder: true,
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
        team: ['charlug>chartusk', 'logcub'],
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
        team: ['sootflit', 'tektibun'],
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
        team: ['scaldwade', 'torchkin'],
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
        team: ['ignitad>ignaugur', 'sparkflue'],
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
