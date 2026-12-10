/**
 * Predefined basic combos (combo tier 1; creatures-progression draft §3.8, about 60 recipes).
 * A Kindrel unlocks a recipe when both components are in its library at mastery rank 1 or
 * more. Both components are learn tier I–III and every pair follows the owner's pairing
 * limits (M1b, 2026-12-07): a support move with an attack, or two attacks sharing a type or a
 * combo tag with at most one powerful move. The support move resolves first, two attacks in
 * the listed order. Both resolve at full power and the cost is the sum, so recipes carry no
 * overrides.
 */

import type { ComboDef } from '../../src/contracts/move';
import { defineContent, type Raw } from '../_lib';

const PROVENANCE = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/creatures-progression.md §3.8; design/GDD.md §15; OWNER-QUESTIONS.md M1b',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
} as const;

const c = (id: string, name: string, a: string, b: string): Raw<ComboDef> => ({
  id,
  name,
  components: [a, b],
  resolution: 'sequential',
});

export const BASIC_COMBOS = defineContent('combo', PROVENANCE, [
  // Normal
  c('staredown-shove', 'Staredown Shove', 'stare-down', 'shoulder-bump'),
  c('running-start', 'Running Start', 'quick-step', 'rolling-charge'),
  c('second-wind', 'Second Wind', 'steady-breath', 'shoulder-bump'),
  // Fire
  c('stoked-cinders', 'Stoked Cinders', 'kindle', 'cinder-flick'),
  c('blind-scorch', 'Blind Scorch', 'ash-cloud', 'hot-paw'),
  c('brand-and-lash', 'Brand and Lash', 'searing-brand', 'flare-lash'),
  // Water
  c('ebb-and-flow', 'Ebb and Flow', 'tide-pull', 'current-ram'),
  c('double-current', 'Double Current', 'spray-shot', 'undertow'),
  c('swell-crash', 'Swell Crash', 'current-ram', 'breaker-slam'),
  // Grass
  c('snared-thorns', 'Snared Thorns', 'sticky-sap', 'thorn-flick'),
  c('thicket-feast', 'Thicket Feast', 'leaf-dart', 'sap-sip'),
  c('sleepers-bramble', 'Sleeper’s Bramble', 'drowsy-pollen', 'bramble-swipe'),
  // Electric
  c('primed-arc', 'Primed Arc', 'static-hum', 'spark-arc'),
  c('live-wire', 'Live Wire', 'jolt-dash', 'static-nip'),
  c('stun-coil', 'Stun Coil', 'numbing-pulse', 'coil-lash'),
  // Ice
  c('deep-chill', 'Deep Chill', 'biting-chill', 'frost-nip'),
  c('rime-run', 'Rime Run', 'glacier-glide', 'rime-dart'),
  c('numbing-frost', 'Numbing Frost', 'biting-chill', 'rime-dart'),
  // Poison
  c('sour-spit', 'Sour Spit', 'foul-mist', 'bile-spit'),
  c('double-dose', 'Double Dose', 'venom-prick', 'gall-strike'),
  c('blight-bloom', 'Blight Bloom', 'venom-dose', 'miasma-wave'),
  // Bug
  c('wrapped-bite', 'Wrapped Bite', 'silk-snare', 'mandible-nip'),
  c('swarm-volley', 'Swarm Volley', 'swarm-signal', 'swarm-darts'),
  c('buzz-and-sting', 'Buzz and Sting', 'chitter', 'stinger-thrust'),
  // Fighting
  c('roused-jab', 'Roused Jab', 'battle-cry', 'snap-jab'),
  c('sweep-and-rise', 'Sweep and Rise', 'sweep-kick', 'rising-knee'),
  c('rooted-force', 'Rooted Force', 'iron-stance', 'inner-force'),
  // Psychic
  c('muddled-prod', 'Muddled Prod', 'dim-thoughts', 'mind-prod'),
  c('clear-lance', 'Clear Lance', 'calm-focus', 'thought-lance'),
  c('push-of-will', 'Push of Will', 'mind-prod', 'kinetic-shove'),
  // Dark
  c('mocking-swipe', 'Mocking Swipe', 'sneer', 'shade-swipe'),
  c('dirty-pair', 'Dirty Pair', 'cheap-shot', 'sly-nip'),
  c('baited-dread', 'Baited Dread', 'goad', 'gloom-pulse'),
  // Ghost
  c('whispered-wisp', 'Whispered Wisp', 'eerie-whisper', 'wisp-bolt'),
  c('haunted-grip', 'Haunted Grip', 'lingering-dread', 'grave-grasp'),
  c('cold-echo', 'Cold Echo', 'spectral-tap', 'wisp-bolt'),
  // Dragon
  c('sovereign-swipe', 'Sovereign Swipe', 'elder-gaze', 'scale-swipe'),
  c('crowned-flare', 'Crowned Flare', 'regal-poise', 'scaleflare'),
  c('sweep-and-rend', 'Sweep and Rend', 'tail-sweep', 'talon-rend'),
  // Terra
  c('clod-and-mud', 'Clod and Mud', 'mud-fling', 'clod-hurl'),
  c('sinking-furrow', 'Sinking Furrow', 'quicksand-trap', 'furrow-charge'),
  c('blind-charge', 'Blind Charge', 'mud-fling', 'furrow-charge'),
  // Rock
  c('scree-shower', 'Scree Shower', 'pebble-shot', 'rubble-toss'),
  c('glint-and-roll', 'Glint and Roll', 'geode-glint', 'boulder-roll'),
  c('shattered-path', 'Shattered Path', 'shard-scatter', 'boulder-roll'),
  // Air
  c('blind-swoop', 'Blind Swoop', 'buffeting-wind', 'swoop'),
  c('crosswind', 'Crosswind', 'breeze-cut', 'whistling-wind'),
  c('wind-borne-slice', 'Wind-Borne Slice', 'favouring-wind', 'gale-slice'),
  // Metal
  c('polished-tap', 'Polished Tap', 'burnish', 'rivet-tap'),
  c('clockwork-chime', 'Clockwork Chime', 'gear-grind', 'chime-pulse'),
  c('bright-lash', 'Bright Lash', 'burnish', 'alloy-lash'),
  // Light
  c('soft-flash', 'Soft Flash', 'gentle-glow', 'glimmer'),
  c('ring-and-ray', 'Ring and Ray', 'halo-strike', 'prism-dart'),
  c('calm-lance', 'Calm Lance', 'gentle-glow', 'gleam-lance'),
  // Astra
  c('falling-dust', 'Falling Dust', 'stardust-flick', 'starshard-toss'),
  c('aligned-pull', 'Aligned Pull', 'star-alignment', 'gravity-tug'),
  c('slingshot-swing', 'Slingshot Swing', 'gravity-tug', 'ecliptic-swing'),
  // Across types
  // Support first, then an attack of another type (owner answer M1b allows any such pair).
  c('sleetfall', 'Sleetfall', 'rain-chant', 'rime-dart'),
  c('live-spray', 'Live Spray', 'static-hum', 'spray-shot'),
  c('fanned-embers', 'Fanned Embers', 'favouring-wind', 'cinder-flick'),
  // Early recipes for the regional starters (owner direction v0.63; track gap-combos v2): every
  // one of the 24 reaches a basic recipe from moves it has learned by level 12. Support first.
  c('riptide-spray', 'Riptide Spray', 'tide-pull', 'spray-shot'),
  c('dug-in-splatter', 'Dug-In Splatter', 'dig-in', 'mud-fling'),
  c('choking-prick', 'Choking Prick', 'foul-mist', 'venom-prick'),
  c('granite-volley', 'Granite Volley', 'granite-set', 'pebble-shot'),
  c('mocking-nip', 'Mocking Nip', 'sneer', 'sly-nip'),
  c('orbit-flick', 'Orbit Flick', 'orbit-shift', 'stardust-flick'),
  c('riveting-stare', 'Riveting Stare', 'stare-down', 'rivet-tap'),
  c('glaring-swipe', 'Glaring Swipe', 'stare-down', 'scale-swipe'),
  c('squall-cut', 'Squall Cut', 'buffeting-wind', 'breeze-cut'),
]);
