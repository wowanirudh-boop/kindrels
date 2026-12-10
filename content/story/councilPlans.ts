/**
 * The High Council's game plans (track LEADERS-CORE; owner decision 2026-12-09, "1+2": every
 * councillor plays a distinct, readable plan). The four councillors of a region never share a plan.
 *
 * How they were made: each councillor got a short list of archetypes that fits its AI profile and
 * its region's theme (`team.archetype` where the region wrote one: storm-front, silt-wall, hail
 * core, rain core and so on). The first archetype its team can actually play was taken: the key
 * moves are moves its own members learn by their council level (learnsets unchanged), checked
 * with the team builder at the region's band. The lead is the setter or hazard layer, which the
 * team builder now sends out first. Three plans were finished by hand where the team's level left
 * too few moves (Wade, Fenwick, Thale). The table is in `planning/leaders-core/STATUS.md`.
 *
 * A region track that writes its own `plan` on a councillor overrides this table
 * (`withCouncilPlan`).
 */
import type { CallId, FamilyId, MoveId, TrainerId } from '../../src/contracts/ids';
import type { TrainerDef, TrainerPlan } from '../../src/contracts/trainer';

const fam = (...ids: string[]) => ids as FamilyId[];
const mv = (...ids: string[]) => ids as MoveId[];
const calls = (...ids: string[]) => ids as CallId[];

