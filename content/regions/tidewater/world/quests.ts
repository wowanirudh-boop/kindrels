/**
 * Tidewater's side quests (track NPC-CORE demo; reworked by track TOWNLIFE-tidewater). Each
 * town has a local problem that leads to at least one quest, started by a town person:
 *
 * | Town           | Quest                  | Kind                         | Middle step                     |
 * | -------------- | ---------------------- | ---------------------------- | ------------------------------- |
 * | Cradlewater    | The lucky float        | fetch                        | pick up the float, Glasswater   |
 * | Stiltmoor      | Reeds in the gates     | story step (ask a witness)   | the reed cutter, Glasswater     |
 * | Stiltmoor      | Something on the Wrack | catch a Kindrel              | catch it under the Wrack stilts |
 * | Lantern Market | Lost in the fog        | find a person                | Wick, in the Fogreed Maze       |
 * | Saltreach      | The seaward pans       | battle                       | the salt poacher, Eveningtide   |
 * | Upriver Mill   | The stopped wheel      | battle a wild Kindrel        | the thing in the mill race      |
 * | Delta Crown    | The blank line         | story step (ask a witness)   | the survey clerk's office       |
 *
 * Rewards are orbs, salves and held items: never a manual, never a sellable find, so neither the
 * crest manual order nor the store's find cap moves. The reeds quest lives in `./scripts.ts`.
 */
import type { AreaObjectSource } from '../../../../src/contracts/area';
import { sideQuest } from '../../../_lib/sideQuest';
import { errand } from './errands';

// --- Cradlewater: the fisher's lucky float (fetch) -------------------------------------------

export const FLOAT_QUEST = sideQuest('tidewater', {
  id: 'lucky-float',
  title: 'The lucky float',
  giver: { area: 'cradlewater', npc: 'float-fisher', speaker: 'Fisher Arlo' },
  ask: [
    ['My lucky float drifted off on the tide.', 'It washed up on Glasswater Flats, past Stiltmoor.'],
    ['It sits by the lagoon, I bet. Could you fetch it?'],
  ],
  reminder: [['Any sign of my float? Look by the lagoon on the flats.']],
  find: {
    kind: 'item',
    area: 'glasswater-flats',
    x: 28,
    y: 12,
    item: 'lucky-float',
    label: 'Find the fisher’s float by the lagoon on Glasswater Flats.',
  },
  returnLabel: 'Take the float back to Fisher Arlo in Cradlewater.',
  thanks: [['My float! Not a scratch on it.', 'Here, take these for your trouble.']],
  reward: { item: 'keen-orb', qty: 2 },
  after: [['The fish bite again. Must be the float.']],
});

/** The float on the flats (absent until the fisher asks). */
export const FLOAT_QUEST_PICKUP = FLOAT_QUEST.pickup as NonNullable<typeof FLOAT_QUEST.pickup>;

/** The fisher, on the hatchery pool's planks in Cradlewater. */
export const FLOAT_QUEST_FISHER: AreaObjectSource = {
  kind: 'npc',
  id: 'float-fisher',
  x: 19,
  y: 14,
  facing: 'down',
};

// --- Stiltmoor: something gnawing the Wrack stilts (catch) ------------------------------------

export const WRACK_QUEST = errand({
  id: 'wrack-gnawer',
  title: 'Something on the Wrack',
  giver: { area: 'stiltmoor', npc: 'gauge-keeper', speaker: 'Gauge keeper Fen' },
  ask: [
    ['The gauge read wrong all week. I went to look.', 'Something is gnawing the stilts out on the Wrack.'],
    ['Don’t chase it off. It only comes back.', 'Catch it, and I’ll find it a lagoon of its own.'],
  ],
  reminder: [['Out on the Wrack, the mud bar past the fish market.', 'Look for fresh gnaw marks.']],
  step: {
    kind: 'wild',
    area: 'stiltmoor',
    spot: 'gnawed-stilt',
    before: [['Fresh gnaw marks on the stilt. Something splashes!']],
    idle: [['An old stilt, gnawed thin near the mud.']],
    form: 'bobspin',
    relLevel: [80, 120],
    win: 'caught',
    retry: [['It slipped back under the planks. It will be back.']],
    label: 'Catch whatever gnaws the stilts on the Wrack, in Stiltmoor.',
  },
  returnLabel: 'Tell Gauge keeper Fen in Stiltmoor’s Tide Square.',
  thanks: [['Caught it? Good. The gauge will read true again.', 'Take this. It kept my old knees dry.']],
  reward: { item: 'bark-vest' },
  after: [['The gauge reads true. Spring tide is still coming.', 'But at least now we’ll know when.']],
});

// --- Lantern Market: the lamp-wick boy lost in the fog (find a person) ------------------------

