# Trainers and competition: plan

Area: **trainers-competition**. Draft for the integrator and reviewer. Confidence labels: **[firm]** follows directly from binding text; **[tuning]** is a starting number for the simulator to adjust; **[low]** is a guess that needs playtest.

## 1. Scope

Covers:
- TrainerClass (primary and secondary), class mastery, trainer rank, and Calls (trainer commands) with their Command Point (CP) economy.
- NPC AI: decision tiers, personality profiles, fairness rules, adaptation between encounters, and the four difficulty tiers.
- Region scaling for every NPC: level formula, evolution stage by story position, and kit sophistication by completed regions.
- Trainer data: route trainers, hall masters, faction battles, High Council, champions and rivals.
- Halls: the eligibility rule and hall battle setup.
- The regional championship: a 64-entrant bracket with a third-place match, the High Council, the final stage, checkpoints and recovery. Also the roster generator, NPC match simulation and the global championship.
- Persistent rivals: careers, rosters and dynamic expertise.

Left to others:
- **combat**: the battle engine, turn resolution, how Call effects resolve, switching cost, stamina and damage.
- **creatures-progression**: Kindrel instances, XP, expertise maths, talents, moves, combos, EP and evolution.
- **world-regions**: map placement, wild tables, region state and travel gates.
- **story**: rival and faction characters, plot flags and dialogue.
- **creature-design**: Forms and families.
- **ui-ux**: bracket, scouting, Call and class screens.
- **architecture-tooling**: save, RNG utilities, data registry and the campaign-simulator harness.

## 2. Binding inputs

- §3 (approved 2026-12-06): region of capture is recorded per individual. Halls admit only Kindrels caught in that region. Championship, story and faction battles admit any region.
- §3 v0.7: the full championship is required before onward travel. It can be won only once, and retries are allowed.
- §5 v0.8: 64 entrants (the player plus 63 NPCs), six knockout rounds, then four High Council battles and a final stage.
- §5 v0.9: rivals vary in number and order, and may come before or after the champion. Rivals can be eliminated without facing the player. Significant trainers have names, histories, rosters, specialisations, personalities and records.
- §5 v0.10: full recovery and reconfiguration between knockout rounds and after the High Council. The High Council and the final stage are endurance stages: no recovery between battles, and roster, equipped moves and talents are locked.
- §5 v0.51: four checkpoints (after the 64-trainer stage, after the High Council, after the champion, after the rival). A loss restarts only the current stage. The top 3 of 64 advance.
- §5 v0.53: the top 3 are decided by knockout with a third-place match.
- §6 v0.8, v0.9, v0.20, v0.39: rivals are persistent and independent, all aiming to be world number one. They develop their own Kindrels, expertise and tactics, can exceed champions, and accumulate expertise under the same caps. They are linked through the university.
- §10 v0.5, v0.51: bands are fixed on first entry from the number of completed regions, and are formula-based. Evolution stage follows story position. AI tier, kit, talents, combos and class use scale with completed regions.
- §11 v0.20, v0.51: NPC expertise matches trainer experience, with elites higher, under the same 30% type-only cap.
- §17 v0.35, v0.51: singles and doubles, plus cooperative, boss, endurance, objective and restricted formats. No triples. Ordinary NPCs may have fewer than eight Kindrels.
- §18 v0.36, v0.38, v0.51; §4 v0.54: classes differentiate playstyle, not stats. A player has a primary class and later a secondary. Classes are switched outside battle and mastery is kept. Commands use a separate CP resource, are named "Calls", and are built in the full game.
- §19 v0.37: trainer progression is accomplishment-based, without separate grindable currencies.
- §20 (approved 2026-12-06): four difficulty tiers (Casual, Normal, Hard, Master), changeable outside battle. Normal is challenging but not punishing. Difficulty comes from smarter AI, not stat inflation. Fair AI: no peeking at committed commands, no hidden stat changes, no RNG manipulation.
- §21 v0.41–v0.43: halls mix elemental identity with a philosophy. No dominant type per region. Sophistication rises with progression.
- §23 v0.45: a World Championship after all eight titles; endgame facilities are separate.
- §10, §23: no rematches or championship replays in this version.

## 3. Design

### 3.1 Region scaling [firm structure, tuning numbers]

