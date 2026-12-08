# Combat — planning draft

Area: **combat** (the battle rules engine). Draft by the combat planning agent, 7 December 2026, against GDD v0.54.

## 1. Scope

**Combat covers:**
- the headless battle engine: state, turn loop, simultaneous commitment, action order, damage, accuracy, critical hits, stamina, statuses, weather, terrain, side conditions, switching, fainting and replacement, win and loss;
- the 19-type chart as data;
- the singles and doubles formats, targeting, spread moves and ally interactions;
- the effect registry and hook points that Moves, Talents, Calls, Combos and items plug into;
- how Expertise is applied in a hit (not how it is earned);
- the seeded RNG, replays, the battle event stream, and the battle result report;
- the AI decision interface, the information an AI may see, reference test agents, and the headless batch runner used by the difficulty simulator.

**Left to other areas:**
- **creatures-progression:** stat curves and `levelPower(L)`; the Move, Talent and Combo catalogues and their data; mastery; how Expertise, XP and EP are earned from the battle report.
- **trainers-competition:** the AI tiers and personalities; the Call catalogue, CP economy values and trainer classes; NPC teams; the campaign and difficulty simulator, which drives this area's runner.
- **world-regions:** overworld weather (`FieldWeather`), encounters, `BattleLauncher` call sites, and the capture odds formula (flagged to the integrator).
- **ui-ux:** the battle scene, which plays the event stream, plus command input, previews and the expertise and stamina display.
- **architecture-tooling:** the repo, lint rules (for example, banning `Math.random` in `src/combat`), CI, Playwright, and the save format.
- **story** and **creature-design:** none directly. creature-design supplies the `types` of each Form.

## 2. Binding inputs

| Input | Source |
| --- | --- |
| Turn-based. Both trainers commit actions without knowing the other's current selection. Order is resolved by speed, priority, statuses and talents. Counterplay comes from defensive moves, interruptions, counterattacks and conditional techniques. Terrain and weather affect combat. Switching has a tactical cost. | §16 v0.34 |
| Shared creature stamina replaces per-move use counts; it does not coexist with them. Stamina supports specialisation. | §16 v0.31 |
| Stamina is tactical, not a grindable stat. The design must prevent stalling, switch loops, reset exploits and combo dominance (illustrative costs: 10/15/25/40/50/75). | §16 proposal |
| 19 types. Genre-standard matchups for 18 of them. Terra is the ground type. Light takes the fairy matchups exactly. | §16 v0.51, v0.52 |
| Astra: 2× against Light, Dragon and Ghost; ½× against Metal, Air, Dark and Astra. Astra takes 2× from Dark, Fighting and Metal, and ½× from Fire, Electric, Ice, Psychic, Light and Air. No immunities. No pair of types is mutually super-effective. | §16 v0.53 |
| Expertise is type-only, up to +30%, and uses the arithmetic mean against a dual-type foe. It applies to attack and defence stats only: not HP, Speed, accuracy or critical-hit chance. It applies to the specific attacker–defender interaction only. | §11 v0.51, v0.15, v0.16 |
| Singles and doubles. Also cooperative, boss, endurance, objective and restricted formats. No standard triples. | §17 v0.35, v0.51 |
| Calls use a separate trainer-owned CP resource and complement, rather than overshadow, the Kindrels. | §18 v0.38, v0.51 |
| Talents unlock passives, modify moves and enable techniques, with a limited active capacity. | §13 v0.28 |
| Combos: predefined → custom two-move → conditional/reactive → signature. Their costs include stamina, interruption risk, recovery and reduced component power. | §15 v0.33 |
| Mastery may improve damage, accuracy, effect or stamina efficiency. Players choose one variant; variants do not stack. | §14 v0.32 |
| Fair AI: no access to unexecuted commands, no secret stat changes, no RNG manipulation. Higher difficulty comes from smarter AI, not stat inflation. | §20 (approved 2026-12-06) |
| Weather and terrain are localized within Regions. | §4 v0.43 |
| Party of eight; the battle roster is distinct from the active combatants. | §17 v0.35 |
| Level cap 1000 with diminishing raw gains. | §9 v0.11 |
| Endurance stages (High Council, final stage) allow no recovery between battles. | §5 v0.10 |

## 3. Design

### 3.1 Turn structure

Each turn runs through five phases:

1. **Request.** The engine emits one `TurnRequest` per Side, listing the legal actions for each active Slot.
2. **Commit.** Each Side returns a sealed `TurnCommand`: one action per active Slot, plus at most one Call.
   - Agents receive a `SideView` that is built before any command is collected. A view never contains the other Side's command, so the order in which commands are collected cannot leak information.
   - The UI collects the player's command the same way.
3. **Order.** The engine builds the action queue once, at the start of resolution, in these brackets:
   1. switches, including switches made by a Withdraw-type Call;
   2. Calls;
   3. items, capture and run;
   4. moves and combos, by priority (−5…+5), then effective Speed (descending), then a tie roll from the `order` stream.
   - Within the switch bracket, the faster Kindrel switches first.
   - Calls are ordered by the Speed of the Side's fastest active Kindrel.
   - Mid-turn Speed changes do not re-sort the queue (D3).
