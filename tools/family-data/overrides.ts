/**
 * Hand tuning that survives a rerun of the generator: per-form stat spreads, talent paths,
 * evolution conditions (keyed by the form evolved into) and catalog text. Each entry names
 * the batch that set it. Stat overrides must keep the generated total.
 */
import type { BaseStats, EvoCondition } from '../../src/contracts/form';

export interface FormOverride {
  base?: BaseStats;
  talentPaths?: readonly [string, string, string];
  /** Conditions on the edge that evolves into this form. */
  conditions?: EvoCondition[];
  catalogText?: string;
}

const climate = (c: 'cold' | 'plains' | 'forest' | 'coast' | 'arid' | 'hot'): EvoCondition[] => [
  { kind: 'habitat', climate: c },
];
const underground: EvoCondition[] = [{ kind: 'habitat', underground: true }];

export const FORM_OVERRIDES: Readonly<Record<string, FormOverride>> = {
  // P04: Terrace regional branches take a climate that matches their place (Terrace habitats
  // are not registered content yet); Imprime rain → snow; Itchpounce is a jumping spider.
  fengale: { conditions: climate('cold') },
  firnseer: { conditions: climate('plains') },
  folighast: { conditions: climate('forest') },
  furlspring: { conditions: climate('coast') },
  ignilorn: { conditions: climate('cold') },
  imprime: { conditions: [{ kind: 'weather', weather: 'snow' }] },
  itchpounce: {
    conditions: climate('plains'),
    base: { hp: 75, atk: 105, def: 78, spa: 70, spd: 80, spe: 93 },
  },
  // P14: Terrillow is a heavy ground swift, not a fast flier; branch habitats; middle-stage text.
  terrillow: {
    conditions: climate('arid'),
    base: { hp: 82, atk: 92, def: 118, spa: 70, spd: 78, spe: 76 },
    talentPaths: ['stoneguard', 'bulwark', 'tempo'],
  },
  taupillow: { conditions: underground },
  tanglemurk: { conditions: underground },
  // P08: regional branch conditions from the briefs.
  leamstorm: { conditions: [{ kind: 'weather', weather: 'storm' }] },
  leachmaul: { conditions: climate('hot') },
  lomhollow: { conditions: climate('plains') },
  // P11: a colossal headland dragon should not be fast and frail (30 from speed to HP).
  promontyr: { base: { hp: 103, atk: 140, def: 131, spa: 90, spd: 81, spe: 70 } },
  // P12: the fighting brawler is physical (atk and spa swapped).
  ursabrawl: { base: { hp: 95, atk: 115, def: 69, spa: 94, spd: 82, spe: 67 } },
  // P16: First Wilds storms, as the brief says.
  zodivolt: { conditions: [{ kind: 'weather', weather: 'storm' }] },
  tarslink: {
    catalogText:
      'Longer, the tail raised in a warning arch, a skin-fold seam along the flank and more warts on its back ridge.',
  },
  torchlope: {
    catalogText:
      'Taller on long jointed legs; its ember mane climbs higher up the neck and a glowing vent seam opens down its throat.',
  },
  tuffdigger: {
    catalogText:
      'Long and low in a digging stance, head down and claws thrust forward; taller strata plates crowd its spine.',
  },
  twigbrawl: {
    base: { hp: 83, atk: 112, def: 77, spa: 54, spd: 54, spe: 62 },
    catalogText:
      'Longer and stretched out like a twig; it rears its fore-body steeply with bigger knotted clubs up in a guard.',
  },
  // T23c-franchise: the franchise look-alike redesigns changed briefs and anatomy, which moved the
  // generated spreads; art redesigns do not change stats, so each form keeps its pre-redesign base.
  nectwade: { base: { hp: 69, atk: 65, def: 51, spa: 53, spd: 63, spe: 53 } },
  nectopond: { base: { hp: 109, atk: 93, def: 74, spa: 76, spd: 91, spe: 71 } },
  noctkit: { base: { hp: 47, atk: 76, def: 48, spa: 73, spd: 48, spe: 71 } },
  noctvolt: { base: { hp: 67, atk: 110, def: 70, spa: 105, spd: 69, spe: 102 } },
  rheokit: { base: { hp: 39, atk: 77, def: 37, spa: 64, spd: 38, spe: 63 } },
  rheowyrm: { base: { hp: 55, atk: 107, def: 51, spa: 84, spd: 53, spe: 88 } },
  rheostorm: { base: { hp: 67, atk: 130, def: 62, spa: 108, spd: 64, spe: 107 } },
  rheoblaze: { base: { hp: 68, atk: 133, def: 63, spa: 110, spd: 66, spe: 98 } },
  cogwhorl: { base: { hp: 45, atk: 44, def: 88, spa: 60, spd: 51, spe: 39 } },
  cogchamber: { base: { hp: 61, atk: 61, def: 120, spa: 83, spd: 69, spe: 53 } },
  cogsage: { base: { hp: 75, atk: 74, def: 147, spa: 101, spd: 85, spe: 65 } },
  ammorbit: { base: { hp: 60, atk: 64, def: 110, spa: 116, spd: 76, spe: 63 } },
  wraithcoil: { base: { hp: 84, atk: 84, def: 139, spa: 132, spd: 100, spe: 69 } },
  hoopcoil: { base: { hp: 42, atk: 67, def: 62, spa: 59, spd: 47, spe: 56 } },
  hoopmarch: { base: { hp: 61, atk: 99, def: 92, spa: 87, spd: 70, spe: 84 } },
  hoopflare: { base: { hp: 61, atk: 93, def: 92, spa: 94, spd: 75, spe: 78 } },
  snugcheek: { base: { hp: 88, atk: 65, def: 55, spa: 50, spd: 51, spe: 43 } },
  stashcheek: { base: { hp: 128, atk: 95, def: 80, spa: 73, spd: 74, spe: 62 } },
  whambud: { base: { hp: 52, atk: 92, def: 49, spa: 55, spd: 56, spe: 56 } },
  whamdome: { base: { hp: 83, atk: 137, def: 70, spa: 78, spd: 78, spe: 74 } },
  croakbrawl: { base: { hp: 83, atk: 110, def: 89, spa: 56, spd: 81, spe: 59 } },
  jadebud: { base: { hp: 61, atk: 48, def: 39, spa: 70, spd: 55, spe: 32 } },
  jadethorn: { base: { hp: 85, atk: 65, def: 53, spa: 97, spd: 75, spe: 50 } },
  jadefrond: { base: { hp: 104, atk: 81, def: 65, spa: 120, spd: 93, spe: 62 } },
  jadewraith: { base: { hp: 103, atk: 81, def: 66, spa: 125, spd: 88, spe: 62 } },
  elmsprig: { base: { hp: 45, atk: 58, def: 56, spa: 42, spd: 54, spe: 42 } },
  elmbarrow: { base: { hp: 62, atk: 86, def: 78, spa: 58, spd: 75, spe: 58 } },
  elmbastion: { base: { hp: 87, atk: 101, def: 96, spa: 72, spd: 93, spe: 68 } },
  narwee: { base: { hp: 82, atk: 75, def: 50, spa: 57, spd: 61, spe: 40 } },
  spirewhal: { base: { hp: 119, atk: 108, def: 72, spa: 82, spd: 87, spe: 57 } },
  pagofin: { base: { hp: 67, atk: 67, def: 44, spa: 50, spd: 54, spe: 39 } },
  pagofloe: { base: { hp: 83, atk: 91, def: 68, spa: 68, spd: 73, spe: 58 } },
  pagorime: { base: { hp: 112, atk: 117, def: 73, spa: 84, spd: 89, spe: 66 } },
  oastchick: { base: { hp: 48, atk: 69, def: 41, spa: 70, spd: 41, spe: 41 } },
  oastrunner: { base: { hp: 67, atk: 95, def: 57, spa: 97, spd: 57, spe: 57 } },
  oastcrown: { base: { hp: 91, atk: 122, def: 68, spa: 117, spd: 68, spe: 64 } },
  oastvolt: { base: { hp: 92, atk: 109, def: 69, spa: 115, spd: 69, spe: 76 } },
  squallow: { base: { hp: 123, atk: 81, def: 77, spa: 90, spd: 99, spe: 172 } },
  xylonip: { base: { hp: 50, atk: 64, def: 68, spa: 52, spd: 52, spe: 61 } },
  xylostag: { base: { hp: 73, atk: 93, def: 99, spa: 76, spd: 76, spe: 90 } },
  xylodrake: { base: { hp: 70, atk: 113, def: 95, spa: 76, spd: 72, spe: 81 } },
  gristkit: { base: { hp: 75, atk: 51, def: 44, spa: 72, spd: 47, spe: 58 } },
  gristshade: { base: { hp: 110, atk: 75, def: 64, spa: 105, spd: 68, spe: 85 } },
  dukehop: { base: { hp: 42, atk: 81, def: 58, spa: 50, spd: 43, spe: 53 } },
  dukejab: { base: { hp: 58, atk: 111, def: 79, spa: 68, spd: 59, spe: 72 } },
  dukevolt: { base: { hp: 79, atk: 133, def: 95, spa: 88, spd: 70, spe: 82 } },
  twigjab: { base: { hp: 62, atk: 83, def: 56, spa: 40, spd: 39, spe: 42 } },
  twigmaul: { base: { hp: 103, atk: 137, def: 94, spa: 66, spd: 66, spe: 76 } },
  twigwader: { base: { hp: 116, atk: 125, def: 96, spa: 67, spd: 73, spe: 65 } },
  muckpad: { base: { hp: 78, atk: 62, def: 52, spa: 44, spd: 62, spe: 42 } },
  muckbloom: { base: { hp: 114, atk: 92, def: 76, spa: 65, spd: 92, spe: 61 } },
  chandlewisp: { base: { hp: 79, atk: 76, def: 82, spa: 97, spd: 96, spe: 72 } },
};

/**
 * Renamed families keep the id they were generated under as the seed of the generator's
 * deterministic choices (stat jitter, stat leanings, coverage tie-breaks), so a rename changes
 * no stats or learnsets. New family id → seed id (N1 rename wave, 2026-12-07).
 */
export const SEED_IDS: Readonly<Record<string, string>> = {
  chandlewisp: 'candlecap',
  cosmoflare: 'cosmolamp',
  dripseed: 'dropod',
  furlcoil: 'furlin',
  gaunstrike: 'galvantis',
  gnawchick: 'gizzchick',
  gristkit: 'grizzpark',
  gusherpup: 'geypup',
  kragtitan: 'kragtusk',
  maulbruin: 'maulpaw',
  moxidart: 'moxling',
  prongstat: 'prickstat',
  ridgetusk: 'undertusk',
  shockbarb: 'shockfin',
  slateling: 'shagling',
  thatchgeck: 'twinkgeck',
  woblobe: 'wobfin',
  zenorbit: 'zenibound',
};

/** The id that seeds a family's generated data. */
export const seedId = (familyId: string): string => SEED_IDS[familyId] ?? familyId;
