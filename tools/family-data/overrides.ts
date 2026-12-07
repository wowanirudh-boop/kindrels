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
    catalogText:
      'Taller and longer, with bigger clubs; it half-raises its new wings in a threat display before it strikes.',
  },
  // T23d: art redesigns keep the stats the old briefs generated (a balance track owns stats);
  // the new brief wording or anatomy would otherwise move them.
  brimbub: { base: { hp: 58, atk: 67, def: 51, spa: 72, spd: 57, spe: 45 } },
  brimboil: { base: { hp: 85, atk: 97, def: 75, spa: 104, spd: 83, spe: 66 } },
  cymbolt: { base: { hp: 42, atk: 84, def: 51, spa: 57, spd: 42, spe: 61 } },
  cymbastorm: { base: { hp: 63, atk: 123, def: 75, spa: 84, spd: 62, spe: 90 } },
  fossiclast: { base: { hp: 76, atk: 93, def: 148, spa: 62, spd: 63, spe: 58 } },
  tektibun: { base: { hp: 47, atk: 66, def: 59, spa: 87, spd: 44, spe: 39 } },
  tektiflare: { base: { hp: 69, atk: 92, def: 88, spa: 129, spd: 65, spe: 59 } },
  tektiforge: { base: { hp: 79, atk: 92, def: 100, spa: 113, spd: 63, spe: 55 } },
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
