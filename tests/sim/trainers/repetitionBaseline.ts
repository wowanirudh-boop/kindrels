/**
 * The repetition baseline (track LEADERS-CORE, 2026-12-09; SKILL-AUDIT problem 9). Counts as of
 * the commit that added it. `repetition.test.ts` holds the line: no region may have more
 * overlapping teams than listed, no family may be fielded by more trainers than listed (or more
 * than `FAMILY_TRAINER_CAP` if it is not listed). Fixing offenders is always allowed: region tracks
 * lower these numbers as they go, and never raise them.
 */
export const REPETITION_BASELINE = {
  /** Trainers per region whose team overlaps another in the region by half or more. */
  overlapping: {
    tidewater: 70,
    terrace: 67,
    starwell: 74,
    fjord: 72,
    canopy: 65,
    'sky-shelf': 69,
    'iron-capital': 68, // LEADERS-iron-capital: hall juniors re-cast (was 83)
    'first-wilds': 81,
  } as Readonly<Record<string, number>>,
  /** Families above the cap, with the most trainers each may have. */
  overused: {
    charlug: 27,
    cowlwhip: 18,
    ebbpinch: 16,
    elmsprig: 13,
    firnfinch: 18,
    hailcub: 30,
    humdrom: 14,
    impkin: 14,
    jagscale: 13,
    jaspling: 14,
    jotquoll: 28,
    lampip: 22,
    langlet: 17,
    loamsnout: 15,
    logcub: 18,
    nettlepuff: 17,
    nimbdip: 14,
    nookfern: 16,
    oakshoot: 16,
    oasthatch: 23,
    onyxcoil: 15,
    outcrag: 14,
    rheokit: 20,
    riftspin: 14,
    rivglim: 19,
    rubbun: 13,
    scrapmutt: 19,
    tektibun: 14,
    threnwhelp: 17,
    tinsbill: 20,
    tuskpup: 14,
    twillow: 16,
    zincoil: 17,
  } as Readonly<Record<string, number>>,
};
