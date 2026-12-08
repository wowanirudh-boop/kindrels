/**
 * Environment art kit, data side (track E1): what each visual tile key of the area legends is
 * drawn as. The painters themselves live in `src/game/world/render/paint/`; this table only
 * names a painter and its options, so adding a tile key to a legend means adding one line here.
 *
 * Art never changes gameplay: collision and the other flags stay in the legends. A tile's
 * flags only choose between the variants listed here (an `ENCOUNTER` tile gets tall tufts on
 * top of its ground; a `SOLID` tile of a ground kind gets its `solid` variant).
 */

/** Flat ground painters (fill their tile; may fringe into neighbours). */
export const GROUND_PAINTERS = [
  'grass',
  'dirt',
  'mud',
  'sand',
  'snow',
  'ice',
  'salt',
  'ash',
  'rock-ground',
  'cave-floor',
  'forest-floor',
  'moss',
  'paving',
  'tiles',
  'planks',
  'carpet',
  'metal',
  'rail',
  'arena',
  'water',
  'lava',
  'void',
] as const;
export type GroundPainter = (typeof GROUND_PAINTERS)[number];

/** Free-standing props: drawn above the ground, may overhang into neighbouring tiles. */
export const PROP_PAINTERS = [
  'tree',
  'pine',
  'mangrove',
  'palm',
  'cloud-tree',
  'giant-tree',
  'orchard-tree',
  'bush',
  'boulder',
  'menhir',
  'pillar',
  'crystal',
  'bones',
  'brazier',
  'vent',
  'fence',
  'flags',
  'counter',
  'pool',
  'weir',
  'crops',
  'ring-gate',
  'machine',
  'chimney',
  'crane',
  'wheel',
  'coil',
  'hive',
  'target',
  'curtain',
  'flowerbed',
  'mud-cone',
  'lighthouse',
  'dome',
  /** A region's own prop: `variant` names it in `src/game/world/render/paint/regional/`. */
  'regional',
] as const;
export type PropPainter = (typeof PROP_PAINTERS)[number];

/** Masses joined to their own kind (autotiled): a top face and a front face where they end. */
export const MASS_PAINTERS = ['cliff', 'wall', 'building', 'stand', 'hall-wall'] as const;
export type MassPainter = (typeof MASS_PAINTERS)[number];

/** Tiles drawn with a special rule. */
export const SPECIAL_PAINTERS = [
  'stairs',
  'stairs-down',
  'door',
  'gate',
  'dig',
  'ladder',
  'rope-bridge',
  'climb-face',
  'roof',
  'canopy',
  'dais',
] as const;
export type SpecialPainter = (typeof SPECIAL_PAINTERS)[number];

export type Painter = GroundPainter | PropPainter | MassPainter | SpecialPainter;

/** The tall-vegetation (or rubble) tufts drawn on an `ENCOUNTER` tile: "wild creatures here". */
export const TUFTS = [
  'grass',
  'reed',
  'fern',
  'scrub',
  'flower',
  'snow',
  'dune',
  'rubble',
  'kelp',
  'crop',
  'ember',
  'heather',
  'steam',
  'mud',
] as const;
export type Tuft = (typeof TUFTS)[number];

export interface MaterialSpec {
  paint: Painter;
  /** For props and masses: the ground drawn beneath (default: the most common walkable neighbour). */
  under?: GroundPainter;
  /** The tufts on an `ENCOUNTER` tile of this kind (default: chosen from the ground painter). */
  tuft?: Tuft;
  /** Used instead when the tile is `SOLID` (a ground kind also used as a blocker). */
  solid?: MaterialSpec;
  /** Used instead when the tile sits in a 2 × 2 block of its own kind (boulders become an outcrop). */
  cluster?: MaterialSpec;
  /** A small painter-specific variant name (e.g. a ground's pattern, a prop's shape). */
  variant?: string;
}

