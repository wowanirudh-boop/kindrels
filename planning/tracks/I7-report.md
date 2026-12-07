# I7 report: whole game, story runtime, rivals, endgame

Branch `claude/I7`. Minor decisions are in `planning/decisions/I7.md`.

## Done

1. **Story runtime for every region** (`src/game/story/`).
   - `data.ts` assembles the game's `StoryData`: all eight regions' written scenes, gates and objectives, chapter 0, the chapter ladder 0–9 and the rival data.
   - `triggers.ts` registers every region's story triggers. Each is bound to its own region's areas, so only the region the player is in can fire. Any standard region's arrival offers the first partner.
   - `runtime.ts` (`GameStory`):
     - mirrors the completed-region count into `story-count`;
     - computes the expedition index;
     - plays due hub chapters 1–9 on hub entry;
     - marks the advanced chapters (6–8) seen;
     - writes the epilogue's regard flags.
2. **Rival slots.**
   - The schedule is built once per save by `StoryEngine.create` and stored in the story slice.
   - `story.rivalSlot` plays the scheduled beats on the world's interpreter, each once, and sets `rival-<id>-beat-<n>` to the expedition index.
   - The regions' flavour lines then work as written.
3. **Finale and epilogue.**
   - First Wilds' finale plays from its triggers.
   - Chapter 9 (the World Arena) plays at the hub at count 8 and opens the global championship.
   - The epilogue plays once `endgame-global-complete` is set. It picks rivals' boxes by regard and leaders' boxes by stance, then opens the endgame.
4. **Endgame in the game** (`src/game/endgame/`):
   - an endgame battle builder;
   - the 64-player World Arena over the save (`GlobalChampionshipRun`);
   - rare expeditions: one capture throw, retry bonus, a placeholder legendary form per site;
   - the Horizon Spire: sets of 7, item rewards, no money;
   - a plain DOM hub ("Atlas board"), opened by the story and from the menu afterwards.
5. **Test hooks** (test builds only):
   - `&chapter=<n>`: a generated save; the chapter plays on the hub entry, or on entering its region for chapters 6–8.
   - `&storyRegion=<id>`: start at that region's first scene.
   - `&endgame=1`: a save after the epilogue, with the hub open.
   - Generated saves play each region with the story engine's stub host (`lateSave.ts`).
6. **Battle layer.** Two additive options on `BattleFeatureOptions`:
   - `captureThrows`: `captureLegal` refuses throws past the limit;
   - `captureBonus`: added to each throw's class bonus.

## Acceptance tests

Sims (`tests/sim/story-runtime/`):
- chapter progression across 3 regions in two orders;
- a rival slot fired on the world interpreter in Terrace;
- the epilogue reached from a generated 8-region save;
- a global championship played to the end;
- one expedition: a second throw refused by the battle, the retry bonus, then a capture;
- one Spire set: streak 7, first reward, no marks change.

E2E:
- `tests/e2e/story/region-story.spec.ts`: the Terrace arrival with its rival slot, and hub chapter 2;
- `tests/e2e/endgame/hub.spec.ts`: the endgame hub.

## Placeholders

- **Hub chapters 1–5, the rival beats, the World Arena scene and the epilogue** are built from the bible's cast data in `src/game/story/placeholder.ts`, using the ids and flags the real scenes will use. The real scenes are for S3 and S7.
- **Rival beats have no battle yet.** They need the `rivals` slice and real `RivalDef`s.
- **World Arena:** regions without a saved regional championship get placeholder champions and councils, and the rivals get placeholder defs.
- **Legendary sites:** `formId` and `siteArea` are null in content, so the forms are picked from the catalog.
- **The hub is a plain kit dialog.** T26's championship screen is not mounted yet.

## Shared files touched

- `src/game/slice/play.ts` — I6 also edits it. I kept my changes to these call sites:
  - the `StoryPlay` construction with the endgame port;
  - the triggers line;
  - the command registration line;
  - two `onArea` calls;
  - the test-hook start: the spawn placement and `enterArea`;
  - the HUD's `extras`;
  - the `storyTestStart` helper at the end of the file.
- `src/game/slice/story.ts`: `registerSliceStory` takes an optional rival slot handler.
- `src/game/slice/menu.ts`: an optional `extras` entry list in `MenuDeps`.
- `src/engine/battle/features/options.ts` and `runtime.ts`: the capture limit options.

## Proposals (not done here)

- **I6:** register `CHAMPIONSHIP_SLICE` and `RIVALS_SLICE` in `SLICE_SLICES`. Until then the World Arena's progress is held in memory only; its completion flag is saved.
- **I6:** make `nextBattleSeed()` and `mintUid()` public on `SliceGame`, and add a hook to prepare a battle against a generated trainer. This would remove the copies in `src/game/endgame/battles.ts`.
- **Content:** add real `RivalDef`s for the five rivals, and fill the legendary sites' `formId`, `siteArea` and habitats.
- **Engine (T27):** keep the World Arena staff's trainer defs on the championship state.
- **Owner or economy:** decide whether the global championship pays a prize. Today it pays none.
