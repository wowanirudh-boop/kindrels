// Run from the repo root: node tools/balance/progression-audit.mjs <levels|starters|curve|arrivals|global> [difficulty] [runs]
import { execFileSync } from 'node:child_process';
import { createServer } from 'vite';

const difficulties = ['casual', 'normal', 'hard', 'master'];
const args = process.argv.slice(2);
const [mode = 'levels', difficulty, rawRuns] = args.filter((arg) => arg !== '--legacy-ai-search');
if (!['levels', 'starters', 'curve', 'arrivals', 'global'].includes(mode))
  throw new Error('Choose levels, starters, curve, arrivals, or global');
if (difficulty !== undefined && !difficulties.includes(difficulty)) throw new Error('Unknown difficulty');
const runs = rawRuns === undefined ? (mode === 'levels' ? 9 : mode === 'arrivals' ? 1 : 2) : Number(rawRuns);
if (!Number.isInteger(runs) || runs < 1) throw new Error('Runs must be a positive integer');
const seed = 20261209;
const legacySearch = args.includes('--legacy-ai-search')
  ? execFileSync('git', ['show', '995aff98:src/engine/ai/search.ts'], { encoding: 'utf8' })
  : undefined;
let usedLegacySearch = false;
const server = await createServer({
  configFile: false,
  root: process.cwd(),
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
  plugins:
    legacySearch === undefined
      ? []
      : [
          {
            name: 'audit-legacy-ai-search',
            load(id) {
              if (id.replaceAll('\\', '/').endsWith('/src/engine/ai/search.ts')) {
                usedLegacySearch = true;
                return legacySearch;
              }
            },
          },
        ],
});