4. **Execute.** Each action checks that its user is still able, revalidates targets (see 3.7), pays stamina, rolls accuracy, applies damage and effects, and emits events.
5. **End of turn**, in this fixed order:
   1. weather effects;
   2. terrain effects;
   3. status damage;
   4. side-condition timers;
   5. stamina regeneration;
   6. duration ticks;
   7. faint check.
   - Fainted Slots are refilled through a `ReplacementRequest`. Both Sides choose at the same time, with the same sealing as in phase 2.

**Effective Speed** = Speed stat × stage multiplier × paralysis ×0.5 × Exhausted ×0.75 × weather or terrain multiplier × side condition (Following Wind ×2) × talent hooks.

Expertise never touches Speed.

**Win and loss.**
- A Side loses when its roster has no able Kindrels.
- `rules.turnLimit` (default 150) ends a stalled battle. The Side with the higher remaining HP fraction wins; an exact tie is a draw. This is a safety net for the simulator, not an intended outcome.

### 3.2 Stamina (replaces per-move use counts; numbers decided)

| Rule | Value |
| --- | --- |
| Pool | 100 for every Kindrel. Not a growth stat. Talents may change it by ±20 at most. |
| Move cost by `staminaTier` | basic 10 · defensive 15 · advanced 25 · powerful 40 |
| Combo cost | predefined/custom: max(50, round(0.8 × (costA + costB))) · signature 75 |
| Mastery | up to −20% cost (the variant's `staminaCostMul`) |
| Regeneration at end of turn | active +10; benched +5; a Kindrel that switched in this turn gets +0 |
| Rest (universal action) | the Kindrel does not act and regains 40 at end of turn (instead of 10) |
| Exhausted | stamina reaches 0 after paying a cost. Effect: Speed ×0.75. Lifts when stamina is ≥ 30. |
| Strain (universal action) | only legal when no equipped move is affordable: typeless, 40 power, physical, cost 0, recoil 1/8 max HP |
| Anti-stall escalation | `guard`-tagged moves: +15 cost for each consecutive use (15 → 30 → 45). `heal`-tagged moves: +10 cost per use, for the rest of the battle. |
| Battle start | full stamina (the endurance-stage rule is owner question Q1) |
| Switching out | stamina is kept, so a switch cannot reset it |

**Worked example: an advanced attack every turn.**
- Each turn costs −25 and regenerates +10, a net of −15.
- Stamina goes 100 → 85 → 70 → 55 → 40 → 25 → 10, so the Kindrel affords six uses in a row.
- After that it must use a cheaper move or Rest.

**Worked example: a powerful attack every turn.**
- Stamina goes 100 → 70 → 40 → 10, so three uses in a row.
- A fourth would need 40.
- Typical singles exchanges last 3–5 turns per Kindrel. Stamina therefore mainly binds powerful moves, combos, stalling and long boss or endurance fights, which is the intent.

### 3.3 Damage formula

```
levelFactor(L) = levelPower(L) / 6            // levelPower from creatures-progression; §9 curve: L1=100, L100=265, L1000=860
A = atkStat × stageMul(atkStage) × (1 + expertiseA)   // physical: atk; special: spa
D = defStat × stageMul(defStage) × (1 + expertiseD)   // physical: def; special: spd
base = (power × (A / D) × levelFactor(L_attacker)) / 50 + 2
damage = floor(base × spread × weather × terrain × crit × roll × STAB × typeEff × burnOrFrostbite × screens × hookMods)
minimum 1 unless typeEff = 0 or a hook sets immunity
```

**Modifiers:**
- `stageMul(n)` is (2+n)/2 for n ≥ 0, otherwise 2/(2−n); stages are clamped to ±6.
- spread ×0.75 when a move has more than one actual target.
- STAB ×1.5.
- crit ×1.5.
- roll = integer 85…100 / 100.
- weather ×1.5 or ×0.5; terrain ×1.3.
- burn halves physical damage; frostbite halves special damage.
- Barrier/Ward screens: ×0.5 in singles, ×2/3 in doubles.
- All arithmetic is IEEE double with a single floor at the end. The engine uses no transcendental functions, and `levelPower` is a lookup table, so results are bit-identical across browsers and Node.

**Calibration.** The ÷6 constant is chosen so that, with equal levels, all stats at base 80, and a neutral 80-power STAB move, one hit deals about 26–31% of max HP at every level. A Kindrel therefore takes 3–4 hits to faint from level 1 to level 1000.

The worked numbers below use creatures-progression's provisional curve (stat = ⌊base × LP/100⌋ + 5; HP = ⌊1.6 × base × LP/100⌋ + 20). Final curves may differ; the calibration test (C1) re-tunes the constant.

| Case | A | D | HP | base | Damage (roll 85–100) | % HP |
| --- | --- | --- | --- | --- | --- | --- |
| L1 vs L1 | 85 | 85 | 148 | 80×1×16.67/50+2 = 28.7 | 36–43 | 24–29% |
| L100 vs L100 | 217 | 217 | 359 | 80×1×44.17/50+2 = 72.7 | 92–109 | 26–30% |
| L1000 vs L1000 | 693 | 693 | 1120 | 80×1×143.3/50+2 = 231.3 | 294–347 | 26–31% |
| L100, attacker +30% expertise | 282.1 | 217 | 359 | 80×1.3×44.17/50+2 = 93.9 | 119–140 | 33–39% |
| L200 vs L100 | 309 | 217 | 359 | 80×1.424×63.3/50+2 = 146.2 | 186–219 | 52–61% |

The level gap acts roughly quadratically (levelPower ratio²), as it does in the genre. Region bands keep level gaps bounded (§10).

### 3.4 Expertise application

- `expertiseA` is the attacker's expertise against the defender's types:
  - single-type defender: the value for that type;
  - dual-type defender: the mean of the two values.
- `expertiseD` is the defender's expertise against the attacker's **creature** types, not against the move's type (D7).
- Example (§11 v0.15 rule): an attacker with Fire 0.30 and Air 0.10 expertise, against a Fire/Air defender, gets 0.20, so A ×1.20.
- Values are clamped to [0, 0.30] on input.
- Expertise is applied per attacker–defender pair, which also resolves multi-opponent use in doubles: each pair uses its own value.
- Expertise is never applied to HP, Speed, accuracy, evasion or critical-hit chance.
- Mutual +30% cancels: (1.3/1.3) = 1.
- Expertise is public in battle. The matchup bonus is shown, which §11 requires, so AI and player see the same thing.
- The engine only reads expertise. The report (3.12) lists every foe faced, so that creatures-progression can award gains.

### 3.5 Type chart (data)

Sparse data: neutral (1×) is implicit. 136 non-neutral entries: the genre's 120 plus 16 for Astra.

```ts
export const TYPE_CHART: Record<TypeId, Partial<Record<TypeId, 0 | 0.5 | 2>>> = {
  normal:   { ghost: 0, rock: 0.5, metal: 0.5 },
  fire:     { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, dragon: 0.5, rock: 0.5, metal: 2, astra: 0.5 },
  water:    { fire: 2, water: 0.5, grass: 0.5, dragon: 0.5, terra: 2, rock: 2 },
  grass:    { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, bug: 0.5, dragon: 0.5, terra: 2, rock: 2, air: 0.5, metal: 0.5 },
  electric: { water: 2, grass: 0.5, electric: 0.5, dragon: 0.5, terra: 0, air: 2, astra: 0.5 },
  ice:      { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, dragon: 2, terra: 2, air: 2, metal: 0.5, astra: 0.5 },
  poison:   { grass: 2, poison: 0.5, ghost: 0.5, terra: 0.5, rock: 0.5, metal: 0, light: 2 },
  bug:      { fire: 0.5, grass: 2, poison: 0.5, fighting: 0.5, psychic: 2, dark: 2, ghost: 0.5, air: 0.5, metal: 0.5, light: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, bug: 0.5, psychic: 0.5, dark: 2, ghost: 0, rock: 2, air: 0.5, metal: 2, light: 0.5, astra: 2 },
  psychic:  { poison: 2, fighting: 2, psychic: 0.5, dark: 0, metal: 0.5, astra: 0.5 },
  dark:     { fighting: 0.5, psychic: 2, dark: 0.5, ghost: 2, light: 0.5, astra: 2 },
  ghost:    { normal: 0, psychic: 2, dark: 0.5, ghost: 2 },
  dragon:   { dragon: 2, metal: 0.5, light: 0 },
  terra:    { fire: 2, grass: 0.5, electric: 2, poison: 2, bug: 0.5, rock: 2, air: 0, metal: 2 },
  rock:     { fire: 2, ice: 2, bug: 2, fighting: 0.5, terra: 0.5, air: 2, metal: 0.5 },
  air:      { grass: 2, electric: 0.5, bug: 2, fighting: 2, rock: 0.5, metal: 0.5, astra: 0.5 },
  metal:    { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, metal: 0.5, light: 2, astra: 2 },
  light:    { fire: 0.5, poison: 0.5, fighting: 2, dark: 2, dragon: 2, metal: 0.5, astra: 0.5 },
  astra:    { dark: 0.5, ghost: 2, dragon: 2, air: 0.5, metal: 0.5, light: 2, astra: 0.5 },
};
```

**Effectiveness against dual types** is the product of the two entries: 0, ¼, ½, 1, 2 or 4.

**Immunities (all 8):**

| Attacking type | Immune defender |
| --- | --- |
| Normal | Ghost |
| Fighting | Ghost |
| Ghost | Normal |
| Electric | Terra |
| Terra | Air |
| Poison | Metal |
| Psychic | Dark |
| Dragon | Light |

Astra has no immunities in either direction.

**Checked by script while drafting:**
- No pair of types is mutually 2×.
- Astra is weak to exactly Fighting, Dark and Metal.
- Astra resists Fire, Electric, Ice, Psychic, Air, Light and Astra itself. Astra-on-Astra ½× comes from the approved attacking list.
- Light is weak to Poison, Metal and Astra.
- Dragon is weak to Ice, Dragon, Light and Astra.
- Ghost is weak to Ghost, Dark and Astra.
- Air keeps its three weaknesses.

### 3.6 Statuses, weather, terrain, side conditions

**Major statuses** (one at a time; they persist after battle, and the save format is architecture-tooling's):

| Status | Effect | Immune types |
| --- | --- | --- |
| Burn | physical damage ×0.5; 1/16 max HP at end of turn | Fire |
| Frostbite (instead of freeze, to avoid whole-turn luck loss) | special damage ×0.5; 1/16 max HP at end of turn | Ice |
| Poison | 1/8 max HP at end of turn | Poison, Metal |
| Venom (badly poisoned) | 1/16 × n at end of turn n; resets on switch | Poison, Metal |
| Paralysis | Speed ×0.5; 25% chance to lose the action | Electric |
| Sleep | 1–3 turns (rolled when applied; visible as "asleep", turns hidden); cannot act; an opponent may keep only one of a Side's Kindrels asleep at a time | none |

**Volatile statuses** (cleared on switch):
- confused: 2–4 turns; 33% chance of a 40-power typeless self-hit;
- flinch: only if the attacker already acted this turn;
- bound: 4–5 turns; 1/8 max HP; cannot switch;
- taunted: 3 turns; no status moves;
- guarding;
- windup (combo or charge);
- drawFire (redirection);
- focused (Call).

**Battle weather** maps from world-regions' `FieldWeather`. Area weather is ambient and lasts the whole battle. A move-set weather overrides it for 5 turns, then the ambient weather returns. This is how "localized" (§4 v0.43) works: the battle inherits the spot it is in.

| FieldWeather | Battle weather | Effect |
| --- | --- | --- |
| clear | none | none |
| rain | Rain | water ×1.5, fire ×0.5 |
| storm | Storm | as Rain, plus electric ×1.2 and electric moves never miss |
| heat | Sun | fire ×1.5, water ×0.5 |
| sandstorm | Sandstorm | 1/16 chip to all except Rock, Terra and Metal; Rock special defence ×1.5 |
| snow | Snow | Ice defence ×1.5 |
| fog | Fog | all accuracy ×0.9; dark and ghost moves ×1.2 |
| wind | Gale | air ×1.3; Air-type Speed ×1.2 |
| starfall | Starfall | astra ×1.3; dark ×0.8 |

Confidence is low for Fog, Gale and Starfall; the simulator decides them.

**Terrain** affects grounded Kindrels only, meaning not Air-type and without a `airborne` hook. It comes from an ambient Area tag or from a move (5 turns).
- Overgrowth: grass ×1.3; heals 1/16 per turn.
- Charged: electric ×1.3; no new sleep.
- Mist: dragon moves against grounded targets ×0.5; no new major status.
- Mindfield: psychic ×1.3; priority moves fail against grounded targets.
- Shallows (regional): water ×1.2; fire ×0.8; non-Water Speed ×0.85.

**Side conditions** are data-driven. The initial catalogue:
- Barrier and Ward (5 turns);
- Following Wind (4 turns);
- Shards hazard: on entry, 1/8 max HP × Rock effectiveness;
- Caltrops: 1–3 layers; grounded only.

### 3.7 Singles, doubles, targeting

The format sets `activePerSide`: 1 or 2. Triples are rejected (§17), so 2 is the maximum.

`Target`, the shapes a move can target:

| Target | Hits |
| --- | --- |
| `self` | the user |
| `ally` | the user's ally |
| `selfOrAlly` | the user or its ally |
| `foe` | one chosen foe |
| `anyOther` | any one other Kindrel, foe or ally |
| `allFoes` | every foe (spread) |
| `allOthers` | every other Kindrel, including the ally (spread) |
| `ownSide` | the user's Side (side conditions) |
| `foeSide` | the opposing Side (side conditions, hazards) |
| `field` | the field (weather, terrain) |
| `randomFoe` | one foe, rolled |

With two Slots per Side, every Kindrel is adjacent to every other, so the engine has no adjacency logic.

- **Spread.** ×0.75 to each target when more than one target exists at execution.
  - Accuracy and crit are rolled per target.
  - Protection is checked per target.
- **Retargeting.**
  - A single-target foe move whose target has fainted goes to the other able foe; otherwise it fails.
  - If the target Slot was switched, the move hits the incoming Kindrel.
  - Ally-targeted moves with no ally fail.
- **Redirection.** A `drawFire` volatile (from a move or talent) redirects single-target foe moves to its holder. Spread moves are not redirected.
- **Ally interactions:**
  - spread moves of type `allOthers` hit the ally (friendly fire is intended counterplay);
  - Guard Ally: a defensive-tier move; the user takes the next single-target hit on its ally at ×0.5;
  - ally heals and buffs;
  - the `onAllyHit` hook for talents;
  - cooperative combos between the two active allies when a Coordinate-type Call is active (hook only in phase 1; see 3.9).
- **Controllers.** Each Slot has a `controllerId`. Cooperative battles put two trainers on one Side (Slot 0 and Slot 1). Boss Sides may set `actionsPerTurn` to more than 1 for a single active Kindrel. Exact boss limits are trainers-competition's.

### 3.8 Switching

**The cost of a switch:**
- it uses the Slot's action;
- the incoming Kindrel gets no stamina regeneration that turn;
- stat stages and volatile statuses are cleared;
- hazards apply on entry;
- `bound` prevents switching.

There is no extra switch penalty. Losing the action and taking the hit is the genre-proven cost, and a Withdraw-style Call is what makes a switch cheaper.

**Forced replacement** after a faint is free and does not use an action.

### 3.9 Hooks: Talents, Calls, Combos

**One effect registry serves all sources:** moves, talents, Calls, items, weather, terrain, statuses.

- Each `EffectSpec` is `{ kind, ...params }`. A `kind` must be registered.
- Data validation fails at load if any Move, Talent or Call uses an unknown kind.
- Handlers subscribe to `HookEvent`s.
- Handlers resolve in order of handler `order`, then source Speed, then Side or Slot index (deterministic).

**Hook events:**

| Group | Events |
| --- | --- |
| Lifecycle | `battleStart`, `switchIn`, `switchOut`, `turnStart`, `turnEnd`, `faint` |
| Before and after an action | `beforeAction` (may cancel), `afterMove` |
| Modifiers | `modifyPriority`, `modifySpeed`, `modifyAccuracy`, `modifyCritStage`, `modifyAttackStat`, `modifyDefenceStat`, `modifyDamage`, `modifyStaminaCost`, `modifyStaminaRegen` |
| Hits | `tryHit` (immunity or absorb), `afterHit` (retaliation, contact) |
| Statuses | `tryStatus` |
| Doubles | `redirectTarget`, `allyHit` |

**Talents.**
- creatures-progression supplies `ActiveTalent[]`: the already-resolved active set within the capacity limit. Each carries `EffectSpec[]`.
- The engine does not know about trees.
- Talents that change move behaviour use `moveFilter` (by move id, tag or type).

**Calls.**
- Calls are a Side-level action, at most one per turn, in the Call bracket.
- Rules:
  - `CallDef { id, cpCost, timing: 'command' | 'reaction', target, effects: EffectSpec[], trigger? }`;
  - Reaction Calls arm a trigger, for example "when a foe begins a combo windup";
  - CP is a Side resource.
- Engine default economy, to be overridden by trainers-competition through `BattleRules.cp`: start 2, maximum 5, +1 every 2 turns.
- The engine provides the primitives the §18 examples need:
  - reveal information (Analyse);
  - accuracy floor and crit immunity (Focus);
  - restore stamina (Rally);
  - switch in the switch bracket, with the incoming Kindrel then using the move given in the command (Withdraw);
  - damage ×0.7 this turn (Brace);
  - cancel a windup (Disrupt);
  - cure a status (Recover);
  - enable cooperative combos (Coordinate).

**Combos** (resolution timing is owner question Q2; recommended default below).
- A combo is one action. Its priority is the lower of its components' priorities, minus 1.
- It enters **windup** when the queue is built. The windup is public, and the UI shows it.
- If the user is hit by an `interrupt`-tagged move, takes a crit, or is targeted by Disrupt before it acts:
  - the combo fails;
  - half its stamina cost is still paid.
- Otherwise the components resolve back to back on the chosen target, each at ×0.7 power (1.4× a single move in total).
- **Recovery.** Next turn the user gets no stamina regeneration and cannot start another combo.
- `ComboDef` fields:
  - `components`;
  - `resolution`: `'sequential' | 'conditional' | 'reactive'`;
  - `condition?`;
  - `powerMul` (default 0.7);
  - `cost` (formula in 3.2);
  - `windup`;
  - `recovery`;
  - `signature?`.
- Conditional and reactive combos use the same trigger mechanism as reaction Calls.

### 3.10 Seeded RNG

- **Generator.** sfc32, seeded per stream by splitmix32(hash(battleSeed, streamName)).
- **Streams:**
  - `order` (speed ties);
  - `hit`;
  - `crit`;
  - `roll`;
  - `effect` (secondary chances and durations);
  - `capture`;
  - one `ai:<sideId>` per agent.
- **Isolation:**
  - AI and UI draws never consume battle streams.
  - A different AI choice only changes the battle through the actions it actually takes. It never shifts damage rolls through extra draws.
  - Agents never receive engine RNG objects or their states, so they cannot peek at upcoming rolls (§20).
- **API:** `int(lo, hi)`, `chance(num, den)`, `pick(arr)`. All draws are integers. The state is serializable.
- **Replay.** Given (setup, seed, command log), the engine yields an identical event log. A golden hash test enforces this.

### 3.11 Headless engine

- The engine has no Phaser or DOM imports. Its state is a plain, JSON-serializable `BattleState`.
- `Battle` wraps that state with `clone()` for search.
- The UI never reads state while animating. It plays `BattleEvent`s and then renders the state at the next request.
- `runBattle(setup, agents)` drives requests and commands to completion and returns a `BattleResult`.
- `runMany` batches battles for the difficulty simulator.
- Performance target: at least 300 six-against-six singles battles per second per core in Node with the greedy reference agent. Confidence is medium; measured in C6.

### 3.12 Battle result report

`BattleResult`:
- winner, end reason, turns, seed, command log;
- `perKindrel`:
  - turns active;
  - damage dealt and taken;
  - KOs;
  - fainted;
  - foes faced `{ formId, types, level, turnsFaced, damageExchanged }`;
  - move use counts;
  - combo use counts;
  - final HP, status and stamina;
- `perSide`: Calls used, CP spent, switches.

The report feeds XP, EP, Expertise, mastery and the lifetime records (§23 v0.46), which creatures-progression awards from it.

### 3.13 AI decision interface

Agents get a `SideView`, never the `BattleState`.

**The view contains:**
- full information about the agent's own Side;
- for foes, only what a human could see:
  - form, level and types;
  - HP as a percentage, rounded;
  - status, stages, stamina (visible bar), expertise bonus and windup;
  - revealed moves, talents and roster members;
  - CP;
  - field state.
- an optional `knowledge` block for scouting, supplied by trainers-competition from earlier encounters. It may only contain things the agent's trainer could plausibly have observed.

**Helpers for the AI tiers to build on** (all of them work from the view only):
- `legalCommands(request)`;
- `previewDamage(view, user, move, target)`, returning min, max and KO chance;
- `determinize(view, rng, priors)`, which builds a plausible full state from the view, sampling hidden moves from learnset priors, for lookahead with `Battle.fromState`.

**Reference agents:**
- `RandomAgent`;
- `GreedyAgent` (highest expected damage).

These exist for tests and the simulator. The tiers themselves are trainers-competition's.

## 4. Contracts

```ts
// src/combat/contracts.ts (public via src/combat/index.ts)
export type SideId = 0 | 1;
export type SlotRef = { side: SideId; slot: 0 | 1 };
export type StatKey = 'hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe';
export type StaminaTier = 'basic' | 'defensive' | 'advanced' | 'powerful';

export interface MoveDef {            // schema owned by combat; data owned by creatures-progression
  id: string; type: TypeId; category: 'physical' | 'special' | 'status';
  power: number; accuracy: number | null; priority: number; target: Target;
  staminaTier: StaminaTier; tags: string[];       // 'contact','guard','heal','interrupt','sound',…
  effects: EffectSpec[]; anatomy?: string[];
}
export interface EquippedMove { moveId: string; variant?: string; powerMul?: number; accuracyAdd?: number; staminaCostMul?: number }
export interface ComboDef { id: string; components: [string, string]; resolution: 'sequential' | 'conditional' | 'reactive';
  condition?: TriggerSpec; powerMul?: number; cost?: number; signature?: boolean; effects?: EffectSpec[] }
export interface ActiveTalent { id: string; effects: EffectSpec[] }
export interface CallDef { id: string; cpCost: number; timing: 'command' | 'reaction'; target: Target; trigger?: TriggerSpec; effects: EffectSpec[] }

export interface BattleKindrel {      // built by creatures-progression from the save
  uid: string; formId: string; level: number; types: TypeId[]; stats: Record<StatKey, number>;
  hp: number; status?: MajorStatus; moves: EquippedMove[]; combos: string[]; talents: ActiveTalent[];
  expertise: Partial<Record<TypeId, number>>; staminaMax?: number; tags?: string[];
}
export interface SideSetup { trainerId?: string; roster: BattleKindrel[]; controllers: string[]; callIds?: string[]; items?: Record<string, number> }
export interface BattleSetup {
  format: 'singles' | 'doubles'; kind: 'wild' | 'trainer' | 'hall' | 'championship' | 'story' | 'boss' | 'facility';
  seed: number; sides: [SideSetup, SideSetup];
  environment: { weather: FieldWeather; terrain?: TerrainId; hazards?: EffectSpec[] };   // FieldWeather from world-regions
  rules: BattleRules;   // turnLimit, canRun, canCapture, itemPolicy, cp, teamPreview, actionsPerTurn
}
export type Action =
  | { kind: 'move'; slot: 0 | 1; moveId: string; target?: SlotRef }
  | { kind: 'combo'; slot: 0 | 1; comboId: string; target?: SlotRef }
  | { kind: 'switch'; slot: 0 | 1; rosterIndex: number }
  | { kind: 'rest' | 'strain'; slot: 0 | 1; target?: SlotRef }
  | { kind: 'item'; itemId: string; target: SlotRef | number }
  | { kind: 'capture'; deviceId: string; target: SlotRef } | { kind: 'run' };
export interface TurnCommand { actions: Action[]; call?: { callId: string; target?: SlotRef; withdraw?: Action } }

export interface BattleAgent {
  readonly id: string;
  chooseTurn(view: SideView, req: TurnRequest, rng: Rng): TurnCommand;
  chooseReplacements(view: SideView, req: ReplacementRequest, rng: Rng): number[];
  observe?(events: readonly BattleEvent[]): void;
}

export function createBattle(setup: BattleSetup, data: BattleData): Battle;
export function runBattle(setup: BattleSetup, agents: [BattleAgent, BattleAgent], data: BattleData, opts?: RunOpts): BattleResult;
export function effectiveness(move: TypeId, defender: readonly TypeId[]): number;
export function previewDamage(view: SideView, user: SlotRef, moveId: string, target: SlotRef): DamagePreview;
export function registerEffectKind<K extends string>(kind: K, handler: EffectHandler<K>): void;   // combat-internal + reviewed PRs
```

**Combat needs from others:**

| From | Needs |
| --- | --- |
| creatures-progression | `levelPower(level): number`; `toBattleKindrel(saved): BattleKindrel`; the move, combo and talent catalogues as `BattleData`; `applyBattleResult(result)` |
| world-regions | `FieldWeather` and the Area terrain tag; `CaptureResolver(ctx, rng): { caught: boolean; shakes: number }` (owner to be confirmed by the integrator) |
| trainers-competition | `CallDef[]` and CP values; `BattleAgent` implementations per tier; `knowledge` blocks; `BattleRules` per encounter kind |
| ui-ux | consumes `BattleEvent` and `TurnRequest`, and submits `TurnCommand` |
| architecture-tooling | `TypeId`, Form and Move id brands in `src/shared/ids.ts`; a lint ban on `Math.random`, `Date` and Phaser imports in `src/combat` |

## 5. Code ownership

```
src/combat/
  index.ts  contracts.ts  rng.ts
  types/chart.ts  types/effectiveness.ts
  engine/  battle.ts state.ts order.ts actions.ts damage.ts accuracy.ts stamina.ts
           switching.ts targeting.ts faint.ts events.ts report.ts view.ts
  effects/ registry.ts hooks.ts kinds/{damage,status,stat,heal,field,side,redirect,…}.ts
  field/   weather.ts terrain.ts sideConditions.ts statuses.ts
  features/ expertise.ts calls.ts combos.ts talents.ts
  ai/      agent.ts legal.ts preview.ts determinize.ts agents/{random,greedy}.ts
  sim/     runBattle.ts runMany.ts
  __fixtures__/  __tests__/ (mirrors folders)
```

- Other areas import only `src/combat/index.ts`.
- Move, Talent and Call data live in other areas' folders.
- The MVP's 1,316-line `engine.ts` is split by concern. Keep its good ideas: an injected data provider, and pure rules shared by the engine and the AI.

## 6. Build tracks

Day-zero step: C1 lands `contracts.ts`, `hooks.ts` and `rng.ts` first, about half a day. After that, C2–C6 code against the contracts, using fixtures.

**C1 — Core singles engine (Opus).**
- **Goal:** turn loop and ordering, damage, accuracy, crit, stamina, switching, faint and replacement, events, report, RNG.
- **Owns:** `contracts.ts`, `rng.ts`, `engine/*` except `targeting.ts` and `view.ts`.
- **Depends on:** a stubbed `levelPower`.
- **Acceptance tests:**
  - calibration: neutral 80-power STAB at equal levels deals 24–31% of max HP at L1, L100, L500 and L1000;
  - the worked example rows reproduce exactly;
  - the stamina sequences in 3.2;
  - Strain is legal only when nothing is affordable;
  - guard escalation is 15/30/45;
  - priority beats Speed;
  - speed ties are split about 50/50 over 10⁴ seeds;
  - the same seed and commands give an identical event-log hash;
  - a hidden-command test: the order commands are collected in does not change the outcome.

**C2 — Type chart (Sonnet).**
- **Goal:** `types/*`.
- **Depends on:** `TypeId` only.
- **Acceptance tests:**
  - the chart equals 3.5;
  - 136 non-neutral entries;
  - the 8 immunities exactly;
  - no mutual 2× pair;
  - Astra's row and column match §16 v0.53;
  - dual-type products.

**C3 — Effects, statuses, field (Sonnet).**
- **Goal:** registry, kinds, statuses, weather (mapping from `FieldWeather`), terrain, side conditions.
- **Depends on:** `hooks.ts` and `contracts.ts`.
- **Acceptance tests:**
  - one test per status and immunity;
  - ambient weather resumes after a 5-turn override;
  - grounded checks;
  - unknown effect kind fails validation;
  - handler order is deterministic.

**C4 — Doubles (Opus).**
- **Goal:** `targeting.ts`, two-Slot ordering, spread, retargeting, redirection, Guard Ally, friendly fire, controllers, simultaneous replacement.
- **Depends on:** C1's engine API (which can merge behind fixtures).
- **Acceptance tests:**
  - spread ×0.75 only with more than one target;
  - retarget when a foe has fainted;
  - drawFire ignores spread moves;
  - an `allOthers` move hits the ally;
  - expertise is applied per pair;
  - a cooperative Side with two controllers.

**C5 — Calls, Combos, Talents, Expertise (Opus).**
- **Goal:** `features/*`.
- **Depends on:** C1 and C3 contracts.
- **Acceptance tests:**
  - one Call per turn;
  - the CP economy is overridable;
  - Withdraw switches and the incoming Kindrel acts;
  - a combo is interrupted by an `interrupt` move and by Disrupt, and pays half its cost;
  - recovery turn;
  - combo power is 0.7 + 0.7;
  - the dual-type expertise mean (0.30/0.10 → 0.20);
  - expertise is ignored on Speed and crit;
  - a talent `modifyStaminaCost` changes the cost.

**C6 — AI interface and simulator runner (Sonnet).**
- **Goal:** `view.ts`, `ai/*`, `sim/*`.
- **Depends on:** contracts.
- **Acceptance tests:**
  - the view never contains foe unrevealed moves, sleep counters or commands (structural test over 10³ random states);
  - `determinize` produces legal states;
  - Random and Greedy agents finish 10⁴ battles without exceptions or turn-limit draws above 1%;
  - throughput benchmark is reported;
  - `runMany` is reproducible.

## 7. Decisions (minor; to record in DECISIONS.md)

- **D1.** Stamina numbers as in 3.2. They adopt the §16 tier costs and make stamina bind powerful moves and stalling without nagging basic play.
- **D2.** Damage uses `levelPower/6` instead of the genre's linear level term. Hits-to-faint stay constant across levels 1–1000.
- **D3.** Order is fixed when resolution starts. It is predictable for players and previews, and simpler to test.
- **D4.** Frostbite replaces freeze. It removes luck-based total action loss; a challenge game should reward planning.
- **D5.** Sleep limit: one opponent-induced sleep per Side. This prevents lockdown.
- **D6.** Ambient Area weather plus 5-turn move overrides. It implements "localized" weather and matches world-regions' `FieldWeather`.
- **D7.** Defensive expertise is against the attacker's creature types, not the move's type. §11 defines expertise by opponent types.
- **D8.** Expertise, stamina and windups are public in battle. §11 requires matchup visibility; fairness is symmetric.
- **D9.** No extra switch penalty beyond the lost action and no regeneration. It meets §16's tactical cost without punishing normal play.
- **D10.** Turn limit 150, decided by HP fraction. It guarantees simulator termination.
- **D11.** Separate RNG streams for battle and AI. Simulator A/B runs stay comparable, and the AI cannot observe rolls.
- **D12.** Guard and heal costs escalate (deterministic) instead of using success-chance decay. It is readable anti-stall with no luck.
- **D13.** Spread ×0.75; crit ×1.5; STAB ×1.5; roll 85–100. These are genre-familiar and well-tested numbers.
- **D14.** Default CP economy (start 2, maximum 5, +1 every 2 turns), overridable by trainers-competition. The engine needs working defaults.
- **D15.** Flee in wild battles succeeds if the Kindrel is faster, otherwise 50% + 25% per earlier attempt. This is minor friction.

## 8. Questions for the owner

**Q1. Stamina across endurance-stage battles** (the High Council and the final stage allow no recovery, §5 v0.10).

| Option | Description |
| --- | --- |
| A | Full stamina at the start of every battle; HP and status carry over. |
| B | Stamina carries over. |
| C | Stamina carries over, and 50% of the missing amount is restored between battles. |

Recommendation: **A**. Stamina stays a within-battle tactical resource (§16), and HP already carries the attrition.

**Q2. Combo resolution** (§15 leaves timing open).

| Option | Description |
| --- | --- |
| A | One action: a visible windup, then both components back to back at ×0.7 each. Interruptible, followed by a recovery turn. |
| B | A two-turn chain: component 1 now, component 2 next turn with a bonus. |
| C | Both components at full power, at a very high cost (75+). |

Recommendation: **A**. It is readable, counterable and bounded at 1.4× a single move.

**Q3. Items in battle** (in-battle healing is open, §5).

| Option | Description |
| --- | --- |
| A | Allowed, capped per battle by `rules.itemPolicy` (for example unlimited in wild battles, 2 per battle in trainer, hall and championship battles), and the item uses the user's action. |
| B | None in halls and championships. |
| C | Unrestricted, as in the genre. |

Recommendation: **A**. It keeps difficulty from the AI (§20) rather than from potion spam, while staying familiar.

## 9. Risks

| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Damage calibration breaks when the stat curve changes | Medium | The calibration test runs against the real `levelPower`, and the constant is a single exported value |
| Expertise snowball (1.69× exchange ratio, §11) | Medium | Simulator matrix of expertise 0/0.15/0.30 against each other; trainers-competition sets NPC expertise to match |
| Stall or switch loops despite escalation | Medium | Turn-limit telemetry in `runMany`; benched regeneration of only 5 |
| Combos dominate | Medium | 1.4× cap, windup, interrupt, recovery; simulator win-rate check of combo users against non-combo users |
| Determinism leaks (a stray `Math.random`, floating-point drift) | Low | Lint ban; golden replay hashes in CI; integer RNG; no transcendental math |
| AI cheats through state access | Low | Agents typed to receive `SideView` only; structural leak test |
| The effect registry grows into an untyped DSL | Medium | Kinds typed as a discriminated union; new kinds through review by the combat owner |
| Astra, Fog, Gale and Starfall balance | Medium | Low-confidence labels; tune after the simulator includes Astra Kindrels (§16 v0.53) |
| Doubles complexity delays the core | Medium | C4 is separate and runs after the C1 API is stable; singles ships first |
| Throughput too low for the campaign simulator | Low–Medium | Mutable internal state, `clone()` only for search; benchmark in C6 |