export const FOG_QUEST = sideQuest('tidewater', {
  id: 'lost-in-fog',
  title: 'Lost in the fog',
  giver: { area: 'lantern-market', npc: 'lantern-seller', speaker: 'Lantern seller Iri' },
  ask: [
    ['My apprentice Wick went into the Fogreed Maze at dawn.', 'Fogreed makes the best lamp wicks.'],
    ['He should be back by now. He isn’t.', 'Would you look for him? West, past the ring.'],
  ],
  reminder: [['Wick is somewhere in the maze. He hums when he’s scared.']],
  find: {
    kind: 'talk',
    area: 'fogreed-maze',
    npc: 'lost-apprentice',
    speaker: 'Apprentice Wick',
    lines: [
      ['Oh! A person! I’ve passed this same reed four times.', 'I named it Gerald.'],
      ['The market is east? Keep the mangrove behind me?', 'Right. Tell Iri I’m coming. With wicks.'],
    ],
    otherwise: [['The fog makes the best wicks.', 'And the worst maps.']],
    label: 'Find Wick, Iri’s apprentice, in the Fogreed Maze.',
  },
  returnLabel: 'Tell Lantern seller Iri at Lantern Market that Wick is safe.',
  thanks: [['He’s on his way? With wicks? Of course he is.', 'Thank you. Take this; it helps you see far.']],
  reward: { item: 'sight-lens' },
  after: [['Wick is grounded. Well, barged.', 'He’s cutting wicks on deck where I can see him.']],
});

// --- Saltreach: someone rakes the seaward pans (battle) ---------------------------------------

export const PANS_QUEST = errand({
  id: 'seaward-pans',
  title: 'The seaward pans',
  giver: { area: 'saltreach', npc: 'pan-reeve', speaker: 'Pan reeve Mott' },
  ask: [
    ['Someone rakes our seaward salt by night.', 'Footprints lead west, out onto Eveningtide Flats.'],
    ['Find who it is, and make them stop.', 'Politely, if you can. A battle, if you can’t.'],
  ],
  reminder: [['The footprints go west onto Eveningtide Flats.', 'Look near the pans’ old sea-wall.']],
  step: {
    kind: 'trainer',
    trainer: 'tidewater-eveningtide-cole',
    label: 'Stop the salt poacher on Eveningtide Flats.',
  },
  returnLabel: 'Tell Pan reeve Mott in Saltreach who was taking the salt.',
  thanks: [
    ['Cole? His pans washed away two springs ago.', 'I’ll give him work, not trouble.'],
    ['Thank you. This calms a Kindrel under fire.'],
  ],
  reward: { item: 'calm-pendant' },
  after: [['Cole rakes for me now. Same salt, fewer footprints.']],
});

// --- Upriver Mill: something has stopped the wheel (wild battle) ------------------------------

export const WHEEL_QUEST = errand({
  id: 'stopped-wheel',
  title: 'The stopped wheel',
  giver: { area: 'upriver-mill', npc: 'wheelwright', speaker: 'Wheelwright Tamsin' },
  ask: [
    ['The wheel stopped dead this morning.', 'The race is full of reeds. And something in them.'],
    ['It snaps at anyone who reaches in.', 'Could you shift it? It sits by the bank, south of the bridge.'],
  ],
  reminder: [['The jam is in the race, just south of the footbridge.', 'East bank.']],
  step: {
    kind: 'wild',
    area: 'upriver-mill',
    spot: 'race-jam',
    before: [['Reeds and sticks jammed in the race. Something hisses!']],
    idle: [['The race runs clear. The wheel turns.']],
    form: 'tarnewtle',
    relLevel: [210, 250],
    win: 'beaten',
    retry: [['It sank back under the reeds. The race is still jammed.']],
    label: 'Clear the thing jamming the mill race in Upriver Mill.',
  },
  returnLabel: 'Tell Wheelwright Tamsin the race is clear.',
  thanks: [['Listen to that. The wheel is turning.', 'Floodplain reeds, again. Here, for your trouble.']],
  reward: { item: 'stamina-draught', qty: 3 },
  after: [['The floods wash the reeds down. The race catches them.', 'Gates downstream would help. Or not.']],
});

// --- Delta Crown: what the berth is for (story step) ------------------------------------------

export const BERTH_QUEST = sideQuest('tidewater', {
  id: 'blank-line',
  title: 'The blank line',
  giver: { area: 'delta-crown', npc: 'ship-spotter', speaker: 'Ship spotter Lark' },
  ask: [
    ['That surveyor keeps measuring the channel.', 'Forty-two feet. What sails in forty-two feet of water?'],
    [
      'His clerk keeps the survey office, by the circle.',
      'Ask what the berth is for. I can’t; he knows my face.',
    ],
  ],
  reminder: [['The survey office is the brick house west of the circle.', 'Ask the clerk.']],
  find: {
    kind: 'talk',
    area: 'delta-crown-survey-office',
    npc: 'survey-clerk',
    speaker: 'Survey clerk Dunstan',
    lines: [
      ['What the berth is for? The plan says "ships".', 'Big ones. The Ministry’s own, not the guild’s.'],
      ['More than that, I’m not told. I measure.', 'Mr Hollin does the knowing.'],
    ],
    otherwise: [['Depths, widths, tides. I write it all down.', 'Mr Hollin reads it. Nobody else.']],
    label: 'Ask the survey clerk in Delta Crown what the berth is for.',
  },
  returnLabel: 'Tell Ship spotter Lark what the clerk said.',
  thanks: [['The Ministry’s own ships, in our delta?', 'Marsh should hear that. Here, take these.']],
  reward: { item: 'keen-orb', qty: 3 },
  after: [['I watch the channel now. Nothing big yet.', 'If it comes, I’ll see it first.']],
});

/** The new quests' givers and spots, for `./scripts.ts`. */
export const TOWNLIFE_QUESTS = [FLOAT_QUEST, WRACK_QUEST, FOG_QUEST, PANS_QUEST, WHEEL_QUEST, BERTH_QUEST];
