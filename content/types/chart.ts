/**
 * The nineteen-type chart (design document §16; combat draft §3.5). Attacker → defender →
 * multiplier; anything missing is neutral (1×). The eighteen familiar types use the
 * genre-standard matchups, with Light taking the genre's fairy-like matchups and Terra the
 * ground matchups. Astra follows §16 v0.53: it deals 2× to Light, Dragon and Ghost and ½× to
 * Metal, Air, Dark and Astra; it takes 2× from Dark, Fighting and Metal and ½× from Fire,
 * Electric, Ice, Psychic, Light and Air; it has no immunities.
 *
 * Counts (pinned in tests/sim/battles/chart.test.ts): 136 non-neutral entries, 8 immunities.
 */
import { defineTypeChart } from '../_lib';

export const TYPE_CHART = defineTypeChart(
  {
    method: 'hand-written',
    author: 'assistant',
    brief: 'planning/combat.md §3.5; design/GDD.md §16 v0.53',
    briefVersion: 1,
    reviewedBatch: 'unreviewed',
    date: '2026-12-07',
  },
  {
    normal: { rock: 0.5, ghost: 0, metal: 0.5 },
    fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, dragon: 0.5, rock: 0.5, metal: 2, astra: 0.5 },
    water: { fire: 2, water: 0.5, grass: 0.5, dragon: 0.5, terra: 2, rock: 2 },
    grass: {
      fire: 0.5,
      water: 2,
      grass: 0.5,
      poison: 0.5,
      bug: 0.5,
      dragon: 0.5,
      terra: 2,
      rock: 2,
      air: 0.5,
      metal: 0.5,
    },
    electric: { water: 2, grass: 0.5, electric: 0.5, dragon: 0.5, terra: 0, air: 2, astra: 0.5 },
    ice: {
      fire: 0.5,
      water: 0.5,
      grass: 2,
      ice: 0.5,
      dragon: 2,
      terra: 2,
      air: 2,
      metal: 0.5,
      astra: 0.5,
    },
    poison: { grass: 2, poison: 0.5, ghost: 0.5, terra: 0.5, rock: 0.5, metal: 0, light: 2 },
    bug: {
      fire: 0.5,
      grass: 2,
      poison: 0.5,
      fighting: 0.5,
      psychic: 2,
      dark: 2,
      ghost: 0.5,
      air: 0.5,
      metal: 0.5,
      light: 0.5,
    },
    fighting: {
      normal: 2,
      ice: 2,
      poison: 0.5,
      bug: 0.5,
      psychic: 0.5,
      dark: 2,
      ghost: 0,
      rock: 2,
      air: 0.5,
      metal: 2,
      light: 0.5,
      astra: 2,
    },
    psychic: { poison: 2, fighting: 2, psychic: 0.5, dark: 0, metal: 0.5, astra: 0.5 },
    dark: { fighting: 0.5, psychic: 2, dark: 0.5, ghost: 2, light: 0.5, astra: 2 },
    ghost: { normal: 0, psychic: 2, dark: 0.5, ghost: 2 },
    dragon: { dragon: 2, metal: 0.5, light: 0 },
    terra: { fire: 2, grass: 0.5, electric: 2, poison: 2, bug: 0.5, rock: 2, air: 0, metal: 2 },
    rock: { fire: 2, ice: 2, bug: 2, fighting: 0.5, terra: 0.5, air: 2, metal: 0.5 },
    air: { grass: 2, electric: 0.5, bug: 2, fighting: 2, rock: 0.5, metal: 0.5, astra: 0.5 },
    metal: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, metal: 0.5, light: 2, astra: 2 },
    light: { fire: 0.5, poison: 0.5, fighting: 2, dark: 2, dragon: 2, metal: 0.5, astra: 0.5 },
    astra: { dark: 0.5, ghost: 2, dragon: 2, air: 0.5, metal: 0.5, light: 2, astra: 0.5 },
  },
);