**Band formula.** `k` is the number of regions completed when the player first enters this region (0–7).

```
hi(k) = 40 + 35k + 2.5·k·(k−1)
lo(0) = 1;  lo(k) = hi(k−1) − 10
level(k, p) = round(lo(k) + p·(hi(k) − lo(k)))      p ∈ [0,1] is the authored band position
```

| k | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 (global) |
|---|---|---|---|---|---|---|---|---|---|
| band | 1–40 | 30–75 | 65–115 | 105–160 | 150–210 | 200–265 | 255–325 | 315–390 | 380–460 |

These bands reproduce the illustrative §10 bands to within 5 levels, with one closed form. Advanced regions always have k = 5, 6 and 7.

**Worked numbers:**
- A hall master's ace at p = 0.30:
  - visited first: 1 + 0.30·39 = 12.7 → **13**;
  - visited fourth (k = 3): 105 + 0.30·55 = 121.5 → **122**.
- A champion at p = 1.0 is level 40, 115 or 390 at k = 0, 2 or 7.
- Team spread: ace at p; the others at p − 0.03·i for team index i, clamped at ≥ 0. For example, a k = 2 High Council member at p = 0.97 fields 113, 112, 110, 109, 107, 106.

Band ownership is unsettled. world-regions lists `regionBand` under creatures-progression, but this formula serves both wild tables and NPCs. I propose that `src/scaling/` owns it. Either way it is one function, and both sides call it.

**Evolution stage by story position** (§10 rule 1). Story position `s` ∈ [0,1] is the region's story progress at the encounter, authored per trainer. It is independent of k.

```
stageFor(family of n stages, s, role) = clamp(1 + floor((s + roleStageBonus) · n), 1, n)
roleStageBonus: route/story 0, hall master 0.10, faction admin 0.15, entrant 0.25, councillor/champion/rival 0.35
```

Worked: a 3-stage family at s = 0.2 gives stage 1 on a route and stage 1 for a hall master. At s = 0.5 a hall master fields stage 2. Championship entrants at s = 0.9 field stage 3. A 2-stage family on a route at s = 0.5 gives stage 2.

So a region visited 7th still opens with unevolved Kindrels at level ~320. v0.21 allows high-level unevolved Kindrels. Their threat comes from kit and AI, as below.

**Sophistication by completed regions** (§10 rule 2). Two outputs, both computed when the battle is built, so a mid-game difficulty change takes effect at once:

```
aiTier  = clamp(roleAi[role] + floor(k/3) + diffAi[difficulty], 0, 4)
kitTier = clamp(roleKit[role] + k + diffKit[difficulty], 0, 9)
```

| role | roleAi | roleKit | expertise base % |
|---|---|---|---|
| route trainer, faction grunt | 1 | 0 | 0 |
| story NPC, faction admin | 2 | 2 | 5 |
| hall master | 2 | 2 | 8 |
| entrant D / C / B / A / S | 1 / 2 / 2 / 3 / 3 | 1 / 2 / 3 / 4 / 5 | 3 / 5 / 7 / 9 / 12 |
| High Council, faction leader | 3 | 5 | 12 |
| champion, rival | 3 | 6 | 15 |

- `diffAi` is −1 for Casual, 0 for Normal, +1 for Hard and +2 for Master.
- `diffKit` is −1, 0, +1 and +2 in the same order.
- NPC expertise is `min(30, base + 2.5k)` %. It applies against the TypeIds that threaten the trainer's team, through creatures-progression's `seedNpcExpertise` (v0.20). Rivals use their real accumulated expertise instead.

| kitTier | unlocks (cumulative) |
|---|---|
| 0 | moves: the last 4 learned by level; no Calls, items or combos |
| 1 | one authored active talent; one heal item |
| 2 | authored movesets (coverage); Calls Rally and Recover; NPC class perks |
| 3 | held items; talents up to the creature cap |
| 4 | all Calls; tier-1 predefined combos |
| 5 | team-synergy templates (weather or terrain cores, doubles pairs) |
| 6 | custom two-move combos |
| 7–9 | conditional and signature combos; fully optimised builds |

Worked: a route trainer at k = 0 on Normal has AI tier 1 and kit 0. The same role at k = 6 has AI tier 3 and kit 6, so it uses custom combos. A champion at k = 0 on Normal has AI tier 3 and kit 6. On Master it has AI tier 4 and kit 8.

