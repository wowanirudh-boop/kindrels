import type { RegionId } from '../../src/contracts/ids';

/** Family, first-stage habitat, middle-stage habitat. One legendary family per pool. */
export const YOUNG_LEGENDARY_HABITATS = {
  tidewater: [
    ['bathyseer', 'floodplain-ricegrass', 'floodplain-ricegrass'],
    ['bolidray', 'glasswater-saltgrass', 'eveningtide-saltgrass'],
    ['brontegale', 'floodplain-ponds', 'floodplain-ponds'],
    ['brackhaven', 'glasswater-lagoon', 'eveningtide-lagoon'],
    ['bubomire', 'cinderfen-hotmud', 'cinderfen-springs'],
  ],
  terrace: [
    ['dewmantle', 'cloudwood-ferns', 'cloudwood-ferns'],
    ['drossfount', 'barley-grass', 'glacier-water'],
    ['dirgewind', 'icefall-snow', 'lake-shore'],
    ['dalafleece', 'barley-lower-meadow', 'barley-lower-meadow'],
    ['dolmenhide', 'ridge-flags', 'ridge-flags'],
  ],
  starwell: [
    ['gnomarch', 'glass-dunes-scrub', 'salt-lake-crust'],
    ['giracanth', 'steppe-road-flowers', 'gallery-forest-west'],
    ['gaunstrike', 'ember-fields-cinder', 'ember-fields-cinder'],
    ['gorgipede', 'sun-tombs-galleries', 'sun-tombs-galleries'],
    ['gemcinder', 'steppe-road-tallgrass', 'ember-fields-ash'],
  ],
  fjord: [
    ['quallveil', 'pine-floor', 'kelp-islet'],
    ['kragtitan', 'strand-shore', 'cliff-thrift'],
    ['kaurelle', 'moor-heath', 'glacier-snow'],
    ['quillumen', 'strand-tide', 'kelp-water'],
    ['kystglim', 'pine-sound', 'glacier-melt'],
  ],
  canopy: [
    ['mantlegrip', 'lianaway-ruins', 'caldera-ash'],
    ['meandrel', 'aqueduct-channel', 'reef-strand'],
    ['mournloom', 'savanna-grass', 'savanna-grass'],
    ['murkshroud', 'fernroot-undergrowth', 'aqueduct-undergrowth'],
    ['moonwisp', 'lianaway-grove', 'lianaway-grove'],
  ],
  'sky-shelf': [
    ['promontyr', 'meadow-tallgrass', 'meadow-tallgrass'],
    // The young line lives in the orchards, the setting of the line's expedition.
    ['pomagrove', 'orchard-groves', 'orchard-deepwood'],
    ['prismoth', 'frost-icefield', 'frost-snowfield'],
    ['plodavan', 'falls-spraybank', 'undershore-shingle'],
    ['pewtalon', 'meadow-blooms', 'meadow-blooms'],
  ],
  'iron-capital': [
    ['stumpwarden', 'sawmill-fern', 'sawmill-fern'],
    ['slushtusk', 'depot-snowbank', 'frostline-drift'],
    ['squallow', 'canal-basin', 'tideway-flats'],
    ['sheafwyrm', 'harvest-meadow', 'harvest-meadow'],
    ['strataclaw', 'mines-galleries', 'mines-galleries'],
  ],
  'first-wilds': [
    ['yorelume', 'dawnstep-longgrass', 'dawnstep-meadow'],
    ['vastmaul', 'glacier-icefield', 'heartwood-floor'],
    ['yonderwing', 'greatroot-ferns', 'origintree-roots'],
    // No cold caves have a wild pool. The young line lives on the surface.
    ['wintervault', 'rimewind-snowdrift', 'glacier-tarn'],
    // The young line lives in the arid cliffs, the setting of the line's expedition.
    ['conewraith', 'fossil-grit', 'fossil-grit'],
  ],
} as const satisfies Record<RegionId, readonly (readonly [string, string, string])[]>;
