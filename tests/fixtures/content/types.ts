import { defineTypeChart } from '../../../content/_lib';
import { FIXTURE_PROVENANCE } from './provenance';

/** A few rows of a chart; no pair is 2× both ways. */
export const TYPE_CHART = defineTypeChart(FIXTURE_PROVENANCE, {
  fire: { water: 0.5, grass: 2 },
  water: { fire: 2, grass: 0.5 },
  grass: { fire: 0.5, water: 2 },
  dragon: { dragon: 2, light: 0 },
});
