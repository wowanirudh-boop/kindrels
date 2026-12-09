/**
 * Canopy room plans (track TOWNLIFE-canopy): every town's mending house and store, hand-drawn,
 * and the other rooms a player can enter (homes, a guild room, landmarks).
 *
 * The service rooms keep what a player looks for: the healer behind a desk facing the door, the
 * clerk behind a counter facing the door, a straight walk from the door to either. Everything
 * else differs by town: size, floor, décor and one local sign. The people's ids are the shared
 * service ids (`content/_lib/services.ts`: healer, visitor, resident, coach; shop-clerk,
 * shopper) plus the Canopy store's `regular`, so the townsfolk builders and the sprites read
 * them as before.
 *
 * Legend (`./townkit.ts` `roomLegend`): W wall · f o p u s floors (plain, moss, planks, stone,
 * sand) · m mat · j healer's desk · k store counter · S shelf or table · Q spring · P flowers ·
 * G planters · B hives · R roots · X ruin pillar · L lamp · Z brazier · w pool · F nets/rope ·
 * b crates · K fossil bones · A astra crystal · Y banners · D door.
 * Markers: H the healer or the clerk · 1 2 3 people · ! the notice · ? a local sign.
 */
import type { AreaSource } from '../../../../src/contracts/area';
import { mendingHouseId, SERVICE_DOOR, SERVICE_NPCS, storeId } from '../../../_lib/services';
import { STORE_REGULAR } from './store-regular';
import { type RoomSpec, room } from './townkit';

const CARE_NOTICE = 'Rest is free. If your team falls in battle, you wake up here.';
const STORE_NOTICE = 'Orbs to catch with, salves to heal, charms to hold.';

interface ServiceRoom {
  plan: readonly string[];
  under: string;
  colors: RoomSpec['colors'];
  /** The local sign's text. */
  local: string;
  /** The coach's facing (care rooms). */
  coach?: 'left' | 'right' | 'up' | 'down';
}

function careRoom(town: string, name: string, r: ServiceRoom): AreaSource {
  return room({
    id: mendingHouseId(town),
    name: `${name} mending house`,
    back: { areaId: town, warpId: SERVICE_DOOR.care },
    plan: r.plan,
    under: r.under,
    colors: r.colors,
    people: {
      H: { id: SERVICE_NPCS.healer, facing: 'down' },
      '1': { id: SERVICE_NPCS.careFolk[0], facing: 'left' },
      '2': { id: SERVICE_NPCS.careFolk[1], facing: 'right' },
      '3': { id: SERVICE_NPCS.coach, facing: r.coach ?? 'left' },
    },
    signs: {
      '!': { id: 'notice', text: CARE_NOTICE },
      '?': { id: 'local-notice', text: r.local },
    },
  });
}

function storeRoom(town: string, name: string, r: ServiceRoom): AreaSource {
  return room({
    id: storeId(town),
    name: `${name} store`,
    back: { areaId: town, warpId: SERVICE_DOOR.store },
    plan: r.plan,
    under: r.under,
    colors: r.colors,
    people: {
      H: { id: SERVICE_NPCS.clerk, facing: 'down' },
      '1': { id: SERVICE_NPCS.storeFolk[0], facing: 'right' },
      '2': { id: STORE_REGULAR, facing: 'left' },
    },
    signs: {
      '!': { id: 'notice', text: STORE_NOTICE },
      '?': { id: 'local-notice', text: r.local },
    },
  });
}

// ---- Mossgate: a small mossy cottage clinic and a village store ---------------------------

export const MOSSGATE_CARE = careRoom('mossgate', 'Mossgate', {
  plan: [
    'WWWWWWWWWWW',
    'WWWWWWWWWWW',
    'WGooQQQooGW',
    'W?ooooooooW',
    'WjjjjHjjjjW',
    'W!ooooooo1W',
    'WommmmmmmoW',
    'W2oooooo3oW',
    'WWWWWDWWWWW',
  ],
  under: 'o',
  colors: { wall: 0xd8d0a8, floor: 0x9ab070, mat: 0xd06a5a },
  local: 'Herbs from the pond bank: mint, moss-sorrel, sleepwort. Ask before picking.',
});