**Difficulty and levels.** Hard and Master change no levels or stats (§20). Casual multiplies NPC levels by 0.95 at battle build. The stored band is untouched.

### 3.2 NPC AI tiers [firm fairness, tuning behaviour]

AI reads only `BattleView`, the public information a human opponent would have:
- its own side in full;
- for the foe: forms seen, levels, HP bars, revealed moves and Calls, and talents that have triggered;
- guessed moves: the strongest same-type move per type from the form's learnset at that level (as in the MVP).

It runs before the turn resolves and never reads the opponent's committed action. It uses its own RNG stream, seeded separately from battle RNG.

| tier | name | behaviour |
|---|---|---|
| 0 | Wild | weighted random among damaging moves; no Calls |
| 1 | Basic | best expected damage, type-aware; switches only on immunity; Rally at low stamina |
| 2 | Smart | 1-ply evaluation: KO race, safe setup, status, switch to resist, stamina budgeting, rule-based Calls and items |
| 3 | Expert | simultaneous-move payoff matrix over own candidates × predicted foe actions (from believed moves), solved by maximin with a prediction bias; combos and Calls scored in the matrix; doubles joint actions by a beam (top 4 per slot) |
| 4 | Master | Expert plus 2-ply lookahead on top lines; mixed strategy by regret matching (about 50 iterations) so it cannot be exploited by a fixed pattern; resource planning across the remaining roster; adaptation memory; picks its championship lead from scouting |

**Profiles.** These are weight vectors: aggression, setup, switching, status, combo, stall, Call use, risk. Archetypes: aggressor, counter specialist, strategist, attrition, combo specialist, adaptive, opportunist, defensive, disruptor (§20). Personality sets what a trainer prefers; tier sets how well it executes (§20 proposal, adopted).

**Adaptation** (tier 4, and all named trainers on Master). `PlayerTendencies` records the player's observed public behaviour:
- switch rate;
- lead TypeIds;
- physical/special ratio;
- combo openers;
- Call frequency.

It is updated after every battle the player fights in front of NPCs: championship matches are public, so High Council members can scout the bracket. Adaptation changes team selection and profile weights only, never stats.

**Budget:**
- Tier 3: at most 30 ms per decision.
- Tier 4: at most 120 ms per decision on a mid-range laptop, run in a Web Worker in the browser.
- The headless simulator runs the same code synchronously.

### 3.3 Trainer classes [adopted proposal, low balance confidence]

I adopt the six candidates from §18 as the build roster. Each has:
- one battle passive;
- two enhanced Calls;
- one field perk;
- five mastery ranks.

A class changes how a player plays, never their stats.

| class | battle passive | enhanced Calls | field perk |
|---|---|---|---|
| Tactician | the Kindrel brought in by Withdraw may also use a move costing ≤ 10 stamina that turn | Withdraw, Analyse (0 CP once per battle) | scouting shows bracket opponents' last-used leads |
| Beastmaster | +1 active talent slot on one designated Kindrel | Rally (+15 stamina), Recover | training facilities give extra mastery progress |
| Combat Specialist | combo stamina cost −20% | Focus (+10% power), Coordinate | combo facility unlocks one tier earlier |
| Naturalist | weather or terrain the side sets lasts +1 turn | Analyse, Disrupt | hidden habitat hints; capture success bonus |
| Artificer | +1 item use in item-limited battles | Recover (also clears volatile status), Disrupt (1 CP) | crafts catalysts and capture orbs |
| Warden | defensive moves cost −5 stamina | Brace (−40%, both actives in doubles), Rally | party takes no field-hazard damage |

- **Secondary class.** Unlocks at trainer rank 3, about after the second regional title. It grants that class's passive at half strength (where it is numeric) and one of its enhanced Calls.
- **Class switching.** Allowed outside battle. It follows the talent rule in championships: changeable between knockout rounds and after the High Council, locked inside endurance stages.
- **Class mastery.** Ranks 1–5 come from class-relevant accomplishments in the shared accomplishment ledger (§19). Examples: Tactician, winning a hall after 10 or more Withdraws; Naturalist, discovering hidden habitats. Mastery is kept when switching.
- **Trainer rank.** Rank comes from the same ledger, weighted towards halls, championships, discoveries and wins over stronger opponents. There are no separate currencies.
- **NPCs.** NPC classes are mechanical from kitTier 2. The cosmetic title (Trailwalker, Scholar) is a separate field.

