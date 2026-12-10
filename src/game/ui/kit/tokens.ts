/**
 * Design tokens (ui-ux draft §3.9): space, radius, colour, type, motion and z layers.
 * Sizes are in design pixels (dp); CSS turns them into CSS px through `--kr-dp` (= k).
 * The theme is the warm "paper and ink" look.
 */
import type { Settings } from '../../../contracts/ui';
import { inkOn } from './color';

/** The 4 dp spacing scale. */
export const SPACE = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, 6: 32, 7: 48 } as const;
export const RADIUS = { s: 4, m: 8, l: 14, pill: 999 } as const;

export const COLOR = {
  ink: '#1F2D3A',
  inkSoft: '#4B5C6B',
  paper: '#FBF7EE',
  paperDeep: '#EFE6D3',
  card: '#FFFDF8',
  line: '#1F2D3A',
  accent: '#A4441F',
  accentInk: '#FFFDF8',
  danger: '#C93B2F',
  focus: '#FFD23F',
  focusEdge: '#1F2D3A',
  scrim: '#141E28',
  hpGood: '#32B35B',
  hpMid: '#F5C431',
  hpLow: '#F0553F',
  stamina: '#3695C9',
  xp: '#4AA8F0',
  ep: '#E8A92C',
  expertise: '#1D754B',
  /** Text on dark chips and the dark text candidate on light ones. */
  light: '#FFFDF8',
  dark: '#1F2D3A',
} as const;
export type ColorToken = keyof typeof COLOR;

/** The text scale at 100 %, in dp (ui-ux §3.7). */
export const TYPE_SCALE = { xs: 12, s: 14, m: 16, l: 20, xl: 26, xxl: 34 } as const;
/** No text is smaller than this, in CSS px, at the default text size. */
export const MIN_TEXT_CSS = 13;
/** The smallest touch target, in CSS px. */
export const TOUCH_MIN_CSS = 44;

export const MOTION_MS = { fast: 120, base: 200, slow: 320 } as const;
/** Reduced motion keeps only fades of at most this long; minimal has no tweens. */
export const REDUCED_MAX_MS = 150;

export const Z = {
  base: 0,
  hud: 10,
  touch: 20,
  screen: 30,
  sheet: 40,
  dialog: 50,
  toast: 60,
  tooltip: 70,
} as const;

export type KitLook = Pick<Settings, 'textScale' | 'highContrast' | 'motion'>;
export const DEFAULT_LOOK: KitLook = { textScale: 1, highContrast: false, motion: 'full' };

export function motionMs(base: number, motion: Settings['motion']): number {
  if (motion === 'minimal') return 0;
  return motion === 'reduced' ? Math.min(base, REDUCED_MAX_MS) : base;
}

const kebab = (s: string): string => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** CSS custom properties for a root element, from the viewport scale and the player's look. */
export function tokenVars(k: number, look: KitLook = DEFAULT_LOOK): Record<string, string> {
  const vars: Record<string, string> = {
    '--kr-dp': `${k}px`,
    '--kr-text': String(look.textScale),
    '--kr-border': look.highContrast ? '3' : '1.5',
    '--kr-alpha': look.highContrast ? '1' : '0.72',
  };
  for (const [name, hex] of Object.entries(COLOR)) vars[`--kr-${kebab(name)}`] = hex;
  for (const [name, ms] of Object.entries(MOTION_MS))
    vars[`--kr-dur-${name}`] = `${motionMs(ms, look.motion)}ms`;
  for (const [name, z] of Object.entries(Z)) vars[`--kr-z-${name}`] = String(z);
  return vars;
}

export function applyTokens(el: HTMLElement, k: number, look: KitLook = DEFAULT_LOOK): void {
  for (const [name, v] of Object.entries(tokenVars(k, look))) el.style.setProperty(name, v);
  el.dataset.krMotion = look.motion;
  el.dataset.krContrast = look.highContrast ? 'high' : 'normal';
}

// ---- Region accents (owner answer M2c, 2026-12-07: paper and ink with a per-region accent) ----

/** An accent and the ink drawn on it (chosen for at least 4.5:1 contrast). */
export interface AccentColours {
  accent: string;
  accentInk: string;
}

/** The hub (the university) and anywhere outside a region use a neutral accent. */
export const HUB_REGION = 'hub';

/** The neutral accent: warm ink on paper. */
export const HUB_ACCENT: AccentColours = Object.freeze({ accent: '#4A4238', accentInk: '#FFFBF4' });

/**
 * The accent per region id, as data. These are UI defaults; region content may replace one with
 * `setRegionAccent` (a region's own palette wins). Unknown ids fall back to the hub accent.
 */
const REGION_ACCENT_DEFAULTS: Readonly<Record<string, AccentColours>> = {
  tidewater: { accent: '#1D6A72', accentInk: '#FFFBF4' },
  terrace: { accent: '#8A5212', accentInk: '#FFFBF4' },
  starwell: { accent: '#3E3A8C', accentInk: '#FFFBF4' },
  fjord: { accent: '#2B5C86', accentInk: '#FFFBF4' },
  canopy: { accent: '#2E6A33', accentInk: '#FFFBF4' },
  'sky-shelf': { accent: '#8E3664', accentInk: '#FFFBF4' },
  'iron-capital': { accent: '#A4441F', accentInk: '#FFFBF4' },
  'first-wilds': { accent: '#5F6B12', accentInk: '#FFFBF4' },
};

const regionAccents = new Map<string, AccentColours>(Object.entries(REGION_ACCENT_DEFAULTS));

/** The accent of a region id (the hub's for the hub, null or an unknown id). */
export function regionAccent(regionId: string | null | undefined): AccentColours {
  return (regionId ? regionAccents.get(regionId) : undefined) ?? HUB_ACCENT;
}

/** Lets region content set its accent; the ink is chosen for contrast unless given. */
export function setRegionAccent(regionId: string, accent: string, accentInk?: string): void {
  const ink = accentInk ?? inkOn(accent, COLOR.dark, COLOR.light);
  regionAccents.set(regionId, Object.freeze({ accent, accentInk: ink }));
}

/** Every region id with an accent, for tests and the gallery. */
export const regionAccentIds = (): string[] => [...regionAccents.keys()];

/** Applies a region's accent to a kit root (or any element below one): `--kr-accent` and its ink. */
export function applyRegionAccent(el: HTMLElement, regionId: string | null | undefined): AccentColours {
  const a = regionAccent(regionId);
  el.style.setProperty('--kr-accent', a.accent);
  el.style.setProperty('--kr-accent-ink', a.accentInk);
  el.dataset.krRegion = regionId && regionAccents.has(regionId) ? regionId : HUB_REGION;
  return a;
}

/** The height of the portrait touch band (the touch controls' bottom row), in dp. */
export const TOUCH_BAND_DP = 196;
