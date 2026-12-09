/**
 * Route beats (track TOWNLIFE-first-wilds): one short moment the first time the player walks
 * onto a route while the region's trouble is there to see. Each plays once (its own flag), says
 * who and where, and points at the person on the route the player can go and talk to. They are
 * exported as `FIRST_WILDS_BEATS` from `world/scripts.ts`, which the region loader reads; the people
 * themselves are in `world/scripts.ts` (`FIRST_WILDS_TOWNLIFE_FOLK`) and `world/quests.ts`.
 */
import type { EventCmd, FlagExpr } from '../../../../src/contracts/story';

const ARRIVED = 'first-wilds-arrived';
const NEST_HELD = 'first-wilds-nest-held';
const ALLIANCE = 'first-wilds-alliance';
const STORY_DONE = 'first-wilds-story-done';

export interface RouteBeat {
  id: string;
  region: 'first-wilds';
  on: 'enterArea';
  areaId: string;
  when: FlagExpr;
  script: readonly EventCmd[];
}

/** The flag a beat sets once it has played. */
export const beatFlag = (route: string): string => `first-wilds-beat-${route}`;

const say = (speaker: string | undefined, ...lines: string[]): EventCmd =>
  speaker ? { cmd: 'say', speaker, lines } : { cmd: 'say', lines };

/** An `if` command (shorthand `then`, so the linter does not read it as a thenable). */
const ifCmd = (when: FlagExpr, then: EventCmd[], otherwise: EventCmd[]): EventCmd => ({
  cmd: 'if',
  when,
  then,
  else: otherwise,
});

function beat(route: string, when: FlagExpr, script: EventCmd[]): RouteBeat {
  const seen = beatFlag(route);
  const gate = `(${when}) && !${seen}`;
  return {
    id: `townlife-beat-${route}`,
    region: 'first-wilds',
    on: 'enterArea',
    areaId: route,
    when: gate,
    script: [ifCmd(gate, [{ cmd: 'setFlag', flag: seen }, ...script], [])],
  };
}

export const FIRST_WILDS_ROUTE_BEATS: readonly RouteBeat[] = [
  beat('cinderfall-road', `${ARRIVED} && !${NEST_HELD}`, [
    say(undefined, 'Fresh cart ruts cut through the ash, all turning north.'),
    say('Lorcan', 'Forty-one! That’s forty-one carts!', 'Who’s down there? Come and see this!'),
  ]),
  beat('dawnstep-plain', `${ARRIVED} && !${ALLIANCE}`, [
    { cmd: 'emote', actor: 'dawnstep-runaway', emote: '!' },
    say(undefined, 'Someone in a fleet coat ducks down in the meadow, north-east of the road.'),
  ]),
  beat('rimewind-pass', `${ARRIVED} && !${ALLIANCE}`, [
    say(undefined, 'Cut rope ends hang from the cliff ahead, sliced clean.'),
    say('Order rope warden', 'Fleet work. Come here, I’ll tell you how to get up.'),
  ]),
  beat('brackwater-estuary', `!${STORY_DONE}`, [
    say('Ferry keeper Annick', 'Nothing crosses here! Not since the fleet took my ferry!'),
    say(undefined, 'A woman stands by an empty mooring post on the near bank.'),
  ]),
  beat('greatroot-fringe', `${ARRIVED} && !${STORY_DONE}`, [
    say('Order scout', 'Psst! Down, in the ferns. Quietly.'),
    say(undefined, 'Beyond the root wall, fleet uniforms move between the trunks.'),
  ]),
  beat('heartwood', `${ALLIANCE} && !${STORY_DONE}`, [
    say(undefined, 'Drums, somewhere east under the trees: a column, marching in step.'),
    say(undefined, 'By the pools, a fleet conscript sits with a Kindrel that will not get up.'),
  ]),
];