### 3.4 Calls and CP [tuning]

**CP economy:**
- Each trainer starts a battle with 2 CP, to a maximum of 5.
- +1 CP at the end of every second turn.
- +1 CP when one of the trainer's Kindrels is knocked out.
- At most one Call per trainer per turn.
- Calls are committed with the actions, hidden and simultaneous, and resolve in a Call phase before switches and moves.
- The AI uses the same rules.

| Call | CP | base effect (resolution owned by combat) |
|---|---|---|
| Analyse | 1 | reveal one foe's equipped moves and active talents for the rest of the battle |
| Focus | 2 | an ally's move this turn skips its accuracy check |
| Rally | 2 | an active ally regains 30 stamina |
| Withdraw | 1 | switch, with the tactical switching cost waived |
| Coordinate | 3 | doubles or co-op only: the two allies' moves form a cooperative combo if a known one applies; otherwise the second hit on the same target gets +15% |
| Brace | 2 | an ally takes −30% damage this turn |
| Disrupt | 2 | a foe's move this turn costs +20 stamina; a charging move loses its charge |
| Recover | 2 | cure an ally's non-volatile status |

Calls complement Kindrels and do not replace them (v0.38). No Call deals damage or heals HP.

### 3.5 Halls [firm rule]

- **Eligibility:** `kindrel.captureRegion === hall.region` (approved, per individual). It survives evolution.
- **Gifts:** gift Kindrels record the region where they were given. The starter is given on arrival in the first region, so it is eligible there only.
- **Party:** hall battles use an eligible-only party built at the hall door from the eight-Kindrel party plus storage. Ineligible Kindrels are greyed out with the reason shown.
- **HallDef:** region, `relLevel`, story position, elemental identity, philosophy, format (singles or doubles), leader team size (4–8), junior trainers, crest and the concept the hall teaches (§21).
- **Leader:** levels, stage and kit come from §3.1. The authored team template uses only Forms in the region's catalog.
- **Hall count** is a world-regions question (their Q2). This design takes `halls.length` from data.

### 3.6 Faction battles

Faction trainers are ordinary TrainerDefs with role `factionGrunt`, `factionAdmin` or `factionLeader`, and a `doctrine`. Any region's Kindrels are allowed on both sides (§3).

`FactionDoctrine` holds:
- `stageBias`;
- preferred formats;
- profile bias;
- a signature Call.

Two examples follow; story owns the factions themselves.
- **Ascendancy:** `stageBias +1`, forced evolution. This is the only exception to the story-position stage rule, and it is the faction's lore.
- **Dominion:** doubles drills, Coordinate, uniform teams.

Faction battles use the §17 formats:
- multi-grunt endurance;
- 2-versus-1 doubles;
- guard an ally (objective);
- boss battles with several allied Kindrels;
- co-op with a rival against admins.

### 3.7 Regional championship [firm structure]

**States:** `registration → bracket → council → finalStage → complete`.

**Bracket:**
- 64 slots, five knockout rounds to the semifinals, then a final and a third-place match.
- Places 1, 2 and 3 advance.
- The player clears stage 1 by finishing in the top 3:
  - win the final, or lose it (runner-up);
  - or lose the semifinal and win the third-place match.
- Any other loss resets the whole bracket (v0.9).
- The player plays 6 matches either way.

**Recovery and reconfiguration:**
- Full recovery and reconfiguration (roster of eight, moves, talents, class) before each bracket match and before the High Council.
- The High Council is one endurance stage: 4 consecutive battles, no recovery, loadout locked. Any loss resets the High Council only.
- Full recovery and reconfiguration again before the final stage.

**Final stage.** An ordered list of battles: rivals before the champion, the champion, then rivals after the champion. Each battle is its own checkpoint (v0.51). They are fought consecutively without recovery, with the loadout locked. See Q1 for retries.

