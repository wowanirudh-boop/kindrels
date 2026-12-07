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

const climate = (c: 'cold' | 'plains' | 'forest' | 'coast' | 'arid'): EvoCondition[] => [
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
};
