/**
 * The world grid's constants. The environment art itself (track E1) is painted per area by
 * `EnvironmentArt` and baked into chunk textures by `BakedLayer`; this module keeps the shared
 * numbers the tilemap code and the scene use.
 */
export const TILE_PX = 32;
/** `Phaser.Textures.FilterMode.NEAREST`, without a runtime import of Phaser here. */
export const NEAREST_FILTER = 1;
