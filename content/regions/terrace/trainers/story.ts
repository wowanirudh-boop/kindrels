/**
 * Story positions of the Terrace Highlands (track T24): where each area falls in the region's
 * story, per mille. A trainer's `storyPos` picks its Kindrels' evolution stage (design document
 * §10 rule 1), so every trainer placed in an area takes that area's position, and every hall
 * trainer takes its hall's. The validators check both.
 *
 * The route the story assumes (content/story/bible.md §4.3, the hall order there):
 * Stepvale and its hall → the terraces, the aqueduct and Saltstair → the ridge → Cloudwood and
 * Mistcloister (hall 2) → Icefall Pass (hall 3) → Ropehang (hall 4) → Cinder Gorge (hall 5) and
 * the plateau → the ice caves and the lake (the Continuum's rig) → Mirrormere → Saltstair's
 * adaptive hall (hall 6) → the championship.
 */
export const TERRACE_AREA_STORY = {
  stepvale: 30,
  'barley-terraces': 60,
  'broken-aqueduct': 100,
  saltstair: 120,
  'prayer-flag-ridge': 160,
  cloudwood: 220,
  mistcloister: 260,
  'monastery-cellars': 300,
  'icefall-pass': 380,
  ropehang: 440,
  'cinder-gorge': 500,
  'dustwind-plateau': 580,
  'ice-caves': 680,
  'glacier-lake': 760,
  mirrormere: 820,
} as const satisfies Record<string, number>;
export type StoryArea = keyof typeof TERRACE_AREA_STORY;

/** The six halls in story order, with their story positions and the master's ace position. */
export const TERRACE_HALL_ORDER = [
  { area: 'stepvale-hall', storyPos: 120, ace: 170 },
  { area: 'mistcloister-hall', storyPos: 280, ace: 290 },
  { area: 'icefall-hall', storyPos: 400, ace: 390 },
  { area: 'ropehang-hall', storyPos: 480, ace: 470 },
  { area: 'cinder-hall', storyPos: 600, ace: 560 },
  { area: 'saltstair-hall', storyPos: 850, ace: 660 },
] as const;