export const g = (
  paint: GroundPainter,
  variant?: string,
  extra: Partial<MaterialSpec> = {},
): MaterialSpec => ({
  paint,
  ...(variant ? { variant } : {}),
  ...extra,
});
export const p = (paint: PropPainter, under?: GroundPainter, variant?: string): MaterialSpec => ({
  paint,
  ...(under ? { under } : {}),
  ...(variant ? { variant } : {}),
});
export const m = (paint: MassPainter, variant?: string): MaterialSpec => ({
  paint,
  ...(variant ? { variant } : {}),
});
export const s = (paint: SpecialPainter, variant?: string): MaterialSpec => ({
  paint,
  ...(variant ? { variant } : {}),
});

const CLIFF = m('cliff');
const ROCK_BLOCK: MaterialSpec = { ...p('boulder'), cluster: CLIFF };

/** Every visual tile key used by the legends, by name. */
export const MATERIALS: Readonly<Record<string, MaterialSpec>> = {
  // Grass and meadows.
  grass: g('grass'),
  lawn: g('grass', 'lawn'),
  'short-grass': g('grass'),
  'tall-grass': g('grass', undefined, { tuft: 'grass' }),
  'tall-meadow': g('grass', undefined, { tuft: 'flower' }),
  meadow: g('grass', 'flowers'),
  wildflowers: g('grass', 'flowers', { tuft: 'flower' }),
  'farm-grass': g('grass', undefined, { tuft: 'crop' }),
  'terrace-grass': g('grass', 'terrace'),
  'tide-grass': g('grass', undefined, { tuft: 'reed' }),
  saltgrass: g('mud', undefined, { tuft: 'grass' }),
  ricegrass: g('mud', 'paddy', { tuft: 'crop' }),
  'savanna-grass': g('grass', 'dry', { tuft: 'grass' }),
  'steppe-grass': g('grass', 'dry', { tuft: 'grass' }),
  'steppe-turf': g('grass', 'dry'),
  'dry-grass': g('grass', 'dry'),
  'dune-grass': g('sand', undefined, { tuft: 'grass' }),
  'sea-thrift': g('grass', 'coast', { tuft: 'flower' }),
  heath: g('grass', 'heath'),
  heather: g('grass', 'heath', { tuft: 'heather' }),
  reeds: g('mud', undefined, { tuft: 'reed' }),
  reedbed: g('mud', undefined, { tuft: 'reed' }),
  fern: g('forest-floor', undefined, { tuft: 'fern' }),
  'fern-thicket': g('forest-floor', undefined, { tuft: 'fern' }),
  'cloud-fern': g('forest-floor', 'cloud', { tuft: 'fern' }),
  undergrowth: g('forest-floor', undefined, { tuft: 'fern' }),
  'orchard-floor': g('grass', undefined, { tuft: 'flower' }),
  scrub: g('dirt', 'dry', { tuft: 'scrub' }),
  'scrub-ground': g('dirt', 'dry'),
  'scrub-grit': g('dirt', 'dry', { tuft: 'scrub' }),
  'shore-scrub': g('sand', undefined, { tuft: 'scrub' }),
  thornscrub: g('dirt', 'red', { tuft: 'scrub' }),
  'ash-scrub': g('ash', undefined, { tuft: 'ember' }),
  'ember-scrub': g('ash', undefined, { tuft: 'ember' }),
  peat: g('mud', 'peat', { tuft: 'heather' }),
  moss: g('moss'),
  'moss-floor': g('moss'),
  'glow-moss': g('moss', 'glow'),
  'forest-floor': g('forest-floor'),
  needles: g('forest-floor', 'needles'),
  'needle-litter': g('forest-floor', 'needles', { tuft: 'fern' }),
  canopy: s('canopy'),
  // Earth, paths and roads.
  path: g('dirt', 'path'),
  trail: g('dirt', 'path'),
  'mud-path': g('dirt', 'path'),
  'stone-path': g('paving', 'cobble'),
  road: g('paving', 'road'),
  'hardpan-road': g('dirt', 'road'),
  'ice-road': g('ice', 'road'),
  'dry-ground': g('dirt', 'dry'),
  'badland-dust': g('dirt', 'red'),
  'plateau-dust': g('dirt', 'dry'),
  plateau: g('dirt', 'dry'),
  'warm-ground': g('dirt', 'warm'),
  mudflat: g('mud'),
  'hot-mud': g('mud', 'hot', { tuft: 'mud' }),
  'cinder-ground': g('ash'),
  cinder: g('ash', undefined, { tuft: 'ember' }),
  'ash-ground': g('ash'),
  'ash-field': g('ash', undefined, { tuft: 'ember' }),
  'slag-ash': g('ash', 'slag', { tuft: 'rubble' }),
  // Sand and salt.
  sand: g('sand'),
  beach: g('sand', 'beach'),
  'reef-sand': g('sand', 'beach'),
  'red-sand': g('sand', 'red'),
  'packed-sand': g('sand', 'packed'),
  'deep-sand': g('sand', 'ripples', { tuft: 'dune' }),
  'dune-sand': g('sand', 'ripples', { tuft: 'dune' }),
  dunes: g('sand', 'ripples', { tuft: 'dune' }),
  'black-sand': g('sand', 'black', { tuft: 'dune' }),
  'deep-black-sand': g('sand', 'black', { tuft: 'dune' }),
  shingle: g('sand', 'shingle', { tuft: 'rubble' }),
  'shingle-beach': g('sand', 'shingle', { tuft: 'rubble' }),
  'salt-pan': g('salt'),
  'salt-flat': g('salt'),
  'salt-crust': g('salt', undefined, { tuft: 'rubble' }),
  // Snow and ice.
  snow: g('snow'),
  snowpack: g('snow'),
  'packed-snow': g('snow', 'packed'),
  snowdrift: g('snow', undefined, { tuft: 'snow' }),
  'snow-drift': g('snow', undefined, { tuft: 'snow' }),
  snowfield: g('snow', undefined, { tuft: 'snow' }),
  ice: g('ice'),
  'ice-sheet': g('ice'),
  'blue-ice': g('ice', 'blue'),
  'dark-ice': g('ice', 'dark'),
  'dark-ice-rubble': g('ice', 'dark', { tuft: 'rubble' }),
  // Rock ground.
  basalt: g('rock-ground', 'basalt', { solid: CLIFF, tuft: 'rubble' }),
  'volcanic-rock': g('rock-ground', 'basalt'),
  'warm-rock': g('rock-ground', 'warm'),
  'lava-rock': { ...p('boulder', 'ash', 'lava'), cluster: m('cliff', 'cave') },
  // Underground.
  'cave-floor': g('cave-floor'),
  'dark-floor': g('cave-floor', 'dark'),
  'dark-rubble': g('cave-floor', 'dark', { tuft: 'rubble' }),
  'dark-gallery': g('cave-floor', 'dark', { tuft: 'rubble' }),
  'tube-floor': g('cave-floor', 'tube'),
  'tube-rubble': g('cave-floor', 'tube', { tuft: 'rubble' }),
  'mine-rail': g('rail'),
  rail: g('rail'),
  'core-floor': g('metal', 'core'),
  'nest-floor': g('forest-floor', 'nest'),
  'ruin-floor': g('paving', 'ruin'),
  'dig-spot': s('dig'),
  'cave-dig-spot': s('dig'),
  // Water and other fluids.
  water: g('water'),
  river: g('water', 'river'),
  'fjord-water': g('water', 'deep'),
  'cave-water': g('water', 'cave'),
  'dark-pool': g('water', 'cave'),
  meltwater: g('water', 'glacier'),
  brine: g('water', 'brine'),
  whirlpool: g('water', 'whirl'),
  kelp: g('water', 'deep', { tuft: 'kelp' }),
  'hot-spring': g('water', 'hot', { solid: p('pool', undefined, 'hot') }),
  lava: g('lava'),
  'hall-lava': g('lava'),
  'hall-lava-pit': g('lava'),
  chasm: g('void'),
  'sky-void': g('void', 'sky'),
  sinkhole: g('void', 'sinkhole'),
  // Built floors.
  boardwalk: g('planks'),
  deck: g('planks'),
  dock: g('planks', 'dock'),
  pier: g('planks', 'dock'),
  quay: g('paving', 'quay'),
  planks: g('planks'),
  'barge-deck': g('planks', 'deck'),
  platform: g('planks'),
  'gondola-platform': g('planks', 'deck'),
  'wind-lift-pad': g('metal', 'pad'),
  paving: g('paving'),
  plaza: g('paving', 'plaza'),
  'sun-plaza': g('paving', 'sun'),
  'astra-paving': g('paving', 'astra'),
  'terra-tile': g('tiles', 'terra'),
  'aqueduct-stone': g('paving', 'block', { solid: m('wall', 'stone') }),
  'gate-floor': s('gate'),
  floor: g('tiles'),
  'wet-tile': g('tiles', 'wet'),
  'ice-tile': g('tiles', 'ice'),
  'moss-tile': g('tiles', 'moss'),
  'ember-tile': g('tiles', 'ember'),
  'ember-floor': g('tiles', 'ember'),
  'tide-floor': g('tiles', 'tide'),
  'track-floor': g('metal', 'track'),
  'energy-plate': g('metal', 'energy'),
  'wind-grate': g('metal', 'grate'),
  'steam-grate': g('metal', 'grate', { tuft: 'steam' }),
  'updraft-vent': g('metal', 'vent'),
  'ember-vent': g('ash', 'vent'),
  mat: g('carpet'),
  'mind-mat': g('carpet', 'mind'),
  'arena-sand': g('arena', 'sand'),
  'arena-floor': g('arena'),
  'arena-dais': s('dais'),
  dais: s('dais'),
  // Halls (battle halls): floors.
  'hall-floor': g('tiles', 'hall'),
  'hall-stone-floor': g('paving', 'hall'),
  'hall-aisle': g('carpet', 'aisle'),
  'hall-mat': g('carpet'),
  'hall-moss': g('moss'),
  'hall-dais': s('dais'),
  'hall-charged-plate': g('metal', 'energy'),
  'hall-web-floor': g('tiles', 'web'),
  'hall-ember-floor': g('tiles', 'ember'),
  'hall-frost-floor': g('tiles', 'ice'),
  'hall-mirror-floor': g('tiles', 'mirror'),
  'hall-tide-floor': g('tiles', 'tide'),
  'hall-wind-floor': g('tiles', 'wind'),
  'hall-night-floor': g('tiles', 'night'),
  'hall-starlit-floor': g('tiles', 'night'),
  'hall-dim-floor': g('tiles', 'dim'),
  'hall-grate': g('metal', 'grate'),
  'hall-ice': g('ice'),
  'hall-target-lane': g('tiles', 'lane'),
  'hall-terrain-a': g('grass'),
  'hall-terrain-b': g('sand', 'packed'),
  // Halls: features.
  'hall-wall': m('hall-wall'),
  'hall-inner-wall': m('wall', 'hall'),
  'hall-facade': m('hall-wall'),
  'hall-pool': p('pool'),
  'hall-bog': p('pool', undefined, 'bog'),
  'hall-coil': p('coil'),
  'hall-ice-pillar': p('crystal', undefined, 'ice'),
  'ice-pillar': p('crystal', undefined, 'ice'),
  'hall-twin-pillar': p('pillar', undefined, 'twin'),
  'hall-ruin-pillar': p('pillar', undefined, 'ruin'),
  'hall-pillar': p('pillar'),
  'hall-boulder': ROCK_BLOCK,
  'hall-brazier': p('brazier'),
  'hall-candle': p('brazier', undefined, 'candle'),
  'hall-lamp': p('brazier', undefined, 'lamp'),
  'hall-hive': p('hive'),
  'hall-lens': p('crystal', undefined, 'lens'),
  'hall-target-post': p('target'),
  'hall-curtain': p('curtain'),
  // Trees and plants that block.
  tree: p('tree'),
  pine: p('pine'),
  mangrove: p('mangrove', 'water'),
  palm: p('palm', 'sand'),
  'cloud-tree': p('cloud-tree'),
  'giant-tree': p('giant-tree'),
  'gallery-tree': p('giant-tree', undefined, 'gallery'),
  'root-pillar': p('giant-tree', undefined, 'roots'),
  'orchard-tree': p('orchard-tree'),
  hedge: p('bush', undefined, 'hedge'),
  flowerbed: p('flowerbed'),
  'crop-rows': p('crops'),
  // Rock that blocks.
  rock: ROCK_BLOCK,
  'red-rock': { ...p('boulder', undefined, 'red'), cluster: m('cliff', 'canyon') },
  'stone-block': p('boulder', undefined, 'block'),
  'ore-heap': p('boulder', undefined, 'ore'),
  'mud-cone': p('mud-cone'),
  'standing-stone': p('menhir'),
  'sun-pillar': p('menhir', undefined, 'sun'),
  pillar: p('pillar'),
  crystal: p('crystal'),
  'astra-crystal': p('crystal', undefined, 'astra'),
  'tomb-block': p('boulder', undefined, 'tomb'),
  'fossil-bone': p('bones'),
  'whale-bone': p('bones', undefined, 'whale'),
  ossuary: p('bones', undefined, 'ossuary'),
  bedrock: CLIFF,
  cliff: CLIFF,
  'cliff-wall': CLIFF,
  'cliff-face': CLIFF,
  'climb-face': s('climb-face'),
  'sea-cliff': m('cliff', 'sea'),
  'canyon-wall': m('cliff', 'canyon'),
  'slot-wall': m('cliff', 'canyon'),
  'cave-wall': m('cliff', 'cave'),
  'ore-wall': m('cliff', 'ore'),
  'ice-wall': m('cliff', 'ice'),
  'frozen-waterfall': m('cliff', 'ice'),
  'nest-wall': m('cliff', 'nest'),
  'core-wall': m('wall', 'core'),
  'ruin-wall': m('wall', 'ruin'),
  'monastery-wall': m('wall', 'monastery'),
  'university-wall': m('wall', 'campus'),
  'arena-wall': m('wall', 'arena'),
  'inner-wall': m('wall', 'inner'),
  'house-wall': m('building'),
  // Buildings and structures.
  house: m('building'),
  'stilt-house': m('building', 'stilt'),
  'adobe-house': m('building', 'adobe'),
  'brick-building': m('building', 'brick'),
  'church-ruin': m('building', 'ruin'),
  // Town service buildings (track WD-CORE): a bright roof and an awning band each.
  'mending-house': m('building', 'care'),
  'mending-roof': s('roof', 'care'),
  'store-house': m('building', 'store'),
  'store-roof': s('roof', 'store'),
  // Service buildings in the town's own walls (track TOWNLIFE-CORE); roof and awning unchanged.
  'mending-house-stilt': m('building', 'care:stilt'),
  'mending-house-adobe': m('building', 'care:adobe'),
  'mending-house-brick': m('building', 'care:brick'),
  'store-house-stilt': m('building', 'store:stilt'),
  'store-house-adobe': m('building', 'store:adobe'),
  'store-house-brick': m('building', 'store:brick'),
  // Their doors stand on a plank threshold, so a house on stilts never shows water in its door.
  'service-door': { ...s('door'), under: 'planks' },
  lighthouse: p('lighthouse'),
  'observatory-dome': p('dome'),
  smokestack: p('chimney'),
  machinery: p('machine'),
  crane: p('crane'),
  'mill-wheel': p('wheel'),
  'sluice-weir': p('weir', 'water'),
  'aqueduct-pier': p('pillar', undefined, 'aqueduct'),
  counter: p('counter'),
  // Service-room furnishing (track TOWNLIFE-CORE, content/_lib/interiors.ts).
  'interior-planks': g('planks'),
  'interior-tiles': g('tiles'),
  'interior-stone': g('paving'),
  'interior-carpet': g('carpet'),
  bench: p('fence'),
  'crate-stack': p('boulder', undefined, 'block'),
  'interior-pillar': p('pillar'),
  hearth: p('brazier'),
  table: p('counter', undefined, 'desk'),
  shelf: p('counter', undefined, 'desk'),
  planter: p('flowerbed'),
  lamp: p('brazier', undefined, 'lamp'),
  drape: p('curtain'),
  desk: p('counter', undefined, 'desk'),
  fence: p('fence'),
  'prayer-flags': p('flags'),
  brazier: p('brazier'),
  'steam-vent': p('vent'),
  fountain: p('pool', undefined, 'fountain'),
  'star-gate': p('ring-gate'),
  arch: p('ring-gate', undefined, 'arch'),
  'arena-stand': m('stand'),
  'arena-stands': m('stand'),
  roof: s('roof'),
  // House roofs a town can mix (track TOWNLIFE-CORE): one colour per key in an area, so a town
  // with slate, turf and tile roofs keys each one apart.
  'roof-slate': s('roof'),
  'roof-turf': s('roof'),
  'roof-tile': s('roof'),
  'roof-thatch': s('roof'),
  'roof-copper': s('roof'),
  // Ways in, out, up and down.
  door: s('door'),
  stair: s('stairs-down'),
  stairs: s('stairs'),
  'cellar-stair': s('stairs-down'),
  'vine-ladder': s('ladder', 'vine'),
  'rope-slope': s('ladder', 'rope'),
  'rope-bridge': s('rope-bridge'),
  bridge: s('rope-bridge', 'plank'),
  'ledge-s': g('grass'),
  'terrace-ledge': g('grass', 'terrace'),
};