export const MOSSGATE_STORE = storeRoom('mossgate', 'Mossgate', {
  plan: [
    'WWWWWWWWWWWW',
    'WSSSWWWWGGGW',
    'WfffffffffbW',
    'WkkHkkffff1W',
    'W!ffffffffbW',
    'WffmmmmffffW',
    'W2ffffffff?W',
    'WWWWWWDWWWWW',
  ],
  under: 'f',
  colors: { wall: 0xd8ccb0, floor: 0xd8c8a0, mat: 0x4a7ac0 },
  local: 'Lost and found: one boot, two orbs (empty), a letter for Rootfall.',
});

// ---- Rootfall: rooms grown around the great roots -----------------------------------------

export const ROOTFALL_CARE = careRoom('rootfall', 'Rootfall', {
  plan: [
    'WWWWWWWWWWWWWW',
    'WRRWWWWWWWWWRW',
    'WRffffQQffffRW',
    'Wf?fffffffffRW',
    'WfjjjjjHjjjjfW',
    'W!ffffffffff1W',
    'WRfffmmmmfffRW',
    'WRf2fmmmmff3fW',
    'WffffffffffffW',
    'WWWWWWWDWWWWWW',
  ],
  under: 'f',
  colors: { wall: 0xb8a078, floor: 0xd8c8a8, mat: 0xc85a4a },
  local: 'The roots came through the wall in the spring. We built the beds around them.',
});

export const ROOTFALL_STORE = storeRoom('rootfall', 'Rootfall', {
  plan: [
    'WWWWWWWWWWWWW',
    'WBBWWSSSSSSSW',
    'WfffffffffffW',
    'WGfffkkkHkkkW',
    'W1fffffffff!W',
    'WffffmmmmfffW',
    'WSfffmmmmff?W',
    'W2fffffffffSW',
    'WWWWWWWWDWWWW',
  ],
  under: 'f',
  colors: { wall: 0xc8b088, floor: 0xd8c098, mat: 0x4a7ac0 },
  local: 'Rootfall honey, sold by the jar at the honey house. Not here. We tried.',
});

// ---- Highbough: plank rooms up in the trunk ------------------------------------------------

export const HIGHBOUGH_CARE = careRoom('highbough', 'Highbough', {
  plan: [
    'WWWWWWWWWWWW',
    'WLWWWWWWWWLW',
    'WppppQQppppW',
    'WpjjjjHjjjpW',
    'W!ppppppp1pW',
    'WPpppmmmpppW',
    'WppppmmmpppW',
    'W2pppmmmp3pW',
    'Wp?pppppppPW',
    'WWWWWWDWWWWW',
  ],
  under: 'p',
  colors: { wall: 0xa88a60, floor: 0xa07850, mat: 0xd06a5a },
  local: 'The floor sways in a high wind. That is the tree, not you. Rest easy.',
});

export const HIGHBOUGH_STORE = storeRoom('highbough', 'Highbough', {
  plan: [
    'WWWWWWWWWWW',
    'WSSSWWWSSSW',
    'WkkkkHkkkkW',
    'WppppppppLW',
    'W1ppppppp!W',
    'WFppmmmppFW',
    'WFppmmmpp2W',
    'W?pppppppSW',
    'WWWWWDWWWWW',
  ],
  under: 'p',
  colors: { wall: 0xa08060, floor: 0xa87e54, mat: 0x4a7ac0 },
  local: 'Rope by the arm’s length. Test every knot twice. The ground is far.',
});

// ---- Reefmouth: wide harbour rooms with tide tanks and nets --------------------------------

export const REEFMOUTH_CARE = careRoom('reefmouth', 'Reefmouth', {
  plan: [
    'WWWWWWWWWWWWWWW',
    'WwwWWWWWWWWWwwW',
    'WffffffQffffffW',
    'WfjjjjjjHjjjjfW',
    'W!fffffffffff1W',
    'WFfffffmmmffffW',
    'WFf2fffmmmff3fW',
    'Wss?ssssssssssW',
    'WWWWWWWWDWWWWWW',
  ],
  under: 'f',
  colors: { wall: 0xd8d8c8, floor: 0xe8e0c8, mat: 0x3a8ab0 },
  local: 'Wet feet stay by the door, please. Salt gets into everything.',
  coach: 'up',
});