export const COUNCIL_PLANS: Readonly<Record<string, TrainerPlan>> = {
  'tidewater-council-ashcombe': {
    archetype: 'speedControl',
    winCondition: fam('rheokit'),
    keyMoves: mv('tide-pull', 'biting-chill', 'kindle'),
    setupStages: 1,
    switchRule: 'threatened',
    counter:
      'They slow you, then strike first: act on turn one or switch to a Kindrel the drops do not matter to.',
  },
  'tidewater-council-wade': {
    archetype: 'stall',
    keyMoves: mv('granite-set', 'dig-in', 'stare-down'),
    setupStages: 2,
    switchRule: 'stay',
    keyCalls: calls('recover', 'brace'),
    counter: 'Walls and status win slowly: bring burst damage, cure status, and pressure its stamina.',
  },
  'tidewater-council-fenwick': {
    archetype: 'callDriven',
    keyMoves: mv('eerie-whisper', 'fade-out', 'sneer'),
    setupStages: 1,
    switchRule: 'threatened',
    keyCalls: calls('disrupt', 'analyse'),
    counter: 'Their Calls are the plan: force them to spend CP early, then press while they cannot.',
  },
  'tidewater-council-marlowe': {
    archetype: 'setupSweeper',
    winCondition: fam('rheokit', 'bogwhelp'),
    keyMoves: mv('kindle', 'burnish'),
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    keyCalls: calls('focus'),
    counter:
      'Punish the setup turn: lower its stats, inflict a status, or knock it out before it boosts twice.',
  },
  'te-council-crane': {
    archetype: 'hazards',
    lead: 'delfkid' as FamilyId,
    keyMoves: mv('shard-scatter', 'quicksand-trap'),
    switchRule: 'stay',
    keyCalls: calls('brace'),
    counter: 'Every switch costs HP: lead with an answer that can stay in, and switch as little as possible.',
  },
  'te-council-stelt': {
    archetype: 'weather',
    lead: 'dipotter' as FamilyId,
    winCondition: fam('firnfinch'),
    keyMoves: mv('rain-chant', 'battle-cry', 'favouring-wind'),
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    counter: 'Remove or outlast the setter: its weather is the whole plan, and it comes back to renew it.',
  },
  'te-council-thale': {
    archetype: 'stall',
    keyMoves: mv('fade-out', 'eerie-whisper', 'steady-breath', 'dig-in'),
    setupStages: 2,
    switchRule: 'stay',
    keyCalls: calls('recover', 'brace'),
    counter: 'Walls and status win slowly: bring burst damage, cure status, and pressure its stamina.',
  },
  'te-council-orrow': {
    archetype: 'setupSweeper',
    winCondition: fam('draftkite', 'dauntfang'),
    keyMoves: mv('regal-poise', 'battle-cry', 'iron-stance'),
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    keyCalls: calls('focus'),
    counter:
      'Punish the setup turn: lower its stats, inflict a status, or knock it out before it boosts twice.',
  },
  'starwell-council-sandwright': {
    archetype: 'hazards',
    lead: 'hailcub' as FamilyId,
    keyMoves: mv('shard-scatter', 'biting-chill'),
    switchRule: 'stay',
    keyCalls: calls('brace'),
    counter: 'Every switch costs HP: lead with an answer that can stay in, and switch as little as possible.',
  },
  'starwell-council-mirage': {
    archetype: 'speedControl',
    winCondition: fam('hauntmite'),
    keyMoves: mv('regal-poise', 'silver-mist'),
    setupStages: 1,
    switchRule: 'threatened',
    counter:
      'They slow you, then strike first: act on turn one or switch to a Kindrel the drops do not matter to.',
  },
  'starwell-council-stormcaller': {
    archetype: 'setupSweeper',
    winCondition: fam('gelmoth', 'thrasaur'),
    keyMoves: mv('battle-cry', 'regal-poise'),
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    keyCalls: calls('focus'),
    counter:
      'Punish the setup turn: lower its stats, inflict a status, or knock it out before it boosts twice.',
  },
  'starwell-council-oasis': {
    archetype: 'stall',
    keyMoves: mv('drowsy-pollen', 'venom-dose', 'steady-breath', 'dig-in'),
    setupStages: 2,
    switchRule: 'stay',
    keyCalls: calls('recover', 'brace'),
    counter: 'Walls and status win slowly: bring burst damage, cure status, and pressure its stamina.',
  },
  'fjord-council-eskil': {
    archetype: 'weather',
    lead: 'kryokit' as FamilyId,
    winCondition: fam('crysflit'),
    keyMoves: mv('snow-song', 'battle-cry'),
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    counter: 'Remove or outlast the setter: its weather is the whole plan, and it comes back to renew it.',
  },
  'fjord-council-runa': {
    archetype: 'stall',
    keyMoves: mv('drowsy-pollen', 'steady-breath', 'frost-armour'),
    setupStages: 2,
    switchRule: 'stay',
    keyCalls: calls('recover', 'brace'),
    counter: 'Walls and status win slowly: bring burst damage, cure status, and pressure its stamina.',
  },
  'fjord-council-ansgar': {
    archetype: 'setupSweeper',
    winCondition: fam('rheokit', 'thrasaur'),
    keyMoves: mv('regal-poise'),
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    keyCalls: calls('focus'),
    counter:
      'Punish the setup turn: lower its stats, inflict a status, or knock it out before it boosts twice.',
  },
  'fjord-council-tyra': {
    archetype: 'weather',
    lead: 'kelpcalf' as FamilyId,
    winCondition: fam('riftspin'),
    keyMoves: mv('rain-chant'),
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    counter: 'Remove or outlast the setter: its weather is the whole plan, and it comes back to renew it.',
  },
  'canopy-council-1': {
    archetype: 'setupSweeper',
    winCondition: fam('folihop', 'rushpip'),
    keyMoves: mv('swarm-signal'),
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    keyCalls: calls('focus'),
    counter:
      'Punish the setup turn: lower its stats, inflict a status, or knock it out before it boosts twice.',
  },
  'canopy-council-2': {
    archetype: 'pivot',
    winCondition: fam('mesmit'),
    keyMoves: mv('stare-down', 'dim-thoughts', 'calm-focus'),
    setupStages: 1,
    switchRule: 'pivot',
    keyCalls: calls('withdraw', 'analyse'),
    counter:
      'They trade places to keep the right Kindrel in front: punish the incoming one, not the one leaving.',
  },
  'canopy-council-3': {
    archetype: 'hazards',
    lead: 'nacrab' as FamilyId,
    keyMoves: mv('shard-scatter', 'bulwark-plating', 'tide-pull'),
    switchRule: 'stay',
    keyCalls: calls('brace'),
    counter: 'Every switch costs HP: lead with an answer that can stay in, and switch as little as possible.',
  },
  'canopy-council-4': {
    archetype: 'terrain',
    lead: 'oasthatch' as FamilyId,
    winCondition: fam('logcub'),
    keyMoves: mv('silver-mist', 'kindle'),
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    counter: 'The terrain powers the sweeper: wait it out, or knock out the setter when it returns.',
  },
  'sky-shelf-council-frida': {
    archetype: 'weather',
    lead: 'twillow' as FamilyId,
    winCondition: fam('crysflit'),
    keyMoves: mv('snow-song', 'battle-cry'),
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    counter: 'Remove or outlast the setter: its weather is the whole plan, and it comes back to renew it.',
  },
  'sky-shelf-council-tor': {
    archetype: 'hazards',
    lead: 'riftspin' as FamilyId,
    keyMoves: mv('shard-scatter', 'bulwark-plating', 'silk-snare'),
    switchRule: 'stay',
    keyCalls: calls('brace'),
    counter: 'Every switch costs HP: lead with an answer that can stay in, and switch as little as possible.',
  },
  'sky-shelf-council-sabine': {
    archetype: 'stall',
    keyMoves: mv('drowsy-pollen', 'venom-dose', 'steady-breath', 'crystal-ward', 'calm-focus'),
    setupStages: 2,
    switchRule: 'stay',
    keyCalls: calls('recover', 'brace'),
    counter: 'Walls and status win slowly: bring burst damage, cure status, and pressure its stamina.',
  },
  'sky-shelf-council-ruan': {
    archetype: 'setupSweeper',
    winCondition: fam('ruckspur', 'tektibun'),
    keyMoves: mv('battle-cry', 'burnish'),
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    keyCalls: calls('focus'),
    counter:
      'Punish the setup turn: lower its stats, inflict a status, or knock it out before it boosts twice.',
  },
  'ic-council-rauch': {
    archetype: 'stall',
    keyMoves: mv('venom-dose', 'searing-brand', 'steady-breath', 'bulwark-plating', 'bracing-stance'),
    setupStages: 2,
    switchRule: 'stay',
    keyCalls: calls('recover', 'brace'),
    counter: 'Walls and status win slowly: bring burst damage, cure status, and pressure its stamina.',
  },
  'ic-council-mahl': {
    archetype: 'terrain',
    lead: 'eonfern' as FamilyId,
    winCondition: fam('loamsnout'),
    keyMoves: mv('sand-call', 'jagged-ground', 'shard-scatter'),
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    counter: 'The terrain powers the sweeper: wait it out, or knock out the setter when it returns.',
  },
  'ic-council-lohr': {
    archetype: 'weather',
    lead: 'ebbpinch' as FamilyId,
    winCondition: fam('lunspur'),
    keyMoves: mv('rain-chant', 'battle-cry', 'favouring-wind'),
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    counter: 'Remove or outlast the setter: its weather is the whole plan, and it comes back to renew it.',
  },
  'ic-council-zink': {
    archetype: 'speedControl',
    winCondition: fam('conduray'),
    keyMoves: mv('numbing-pulse', 'silk-snare', 'quicksand-trap', 'iron-stance'),
    setupStages: 1,
    switchRule: 'threatened',
    counter:
      'They slow you, then strike first: act on turn one or switch to a Kindrel the drops do not matter to.',
  },
  'first-wilds-ottilie': {
    archetype: 'weather',
    lead: 'jotquoll' as FamilyId,
    winCondition: fam('orbwade'),
    keyMoves: mv('starfall-rite', 'star-alignment', 'favouring-wind'),
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    counter: 'Remove or outlast the setter: its weather is the whole plan, and it comes back to renew it.',
  },
  'first-wilds-rurik': {
    archetype: 'setupSweeper',
    winCondition: fam('rheokit', 'jaspling'),
    keyMoves: mv('regal-poise'),
    setupStages: 2,
    switchRule: 'preserveWinCondition',
    keyCalls: calls('focus'),
    counter:
      'Punish the setup turn: lower its stats, inflict a status, or knock it out before it boosts twice.',
  },
  'first-wilds-wenna': {
    archetype: 'speedControl',
    winCondition: fam('velkit'),
    keyMoves: mv('numbing-pulse', 'quicksand-trap', 'dark-scheme'),
    setupStages: 1,
    switchRule: 'threatened',
    counter:
      'They slow you, then strike first: act on turn one or switch to a Kindrel the drops do not matter to.',
  },
  'first-wilds-ambrose': {
    archetype: 'pivot',
    winCondition: fam('arcfledge'),
    keyMoves: mv('gentle-glow', 'stare-down'),
    setupStages: 1,
    switchRule: 'pivot',
    keyCalls: calls('withdraw', 'analyse'),
    counter:
      'They trade places to keep the right Kindrel in front: punish the incoming one, not the one leaving.',
  },
};

/** The councillor with its council plan, unless it already has one. */
export function withCouncilPlan(def: TrainerDef): TrainerDef {
  if (def.plan !== undefined) return def;
  const plan = COUNCIL_PLANS[def.id as string];
  return plan ? { ...def, plan } : def;
}

/** The councillors with a plan in this table. */
export const COUNCIL_PLAN_IDS: readonly TrainerId[] = Object.keys(COUNCIL_PLANS) as TrainerId[];
