# Decision log (minor decisions)

Minor decisions taken by the assistant, each with its rationale. Major decisions go to the owner and are recorded in `design/GDD.md`.

| Date | Decision | Rationale |
|---|---|---|
| 2026-12-07 | Working terms in code, data and planning documents: "hall" for each region's challenge buildings, "hall master" for their leaders, and "High Council" for the four-member stage after the 64-entrant bracket (design document sections 5 and 19). | The repository rules forbid franchise league terms outside `design/GDD.md`. These are working names; final names come with the writing pass. |
| 2026-12-07 | Adopted the resolutions in `REVIEW.md` §1 (contracts C1–C26 and the renames below the table), §2 (ownership O1–O12 and orphans P1–P14), §3 (numbers N1–N13) and §4 (fixes D1–D7, D9–D14), and the minor resolutions m1–m13 in §7. D8 goes to the owner with the story bible (M3). | The reviewer checked them against the design document and rechecked the arithmetic; none changes scope, core rules, art or story direction. |
| 2026-12-07 | Damage level term `E(L)/3`, not `/6`: a typical neutral hit takes 25.7–30.7% of an equal-level foe's HP from level 10 to 1000, and 22.7–27.3% at levels 1–5, where whole-number HP (12–22) leaves no value inside 26–31%; 4 hits to faint at levels 1, 100, 500 and 1000 (measured by T3, below). | With the agreed stat curve, `/6` gave 13–16% per hit, about 7 hits to faint instead of the intended 3–4 (REVIEW N1). |
| 2026-12-07 | Level bands are a table equal to design document §10, plus 380–460 for the global championship (k = 8); levels use integer per-mille positions. | The formula in the trainers draft put band minimums 5 levels too high; integers avoid rounding drift (REVIEW N4). |
| 2026-12-07 | Learnset table gains levels 430 and 460. | The global championship band needs at least 2 new moves, per §10 v0.51 (REVIEW N5). |
| 2026-12-07 | Stamina carries over between High Council and final-stage battles. | §5 v0.10 forbids recovery between those battles; bench regeneration keeps it fair (REVIEW N2). |
| 2026-12-07 | No Casual-difficulty level reduction for NPCs. | §10 fixes bands; difficulty works through AI tiers, and the reduction would have slowed Casual players' progress (REVIEW N6, m6). |
| 2026-12-07 | Every championship final stage has at least one rival battle. | §5 v0.8 and v0.51 require a rival battle (REVIEW D7, m7). |
| 2026-12-07 | Expertise is stored as 0–100 points per type and converted only through `expertiseFraction(points)` (100 points = 30%). | One scale for all areas (REVIEW C8). |
| 2026-12-07 | Catalog plan: 360 families for 800 forms, as in the creature-design draft. | Its arithmetic checks out (800 forms, 1,120 shared catalog entries) (REVIEW N11). |
| 2026-12-07 | The determinism check bans `Math.random`, `Date.now`, `performance.now` and `crypto.getRandomValues` in `src/contracts`, `src/engine` and `content/`. | Wall-clock reads break replays as surely as ambient randomness; time is passed in from the game layer. |
| 2026-12-07 | dependency-cruiser parses with swc (`@swc/core`), not the TypeScript compiler. | dependency-cruiser 18.9 cannot use the TypeScript 7.0 API; checked with planted violations (engine → game, engine → Phaser, content → engine, content → Phaser), all four caught. Revisit at TypeScript 7.1. |
| 2026-12-07 | `noUncheckedIndexedAccess` is on from the start. | Array and record lookups by id are common in content code; turning it on later would mean a large retrofit. |
| 2026-12-07 | Content registers through an eager `import.meta.glob` in sorted path order; family art (`**/art.ts`) loads lazily. Modules without a content pack (briefs, plans) are ignored. | No hand-maintained index; no art in the initial chunk (I1). |
| 2026-12-07 | The registry reports problems as issues instead of throwing; a test requires `CONTENT_ISSUES` to be empty. | Every problem is listed at once, not just the first (I1). |
| 2026-12-07 | Content files write ids as plain strings; the define helpers brand them and the registry checks format and every reference. | Less boilerplate in thousands of content entries, same safety (I1). |
| 2026-12-07 | Positions inside bands are integers in per mille everywhere (routes, halls, trainers, story position). | No floating-point drift between machines (I1, REVIEW N4). |
| 2026-12-07 | The volatile status "taunted" is renamed "provoked"; capture actions name the orb by `orbId`; `CaptureMethod` gains `'npc'`. | Avoids a franchise-specific term flagged in REVIEW D4 (I1). |
| 2026-12-07 | Evolution conditions: expertise in points (`minPoints`); the stat-comparison condition is dropped; habitat conditions take a climate or the underground flag. | One expertise scale; habitats follow the six-climate rule (I1). Reversible if a family needs a stat condition. |
| 2026-12-07 | `CpRules.perTurn` is renamed `maxCallsPerTurn`; `BattleRules` gains `objective` (defeat all, guard an ally, survive) and `carryStamina`. | Clearer names; carry-over per N2 (I1). |
| 2026-12-07 | Rival, faction, class and Call ids are open (branded) sets. | Their counts wait on owner questions M3 and M5 (I1). |
| 2026-12-07 | `completedRegionCount` counts regions with status `'complete'`. | One definition for every caller (I1). |
| 2026-12-07 | Climates per form live in the family's data (`FamilyData.habitats`). | One source for habitat facts (I1). |
| 2026-12-07 | `SeedNpcExpertise` returns a new Kindrel; `LevelMoveset` is bound to a content database by a factory. | Pure functions, easier to test (I1). |
| 2026-12-07 | Stamina costs and learnset level slots stay with their owning tracks (combat, T4), not in contracts. | Contracts hold shapes and frozen shared tables only (I1). |
| 2026-12-07 | `AreaId` stays a flat kebab id, not `<region>/<area>`. | Changes to `ids.ts` had to be additive while T1 was building on it (I1). |
| 2026-12-07 | The name scan checks each line as written and with camelCase split, hashes joined phrases too, scans `design/` (except `GDD.md`) and `.github`, and prints only hash prefixes. Phrases split across a line break are not caught. | Catches identifiers as well as prose without ever printing a franchise term (I1). |
| 2026-12-07 | The settings slice gains `alwaysDay`. | Accessibility option from the UI draft (I1). |
| 2026-12-07 | Bindings are physical key names (e.g. ShiftLeft); gamepad bindings `pad:<n>` with standard button numbers. | Layout-independent WASD. (T5) |
| 2026-12-07 | Remapping is per device: remapping keyboard keys keeps gamepad buttons, and vice versa. | Users usually remap one device. (T5) |
| 2026-12-07 | Escape = Cancel and Menu; gamepad B = Cancel and Run; contexts decide which one a screen hears. Page up/down on gamepad triggers. | Draft left these open. (T5) |
| 2026-12-07 | onPress belongs to the context on top when called; popping a context drops its subscriptions; all presses from one key go to the context on top at key-down. | Escape closing a menu does not reopen it from the overworld. (T5) |
| 2026-12-07 | Mouse counts as the keyboard device; pen as touch. | Contract has no mouse value. (T5) |
| 2026-12-07 | The touch Run toggle clears on blur or a hidden page. | Same rule as all held state. (T5) |
| 2026-12-07 | getInput() takes no bindings; bindings change only through setBindings. | Asking for the service never releases held keys. (T5) |
| 2026-12-07 | Tuning constants: gamepad dead zone 0.25, touch 0.12; stick direction on above 0.5, off below 0.35; touch stick radius 56 design px. | Named constants, retunable. (T5) |
| 2026-12-07 | Viewport uses window inner size, not the visual viewport. | The on-screen keyboard does not change the layout. (T5) |
| 2026-12-07 | cssW/cssH are the full window; k and layout come from the area inside safe-area insets. | Matches ui-ux §3.3. (T5) |
| 2026-12-07 | Input test host lives beside the tests in src/platform/input/testHost.ts; only tests import it. | tests/ not in T5's paths. (T5) |
| 2026-12-07 | XP: above level 400, need(L) is rounded half up once per level, so XP is always an integer; total to level 1000 = 5,239,398 (draft ≈5,239,400). | Integer XP everywhere. (T4) |
| 2026-12-07 | xpReward uses exact integer (BigInt) arithmetic; M(r) is quantised once to millionths; yield, trainer factor and share have at most three decimals. | Same result on every machine. (T4) |
| 2026-12-07 | At the level cap extra XP is dropped and xpInLevel stays 0. | Simple, visible cap. (T4) |
| 2026-12-07 | A form's stat-band kind comes from the longest line through it (its stage plus the most stages below). | Short branches of branching families use two-stage bands. (T4) |
| 2026-12-07 | Obtainability check takes RegionSources { direct, items?, habitats? }; an omitted list counts as met, until gift, excavation and item-location contracts exist. | Keeps the validator usable before those contracts. (T4) |
| 2026-12-07 | Weather, technique, talent, expertise, climate and underground evolution conditions count as met in every region (REGION_FREE_CONDITIONS). | Every region has all six climates and an underground layer. (T4) |
| 2026-12-07 | The catalog report treats gift, excavation, starter and legendary forms as placed in every region that catalogs them, and catalysts as available everywhere (PLACED_OBTAIN_METHODS). | Report-only assumption until placement data exists. (T4) |
| 2026-12-07 | Learnset levels must be between 1 and 460 (MAX_LEARN_LEVEL). | Last schedule slot. (T4) |
| 2026-12-07 | The evolution graph also requires child stage = parent stage + 1, `final` exactly when a form has no edges, a parent for every non-root form, and consistent family form lists. | Catches data errors early. (T4) |
| 2026-12-07 | LEARN_LEVELS has 34 slots (draft 32 + 430 and 460): 10/5/5/5/3/3/4/3/3 per band. | REVIEW N5. (T4) |
| 2026-12-07 | sfc32 discards its first 12 outputs (SFC32_WARMUP); `int` rejects ranges wider than 2^32; `chance` always makes exactly one draw. | A change in odds never shifts later rolls. (T2) |
| 2026-12-07 | A fork depends only on the parent's identity and the label, not its position; labels must be unique per parent. | Adding draws in one system never moves another's rolls. (T2) |
| 2026-12-07 | Checksum: FNV-1a 32-bit over UTF-16 code units, covering the slices only (per the contract). | Detects corruption, not tampering; header fields are not covered. (T2) |
| 2026-12-07 | A known slice saved at a newer version than the build reads is kept untouched; the session runs on init() for it. | Never overwrite newer data. (T2) |
| 2026-12-07 | Load falls back to the backup on parse, format, checksum, migration or validation failure; a newer envelope schema is refused. | Safe recovery. (T2) |
| 2026-12-07 | Import stores the checked text verbatim; the slot's previous save becomes the backup. | Import is undoable once. (T2) |
| 2026-12-07 | Storage keys `slot:N`, `slot:N.backup`; IndexedDB database `kindrels` with stores `refs` and `blobs`; localStorage prefix `kindrels:`. | Backup by re-pointing, not copying. (T2) |
| 2026-12-07 | Kindrel uids: `k` + 14 base-36 characters from two 32-bit draws; a taken uid is redrawn. | Unique and deterministic. (T2) |
| 2026-12-07 | Maximum-size fixture caps: library 30, talents 40, combos 8, ready 8, notable entries 64 × 24 chars, evolutions 3. | Worst case for the save test. (T2) |
| 2026-12-07 | Harness: 5 hall attempts max; 200 steps per run; 10,000 ticks per step; win rates per mille. | Bounded runs. (T2) |
| 2026-12-07 | Save speed: 1,500 maximum-size Kindrels round-trip in ~190 ms (19.7 MB), not the 100 ms target; 100 ms holds to ~800. Merged as is; the compact storage encoding planned in creatures-progression §3.11 (short keys) goes to the Kindrel life-cycle track T8, then re-measure. Working cap 1,500 stored Kindrels per save. | The target was a planning number; the planned compact format addresses it (REVIEW N12 estimated ~5.1 KB per Kindrel vs 13.1 KB now). (T2) |
| 2026-12-07 | Base critical-hit chance 1 in 24, stages 1/8, 1/2, 1/1; a critical hit ignores the attacker's stat drops and the defender's boosts. | Genre-familiar, simple. (T3) |
| 2026-12-07 | Accuracy stages use (3+n)/3, applied as an integer chance. | Integer RNG. (T3) |
| 2026-12-07 | Strain never misses and is typeless (hits Ghost); recoil ⌊maxHP/8⌋ (min 1), even with no target. | The fallback must always be usable. (T3) |
| 2026-12-07 | The guard chain resets on any other action, switching out and fainting; heal-use counts last the whole battle. | Prevents guard and heal stalling. (T3) |
| 2026-12-07 | A Kindrel that switched out this turn still gets the benched +5 stamina. | Simple rule. (T3) |
| 2026-12-07 | A battle ends right after the action that leaves a side with no able Kindrel; a double wipe is a draw. | Clear end condition. (T3) |
| 2026-12-07 | With carryStamina false, stamina resets to the pool at battle start; carried-over 0 starts Exhausted. | N2. (T3) |
| 2026-12-07 | Illegal commands throw IllegalCommandError; bad setups throw BattleSetupError; no silent fallback. | Bugs surface in tests. (T3) |
| 2026-12-07 | Replacements are sent in by side order; the lead is the first able roster member (team preview later). | Placeholder until T13. (T3) |
| 2026-12-07 | In views, HP and stamina per cent are floored but shown as at least 1 while above 0. | A Kindrel never looks fainted while standing. (T3) |
| 2026-12-07 | Events are public; the view track filters what an agent observes. | Damage events carry exact HP. (T3) |
| 2026-12-07 | Calibration (80-power same-type neutral hit, base 80, equal levels): L1 25.0%, L5 22.7–27.3%, L10 25.7–28.6%, L100 25.7–30.7%, L500 and L1000 26.1–30.7%; 4 hits to faint at L1, 100, 500, 1000. Accepted: below 26% only at L1–5, where HP is 12–22 and whole-number damage cannot land inside the band (REVIEW N1 already noted 3 of 12 at L1–3). Corrects the earlier "26–31% at every level" wording. | Integer granularity; no gameplay effect. (T3) |
| 2026-12-07 | Chart: 136 non-neutral entries (57 at 2×, 71 at ½×, 8 at 0×); 8 immunities; no mutual 2× pair; Astra exactly per §16 v0.53 (integrator re-checked). | (T3) |
| 2026-12-07 | `OwnKindrelView` gains `rosterIndex` and `moveCosts`; `BattleResult` gains `replacementLog`. | Agents can name switches and see affordability; a battle replays exactly from its logs (T3 requests; integrator contract change). |
| 2026-12-07 | Story flags: a region's flags start with its region id and `-`; the runtime sets `<sceneId>-seen` and `rival-<id>-beat-<n>` (value = expedition index); `story-count` is read-only; standard-region scene ids start with the region id. | Static checks can prove regions stay independent. (T12a) |
| 2026-12-07 | The rival scheduler lets each rival take any three of the five standard expeditions, keeps the load per expedition even, and fills slots in roster order, round-robin. | Works for 3, 5 or 7 rivals (M3 pending). (T12a) |
| 2026-12-07 | "Before chapter N" means the beat's expedition index is at most chapter N's count; "after" means greater. | The shape the D8 fix needs. (T12a) |
| 2026-12-07 | Chapters with an expedition count play once each, in order, on hub entry; chapters without one count as seen when one of their scenes plays. | Simple, testable. (T12a) |
| 2026-12-07 | Reputation tiers (REP_TIER_FROM): newcomer 0–1, known 2–3, renowned 4+ completed regions. | Named constant. (T12a) |
| 2026-12-07 | A battle lost with no `lose` branch stops the scene, which stays unplayed and can be retried. | No forced losses. (T12a) |
| 2026-12-07 | The story engine's interpreter and flag-expression evaluator are temporary until world-regions' script runtime lands; same syntax. | Avoids a dependency on T16. (T12a) |
| 2026-12-07 | The rival schedule is rebuilt from the save seed, with beats already played pinned from their flags, until the story slice stores it. | Old saves stay safe. (T12a) |
| 2026-12-07 | Renderer shading: a crescent per piece (the piece minus a copy shifted up and forward, darkened by 16 lightness units); far-side limbs, wings and ears drawn wholly in the shade colour; outline colour is the base hue at lightness 18. | Volume without gradients (M2 default). (T1 pilot A) |
| 2026-12-07 | Markings are clipped to their piece and do not count towards a form's bounds; an unclosed path is drawn as an interior line. | Cleaner silhouettes. (T1 pilot A) |
| 2026-12-07 | Brief and plan types live in content/art/plans/types.ts until moved to contracts; family evolution paths derive from each stage's `from` in the brief. | Data stays with the art until FormDef data lands. (T1 pilot A) |
| 2026-12-07 | Every pilot form's provenance records reviewedBatch `pilot-a`; §3.9 palettes adjusted for clarity; Echolet's branch conditions are placeholders. | Recorded for the review register. (T1 pilot A) |
| 2026-12-07 | Integrator review: Kiteray line (palette and horns) and Grovescarab (tree on a domed back) revised for resemblance risk; Zapsand/Glasstorm, Platefist, Stiltsprout/Mangrovern, Brimboil and the Shagling stages revised for readability (revision 2). | Owner authority to "review and change if needed". (T1 pilot A) |
| 2026-12-07 | The UI kit is plain DOM with a small builder, not a UI framework. | Nothing to install, small bundle; the architecture named no framework; portable later if screens need one. (T5 milestone 2) |
| 2026-12-07 | DOM behaviour is checked by a Playwright script; logic is unit-tested in Node (the focus manager works on abstract focusables). | Vitest runs without a browser DOM. (T5 milestone 2) |
| 2026-12-07 | One focus stop per compound control (segmented, slider, stepper, tabs, virtual list): left/right change the value, up/down leave; the stepper's − and + are pointer-only. | Predictable gamepad navigation. (T5 milestone 2) |
| 2026-12-07 | Hold-to-confirm has a tap alternative: a first press arms it, a second confirms; arming never times out. | Accessibility. (T5 milestone 2) |
| 2026-12-07 | Text input opens an editor dialog with a real text box and, after gamepad or touch use, an alphabetical on-screen keyboard. | Works on every device. (T5 milestone 2) |
| 2026-12-07 | Chip text uses the theme's dark or light ink, falling back to pure black or white for mid-tone colours. | 4.5:1 contrast for all 19 types. (T5 milestone 2) |
| 2026-12-07 | Only {ice, astra} and {dark, terra, light} type glyphs share an outline; those differ in lightness by ≥ 15 under three colour-vision deficiencies. | Types readable without colour alone. (T5 milestone 2) |
| 2026-12-07 | Focus tuning: cross-axis weight ×3 on type rows; held directions repeat after 380 ms, then every 110 ms; toasts 2.5 s; text speeds 30/60/120 characters per second or instant. | Named constants. (T5 milestone 2) |
| 2026-12-07 | Gallery at `?scene=gallery`. Status chips BRN, FRB, PSN, VEN, PAR, SLP, CNF, each with its own colour and shape. | Review and screenshots. (T5 milestone 2) |
| 2026-12-07 | Fixed: element focus changes no longer release held input (only the window's own blur does); `bindingsFor(action)` lets key prompts follow remapping. | Bug found in milestone 1 code. (T5 milestone 2) |
| 2026-12-07 | Expertise points stored to hundredths, EP to tenths, mastery points to hundredths. | Matches REVIEW N8 exactly (tenths drift after 20 pairs). (T8) |
| 2026-12-07 | Facility battles give 4 base EP, story and boss battles 10; a loss halves EP. Typical evolution thresholds 100 (stage 1→2) and 450 (2→3). | REVIEW N7. (T8) |
| 2026-12-07 | Participation: the Kindrel acted and dealt or took damage, or used a move; a retreat earns nothing but counts as fought. | Prevents switch-farming. (T8) |
| 2026-12-07 | XP from every fainted foe plus a captured foe, at the recipient's pre-battle level; a level-up adds the HP gain to current HP. | Damage taken is unchanged. (T8) |
| 2026-12-07 | Level-up moves go to the library; evolution-unlocked moves go to `ready`; evolution unequips moves and combos the new body cannot use (they stay in the library). | creatures-progression §3.5. (T8) |
| 2026-12-07 | Each combo use earns 1 mastery point; first meetings are checked pair by pair against forms met. | Simple and testable. (T8) |
| 2026-12-07 | Notable history entries now: first hall win, a move reaching mastery rank 5. Others wait for KO data in the battle report. | Contract follow-up `KindrelBattleReport.koUids`. (T8) |
| 2026-12-07 | A new Kindrel knows its learnset up to its level and equips the latest 6 moves; 6 moves + 2 combos stays a named constant. | Owner question M1a open. (T8) |
| 2026-12-07 | Storage slice v2: compact records (short keys, positional lists); versions told apart by shape; broken records detected on open. 1,500 maximum-size Kindrels: 10.5 MB, 76–87 ms engine round trip; 154–172 ms through IndexedDB. | Meets the 100 ms engine target; was 19.7 MB, ~190 ms. (T8) |
| 2026-12-07 | Capture odds: eight multiplied factors in parts per million, floor 0.1%; HP weight ⅔, stamina ¼; sleep ×2, paralysis ×1.5, other statuses ×1.25; orb specialty ×1.5; knowledge ×1/1.1/1.2; above the trainer's capability, odds fall with the square of the level ratio; one seeded draw per attempt. | §22; monotonic in every factor (property test). Tuning values. (T8) |
| 2026-12-07 | `STORAGE_CAP = 1500` is a named constant, not enforced by the save check. | Working cap. (T8) |
| 2026-12-07 | Kiteray line: deep teal, ivory and coral palette; one ivory snout horn; whip tail with coral fin. Brief v2; differs from creature-design §3.9. | Integrator art review: move away from known designs. (T1 revision 2) |
| 2026-12-07 | Grovescarab gains the `wings` anatomy tag; Glasstorm changes from `noLegs` to `legs`; briefs updated to match. | Art and brief agree. (T1 revision 2) |
| 2026-12-07 | Insect and arm parts reuse `wingN/wingF` and `armN/armF` outside a plan's listed bones; the lint caps only the bone count. | Follow-up: per-plan bone lists in the lint. (T1 revision 2) |
| 2026-12-07 | Battle weather ids: none, rain, storm, sun, sandstorm, snow, fog, gale, starfall; views report them as `FieldWeather`. | One-to-one with field weather. (T7) |
| 2026-12-07 | Weather, terrain and side-condition timers count the turn they were set; volatile and sleep timers start the turn after. Sleep rolls 1–3 turns when applied (at battle start if already asleep) and ticks at end of turn while on the field; one sleeper per side. | combat draft; deterministic. (T7) |
| 2026-12-07 | Rest and switching are never stopped by sleep, flinch, paralysis or confusion; only moves and Strain are. | Avoids lock-outs. (T7) |
| 2026-12-07 | Grounding: the attacker for terrain type boosts and cuts; the target for Mist's dragon cut, Mindfield's priority block and status blocks; the Kindrel itself for healing and Speed. Mindfield blocks only priority moves at grounded foes. Guarding blocks every move aimed at the holder, the ally's included. | combat draft. (T7) |
| 2026-12-07 | Screens also reduce critical hits; Barrier and Ward ×0.5 singles, ×2/3 doubles. Caltrops 1/8, 1/6, 1/4 of max HP by layer; Shards max HP × Rock effectiveness / 8. | combat draft. (T7) |
| 2026-12-07 | Environment hazards lie on both sides from the start and hit the leads; a lead knocked out this way is replaced, or the battle ends, before turn 1. | Consistent hazard rule. (T7) |
| 2026-12-07 | Move effects run in two passes in kind order: per-target effects on standing targets, then once-per-use effects (self, drain, recoil, field, side), the latter only if the move landed or targets no Kindrel. | Fixed total order. (T7) |
| 2026-12-07 | Doubles: an omitted target defaults to the first able foe (or the user for self-or-ally moves); illegal targets are rejected. Spread ×0.75 only with more than one target. Friendly-fire damage earns no expertise. | combat draft. (T7) |
| 2026-12-07 | New random streams `target` and `effect` are forks, so existing streams' draws do not shift; the singles golden hash is unchanged. | Replays stay valid. (T7) |
| 2026-12-07 | Fog, Gale and Starfall multipliers stay at the draft's low-confidence values until the simulator tunes them. | Flagged low confidence. (T7) |