export const REEFMOUTH_STORE = storeRoom('reefmouth', 'Reefmouth', {
  plan: [
    'WWWWWWWWWWWW',
    'WSSWWWWWSSSW',
    'WffffkkHkkfW',
    'WwfffffffffW',
    'Ww1fffffff!W',
    'WFffmmmmfffW',
    'WFffmmmmff2W',
    'Wsss?sssssSW',
    'WWWWWWWDWWWW',
  ],
  under: 'f',
  colors: { wall: 0xd0d4c8, floor: 0xe0dcc8, mat: 0x3a74c0 },
  local: 'Shore Orbs: dried in sea air for three days. Ask the boatwright why.',
});

// ---- Sinkward: stone rooms, lamps lit all day -----------------------------------------------

export const SINKWARD_CARE = careRoom('sinkward', 'Sinkward', {
  plan: [
    'WWWWWWWWWWWWW',
    'WLWWWWWWWWWLW',
    'WuuuuuQuuuuuW',
    'WujjjjHjjjjuW',
    'W!uuuuuuuuu1W',
    'WbuuummmuuubW',
    'WuuuummmuuuuW',
    'W2uuummmuu3uW',
    'Wuu?uuuuuuubW',
    'WWWWWWDWWWWWW',
  ],
  under: 'u',
  colors: { wall: 0xc8b898, floor: 0xb8b0a0, mat: 0xd06a5a },
  local: 'The crack in the floor appeared the night the sinkhole fell. We put a mat on it.',
});

export const SINKWARD_STORE = storeRoom('sinkward', 'Sinkward', {
  plan: [
    'WWWWWWWWWWWWWW',
    'WLSSSWWWWSSSLW',
    'WuuuuuuuuuuuuW',
    'WkkkkkkHkkuuuW',
    'W!uuuuuuuuu1uW',
    'WbuuummmmuuuuW',
    'Wb2uummmmuu?LW',
    'WWWWWWWDWWWWWW',
  ],
  under: 'u',
  colors: { wall: 0xc0b090, floor: 0xb8ac98, mat: 0x4a7ac0 },
  local: 'Lamp oil, wicks and rope. Everything for below the rim.',
});

// ---- Sunspire: tall warm rooms of old sun-stone --------------------------------------------

export const SUNSPIRE_CARE = careRoom('sunspire', 'Sunspire', {
  plan: [
    'WWWWWWWWWWWWWWW',
    'WZWWWWWWWWWWWZW',
    'WuuXuuuQuuuXuuW',
    'WujjjjjjHjjjjjW',
    'W!uuuuuuuuuuu1W',
    'WXuuuummmmuuuXW',
    'WuuuuummmmuuuuW',
    'W2uuuummmmuu3uW',
    'WZuu?uuuuuuuuZW',
    'WWWWWWWWDWWWWWW',
  ],
  under: 'u',
  colors: { wall: 0xe0c890, floor: 0xe6d29a, mat: 0xd0524a },
  local: 'Challengers rest first. Spectators wait outside, however loudly.',
});

export const SUNSPIRE_STORE = storeRoom('sunspire', 'Sunspire', {
  plan: [
    'WWWWWWWWWWWWW',
    'WYSSSWWWSSSYW',
    'WuuuuuuuuuuuW',
    'WuukkkHkkkuuW',
    'W1uuuuuuuuu!W',
    'WZuummmmmuuZW',
    'Wuuummmmmuu2W',
    'W?uuuuuuuuuSW',
    'WWWWWWDWWWWWW',
  ],
  under: 'u',
  colors: { wall: 0xd8b880, floor: 0xe0cc98, mat: 0x3a74c0 },
  local: 'Bracket rules: one team, any order, no refunds on charms.',
});

// ---- Homes, a guild room and landmarks ------------------------------------------------------

/** The door warp id of a home on its town map. */
export const HOME_DOOR = 'home-door';

function home(
  id: string,
  name: string,
  town: string,
  plan: readonly string[],
  under: string,
  colors: RoomSpec['colors'],
  people: RoomSpec['people'],
  local: string,
): AreaSource {
  return room({
    id,
    name,
    back: { areaId: town, warpId: HOME_DOOR },
    plan,
    under,
    colors,
    people,
    signs: { '?': { id: 'local-notice', text: local } },
  });
}