**Who is in the final stage:**
- Rivals who finished in the top 3. These are the only NPCs who reach it.
- The other two top-3 NPCs are simulated through the High Council and the champion.
- A rival who beats the champion in that simulation faces the player after the champion. Otherwise the rival faces the player before the champion.
- The champion keeps the title either way: title changes are deferred.
- The final stage can contain 0, 1 or 2 rivals. The rival generator biases rival strength so that one usually reaches the top 3.

**Retries:**
- The player may leave the venue (but not the region) to train.
- A bracket retry keeps the same 63 entrants with a new draw seed, `hash(saveSeed, region, attempt)`.

**Completion** emits `championship.complete(regionId)` and records titles in the lifetime records of the Kindrels used.

**Levels.** Entrants use band positions D 0.80, C 0.84, B 0.88, A 0.92, S 0.95; High Council 0.96–0.99; champion 1.0. At k = 2, D aces are 105 and S aces 113. There is no normalisation (see Q2).

### 3.8 Roster generation for the 64 entrants

The roster is generated once, on first entry to the region, and saved with the band.

- **Mix of the 63 NPCs** [tuning]:
  - all persistent rivals (3–5; story decides);
  - about 12 returning named trainers from the region's routes and halls (authored);
  - about 46 generated.
- **Tier counts across all 63:** S 4, A 8, B 16, C 16, D 19. Rivals count as S or A, depending on their career.
- **Generation per entrant:**
  1. Pick an archetype template: a TypeId pair or trio plus a plan, such as "weather core", "status then sweep" or "doubles pivot".
  2. Draw Forms: about 70% from the region catalog and about 30% from other completed-region catalogs ("travelling trainers").
  3. Apply constraints: no duplicate Form per team and no duplicate held item; team size 6 (D) to 8 (S).
  4. Set levels and stage from §3.1, with kit from the tier's role.
  5. Pick a name from the region's culture name list (story/world data). Set the title and a one-line bio.
- **Validators:**
  - no TypeId over 12% of all entrant Kindrels (v0.42);
  - every archetype used at most 4 times;
  - every team legal under championship rules.
- **Seeding.** Rating-ordered seeding places S entrants in separate quarters. The player takes a random slot, and the draw is rejected unless the expected opponents ramp up: round-of-64 opponent D or C, final opponent's expected tier A or above.
- **NPC-against-NPC matches** use a rating model: `P(a wins) = 1 / (1 + 10^((Rb − Ra)/400))`, with `R = 1000 + 60·tierIndex + 40·aiTier + 3·(aceLevel − bandLo)` plus a rival career bonus.
  - The match seed is `hash(saveSeed, region, attempt, matchId)`.
  - Key matches the player chooses to watch run as full headless battles. The rating model decides the result shown, and the watched battle is cosmetic, so viewing cannot change outcomes.

### 3.9 Persistent rivals

`RivalState` persists:
- identity (story);
- personality and profile;
- roster (real Kindrel instances with capture region, level, expertise, talents and moves);
- career record (titles, bracket finishes, head-to-heads);
- `careerScore` (0–10);
- the rival's own region order.

**Career updates** are lightweight and happen at milestones (§6 proposal, adopted): player enters a region, each hall crest, championship end.
- Each update adds Kindrels from the rival's current region, levels the roster to `level(k, p_next_encounter) + careerScore·0.5`, capped at the region's champion level + 3, and applies expertise from battles against the player (v0.20).
- A rival's strength beyond a champion's comes from its AI tier (3–4), kit (6+), real expertise and synergy, not from levels.
- Rivals meet each other in brackets through the rating model, and results feed their careers. Their appearances in a region are authored by story position, with the team taken from current career state.

### 3.10 Global championship [low confidence; rules OPEN in §5 and §23]

The proposal:
- 32 invited entrants in First Wilds: the 8 regional champions, the persistent rivals, the strongest High Council members, and the player.
- Knockout with a third-place match, then a final "world number one" stage against the top-rated remaining rival or champion.
- Band k = 8 (380–460), with `p` from 0.95 to 1.0.
- Same recovery and checkpoint rules as a regional final stage.

See Q3.

## 4. Contracts

