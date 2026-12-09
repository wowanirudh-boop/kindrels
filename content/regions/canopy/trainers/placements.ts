/**
 * Where each Canopy trainer stands (track T24): area, tile and facing. Data only, laid over the
 * compiled areas by the game the way the slice lays its stand-in trainers (no world edits). A
 * test checks every tile is walkable, reachable with the region's items, off encounter grass and
 * clear of doors and other objects, and that each hall master can still be reached past the
 * hall's trainers. Story battles (the council warden, the Loom's guardian) start from scenes and
 * have no tile; the High Council and champion are met inside the championship.
 */

export type Facing = 'up' | 'down' | 'left' | 'right';

export interface TrainerPlacement {
  trainerId: string;
  areaId: string;
  x: number;
  y: number;
  facing: Facing;
}

const at = (trainerId: string, areaId: string, x: number, y: number, facing: Facing = 'down') => ({
  trainerId,
  areaId,
  x,
  y,
  facing,
});

/** A hall: the master on the dais, the three hall trainers on the floor below. */
function hall(name: string, middle: readonly [number, number] = [7, 6]): TrainerPlacement[] {
  const area = `${name}-hall`;
  return [
    at(`canopy-hall-${name}-master`, area, 7, 1),
    at(`canopy-hall-${name}-1`, area, 3, 10, 'right'),
    at(`canopy-hall-${name}-2`, area, 12, 10, 'left'),
    at(`canopy-hall-${name}-3`, area, middle[0], middle[1]),
  ];
}

export const CANOPY_PLACEMENTS: readonly TrainerPlacement[] = [
  at('canopy-rootfall-gatehand', 'rootfall', 13, 16),
  at('canopy-rootfall-ranger', 'rootfall', 6, 11),
  at('canopy-fernroot-beetler', 'fernroot-trail', 9, 16),
  at('canopy-fernroot-forager', 'fernroot-trail', 21, 12),
  at('canopy-fernroot-nightwalker', 'fernroot-trail', 37, 13),
  at('canopy-fernroot-scholar', 'fernroot-trail', 48, 15),
  at('canopy-savanna-herder', 'broadgrass-savanna', 10, 23),
  at('canopy-savanna-kiteflyer', 'broadgrass-savanna', 23, 9),
  at('canopy-savanna-wrestler', 'broadgrass-savanna', 36, 16),
  at('canopy-savanna-burner', 'broadgrass-savanna', 49, 15),
  at('canopy-lianaway-vinerunner', 'lianaway', 11, 2),
  at('canopy-lianaway-stonecutter', 'lianaway', 21, 27),
  at('canopy-lianaway-orchidist', 'lianaway', 33, 22),
  at('canopy-lianaway-relicseeker', 'lianaway', 44, 14),
  at('canopy-highbough-lookout', 'highbough', 11, 21),
  at('canopy-highbough-plankwalker', 'highbough', 24, 13, 'left'),
  at('canopy-aqueduct-skiffer', 'aqueduct-run', 16, 22),
  at('canopy-aqueduct-mason', 'aqueduct-run', 33, 23),
  at('canopy-aqueduct-birder', 'aqueduct-run', 44, 3),
  at('canopy-reefmouth-boatwright', 'reefmouth', 35, 16),
  at('canopy-reef-diver', 'reef-shallows', 14, 15),
  at('canopy-reef-beachcomber', 'reef-shallows', 29, 6),
  at('canopy-reef-mangrove', 'reef-shallows', 41, 13),
  at('canopy-caves-spelunker', 'river-caves', 8, 10),
  at('canopy-caves-pooltender', 'river-caves', 36, 14),
  at('canopy-scrub-nomad', 'scrubreach', 10, 17),
  at('canopy-scrub-stargazer', 'scrubreach', 27, 11),
  at('canopy-scrub-canyoneer', 'scrubreach', 44, 12),
  at('canopy-sinkward-lamplighter', 'sinkward', 33, 14),
  at('canopy-sinkhole-digger', 'great-sinkhole', 15, 15),
  at('canopy-frostcap-climber', 'frostcap-ascent', 18, 16),
  at('canopy-frostcap-hermit', 'frostcap-ascent', 28, 24),
  at('canopy-frostcap-stormchaser', 'frostcap-ascent', 36, 4),
  at('canopy-caldera-ashwalker', 'caldera-rim', 11, 9),
  at('canopy-caldera-geologist', 'caldera-rim', 27, 6),
  at('canopy-caldera-firedancer', 'caldera-rim', 42, 17),
  at('canopy-tubes-explorer', 'lava-tubes', 15, 13),
  at('canopy-tubes-veteran', 'lava-tubes', 34, 13),
  // The survey crew: the aqueduct's survey camp, then the sinkhole near the loom chamber.
  at('canopy-survey-guard-1', 'aqueduct-run', 21, 22),
  at('canopy-survey-guard-2', 'aqueduct-run', 26, 22),
  at('canopy-survey-guard-3', 'great-sinkhole', 21, 5),
  at('canopy-survey-guard-4', 'great-sinkhole', 26, 5),
  at('canopy-survey-chief', 'great-sinkhole', 28, 13),
  ...hall('rootfall'),
  ...hall('pyramid'),
  ...hall('highbough'),
  ...hall('reefmouth'),
  ...hall('sinkward', [4, 6]),
  ...hall('caldera'),
  // Hard and Master only (v0.76): before Rootfall Hall.
  at('canopy-rootfall-hive-scout', 'rootfall', 8, 5, 'down'),
  at('canopy-rootfall-root-carver', 'rootfall', 26, 9, 'left'),
  at('canopy-rootfall-moss-picker', 'rootfall', 15, 12, 'right'),
  at('canopy-rootfall-lantern-maker', 'rootfall', 40, 17, 'left'),
  at('canopy-rootfall-bark-reader', 'rootfall', 33, 23, 'up'),
  at('canopy-rootfall-seed-keeper', 'rootfall', 41, 27, 'left'),
  at('canopy-fernroot-fern-guide', 'fernroot-trail', 34, 5, 'down'),
  at('canopy-fernroot-trail-mender', 'fernroot-trail', 52, 7, 'left'),
  at('canopy-fernroot-beetle-tracker', 'fernroot-trail', 6, 10, 'right'),
  at('canopy-fernroot-spore-watcher', 'fernroot-trail', 31, 14, 'up'),
  at('canopy-fernroot-canopy-climber', 'fernroot-trail', 4, 20, 'right'),
  at('canopy-fernroot-root-runner', 'fernroot-trail', 16, 24, 'up'),
];
