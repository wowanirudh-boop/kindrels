// Run from the repository root. Pass region positions to split a run across processes.
// Full dataset: node tools/balance/v084-battles.mjs > battle-audit.jsonl
// Follow-up: node tools/balance/v084-battles.mjs 4 --phase=champion --difficulty=master --seed=20261214
import { createServer } from 'vite';

const server = await createServer({
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
});
const load = (path) => server.ssrLoadModule(path);

try {
  const { CONTENT } = await load('/content/index.ts');
  const { TERRACE_HALL_WEATHER } = await load('/content/regions/terrace/world/hall-trials.ts');
  const { rulesPresetId } = await load('/src/contracts/ids.ts');
  const { DIFFICULTIES } = await load('/src/contracts/trainer.ts');
  const { matchup } = await load('/src/contracts/typechart.ts');
  const { createAiAgent, makeBeliefs } = await load('/src/engine/ai/index.ts');
  const { rulesFor } = await load('/src/engine/battle/features/index.ts');
  const { createRng, deriveSeed, fnv1a32 } = await load('/src/engine/rng/index.ts');
  const { npcStage } = await load('/src/engine/scaling/index.ts');
  const { buildNpcTeam } = await load('/src/engine/trainers/index.ts');
  const { regionPacks, teamSizeDeps } = await load('/src/game/campaign/regions.ts');
  const { counterFamilies, masherAgent } = await load('/tests/sim/balance/skillGap.ts');
  const { PLAYER_CHAMPIONSHIP_POS, REGION_BY_K, regionFamilies } = await load('/tools/balance/difficulty.ts');
  const { outcome, play } = await load('/tools/balance/sims.ts');
  const { BALANCE_DATA, balanceSetup, battleRoster, npcTeam } = await load('/tools/balance/teams.ts');
  const beliefs = makeBeliefs(BALANCE_DATA, CONTENT.forms);
  const strategist = (id, tier, seed, setup, side, profile, plan) =>
    createAiAgent(id, {
      tier,
      seed,
      profile,
      plan,
      beliefs,
      data: BALANCE_DATA,
      forms: CONTENT.forms,
      items: { defs: CONTENT.items, bag: setup.sides[side].items, policy: setup.rules.itemPolicy },
    });

  const args = process.argv.slice(2);
  const option = (name) => args.filter((a) => a.startsWith(`--${name}=`)).map((a) => a.split('=')[1]);
  const phases = option('phase');
  const difficulties = option('difficulty');
  const modes = option('mode');
  const leads = option('lead').length ? option('lead').map(Number) : [0];
  const diversity = args.includes('--diverse');
  const prepareHazards = args.includes('--hazard-kit');
  const foeLead = option('foe-lead')[0];
  const championPosition = Number(option('champion-position')[0] ?? PLAYER_CHAMPIONSHIP_POS);
  const seeds = option('seed').length ? option('seed').map(Number) : [20261212, 20261213];
  const earlySize = Number(option('early-size')[0] ?? 4);
  const selected = args.filter((a) => !a.startsWith('--')).map(Number);
  if (selected.some((k) => !Number.isInteger(k) || k < 0 || k >= REGION_BY_K.length))
    throw new Error('Region positions must be between 0 and 7');
  if (seeds.some((seed) => !Number.isInteger(seed) || seed < 0 || seed > 0xffff_ffff))
    throw new Error('Seeds must be unsigned 32-bit integers');
  if (phases.some((phase) => !['early', 'mid', 'late', 'champion'].includes(phase)))
    throw new Error('Phases must be early, mid, late, or champion');
  if (difficulties.some((difficulty) => !DIFFICULTIES.includes(difficulty)))
    throw new Error('Difficulties must be casual, normal, hard, or master');
  if (modes.some((mode) => !['attack', 'strategy', 'prepared'].includes(mode)))
    throw new Error('Modes must be attack, strategy, or prepared');
  if (leads.some((lead) => !Number.isInteger(lead) || lead < 0 || lead >= 8))
    throw new Error('Lead slots must be between 0 and 7');
  if (!Number.isInteger(earlySize) || earlySize < 1 || earlySize > 8)
    throw new Error('The early party size must be between 1 and 8');
  if (!Number.isInteger(championPosition) || championPosition < 0 || championPosition > 1000)
    throw new Error('The championship band position must be between 0 and 1000');

  function diverseCounters(pool, foe, size) {
    const targets = foe.kindrels.map((k) => CONTENT.forms.get(k.formId).types);
    const effectiveness = (attack, defend) =>
      defend.reduce((n, type) => n * matchup(CONTENT.typeChart, attack, type), 1);
    const candidates = pool.map((family) => {
      const types = CONTENT.forms.get(family.forms[0]).types;
      return {
        family,
        types,
        scores: targets.map((target) => {
          const attack = Math.max(...types.map((type) => effectiveness(type, target)));
          const defense = Math.max(...target.map((type) => effectiveness(type, types)));
          return attack - defense;
        }),
      };
    });
    const covered = targets.map(() => -4);
    const lineup = [];
    while (lineup.length < size) {
      const value = ({ scores, types }) => {
        const improvement = scores.reduce((sum, n, i) => sum + Math.max(0, n - covered[i]), 0);
        const overlap = lineup.filter((pick) => pick.types.some((type) => types.includes(type))).length;
        return 2 * improvement + scores.reduce((sum, n) => sum + n, 0) / scores.length - overlap;
      };
      candidates.sort((a, b) => value(b) - value(a) || a.family.id.localeCompare(b.family.id));
      const pick = candidates.shift();
      lineup.push(pick);
      pick.scores.forEach((n, i) => {
        covered[i] = Math.max(covered[i], n);
      });
    }
    return lineup.map((pick) => pick.family);
  }

  for (const [k, region] of REGION_BY_K.entries()) {
    if (selected.length && !selected.includes(k)) continue;
    const pack = regionPacks().get(region);
    if (!pack?.championId || !pack.halls.length) throw new Error(`Missing hall or champion in ${region}`);
    const halls = [...pack.halls].sort((a, b) => a.storyPos - b.storyPos);
    const matchups = [
      ['early', halls[0]],
      ['mid', halls[Math.floor((halls.length - 1) / 2)]],
      ['late', halls.at(-1)],
      ['champion', null],
    ];
    const localCatalog = CONTENT.catalogs.get(region);
    const localForms = new Set([...localCatalog.exclusive, ...localCatalog.shared]);
    for (const [phase, hall] of matchups) {
      if (phases.length && !phases.includes(phase)) continue;
      const authored = pack.trainers.find((t) => t.id === (hall?.hallMasterId ?? pack.championId));
      if (!authored) throw new Error(`Missing ${region} ${phase} trainer`);
      if (foeLead && !authored.team.members.some((m) => m.familyId === foeLead))
        throw new Error(`${authored.id} does not field ${foeLead}`);
      const def = foeLead ? { ...authored, plan: { ...authored.plan, lead: foeLead } } : authored;
      const pool = hall
        ? regionFamilies(region)
        : [
            ...new Map(
              REGION_BY_K.slice(0, k + 1)
                .flatMap(regionFamilies)
                .map((f) => [f.id, f]),
            ).values(),
          ];
      const size = phase === 'early' ? earlySize : phase === 'mid' ? 6 : 8;
      const kind = hall ? 'hall' : 'championship';
      for (const difficulty of DIFFICULTIES) {
        if (difficulties.length && !difficulties.includes(difficulty)) continue;
        for (const [i, seed] of seeds.entries()) {
          const battleSeed = deriveSeed(seed, fnv1a32(def.id));
          const rng = createRng(battleSeed);
          const side = i % 2;
          const foe = buildNpcTeam(
            def,
            { k, difficulty, saveSeed: battleSeed },
            {
              db: CONTENT,
              ...teamSizeDeps(def.id, difficulty),
              ...(hall?.identity ? { keepType: hall.identity } : {}),
            },
          );
          // Keep the actual story stage and region-legal form in the type check and the battle.
          const eligible = pool.flatMap((f) => {
            const stage = npcStage(
              f.forms.length ? Math.max(...f.forms.map((id) => CONTENT.forms.get(id).stage)) : 1,
              def.storyPos,
              'story',
            );
            const options = f.forms.filter(
              (id) => CONTENT.forms.get(id).stage === stage && (!hall || localForms.has(id)),
            );
            return options.length ? [{ ...f, forms: [rng.pick(options)] }] : [];
          });
          if (eligible.length < size) throw new Error(`${def.id}: only ${eligible.length} eligible families`);
          const left = [...eligible];
          const random = Array.from({ length: size }, () => left.splice(rng.int(0, left.length - 1), 1)[0]);
          const counter = diversity
            ? diverseCounters(eligible, foe, size)
            : counterFamilies(eligible, foe, size, def.storyPos);
          const makePlayer = (families) =>
            npcTeam(
              {
                members: families.map((f) => ({ form: f.forms[0] })),
                k,
                role: 'story',
                relPos: hall ? def.relLevel[1] : championPosition,
                storyPos: def.storyPos,
                seed: battleSeed + 1,
                regionId: region,
                format: def.format,
                uncut: true,
              },
              def.id,
            );
          const unprepared = makePlayer(random);
          const prepared = makePlayer(counter);
          const approaches = [
            ['attack', unprepared],
            ['strategy', unprepared],
            ['prepared', prepared],
          ].filter(([mode]) => !modes.length || modes.includes(mode));
          const orders = approaches.flatMap(([mode, player]) => leads.map((lead) => [mode, player, lead]));
          for (const [mode, player, lead] of orders) {
            const kindrels = [...player.kindrels];
            if (lead >= kindrels.length) throw new Error(`Lead slot ${lead} is outside the player's party`);
            kindrels.unshift(...kindrels.splice(lead, 1));
            const leadKindrel = kindrels[0];
            const hazard =
              prepareHazards && mode === 'prepared'
                ? ['shard-scatter', 'jagged-ground'].find((id) =>
                    leadKindrel.library.some((m) => m.moveId === id),
                  )
                : undefined;
            if (hazard && !leadKindrel.loadout.moves.includes(hazard)) {
              const moves = [...leadKindrel.loadout.moves];
              const utility = moves.findIndex((id) => !id || CONTENT.moves.get(id)?.category === 'status');
              moves[utility < 0 ? moves.length - 1 : utility] = hazard;
              kindrels[0] = { ...leadKindrel, loadout: { ...leadKindrel.loadout, moves } };
            }
            const p = battleRoster({ ...player, kindrels }, 'p');
            const f = battleRoster(foe, 'f');
            const setup = balanceSetup(side === 0 ? p : f, side === 0 ? f : p, battleSeed, {
              format: def.format,
              callIds: side === 0 ? [player.callIds, foe.callIds] : [foe.callIds, player.callIds],
            });
            setup.kind = kind;
            setup.rules = rulesFor(rulesPresetId(hall ? kind : 'championship-endurance'));
            setup.environment.weather = TERRACE_HALL_WEATHER[hall?.id] ?? 'clear';
            Object.assign(setup.sides[1 - side], {
              items: foe.items,
              classId: foe.classId,
              cpBonus: foe.cpBonus,
            });
            setup.sides[side].classId = player.classId;

            const mine =
              mode === 'attack'
                ? masherAgent('player')
                : strategist(
                    'player',
                    4,
                    battleSeed + 2,
                    setup,
                    side,
                    undefined,
                    hazard ? { archetype: 'hazards', keyMoves: [hazard] } : undefined,
                  );
            const opponent = strategist(
              'foe',
              foe.aiTier,
              battleSeed + 3,
              setup,
              1 - side,
              def.aiProfile,
              def.plan,
            );
            const errors = [];
            const sim = play(setup, side === 0 ? [mine, opponent] : [opponent, mine], errors, {
              items: CONTENT.items,
            });
            const row = {
              lead,
              diversity,
              hazard,
              foeLead,
              playerPosition: hall ? def.relLevel[1] : championPosition,
              region,
              k,
              phase,
              trainer: def.id,
              difficulty,
              seed,
              mode,
              format: def.format,
              errors,
            };
            if (!sim) {
              console.log(JSON.stringify(row));
              process.exitCode = 1;
              continue;
            }
            let turn = 0;
            const openingFaints = [0, 0];
            const directKOs = [];
            const roster = new Map([...p, ...f].map((m) => [m.uid, m]));
            const lastMove = new Map();
            for (const e of sim.events) {
              if (e.kind === 'turnStart') turn = e.turn;
              if (e.kind === 'move') lastMove.set(e.who.uid, e.combo ?? e.moveId);
              if (e.kind === 'faint' && turn === 1) openingFaints[e.who.side === side ? 0 : 1]++;
              if (e.kind !== 'damage' || e.who.side === e.target.side || e.hp !== 0) continue;
              const target = roster.get(e.target.uid);
              if (e.amount !== target?.hp) continue;
              directKOs.push({
                turn,
                target: e.target.side === side ? 'player' : 'foe',
                targetForm: target.formId,
                attacker: roster.get(e.who.uid)?.formId,
                move: lastMove.get(e.who.uid),
                effectiveness: e.effectiveness,
                crit: e.crit,
              });
            }
            console.log(
              JSON.stringify({
                ...row,
                result: outcome(sim.result, side),
                turns: sim.result.turns,
                end: sim.result.endReason,
                size: [p.length, f.length],
                range: [p, f].map((team) => [
                  Math.min(...team.map((m) => m.level)),
                  Math.max(...team.map((m) => m.level)),
                ]),
                openingFaints,
                directKOs,
                playerForms: p.map((m) => m.formId),
                foeForms: f.map((m) => m.formId),
              }),
            );
          }
        }
      }
    }
  }
} finally {
  await server.close();
}
