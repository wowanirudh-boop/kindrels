/**
 * Light plan tags for the Iron Capital route trainers (SKILL-AUDIT problem 1; LEADERS-CORE's
 * plan tags, milestone 5; track LEADERS-iron-capital). Each tag names one archetype, its lead and
 * one key move the lead knows by its level at k = 6, so route battles show the region's ideas in
 * small: hazards, weather, speed control, set-up, stall and terrain, spread evenly and never the
 * same archetype twice in a row along the walk. Generated from the trainers' own Kindrels; the
 * team builder slots the key move and sends the lead out first.
 */
import type { FamilyId, MoveId } from '../../../../src/contracts/ids';
import type { PlanArchetype, TrainerPlan } from '../../../../src/contracts/trainer';

const tag = (archetype: PlanArchetype, lead: string, keyMove: string, counter: string): TrainerPlan => ({
  archetype,
  lead: lead as FamilyId,
  keyMoves: [keyMove as MoveId],
  counter,
});

export const IRON_CAPITAL_ROUTE_TAGS: Readonly<Record<string, TrainerPlan>> = {
  'ic-foundry-ward-milos': tag('setupSweeper', 'impkin', 'battle-cry', 'Hit it on the turn it sets up.'),
  'ic-smelter-road-ruzena': tag(
    'hazards',
    'lycespin',
    'thread-trap',
    'Lead with your answer; every switch costs HP on this floor.',
  ),
  'ic-smelter-road-emil': tag(
    'stall',
    'impkin',
    'hold-fast',
    'Cure the status and do not strike into a guard twice.',
  ),
  'ic-harvest-lane-franz': tag(
    'weather',
    'sedgejab',
    'gale-call',
    'Change the sky, or wait out its five turns.',
  ),
  'ic-harvest-lane-mirka': tag(
    'speedControl',
    'furlcoil',
    'sticky-sap',
    'Slowed or paralysed: switch out, cure it, or use priority.',
  ),
  'ic-harvest-lane-tadeas': tag(
    'weather',
    'sparkflue',
    'sun-call',
    'Change the sky, or wait out its five turns.',
  ),
  'ic-depot-row-kristof': tag(
    'terrain',
    'twillow',
    'charged-field',
    'The field favours its user: outlast it or switch to what it does not help.',
  ),
  'ic-depot-row-hedwig': tag(
    'hazards',
    'loamsnout',
    'jagged-ground',
    'Lead with your answer; every switch costs HP on this floor.',
  ),
  'ic-depot-row-jiri': tag(
    'speedControl',
    'lampip',
    'biting-chill',
    'Slowed or paralysed: switch out, cure it, or use priority.',
  ),
  'ic-canal-ward-lotte': tag('setupSweeper', 'shoalgill', 'battle-cry', 'Hit it on the turn it sets up.'),
  'ic-slagfield-zdenek': tag(
    'stall',
    'tektibun',
    'searing-brand',
    'Cure the status and do not strike into a guard twice.',
  ),
  'ic-slagfield-berta': tag(
    'hazards',
    'lycespin',
    'thread-trap',
    'Lead with your answer; every switch costs HP on this floor.',
  ),
  'ic-slagfield-havel': tag(
    'weather',
    'impkin',
    'starfall-rite',
    'Change the sky, or wait out its five turns.',
  ),
  'ic-quarry-track-greta': tag(
    'speedControl',
    'rubbun',
    'quicksand-trap',
    'Slowed or paralysed: switch out, cure it, or use priority.',
  ),
  'ic-quarry-track-vaclav': tag(
    'hazards',
    'jotquoll',
    'jagged-ground',
    'Lead with your answer; every switch costs HP on this floor.',
  ),
  'ic-quarry-track-ilse': tag('setupSweeper', 'rubbun', 'battle-cry', 'Hit it on the turn it sets up.'),
  'ic-quarrytown-anton': tag(
    'weather',
    'tuffcub',
    'sand-call',
    'Change the sky, or wait out its five turns.',
  ),
  'ic-metro-concourse-sabine': tag(
    'terrain',
    'sumpcrawl',
    'mindfield-weave',
    'The field favours its user: outlast it or switch to what it does not help.',
  ),
  'ic-metro-concourse-dusan': tag(
    'stall',
    'sootflit',
    'searing-brand',
    'Cure the status and do not strike into a guard twice.',
  ),
  'ic-metro-concourse-wanda': tag(
    'terrain',
    'scrapmutt',
    'mindfield-weave',
    'The field favours its user: outlast it or switch to what it does not help.',
  ),
  'ic-grainhold-ottokar': tag(
    'speedControl',
    'sedgejab',
    'sticky-sap',
    'Slowed or paralysed: switch out, cure it, or use priority.',
  ),
  'ic-old-quarter-ludmila': tag('setupSweeper', 'silkchime', 'calm-focus', 'Hit it on the turn it sets up.'),
  'ic-tideway-cut-brigitte': tag(
    'terrain',
    'tinsbill',
    'silver-mist',
    'The field favours its user: outlast it or switch to what it does not help.',
  ),
  'ic-tideway-cut-kamil': tag(
    'weather',
    'sheenink',
    'rain-chant',
    'Change the sky, or wait out its five turns.',
  ),
  'ic-tideway-cut-renata': tag(
    'stall',
    'lampip',
    'hold-fast',
    'Cure the status and do not strike into a guard twice.',
  ),
  'ic-portwatch-ferenc': tag(
    'speedControl',
    'zestink',
    'tide-pull',
    'Slowed or paralysed: switch out, cure it, or use priority.',
  ),
  'ic-sawmill-trail-radek': tag('setupSweeper', 'thrumbit', 'battle-cry', 'Hit it on the turn it sets up.'),
  'ic-sawmill-trail-elske': tag(
    'stall',
    'tickeen',
    'hold-fast',
    'Cure the status and do not strike into a guard twice.',
  ),
  'ic-sawmill-trail-tomas': tag(
    'hazards',
    'elmsprig',
    'jagged-ground',
    'Lead with your answer; every switch costs HP on this floor.',
  ),
  'ic-timberfall-ursel': tag(
    'terrain',
    'tumbhare',
    'wildwood-rite',
    'The field favours its user: outlast it or switch to what it does not help.',
  ),
  'ic-deep-mines-stanislav': tag(
    'hazards',
    'tuffcub',
    'shard-scatter',
    'Lead with your answer; every switch costs HP on this floor.',
  ),
  'ic-deep-mines-magda': tag('weather', 'rubbun', 'sand-call', 'Change the sky, or wait out its five turns.'),
  'ic-deep-mines-zoltan': tag(
    'speedControl',
    'jotquoll',
    'quicksand-trap',
    'Slowed or paralysed: switch out, cure it, or use priority.',
  ),
  'ic-frostline-pass-irena': tag('setupSweeper', 'jamkit', 'calm-focus', 'Hit it on the turn it sets up.'),
  'ic-frostline-pass-benedikt': tag(
    'stall',
    'lithgaze',
    'hold-fast',
    'Cure the status and do not strike into a guard twice.',
  ),
  'ic-frostline-pass-agata': tag(
    'hazards',
    'logcub',
    'jagged-ground',
    'Lead with your answer; every switch costs HP on this floor.',
  ),
  'ic-bunker-complex-leopold': tag(
    'terrain',
    'silkchime',
    'mindfield-weave',
    'The field favours its user: outlast it or switch to what it does not help.',
  ),
  'ic-bunker-complex-johanna': tag(
    'speedControl',
    'ulubell',
    'biting-chill',
    'Slowed or paralysed: switch out, cure it, or use priority.',
  ),
};
