/**
 * Hand tuning that survives a rerun of the generator: per-form stat spreads, talent paths,
 * evolution conditions (keyed by the form evolved into) and catalog text. Each entry names
 * the batch that set it. Stat overrides must keep the generated total.
 */
import type { BaseStats, EvoCondition } from '../../src/contracts/form';
import type { ItemId } from '../../src/contracts/ids';

export interface FormOverride {
  base?: BaseStats;
  roleStats?: BaseStats;
  primary?: 'atk' | 'spa';
  /** An authored slot for utility or a matching attack, swapping with its current slot if present. */
  learnAt?: readonly [level: number, move: string];
  talentPaths?: readonly [string, string, string];
  /** Conditions on the edge that evolves into this form. */
  conditions?: EvoCondition[];
  catalogText?: string;
}

const climate = (c: 'cold' | 'plains' | 'forest' | 'coast' | 'arid' | 'hot'): EvoCondition[] => [
  { kind: 'habitat', climate: c },
];
const underground: EvoCondition[] = [{ kind: 'habitat', underground: true }];
const catalyst = (itemId: string): EvoCondition[] => [{ kind: 'catalyst', itemId: itemId as ItemId }];

export const FORM_OVERRIDES: Readonly<Record<string, FormOverride>> = {
  // The grounded, fault-backed dragon can send a tremor through its strong legs.
  riftcub: { learnAt: [212, 'tremor-stomp'] },
  // v0.85 physical bruiser, keeping its original 507 points.
  xylodrake: { roleStats: { hp: 80, atk: 120, def: 105, spa: 45, spd: 75, spe: 82 } },
  // v0.83: resolve tied attacks from the line's moves, role trees and earlier forms.
  kerafrill: { primary: 'atk' },
  keraplume: { primary: 'atk' },
  newtshade: { primary: 'spa', learnAt: [18, 'undertow'] },
  newtwraith: { primary: 'spa' },
  spangcrest: { primary: 'spa' },
  thrumcoil: { primary: 'atk' },
  // Match the early moves: Fenstilt's Normal attacks and Zodivolt's electric ranged attacks.
  fenstilt: { primary: 'atk' },
  fenstride: { primary: 'atk' },
  phosmander: { learnAt: [127, 'blaze-rush'] },
  taupillow: { conditions: underground, learnAt: [127, 'fault-line'] },
  zenorbit: { learnAt: [142, 'silver-mist'] },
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
  tanglemurk: { conditions: underground },
  // P08: regional branch conditions from the briefs.
  leamstorm: { primary: 'atk', conditions: [{ kind: 'weather', weather: 'storm' }] },
  leachmaul: { conditions: climate('hot') },
  lomhollow: { conditions: climate('plains') },
  // P11: a colossal headland dragon should not be fast and frail (30 from speed to HP).
  promontyr: { base: { hp: 103, atk: 140, def: 131, spa: 90, spd: 81, spe: 70 } },
  // P12: the fighting brawler is physical (atk and spa swapped).
  ursabrawl: { base: { hp: 95, atk: 115, def: 69, spa: 94, spd: 82, spe: 67 } },
  // P16: First Wilds storms, as the brief says.
  zodivolt: { primary: 'spa', conditions: [{ kind: 'weather', weather: 'storm' }] },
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
    catalogText:
      'Longer and stretched out like a twig; it rears its fore-body steeply with bigger knotted clubs up in a guard.',
  },
  // EVO (design document §12 v0.21): stone/catalyst evolution. Each edge keeps its EP; only the
  // condition is new, a catalyst whose element the evolved form gains (planning/gap-evo/STATUS.md).
  starcoil: { conditions: catalyst('starfall-shard') },
  forgewyrm: { conditions: catalyst('wyrmhide-flake') },
  seedroller: { conditions: catalyst('verdant-seed') },
  beaconbill: { conditions: catalyst('halo-prism') },
  stiltsprout: { conditions: catalyst('brine-pearl') },
  choirwing: { conditions: catalyst('echo-shell') },
  kilnthorn: { conditions: catalyst('kindling-core') },
  rimeheron: { conditions: catalyst('rime-crystal') },
  pennantom: { conditions: catalyst('gloam-feather') },
};

/**
 * Renamed families keep the id they were generated under as the seed of the generator's
 * deterministic choices (stat jitter, stat leanings, coverage tie-breaks), so a rename changes
 * no stats or learnsets. New family id → seed id (N1 rename wave, 2026-12-07).
 */
export const SEED_IDS: Readonly<Record<string, string>> = {
  pugstilt: 'pugrill',
  spangbask: 'sporestar',
  chimarrow: 'candlecap',
  conewraith: 'wraithcoil',
  cosmoflare: 'cosmolamp',
  cowlwhip: 'cowlspin',
  crinoplume: 'ammorbit',
  dripseed: 'dropod',
  furlcoil: 'furlin',
  gaunstrike: 'galvantis',
  gnawchick: 'gizzchick',
  gristkit: 'grizzpark',
  gusherpup: 'geypup',
  kragtitan: 'kragtusk',
  maulbruin: 'maulpaw',
  moxidart: 'moxling',
  muckdrift: 'muckpad',
  oasthatch: 'oastchick',
  prongstat: 'prickstat',
  ridgetusk: 'undertusk',
  sablepinch: 'sablespin',
  shockbarb: 'shockfin',
  slateling: 'shagling',
  spurbrawl: 'croakbrawl',
  thatchgeck: 'twinkgeck',
  woblobe: 'wobfin',
  zenorbit: 'zenibound',
};

/** The id that seeds a family's generated data. */
export const seedId = (familyId: string): string => SEED_IDS[familyId] ?? familyId;