```ts
// ---- provided by trainers-competition
type Role = 'route'|'story'|'hallMaster'|'factionGrunt'|'factionAdmin'|'factionLeader'
          |'entrantD'|'entrantC'|'entrantB'|'entrantA'|'entrantS'|'councillor'|'champion'|'rival';
type Difficulty = 'casual'|'normal'|'hard'|'master';
type AiTier = 0|1|2|3|4;
interface RegionBand { lo: number; hi: number }
function regionBand(k: number): RegionBand;                               // §3.1, k = completed regions
function scaleLevel(band: RegionBand, p: number): number;
function npcStage(familyStages: number, storyPos: number, role: Role, stageBias?: number): number;
function aiTierFor(role: Role, k: number, d: Difficulty): AiTier;
function kitTierFor(role: Role, k: number, d: Difficulty): number;

interface TrainerDef { id: string; name: string; title: string; role: Role; region: RegionId;
  relLevel: number; storyPos: number; trainerClass?: TrainerClassId; profile: AiProfileId;
  team: TeamTemplate; format: 'singles'|'doubles'; doctrine?: FactionId; rivalId?: string;
  intro: string[]; defeat: string[]; reward: number; setFlags?: string[] }
interface TeamTemplate { members: { family: FamilyId; formOverride?: FormId; moves?: MoveId[];
  talents?: TalentId[]; held?: ItemId; offset?: number }[]; archetype?: string }
function buildNpcTeam(t: TrainerDef, ctx: ScalingCtx): KindrelInstance[];  // resolves levels, stage, kit
interface ScalingCtx { band: RegionBand; k: number; difficulty: Difficulty; saveSeed: number }

type TrainerClassId = 'tactician'|'beastmaster'|'combatSpecialist'|'naturalist'|'artificer'|'warden';
interface TrainerClassDef { id: TrainerClassId; passive: ClassModifier[]; enhancedCalls: CallId[];
  callMods: Partial<Record<CallId, CallMod>>; fieldPerk: string; masteryRules: AccomplishmentRule[] }
type CallId = 'analyse'|'focus'|'rally'|'withdraw'|'coordinate'|'brace'|'disrupt'|'recover';
interface CallDef { id: CallId; cp: number; target: 'ally'|'foe'|'self'|'pair';
  formats: ('singles'|'doubles')[]; effect: CallEffect }      // CallEffect primitives defined by combat
interface CpRules { start: 2; max: 5; regenEveryTurns: 2; onFaint: 1; perTurn: 1 }

function chooseAction(view: BattleView, slot: Slot, tier: AiTier, profile: AiProfile,
  memory?: PlayerTendencies, rng?: () => number): TurnCommand;   // move/switch/item + optional Call
function chooseReplacement(view: BattleView, side: Side, tier: AiTier, profile: AiProfile): number;

function isHallEligible(k: KindrelInstance, hall: HallDef): boolean;
interface ChampionshipState { region: RegionId; stage: 'registration'|'bracket'|'council'|'finalStage'|'complete';
  attempt: number; entrants: EntrantSpec[]; bracket: BracketState; councilIndex: number;
  finalOrder: FinalBattle[]; finalIndex: number; lockedLoadout?: LoadoutSnapshot }
function championship(region: RegionId): ChampionshipMachine;  // next(), report(result), canReconfigure()
function onChampionshipComplete(cb: (r: RegionId) => void): void;
function generateEntrants(region: RegionId, ctx: ScalingCtx, rivals: RivalState[]): EntrantSpec[];
function simulateMatch(a: EntrantSpec, b: EntrantSpec, seed: number): 'a'|'b';
function advanceRivalCareers(milestone: Milestone): void;

// ---- needed from combat
interface BattleView { /* public info only; see §3.2 */ }
interface TurnCommand { action: Action; call?: { id: CallId; target: SlotRef } }
function runBattle(req: BattleRequest): Promise<BattleResult>;   // headless variant for simulator
function forecast(view: BattleView, cmds: TurnCommand[]): ExpectedOutcome; // expected-value step, no RNG
type CallEffect = /* stamina delta, accuracy skip, damage mult, switch-cost waive, status cure, reveal */ unknown;

// ---- needed from creatures-progression
interface KindrelInstance { id: string; form: FormId; level: number; captureRegion: RegionId; /* ... */ }
function createKindrel(form: FormId, level: number, opts: NpcBuildOpts): KindrelInstance;
function familyStages(family: FamilyId): FormId[];
function movesAt(form: FormId, level: number): MoveId[];
function seedNpcExpertise(k: KindrelInstance, vs: TypeId[], pct: number): void;
function regionCatalog(r: RegionId): ReadonlySet<FormId>;

// ---- needed from world-regions / story / architecture-tooling
// regionState[r].band & completedAtEntry; trainer placement (TrainerDef.relLevel); culture name lists;
// rival and faction identities; SaveSlice<T>; hash32/seeded rng; data registry (import.meta.glob).
```

