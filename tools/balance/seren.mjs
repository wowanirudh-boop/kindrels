// Run node tools/balance/seren.mjs [ace level] [save count] [first seed].
// Set SEREN_SAVE to an output filename prefix to export a copy of each pre-battle save.
// Only the final battle is played. The preceding victories, levels and EP are artificial.
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const server = await createServer({
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
});
const load = (p) => server.ssrLoadModule(`/src/${p}.ts`);
try {
  const { SliceGame, createSliceSaveSystem } = await load('game/slice/game');
  const { createMemoryStorage } = await load('platform/storage/index');
  const { campaignTestGame, testAreas } = await load('game/campaign/testStart');
  const { regionPack } = await load('game/campaign/regions');
  const { hallWonFlag } = await load('game/campaign/halls');
  const { talkToRegistrar, championshipOf, ensureChampionship } = await load('game/campaign/championshipRun');

  const { presetIdFor } = await load('engine/battle/features/presets');
  const { simulateBattle } = await load('engine/battle/core/index');
  const { createRng } = await load('engine/rng/index');
  const { createAiAgent, makeBeliefs } = await load('engine/ai/index');
  const { eligibleEdges, evolve } = await load('engine/progression/evolution/evolution');
  const { autoAllocation } = await load('engine/progression/talents/allocate');
  const { learnsetUpTo } = await load('engine/progression/kindrel/index');
  const { currentBattle, beginBattle, reportBattle } = await load('engine/competition/championship');
  const { CHAMPIONSHIP_SLICE } = await load('game/competition/championshipSlice');
  const region = 'first-wilds',
    pack = regionPack(region),
    areas = testAreas();

  const { makeLevelMoveset } = await load('engine/progression/learnsets/levelMoveset');
  const { VETERAN_EP_PER_REGION } = await load('game/campaign/veteranStart');
  const level = Number(process.argv[2] || 390);
  const start = Number(process.argv[4] || 20261212);
  const count = Number(process.argv[3] || 6);
  let wins = 0,
    battles = 0;
  for (let seed = start; seed < start + count; seed++) {
    const system = createSliceSaveSystem(createMemoryStorage());
    let g = campaignTestGame(system, { region, k: 7, seed, veteran: true }, areas.lookup);
    g.setDifficulty('master');
    g.setPrimaryClass('warden');
    const areaId = pack.def.venueArea;
    g.world.set({ ...g.world.get(), position: { areaId, ...areas.lookup(areaId).spawn } });
    const kit = makeLevelMoveset(g.db);
    const beliefs = makeBeliefs(g.data, g.db.forms);

    // The veteran start uses 550 EP for one full region. Evolve only on eligible edges.
    g.setParty(
      g.party().map((initial, i) => {
        let k = { ...initial, level: level - i, ep: initial.ep + VETERAN_EP_PER_REGION };
        const ctx = { inventory: {} };
        for (let edge = eligibleEdges(k, g.db, ctx)[0]; edge; edge = eligibleEdges(k, g.db, ctx)[0])
          k = evolve(k, edge.to, g.db, ctx, { regionId: region, gameDay: g.world.get().gameDay }).kindrel;
        const form = g.db.forms.get(k.formId);
        const talents = autoAllocation(form, k.level, k.talents, form.talentPaths[0], g.db);
        const library = [...k.library];
        for (const id of [...k.ready, ...learnsetUpTo(form, k.level)])
          if (!library.some((l) => l.moveId === id)) library.push({ moveId: id, masteryPts: 0 });
        const moves = kit(k.formId, k.level, 0);
        if (moves.some((id) => id && !library.some((l) => l.moveId === id))) throw Error('illegal move');
        return { ...k, talents, library, ready: [], loadout: { ...k.loadout, moves } };
      }),
    );
    function play(p) {
      const ai = createAiAgent('player', { tier: 4, seed, beliefs, data: p.data, forms: g.db.forms });
      return simulateBattle(p.setup, [ai, p.foe()], p.data, { createRng, features: p.features }).result;
    }

    g.healAll();
    for (const h of pack.halls) g.setFlagValue(hallWonFlag(h.id), true);
    let s = ensureChampionship(g, region);
    const uids = g.party().map((k) => k.uid);
    while (currentBattle(s)?.trainerId !== pack.championId) {
      if (!currentBattle(s)) throw Error('champion missing');
      s = reportBattle(beginBattle(s, uids), true).state;
    }
    // A defeat at Seren creates the game's normal rematch checkpoint after the rival.
    if (s.finalIndex) s = reportBattle(beginBattle(s, uids), false).state;
    const slice = system.handle(g.save, CHAMPIONSHIP_SLICE);
    slice.set({ ...slice.get(), byRegion: { ...slice.get().byRegion, [region]: s } });
    await g.saveTo();

    if (process.env.SEREN_SAVE)
      writeFileSync(`${process.env.SEREN_SAVE}-${seed}.json`, await system.exportSlot(1));
    for (let i = 0; i < 8; i++) {
      g = await SliceGame.load(system);
      if (
        g?.difficulty() !== 'master' ||
        currentBattle(championshipOf(g, region))?.trainerId !== pack.championId
      )
        throw Error('invalid rematch');
      const party = g.party();
      g.setParty([...party.slice(i), ...party.slice(0, i)]);
      let outcome;
      const status = await talkToRegistrar(
        {
          game: g,
          save: () => {},
          say: async () => {},
          complete: () => {},
          choose: async () => 1,
          battle: async (id, kind, format) => {
            if (id !== pack.championId) throw Error(id);
            const p = g.prepare({
              kind,
              format,
              trainerIds: [id],
              rulesPreset: presetIdFor(kind),
              environment: { weather: 'clear' },
            });
            if (i === 0)
              console.log(
                'team',
                seed,
                g
                  .party()
                  .map((k) => k.formId)
                  .join('/'),
                p.setup.sides[1].roster.map((k) => `${k.formId}@${k.level}`).join('/'),
              );
            const r = play(p);
            const end = g.afterBattle(p, r).end;
            outcome = end;
            battles++;
            if (end === 'won') wins++;
            console.log(seed, level, i, party[i].formId, end, r.turns);
            return end;
          },
        },
        region,
      );
      if (!outcome) throw Error(`no match ${status} ${championshipOf(g, region)?.stage}`);
    }
  }
  console.log({ wins, battles });
} finally {
  await server.close();
}
