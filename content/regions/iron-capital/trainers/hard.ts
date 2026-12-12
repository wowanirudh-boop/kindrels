/**
 * Hard- and Master-only trainers before the Iron Capital's first hall (owner decisions v0.75 and
 * v0.76; track LEADERS-iron-capital): on Hard and Master the levels rise, and a player who fights
 * only what the region offers (no wild battles) must still reach each hall within four levels of
 * its raised ace. planning/difficulty/STATUS.md's table puts the whole shortfall before the first
 * hall (Metal), so these stand on the four roads that lead to it. Teams of six use the region's
 * least-used families, overlap no other team by half, and keep every family under the cap on every
 * difficulty. Generated; see planning/leaders-iron-capital/STATUS.md.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { Difficulty, TrainerDef } from '../../../../src/contracts/trainer';
import { CLASS, type MemberSpec, spot, type TrainerSpot, trainer } from './common';

/** Near the hall's floor once Hard (×1.05) or Master (×1.10) raise them. */
const REL: RelLevel = [200, 230];
const HARD_MASTER: readonly Difficulty[] = ['hard', 'master'];
const MASTER: readonly Difficulty[] = ['master'];

interface Extra {
  id: string;
  name: string;
  title: string;
  area: string;
  s: number;
  at: readonly [number, number];
  on: readonly Difficulty[];
  team: MemberSpec[];
  intro: string;
  defeat: string;
}

const EXTRAS: readonly Extra[] = [
  {
    id: 'smelter-road-branka',
    name: 'Branka',
    title: 'Furnace veteran',
    area: 'smelter-road',
    s: 50,
    at: [3, 1],
    on: HARD_MASTER,
    team: ['slinkpaw', 'asterfist', 'illumite', 'thatchgeck', 'thrasaur', 'turrivet'],
    intro: 'Forty years at the furnace. You are a short shift.',
    defeat: 'Longer than I thought. Clock out.',
  },
  {
    id: 'harvest-lane-ctibor',
    name: 'Ctibor',
    title: 'Shift boss',
    area: 'harvest-lane',
    s: 80,
    at: [1, 1],
    on: HARD_MASTER,
    team: ['tongpinch', 'lodestride', 'tombcarp', 'trellshade', 'lithgaze', 'fieldbore'],
    intro: 'Every tram runs on time. Every challenger gets inspected.',
    defeat: 'Ticket stamped. Ride on.',
  },
  {
    id: 'depot-row-dagmar',
    name: 'Dagmar',
    title: 'Tram inspector',
    area: 'depot-row',
    s: 100,
    at: [1, 4],
    on: HARD_MASTER,
    team: ['lodestride', 'turrivet', 'spurbrawl', 'tapermoth', 'trellshade', 'conduray'],
    intro: 'A weld holds or it does not. Let us find out which.',
    defeat: 'It held. Annoyingly.',
  },
  {
    id: 'slagfield-emmerich',
    name: 'Emmerich',
    title: 'Rail welder',
    area: 'slagfield',
    s: 150,
    at: [1, 1],
    on: HARD_MASTER,
    team: [
      'nivisnout',
      'spurbrawl',
      'thatchgeck',
      'fenstilt',
      'fieldbore',
      'illumite',
      { m: 'sunpray', on: ['hard'] },
    ],
    intro: 'I buy scrap by the ton. You weigh very little.',
    defeat: 'Heavier than you look.',
  },
  {
    id: 'smelter-road-frida',
    name: 'Frida',
    title: 'Scrap dealer',
    area: 'smelter-road',
    s: 50,
    at: [8, 1],
    on: MASTER,
    team: ['spurbrawl', 'tapermoth', 'thatchgeck', 'thrasaur', 'lithgaze', 'lunspur'],
    intro: 'The forge eats the weak first. Shall we see?',
    defeat: 'Not eaten. Not today.',
  },
  {
    id: 'harvest-lane-gustl',
    name: 'Gustl',
    title: 'Ironmonger',
    area: 'harvest-lane',
    s: 80,
    at: [6, 1],
    on: MASTER,
    team: ['spurbrawl', 'tapermoth', 'zoltpillar', 'tanglewisp', 'orbwade', 'scaldwade'],
    intro: 'I rake the slag so the iron runs clean. Step in.',
    defeat: 'Clean run. Go on.',
  },
  {
    id: 'depot-row-hanka',
    name: 'Hanka',
    title: 'Slag raker',
    area: 'depot-row',
    s: 100,
    at: [6, 4],
    on: MASTER,
    team: ['spurbrawl', 'tapermoth', 'fieldbore', 'ryefawn', 'slinkpaw', 'sunpray'],
    intro: 'Bellows up, fire high. Can you keep the heat?',
    defeat: 'You kept it. I am impressed.',
  },
  {
    id: 'slagfield-ignaz',
    name: 'Ignaz',
    title: 'Bellows hand',
    area: 'slagfield',
    s: 150,
    at: [6, 1],
    on: MASTER,
    team: ['tapermoth', 'thatchgeck', 'sunpray', 'illumite', 'scaldwade', 'seedgaze'],
    intro: 'Six rivets, six Kindrels. Count them.',
    defeat: 'All six held. Good.',
  },
  {
    id: 'smelter-road-jarka',
    name: 'Jarka',
    title: 'Rivet foreman',
    area: 'smelter-road',
    s: 50,
    at: [13, 1],
    on: MASTER,
    team: ['tapermoth', 'thatchgeck', 'tongpinch', 'ryefawn', 'silkchime', 'tanglewisp'],
    intro: 'Every crate on this road passes my desk. So do you.',
    defeat: 'Stamped and cleared. Go.',
  },
];

const CLASSES = [
  CLASS.warden,
  CLASS.combat,
  CLASS.tactician,
  CLASS.artificer,
  CLASS.naturalist,
  CLASS.beastmaster,
];
const idOf = (e: Extra) => `ic-${e.id}`;

export const IRON_CAPITAL_HARD_TRAINERS: readonly TrainerDef[] = EXTRAS.map((e, i) =>
  trainer({
    id: idOf(e),
    name: e.name,
    title: e.title,
    role: 'route',
    rel: REL,
    s: e.s,
    cls: CLASSES[i % CLASSES.length],
    ai: 'adaptive',
    team: e.team,
    intro: e.intro,
    defeat: e.defeat,
    difficulties: e.on,
  }),
);

export const IRON_CAPITAL_HARD_SPOTS: readonly TrainerSpot[] = EXTRAS.map((e) =>
  spot(idOf(e), e.area, e.at[0], e.at[1], 'down'),
);