/** Rootfall's honey house: the apiary where the beekeepers work. */
export const ROOTFALL_HONEY_HOUSE = home(
  'rootfall-honey-house',
  'Rootfall honey house',
  'rootfall',
  [
    'WWWWWWWWWWWW',
    'WBBBWWWWBBBW',
    'WoooooooooGW',
    'WoSSoo1ooo?W',
    'WBoooo2oooBW',
    'WooooooooooW',
    'WGooooooooGW',
    'WWWWWDWWWWWW',
  ],
  'o',
  { wall: 0xc8a060, floor: 0x9ab070, mat: 0xd0a040 },
  {
    '1': { id: 'honey-wenna', facing: 'down' },
    '2': { id: 'honey-jory', facing: 'up', wander: 1 },
  },
  'Rootfall honey. The bees work the canopy flowers; we work the bees.',
);

/** Highbough's carvers' house: a family who copy the builders' carvings. */
export const HIGHBOUGH_CARVERS_HOUSE = home(
  'highbough-carvers-house',
  'Carvers’ house',
  'highbough',
  [
    'WWWWWWWWWWW',
    'WLWWWWWWWLW',
    'WpSSppppXpW',
    'Wpppp1pppPW',
    'Wp?ppppp2pW',
    'WppmmmmmppW',
    'WpppppppppW',
    'WWWWWDWWWWW',
  ],
  'p',
  { wall: 0xa88a60, floor: 0xa07850, mat: 0x8a5a9a },
  {
    '1': { id: 'carver-ysolde', facing: 'down' },
    '2': { id: 'carver-pell', facing: 'left' },
  },
  'A rubbing from the pyramid: a frame of threads, and figures kneeling under it.',
);

/** Reefmouth's boathouse: where the skiffs are built and the skiff-pullers rest. */
export const REEFMOUTH_BOATHOUSE = home(
  'reefmouth-boathouse',
  'Reefmouth boathouse',
  'reefmouth',
  [
    'WWWWWWWWWWWWWWWW',
    'WwwwwwWWWWWWWWZW',
    'WwwwwwpppppppppW',
    'WwwwwwppFFpp1ppW',
    'Wpppppppppppp?pW',
    'Wbpp2pppppppppbW',
    'WbppppppppppppbW',
    'WpppppppppppppFW',
    'WWWWWWWWDWWWWWWW',
  ],
  'p',
  { wall: 0x9a8a70, floor: 0xa07850, mat: 0x3a8ab0 },
  {
    '1': { id: 'crewhand-odo', facing: 'down' },
    '2': { id: 'crewhand-lin', facing: 'right' },
  },
  'Crew board. Pullers resting by the stove: three. Do not crowd them.',
);

/** Sinkward's dig office: the university's field room on the rim. */
export const SINKWARD_DIG_OFFICE = home(
  'sinkward-dig-office',
  'University dig office',
  'sinkward',
  [
    'WWWWWWWWWWWWW',
    'WKKWWWWWWAAWW',
    'WuuuuuuuuuuuW',
    'WuSSuu1uuSSuW',
    'Wuuuuuuuuuu?W',
    'WbuuuuuuuuuuW',
    'WbuuSSuu2uuKW',
    'WuuuuuuuuuuuW',
    'WWWWWWDWWWWWW',
  ],
  'u',
  { wall: 0xc8c0a8, floor: 0xb8b0a0, mat: 0x4a7ac0 },
  {
    '1': { id: 'assistant-wren', facing: 'down' },
    '2': { id: 'assistant-faro', facing: 'left' },
  },
  'Finds log. Day 1: a wheel of stone. Day 2: a second wheel. Day 3: it turned.',
);

/** Sunspire's challengers' lodge: where entrants wait for the bracket. */
export const SUNSPIRE_LODGE = home(
  'sunspire-lodge',
  'Challengers’ lodge',
  'sunspire',
  [
    'WWWWWWWWWWWWWW',
    'WYWWWWWWWWWWYW',
    'WuuuuuZZuuuuuW',
    'WuSSuuuuuuSSuW',
    'Wu?uuu1uuuuuuW',
    'WuSSuuuuuuSSuW',
    'Wuuuuuuuuu2uuW',
    'WZuuuuuuuuuuZW',
    'WWWWWWDWWWWWWW',
  ],
  'u',
  { wall: 0xe0c890, floor: 0xe6d29a, mat: 0xd0524a },
  {
    '1': { id: 'lodge-warden-sef', facing: 'down' },
    '2': { id: 'entrant-coralie', facing: 'left', wander: 1 },
  },
  'Past champions: the names are carved, then painted, then carved again.',
);