/** Ground painters by name fragment, for a tile key not in the table (a new legend entry). */
const NAME_RULES: readonly (readonly [RegExp, MaterialSpec])[] = [
  [/(^|-)mat($|-)|carpet|rug/, g('carpet')],
  [/water|river|sea|lake|pool/, g('water')],
  [/lava|magma/, g('lava')],
  [/snow/, g('snow')],
  [/ice|frost/, g('ice')],
  [/sand|dune|beach/, g('sand')],
  [/salt/, g('salt')],
  [/ash|cinder/, g('ash')],
  [/mud/, g('mud')],
  [/moss/, g('moss')],
  [/grass|meadow|lawn|turf/, g('grass')],
  [/path|road|trail|dust|ground/, g('dirt')],
  [/plank|deck|dock|pier|board/, g('planks')],
  [/paving|plaza|stone/, g('paving')],
  [/floor|tile/, g('tiles')],
  [/tree|palm|pine/, p('tree')],
  [/wall/, m('wall')],
  [/house|building/, m('building')],
  [/pillar|column/, p('pillar')],
  [/rock|boulder|stone/, ROCK_BLOCK],
];

/** Flag-derived defaults for a key no rule names. */
export interface FlagHints {
  solid: boolean;
  water: boolean;
  encounter: boolean;
  sand: boolean;
  climb: boolean;
  stairs: boolean;
}

/**
 * The material of a tile key. `fallback` is true when neither the table nor a name rule knew
 * the key, so a test can list keys that still need an entry.
 */
export function materialOf(
  key: string,
  hints: FlagHints,
  overrides: Readonly<Record<string, MaterialSpec>> = {},
): { spec: MaterialSpec; fallback: boolean } {
  const known = overrides[key] ?? MATERIALS[key];
  if (known) return { spec: known, fallback: false };
  for (const [re, spec] of NAME_RULES) if (re.test(key)) return { spec, fallback: false };
  if (hints.stairs) return { spec: s('stairs'), fallback: true };
  if (hints.climb) return { spec: s('climb-face'), fallback: true };
  if (hints.water) return { spec: g('water'), fallback: true };
  if (hints.solid) return { spec: ROCK_BLOCK, fallback: true };
  if (hints.sand) return { spec: g('sand'), fallback: true };
  return { spec: g('dirt'), fallback: true };
}