try {
  const load = (path) => server.ssrLoadModule(`/${path}.ts`);
  const selected = difficulty === undefined ? difficulties : [difficulty];
  const { REGION_BY_K } = await load('tools/balance/difficulty');
  const output = { mode, seed, legacySearch: legacySearch !== undefined, rows: [] };

  if (mode === 'levels') {
    const { contentOnlyCampaign, naturalCampaign } = await load('tools/balance/xpflow');
    const { levelStep } = await load('src/engine/progression/xp/xp');
    for (const d of selected)
      for (let i = 0; i < runs; i++) {
        const content = contentOnlyCampaign(seed + i, d);
        const natural = naturalCampaign('current', seed + i, undefined, undefined, d);
        for (const [j, a] of content.entries()) {
          const b = natural[j];
          output.rows.push({
            difficulty: d,
            seed: seed + i,
            region: a.regionId,
            hall: a.hall,
            ace: a.masterAce,
            contentTop: a.top,
            naturalTop: b.top,
            naturalParty: b.teamSize,
            contentXp: a.contentXp,
            naturalWildXp: b.wildXp,
            naturalGrade: b.grade,
            lower: a.masterAce - 4,
            upper: b.masterAce + 4 * levelStep(b.masterAce),
          });
        }
      }
  } else if (mode === 'starters') {
    const { FIRST_REGIONS, naiveLeg } = await load('tools/balance/naive');
    const { starterTrio } = await load('tools/balance/early');
    const { createSliceSaveSystem, SliceGame } = await load('src/game/slice/game');
    const { createMemoryStorage } = await load('src/platform/storage/index');
    const { deriveSeed, fnv1a32 } = await load('src/engine/rng/index');
    for (const d of selected)
      for (const region of REGION_BY_K)
        for (const id of starterTrio(region)) {
          const system = createSliceSaveSystem(createMemoryStorage());
          const g = SliceGame.create(system, seed);
          g.setDifficulty(d);
          const starter = g.chooseStarter(id, region);
          await g.saveTo();
          const back = await SliceGame.load(system);
          const reloaded = back?.party().find((member) => member.uid === starter.uid);
          const f = g.db.forms.get(id);
          const visits = [];
          if (FIRST_REGIONS.includes(region))
            for (let i = 0; i < runs; i++) {
              const trial = naiveLeg(region, id, 'leg', deriveSeed(seed, fnv1a32(`${region}:${id}`) + i), d);
              visits.push({
                seed: trial.seed,
                hallTry: trial.errors.length ? null : trial.hallTry,
                level: trial.levelAtHall,
                ace: trial.hallMasterAce,
                routeLosses: trial.routeLosses,
                skipped: trial.routeSkipped,
                grind: trial.grindUsed,
                errors: trial.errors,
              });
            }
          output.rows.push({
            difficulty: d,
            region,
            starter: id,
            stage: f?.stage,
            level: starter.level,
            saved: reloaded?.formId === starter.formId && reloaded?.capture.regionId === region,
            firstEvolution: f?.evolutions.map(({ to, ep }) => ({ to, ep })),
            visits,
          });
        }
  } else if (mode === 'curve') {
    const { difficultyCurve, stageSummaries } = await load('tools/balance/difficulty');
    for (const d of selected) {
      const curve = difficultyCurve({
        ks: REGION_BY_K.map((_, k) => k),
        persona: 'expert',
        difficulty: d,
        runs,
        seed,
      });
      output.rows.push({
        difficulty: d,
        errors: curve.errors,
        stages: stageSummaries(curve).map(({ k, stage, perTry }) => ({
          region: REGION_BY_K[k],
          stage,
          perTry,
        })),
        battles: curve.rows.map((r) => ({
          region: REGION_BY_K[r.k],
          stage: r.stage,
          battle: r.label,
          levels: r.levels,
          authored: r.authored,
          rate: r.result.rate,
          outcomes: r.result,
        })),
      });
    }
  } else if (mode === 'arrivals') {
    const { CONTENT } = await load('content/index');
    const { bandFor } = await load('src/contracts/bands');
    const { createRng, deriveSeed, fnv1a32 } = await load('src/engine/rng/index');
    const { buildNpcTeam } = await load('src/engine/trainers/index');
    const { regionPack, teamSizeDeps } = await load('src/game/campaign/regions');
    const { regionFamilies } = await load('tools/balance/difficulty');
    const { naturalCampaign } = await load('tools/balance/xpflow');
    const { agent, balanceSetup, battleRoster } = await load('tools/balance/teams');
    const { outcome, play } = await load('tools/balance/sims');
    for (const d of selected)
      for (let i = 0; i < runs; i++)
        for (const a of naturalCampaign('current', seed + i, undefined, undefined, d)) {
          const pack = regionPack(a.regionId);
          const hall = pack.halls.find((h) => h.id === a.hall);
          const def = pack.trainers.find((t) => t.id === hall.hallMasterId);
          const battleSeed = deriveSeed(seed + i, fnv1a32(a.hall));
          const rng = createRng(battleSeed);
          const starter = CONTENT.forms.get(pack.starters.choices[(seed + i) % pack.starters.choices.length]);
          const members = [{ familyId: starter.familyId }];
          const pool = regionFamilies(a.regionId).filter((f) => f.id !== starter.familyId);
          while (members.length < a.teamSize)
            members.push({ familyId: pool.splice(rng.int(0, pool.length - 1), 1)[0].id });
          const player = buildNpcTeam(
            {
              id: 'player',
              name: 'Audit player',
              title: '',
              role: 'story',
              regionId: a.regionId,
              relLevel: [1000, 1000],
              storyPos: def.storyPos,
              aiProfile: 'balanced',
              classId: 'warden',
              team: { members },
              format: def.format,
              intro: [],
              defeat: [],
            },
            {
              k: a.k,
              band: { lo: Math.max(1, Math.round(2 * a.mean - a.top)), hi: a.top },
              difficulty: 'normal',
              saveSeed: seed + i,
            },
            { db: CONTENT, firstLegCut: false },
          );
          const foe = buildNpcTeam(
            def,
            { k: a.k, band: bandFor(a.k), difficulty: d, saveSeed: seed + i },
            {
              db: CONTENT,
              ...teamSizeDeps(def.id, d),
              ...(hall.identity ? { keepType: hall.identity } : {}),
            },
          );
          const setup = balanceSetup(battleRoster(player, 'p'), battleRoster(foe, 'f'), battleSeed, {
            format: def.format,
            callIds: [player.callIds, foe.callIds],
          });
          const errors = [];
          const battle = play(
            setup,
            [agent(3, 'player', battleSeed), agent(foe.aiTier, 'npc', battleSeed, def.aiProfile, def.plan)],
            errors,
          );
          output.rows.push({
            difficulty: d,
            seed: seed + i,
            region: a.regionId,
            hall: a.hall,
            starter: starter.id,
            naturalTop: a.top,
            naturalMean: a.mean,
            naturalParty: a.teamSize,
            playerLevels: player.kindrels.map((k) => k.level),
            foeLevels: foe.kindrels.map((k) => k.level),
            result: battle ? outcome(battle.result, 0) : 'error',
            errors,
          });
        }
  } else {
    const { createLateSave, globalChampionshipLock, GlobalChampionshipRun } =
      await load('src/game/endgame/index');
    const { createSliceSaveSystem } = await load('src/game/slice/game');
    const { createMemoryStorage } = await load('src/platform/storage/index');
    const { simulateBattle } = await load('src/engine/battle/core/index');
    const { greedyAgent } = await load('src/engine/battle/view/index');
    const { createRng } = await load('src/engine/rng/index');
    const { agent } = await load('tools/balance/teams');
    for (const d of selected) {
      const system = createSliceSaveSystem(createMemoryStorage());
      const g = createLateSave(system, seed);
      g.setDifficulty(d);
      const lock = globalChampionshipLock(g);
      const run = new GlobalChampionshipRun(g);
      run.ensure();
      const stages = new Set();
      let count = 0;
      for (; count < 30; count++) {
        const info = run.current();
        if (!info) break;
        const stage = info.battle.stage;
        if (!stages.has(stage)) {
          stages.add(stage);
          // A real battle on a separate copy, so the state-machine pass can reach all stages.
          const copy = new GlobalChampionshipRun(createLateSave(system, seed));
          copy.g.setDifficulty(d);
          for (let i = 0; i < count; i++) copy.report(true);
          const b = copy.prepare();
          const fight = simulateBattle(b.setup, [greedyAgent('player', b.data), b.foe()], b.data, {
            createRng,
            features: b.features,
          });
          const expertFight = simulateBattle(b.setup, [agent(3, 'player', seed), b.foe()], b.data, {
            createRng,
            features: b.features,
          });
          const result = copy.reportResult(b, fight.result);
          output.rows.push({
            difficulty: d,
            stage,
            opponent: info.trainer.id,
            greedyEnd: result.after.end,
            expertWon: expertFight.result.winner === 0,
            playerAce: Math.max(...b.setup.sides[0].roster.map((k) => k.level)),
            foeAce: Math.max(...b.setup.sides[1].roster.map((k) => k.level)),
          });
        }
        run.report(true);
      }
      output.rows.push({ difficulty: d, lock, scriptedWins: count, complete: run.isComplete() });
    }
  }
  if (legacySearch !== undefined && !usedLegacySearch) throw new Error('Legacy AI search was not loaded');
  process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
} finally {
  await server.close();
}