## 5. Code ownership

```
src/scaling/        band.ts, stage.ts, sophistication.ts
src/ai/             view-guess.ts, tiers/{wild,basic,smart,expert,master}.ts, profiles.ts, adapt.ts, worker.ts
src/trainers/       classes.ts, calls.ts (catalog + CP rules, no resolution), rank.ts, buildTeam.ts
src/halls/           eligibility.ts, hallBattle.ts
src/competition/    championship.ts (state machine), bracket.ts, seeding.ts, ratingSim.ts,
                    rosterGen.ts, finalStage.ts, global.ts
src/rivals/         career.ts, rivalState.ts
src/data/trainers/<region>/*.ts, src/data/halls/<region>.ts, src/data/archetypes/*.ts,
src/data/classes.ts, src/data/calls.ts, src/data/doctrines.ts (mechanics only; story owns lore)
tests/competition/*, tests/ai/*, tests/campaign/scenarios/trainers-*.ts
```

Combat owns Call resolution inside the engine. This area owns only the catalog and the CP numbers.

## 6. Build tracks

| track | goal and owned files | depends on | acceptance tests | model |
|---|---|---|---|---|
| TC1 Scaling | `src/scaling/` | none | the band table in §3.1 reproduced exactly; stage and tier tables for every role × k × difficulty; Casual ×0.95 applied at build only; property test: monotonic in k and p | Sonnet |
| TC2 Classes and Calls data | `src/trainers/classes.ts`, `calls.ts`, `rank.ts`, `src/data/classes.ts`, `calls.ts` | CallEffect primitives (stub) | every class grants exactly one passive and two enhanced Calls; class lock follows the championship stage; rank derived from a ledger fixture | Opus |
| TC3 AI tiers | `src/ai/` | BattleView, forecast (combat; stub with MVP-like engine) | fairness tests: AI output unchanged when the hidden foe command or battle RNG state changes; tier ladder: tier n+1 beats tier n in ≥ 60% of 500 seeded mirror matches; time budgets met; Master mixed strategy has no action > 85% in symmetric spots | Opus |
| TC4 Team building | `buildTeam.ts`, `src/data/archetypes/` | TC1, creatures-progression contracts | no duplicate Form or held item; stage and kit match the tables; expertise seeded per role formula | Sonnet |
| TC5 Championship machine | `championship.ts`, `bracket.ts`, `finalStage.ts` | TC1, runBattle stub | scripted runs: SF loss + third-place win advances; QF loss resets the bracket with a new draw; High Council loss on battle 3 resets the High Council only; recovery and reconfiguration only where §3.7 allows; save/load mid-stage restores state exactly | Opus |
| TC6 Roster gen and rating sim | `rosterGen.ts`, `seeding.ts`, `ratingSim.ts` | TC4 | 63 entrants; tier counts; TypeId share ≤ 12%; deterministic for a seed; ramp constraint holds on 1000 seeds; S-tier wins ≥ 1 top-3 spot in ≥ 70% of sims | Sonnet |
| TC7 Rivals | `src/rivals/` | TC4, expertise API | careers advance per milestone; level cap respected; expertise from player battles persisted; P(≥ 1 rival in top 3) between 0.75 and 0.9 over 1000 seeds | Sonnet |
| TC8 Halls and factions | `src/halls/`, `src/data/halls/`, `doctrines.ts` | TC1, TC4, captureRegion | eligibility unit tests (evolved, gift and starter cases); doctrine stageBias applied; hall door roster UI hook | Sonnet |
| TC9 Difficulty simulation | `tests/campaign/scenarios/trainers-*.ts` | TC1–TC8, simulator harness | on Normal, Strategist at expected level clears each hall in ≤ 2 tries and each championship stage in ≤ 3; Casual persona clears Casual; Master is not cleared by a Casual persona; no level inflation on Hard or Master asserted | Opus |
| TC10 Global championship | `global.ts` | TC5, TC6, Q3 | 32-entrant invitation list built from save state; stage rules reuse TC5 | Sonnet (later) |

## 7. Decisions

- D1. Single closed-form band formula (§3.1). It matches the illustrative §10 bands within 5 levels and extends to k = 8.
- D2. Five AI tiers (Wild to Master) independent of the four difficulty tiers. Difficulty shifts the tier by −1 to +2, which keeps "smarter, not stronger" (§20).
- D3. Casual lowers NPC levels by 5%; Hard and Master change no levels. §20 limits inflation, not deflation.
- D4. Sophistication is computed when the battle is built, not stored, so difficulty changes outside battle apply at once.
- D5. Adopt the six candidate classes, each with one passive, two enhanced Calls and one field perk. These are concrete and testable, and can be renamed later.
- D6. CP: 2 at start, maximum 5, +1 every second turn, +1 on a knockout, one Call per turn. This keeps Calls as complements to Kindrels (v0.38).
- D7. A class switch in championships follows the talent lock rule. This is consistent with v0.10.
- D8. A runner-up or third-place finish clears stage 1. This follows directly from "top 3 advance" (v0.53).
- D9. NPC matches are resolved by a rating model, and watched matches are cosmetic. This is fast and deterministic, and viewing cannot change results.
- D10. A bracket retry keeps the entrants and redraws the bracket. Same opponents, fresh paths.
- D11. A rival's simulated win over the champion only orders the final stage; the title does not change. Title changes are deferred (§23).
- D12. Gifts take the region where they were given; the starter is eligible in the first region. This applies the per-individual capture rule literally.
- D13. Ascendancy doctrine gives stage +1 as the only exception to the story-position stage rule. This is lore-consistent, and story is to confirm.
- D14. Expertise is seeded at `min(30, base + 2.5k)` against the TypeIds that threaten the team. This implements v0.20 with elite roles higher.

## 8. Questions for the owner

**Q1. Retrying the final stage** (reconciling v0.10 with v0.51). v0.10 says final-stage battles are consecutive without recovery. v0.51 makes the champion and each rival their own checkpoint.
- (a) On the first pass, no recovery between battles. A retry restarts only the lost battle, with full recovery.
- (b) A retry restarts only the lost battle, with the party in its saved, depleted state. This risks a soft-lock.
- (c) Full recovery between all final-stage battles.

**Recommend (a).** It keeps the endurance tension and avoids soft-locks.

**Q2. Championship levels** (level restrictions are OPEN in §5).
- (a) No normalisation: entrants at band positions 0.80–1.0, and the player's own levels count.
- (b) A level cap equal to the champion's level.
- (c) Flat normalisation, as the MVP did.

**Recommend (a).** Region scaling already fixes the bands, and §3 values veterans. The simulator checks that out-levelling does not decide matches.

**Q3. Global championship format.**
- (a) 32 invited entrants, knockout with a third-place match, then a final stage.
- (b) The regional format at 64.
- (c) A round robin of the 8 champions plus rivals.

**Recommend (a).** It mirrors the regional structure at a prestige scale.

**Q4. Class roster.** Is the §18 candidate list final?
- (a) Adopt all six.
- (b) Adopt four for launch: Tactician, Beastmaster, Combat Specialist and Warden.
- (c) Make classes modular: a pool of perks instead of fixed classes.

**Recommend (a).**

## 9. Risks

| risk | likelihood | mitigation |
|---|---|---|
| Tier 4 AI too slow in the browser | medium | Web Worker, 120 ms budget, beam width fall-back |
| High-level unevolved early NPCs feel weak at k ≥ 5 | medium | kit and AI scale with k; simulator check in TC9 |
| Calls dominate, or exploration classes are weak in competition | medium | simulator per class; tune CP regen; every class has one battle passive |
| Variable rival count leaves a final stage empty of rivals too often | low | career bias; TC7 target of 75–90% |
| A 63-team roster generator produces samey teams | medium | archetype cap of 4, type-share validator, authored returning trainers |
| Player creatures under-levelled for the championship | medium | depends on creatures-progression's XP curve; joint TC9 targets |
| Band ownership conflicts with creatures-progression | medium | one exported function; the integrator assigns it |
