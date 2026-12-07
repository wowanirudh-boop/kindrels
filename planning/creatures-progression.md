# Creatures and progression — planning draft

Area: creatures-progression. Status: draft for review. Confidence labels: **high** = follows directly from binding text; **medium** = reasoned design, needs the campaign simulator; **low** = placeholder tuning.

## 1. Scope

This area covers what a Kindrel *is* and how it grows:

- the Form and Family data model, region catalog membership and the validators that enforce the §4 v0.50 counts;
- the stat schema, the level 1–1000 stat curve, the XP curve and XP rewards, and the region level bands;
- EP, evolution conditions, branching and the evolution transaction;
- type Expertise accrual, storage and the bonus function;
- Talent trees, allocation and limits;
- Techniques (learned moves), level learnsets, move acquisition and compatibility, mastery and variants, and Combos (unlock rules and data);
- the capture record, the lifetime history and the save representation of one Kindrel;
- the post-battle and exploration progression pipeline: turning battle and world events into XP, EP, Expertise, mastery and history.

It leaves to other areas:

- **combat**: move mechanics and the move catalog (`MoveDef`), damage, stamina rules, the implementations of Talent effects and Combo resolution, and the battle event stream.
- **trainers-competition**: NPC rosters and their initial-Expertise tiers, championship stage locks, AI.
- **world-regions**: maps, Habitats, wild tables, exploration events, items placed in the world, and `resolveLevel`.
- **creature-design**: family briefs, names, art and the style guide. This area supplies the numbers (stats, learnsets, EP thresholds, talent paths) that sit next to each brief.
- **ui-ux**: all screens; it reads this area's selectors.
- **story**: gift and starter events, and the university setting.
- **architecture-tooling**: the registry, the save store, migrations framework, seeded RNG and CI.

## 2. Binding inputs

- R04 / §11 v0.51: no individual-value or effort-value stats. Expertise is type-only, up to +30% against an opponent, on attack and defence stats only (§11 v0.16). Dual-type opponents use the arithmetic mean (§11 v0.15). Individual, active-combat only, level-relative, losses can teach, tapering, permanent (§11 v0.14). Retained through evolution (v0.17). Zero on capture (v0.19). NPCs use the same caps (v0.20).
- §4 v0.50: 800 distinct forms, evolutionary stages counted separately. Each of 8 regions has a catalog of 200 forms (60 exclusive, 140 shared). Globally 480 exclusive and 320 shared, with 1,120 shared entries (3.5 regions per shared form on average). Forms may be obtainable by evolution only.
- §8: five separate creature dimensions; no duplicated damage multipliers.
- §9 v0.11: the level cap is 1000, and raw gains per level diminish. §9 v0.12: XP is level-relative; active participants get full XP, the rest of the party a smaller share, stored Kindrels none; no repetition penalty for meaningful fights; no reward for pointless switch-ins. §9 v0.51: level 1000 may be rarely or never reached.
- §10 v0.5 / v0.51: bands are fixed on first entry from the number of completed regions, and computed by formula. NPC evolution stage follows story position. **Level-learned movesets must reach every band (assigned to the assistant).**
- §12 v0.21–v0.27, v0.51: EP comes only from meaningful battles and active exploration; no time, storage, trade or friendship sources. Thresholds are per form. Conditions include catalysts and others. Captured Kindrels start at 0 EP. The threshold is deducted on evolution and the surplus carries over. Evolution is voluntary, with a notification. Branching is permanent. Evolution raises total base stats, though individual stats may fall. Learned moves are kept, and incompatible ones are kept but unusable.
- §13 v0.28: one Talent point per level; several paths; hybrid builds; even at level 1000 not everything can be active; respec outside battle, subject to championship locks; evolution keeps points and adds nodes; reusable archetype trees with species-specific nodes.
- §14 v0.29, v0.30, v0.32: hybrid acquisition (level-up plus external sources). A permanent library with a limited equipped set. Compatibility by species, type, anatomy, stage, level and talents. Per-move permanent mastery, with non-stacking variants and negligible gains against much weaker foes.
- §15 v0.33: Combos unlock progressively (predefined basic, custom two-move, conditional/reactive, signature). They need mastery of the component moves only, and final evolution plus talents for the top tier. They are player-named, permanent and equipped in limited slots.
- §16 v0.31: stamina replaces per-move uses. §16 v0.53: the 19 types.
- §3 (approved 2026-12-06): region of capture is recorded permanently per individual, and hall eligibility depends on it. §22 v0.40: capture factors. §23 v0.46: permanent lifetime history; not a friendship stat, and it does not affect evolution. §5 v0.10: rosters, moves and talents are locked within endurance stages.
- R05: no trade or friendship evolution.

## 3. Design

### 3.1 Forms, Families and catalogs

```ts
type FormId = string;            // slug, e.g. 'reedling'
type FamilyId = string;
interface FormDef {
  id: FormId; index: number;     // 1..800, field-index order
  family: FamilyId; stage: 1 | 2 | 3; final: boolean;
  name: string; types: [TypeId] | [TypeId, TypeId];
  base: BaseStats; staminaBase: number;       // 80..120, not level-scaled
  anatomy: AnatomyTag[]; sizeClass: 'tiny'|'small'|'medium'|'large'|'huge';
  captureResistance: number;     // 1..100, higher = harder (§22 v0.40 "natural resistance")
  xpYield: number;               // 0.8 stage-1, 1.0 middle, 1.25 final, 1.5 legendary
  talentPaths: [ArchetypeId, ArchetypeId, ArchetypeId]; talentExtras: TalentNodeDef[];
  learnset: LearnEntry[];        // see 3.7
  teachable: MoveTag[];          // external-source compatibility (manuals, tutors)
  evolutions: EvolutionEdge[];   // empty if final
  regions: RegionId[];           // catalog membership: the single source
  obtain: ('wild'|'evolution'|'gift'|'starter'|'excavation'|'legendary')[];
  legendary?: boolean;
}
interface FamilyDef { id: FamilyId; root: FormId; forms: FormId[]; homeRegion: RegionId; branching: boolean; brief: string /* creature-design brief path */ }
```

- Each family is one data file, `src/data/families/<family>.ts`, auto-registered by glob, as in the MVP.
- `regionCatalog(r)` is derived: all forms whose `regions` include `r`.
- **Catalog validator** (a CI test, hard fail once content is complete; a report until then). It checks:
  - each region has 200 forms;
  - exactly 60 forms per region have `regions.length === 1`;
  - the global totals are 800 forms, 480 exclusive and 320 shared, with shared entries summing to 1,120 and no shared form in fewer than 2 regions;
  - every catalog form is obtainable *in that region*: it is in that region's wild tables, gifts or excavation tables, or it is an evolution of an obtainable form whose edge conditions can be met there (for example, the catalyst is sold or found in that region).
- **Family mix** (illustrative, set by creature-design): about 120 three-stage families (360 forms), 150 two-stage (300), 60 single-stage (60) and about 20 branching families (about 80 forms), which is about 350 families.
- **Base stat totals per stage**, as a validator band (confidence medium). Stat totals exclude stamina.

  | Form kind | Total range |
  | --- | --- |
  | 3-stage line | 280–340, then 400–460, then 500–560 |
  | 2-stage line | 320–380, then 480–540 |
  | Single stage | 450–540 |
  | Legendary | 580–680 |

  - Each stat is 20–180 (legendary: up to 200).
  - The validator requires the child's total ≥ the parent's total + 60 (v0.26). Individual stats may fall.

### 3.2 Stat schema and the level curve

- **Stats:** `hp, atk, def, spa, spd, spe`, plus `staminaBase`. There is no per-individual variation of any kind (R04). Two Kindrels of the same form and level have identical raw stats; individuality comes from Expertise, Talents, Techniques and history.
- **Effective level** (the diminishing curve): `E(L) = 400·L / (400 + L)`.
  - Non-HP stat = `floor(B·E/50) + 5`.
  - HP = `floor(B·E/50 + E) + 10`.
- **Combat contract:** any level term in the damage formula uses `E(L)`, not `L`, so that damage does not grow linearly while stats flatten.
- Worked values for base 100 (and base 80 for comparison):

| Level | E(L) | Stat (base 100) | HP (base 100) | Stat (base 80) |
|---|---|---|---|---|
| 1 | 1.00 | 6 | 12 | 6 |
| 50 | 44.4 | 93 | 143 | 76 |
| 200 | 133.3 | 271 | 410 | 218 |
| 500 | 222.2 | 449 | 676 | 360 |
| 1000 | 285.7 | 576 | 867 | 462 |

- At level 1000 a Kindrel has 2.1× the stats of level 200 and 1.29× those of level 500. The marginal gain per level falls from 1.0 E per level at level 1 to 0.08 at level 1000. This meets "diminishing" (v0.11).
- Within one late band (levels 310 to 390) stats differ by only 13%, so tactics and Expertise matter more than levels. Confidence: medium. `K = 400` is one constant, tuned by the simulator.

### 3.3 XP

- **Need per level:** `need(L) = 3·(20 + 2L)·max(1, L/400)`.
  - `baseXP(L) = 20 + 2L` is the reward for one average equal-level wild win.
  - So below level 400, **one level takes 3 average equal-level wins**. Above 400 it slows linearly.
- **Reward to recipient k:** `round(baseXP(L_k) × yield(foe) × trainer × M(r) × share)`.
  - `r = L_foe / L_k`.
  - `M(r) = min(2.5, r^2.4)` (the §9 example, adopted).
  - `trainer = 1.5` for a foe owned by a Trainer.
  - `share = 1.0` for an active participant, 0.3 for the other party members, 0 for storage.
  - The reward is scaled to the *recipient's* level, so pace is level-independent and M alone expresses "relative".
- **Participant:** the Kindrel was on the field for a turn in which it acted, *and* it dealt or received damage or applied an effect. Switching in and out at once earns only the bench share (v0.12).
- Defeating a foe and capturing it both award XP. Fleeing awards none. There is no repetition penalty: M already makes trivial foes worthless.
- Worked numbers:

| Level | need(L) to next | Total XP to reach L | Example reward |
|---|---|---|---|
| 1 | 66 | 0 | lvl-1 wild foe: 22 |
| 50 | 360 | 10,290 | lvl-40 foe (r=0.8, M=0.585): 70; lvl-75 foe (M capped 2.5): 300 |
| 200 | 1,260 | 131,340 | lvl-160 foe: 246 |
| 500 | 3,825 | ≈813,800 | lvl-390 foe (M=0.551): 562, ≈6.8 wins/level |
| 1000 | — (cap) | ≈5,239,400 | at 999 vs lvl-390 foe (M=0.105): 211; the last level needs ≈72 wins |

- Against level-390 foes (the top of band 8), reaching 500 from 390 takes about 510 wins, and reaching 1000 takes about 16,000. Level 1000 is effectively unreachable without endgame content above level 400. This is what §9 v0.51 accepts.
- **Pacing check** (medium): region 1 (levels 1–40) needs about 120 average-win equivalents per Kindrel. A party rotating through about 150 wild and 50 trainer battles supplies roughly that.

### 3.4 Region bands

- Bands are owned here; `regionBand(completed)` follows §10 (illustrative, adopted unchanged):

  | Regions completed | Band |
  | --- | --- |
  | 0 | 1–40 |
  | 1 | 30–75 |
  | 2 | 65–115 |
  | 3 | 100–160 |
  | 4 | 145–210 |
  | 5 | 195–265 |
  | 6 | 250–325 |
  | 7 | 310–390 |

- world-regions stores the band at first entry and applies `resolveLevel`.

### 3.5 EP and evolution

- **Battle EP**, active participants only: `base(kind) × f(r) × (lost ? 0.5 : 1)`.
  - `base` is 2 for wild, 4 for a Trainer battle, and 10 for hall, championship, rival or story-boss battles.
  - `r` is the strongest foe's level divided by the Kindrel's own level. `f(r) = 0` if r < 0.6, else `min(1.5, r)`.
  - A loss counts only if the Kindrel was a participant (as defined in 3.3).
- **Exploration EP**, to every party Kindrel (not storage), from world-regions events:
  - 1 per 300 steps walked, up to 10 per Area per region visit, so walking back and forth earns nothing more;
  - 4 for a first Area visit;
  - 12 for a hidden Habitat;
  - 2 for the first dig at a dig spot;
  - 1 per newly seen form.
  - Time never counts (v0.51).
- **Thresholds per edge:** typical stage 1→2 is 100 EP (range 60–160); stage 2→3 is 250 (range 180–400).
- **Starter pacing** (medium): in region 1 about 90 active wild wins (180) + 25 Trainer battles (100) + exploration (60) ≈ 340 EP. The starter reaches stage 2 mid-region and is near stage 3 by the end of the second region.

```ts
interface EvolutionEdge { to: FormId; ep: number; conditions: EvoCondition[] }   // all must hold
type EvoCondition =
  | { kind: 'catalyst'; item: CatalystId }                 // consumed on evolution
  | { kind: 'habitat'; habitat?: HabitatId; biome?: string; underground?: boolean }
  | { kind: 'weather'; weather: string }
  | { kind: 'technique'; move: MoveId; minMastery: 0|1|2|3|4|5 }
  | { kind: 'talent'; node: TalentNodeId }
  | { kind: 'expertise'; type: TypeId; minPct: number }
  | { kind: 'stat-lean'; higher: StatKey; lower: StatKey }; // e.g. branch by build
```

- **Excluded condition kinds:** trade, friendship, time spent, and lifetime-record counters (§23 v0.46 forbids records from gating evolution).
- `eligibleEdges(k, ctx)` returns the edges whose EP and conditions hold; the UI notifies when the list changes from empty to non-empty.
- **Branching:** the player picks one edge; the choice is permanent.
- **`evolve(k, edge)` transaction:**
  1. set `form = edge.to`;
  2. `ep -= edge.ep`, keeping the surplus;
  3. consume the catalyst;
  4. keep the HP ratio;
  5. keep Expertise;
  6. keep the library, flagging moves the new anatomy cannot use;
  7. refund talent nodes not in the new form's tree;
  8. add newly eligible learnset moves to `readyToLearn` (3.7);
  9. append a history milestone.

### 3.6 Expertise

- **Storage:** `expertise: Partial<Record<TypeId, number>>`, in points from 0 to 100, rounded to 0.1. The value against one type is `0.30 × p/100`.
- **Bonus** against a foe: the mean of the values of the foe's distinct types (0 to 0.30).
  - It multiplies `atk, def, spa, spd` for that attacker–defender pair only.
  - In doubles it is computed per pair.
- **Accrual:** once per battle per opposing individual, when A damaged B *and* B damaged A (the MVP pair rule, which proved workable). For each of B's types:
  - `Δp = 4 × g(r) × (1 − 0.6·p/100) × (A fainted to B's side and lost ? 0.5 : 1) × (first time A meets B's form ? 2 : 1)`;
  - `g(r) = 0` for r < 0.5, `(r − 0.5)/0.5` for r from 0.5 to 1, and `min(2, 1 + 2(r − 1))` above 1.
- The MVP used absolute level differences. The full game must use ratios, because a 10-level gap is meaningless at level 300.
- **Worked example:**
  - From 0 points, one equal-level pair gives 4 points (1.2%).
  - After 20 pairs p ≈ 63.5 (19.1%). After 38 pairs p ≈ 99.7 (29.9%, at the cap).
  - A Kindrel with Fire 60 (18%) and Air 20 (6%) gets +12% attack and defence against a Fire/Air foe.
- **Capture** sets everything to 0. **Evolution** keeps it. **NPCs:** `npcExpertise(tier, completedRegions, types)` fills points under the same cap. trainers-competition owns the tier table; rivals accrue through the same `applyBattle` path.

### 3.7 Techniques, learnsets, acquisition

- **Technique** = one entry in a Kindrel's permanent library: `{ move, mastery, variant? }`.
- **Equipped loadout:** 6 standard slots + 2 combo slots. This is provisional; see Q1. Equip changes happen only outside battle and are refused while a championship stage lock is set.
- **Compatibility** (`canUse(form, move)`): the move's `requires` anatomy tags are a subset of `form.anatomy`, and any `minStage` and talent prerequisite hold. Incompatible moves stay in the library, greyed out.
- **Sources:**
  - level-up (learnset);
  - manuals (reusable key items, so a move can be taught to every compatible Kindrel);
  - tutors and academies;
  - exploration finds;
  - championship rewards.
- A taught move must match `teachable` tags and the level gate of its tier.
- **Evolution unlocks:** learnset moves of the new form at levels already passed go to `readyToLearn`. The player learns them with one action outside battle, so evolution never teaches automatically (v0.27).
- **Level learnsets reaching every band** (the v0.51 assignment). Every form has a learnset on the shared 32-slot schedule `LEARN_LEVELS`:

  `1,1,1,5,9,13,18,23,29,35,42,50,58,67,77,88,100,113,127,142,158,175,193,212,232,253,275,298,322,347,373,400`

  - The gaps grow by about 1 per slot (4 → 27).
  - Number of slots in each band:

    | Band | Levels | Slots |
    | --- | --- | --- |
    | 1 | 1–40 | 10 |
    | 2 | 30–75 | 5 |
    | 3 | 65–115 | 5 |
    | 4 | 100–160 | 5 |
    | 5 | 145–210 | 3 |
    | 6 | 195–265 | 3 |
    | 7 | 250–325 | 4 |
    | 8 | 310–390 | 3 |

  - Invariant (tested): every form learns ≥2 moves inside every band, and ≥1 move ≥ tier IV by level 180.
  - **Move tier by level:**

    | Tier | From level |
    | --- | --- |
    | I | 1 |
    | II | 15 |
    | III | 45 |
    | IV | 100 |
    | V | 180 |
    | VI | 280 |

    A slot's move tier must be ≤ tier(level) and ≥ tier(level) − 1.
  - Every form, including unevolved ones, gets a full learnset, so a high-level stage-1 Kindrel stays viable (v0.26 spirit).
  - Above level 400 there are no new level moves; endgame moves come from external sources.
- **Authoring:** a family file lists an ordered `movePlan` per form. `tools/learnset-gen.ts` lays the plan onto `LEARN_LEVELS`, and hand overrides are allowed. A test enforces the invariants. This keeps about 25,000 learnset entries practical.
- **NPC movesets:** `levelMoveset(form, level, aiTier)` picks 6 moves from the learnset at or below `level`. It maximises type coverage and the best power per stamina cost; higher tiers also add one external-source move from a per-form `npcExtras` list.
- **Mastery:** points per meaningful use = `min(1.5, r)` if r ≥ 0.75, else `r^4` (negligible).
  - Rank thresholds (cumulative): 8 / 20 / 36 / 56 / 80 points for ranks 1–5, so about 80 uses reach rank 5, not hundreds.
  - Training facilities grant up to rank 2 without battle use.
  - Rank effects follow the move's `masteryTrack` (combat applies them).
  - Rank 3 unlocks the choice of one variant; rank 5 improves the chosen variant. Variants never stack, and the choice can be changed outside battle.

### 3.8 Combos

| Tier | Unlock | Notes |
|---|---|---|
| 1 Basic | both components known at mastery ≥1, recipe in the predefined catalog | about 60 recipes, data |
| 2 Custom | both components mastery ≥3, compatible `comboRole` pair, created at a facility | the player names it |
| 3 Conditional/reactive | both ≥4 + talent node `combo.reactive` from any path | trigger stored on the combo |
| 4 Signature | final form + both rank 5 + a capstone talent with `combo.signature` | one per Kindrel at a time |

- Compatible role pairs (from §15): prep+attack, defence+counter, debuff+attack, defence+heal, control+attack, element+element, attack+attack.
- Combos are stored in the library with their own mastery and survive evolution if both components stay usable.
- Suggested defaults for combat:
  - stamina cost = 0.8 × (cost A + cost B);
  - component power × 0.75;
  - one turn of recovery.

  Combat owns the final rules.

### 3.9 Talents

- **Points:** points = level. A captured Kindrel gets its level's points unallocated, and the UI offers an "auto-allocate along path X" button. NPCs are auto-allocated.
- **Trees:** about 24 shared archetype trees (for example Bruiser, Bulwark, Tempo, Hexer, Medic, Skirmisher, Elementalist). A form takes 3 of them plus 2–4 family nodes.
- **Path structure:**

  | Tier | Nodes | Cost each | Points spent in the path to unlock |
  | --- | --- | --- | --- |
  | 1 | 3 | 5 | 0 |
  | 2 | 3 | 15 | 10 |
  | 3 | 2 | 30 | 40 |
  | 4 | 2 | 60 | 100 |
  | 5 (capstone) | 1 | 100 | 200 |

  - A full path costs 340.
- **Limits** (always enforced):
  - at most 1 capstone owned in total;
  - at most 2 tier-4 nodes;
  - exclusive groups inside paths.
- With these limits the maximum useful spend is about 580–650. At level 1000 most of the tree stays unowned, which meets v0.28. Above about level 650, further points add nothing.
- **Pacing:**
  - At level 40, one tier-2 node plus a second path's tier 1.
  - At about level 340 (band 8), the first capstone.
- **Respec:** free and instant outside battle; refused under a championship lock.
- **Branching evolution:** nodes absent from the new tree are refunded.
- **Node data:** `{ id, tier, cost, effect: TalentEffect, minStage?, exclusive? }`. The effect implementations belong to combat.

### 3.10 Capture record and lifetime history

```ts
interface CaptureRecord {
  method: 'beam'|'starter'|'gift'|'excavation'|'legendary';
  region: RegionId; area: AreaId; habitat?: HabitatId;   // region is permanent (§3)
  gameDay: number; realTime: number;                      // ms epoch
  level: number; form: FormId; orb?: ItemId; trainerClass?: TrainerClassId;
  originalTrainer: TrainerId;
}
interface History {
  battles: Record<BattleKind, { fought: number; won: number; lost: number }>;
  kosDealt: number; kosTaken: number;
  regionsVisited: RegionId[];            // regions where it was in the party
  championships: { region: RegionId | 'world'; gameDay: number }[];
  evolutions: { from: FormId; to: FormId; level: number; region: RegionId; gameDay: number }[];
  formsMet: string;                      // base64 bitset, 800 bits = 100 bytes
  combosCreated: { id: ComboId; gameDay: number }[];
  notable: NotableEntry[];               // capped at 64, oldest non-pinned dropped
}
```

- **Attribution:** a battle counts for every participant (the 3.3 rule). "Won" means its side won.
- **Notable entries:**
  - first hall win;
  - a KO of a foe with r ≥ 1.3;
  - KOs of a hall master, champion or rival lead;
  - the final KO in a championship;
  - rank 5 on a Technique;
  - signature combo creation.
- Mastered moves are derived from the library, not duplicated.
- History never feeds evolution or stats (v0.46).
- **Hall eligibility:** `isHallEligible(k, region) = k.capture.region === region`.
- **Starters:** the capture region is set when the player first enters an expedition region (see Q2).

### 3.11 Save representation

```ts
interface KindrelSave {
  v: 1; uid: string; form: FormId; nickname?: string;
  level: number; xpInLevel: number;          // robust to curve retuning
  ep: number; hp: number; status: string | null;
  expertise: Partial<Record<TypeId, number>>;
  talents: TalentNodeId[];                   // owned nodes; points derived from level
  library: { m: MoveId; p: number; v?: VariantId }[];   // p = mastery points
  ready: MoveId[];                           // readyToLearn
  combos: { id: ComboId; name: string; a: MoveId; b: MoveId; tier: 1|2|3|4; trigger?: string; p: number }[];
  loadout: { moves: (MoveId|null)[]; combos: (ComboId|null)[] };
  capture: CaptureRecord; history: History; heldItem?: ItemId;
}
```

- **Size:** about 1.5–3 KB of JSON per Kindrel; 1,500 stored Kindrels come to about 4 MB. Recommend IndexedDB (architecture-tooling).
- **Loading:** `migrateKindrel(raw)` upgrades by `v`. Unknown forms or moves are quarantined, not dropped.
- **Derived values are never stored:** stats, talent points, the Expertise bonus and mastery ranks.

## 4. Contracts

**Exported by this area** (`src/progression/api.ts`, pure TypeScript, no Phaser):

```ts
function getForm(id: FormId): FormDef; function getFamily(id: FamilyId): FamilyDef;
function regionCatalog(r: RegionId): ReadonlySet<FormId>;
function regionBand(completedRegions: number): { lo: number; hi: number };
function effectiveLevel(L: number): number;
function statsOf(k: KindrelSave): Stats;                 // raw, before battle stages
function expertiseBonus(k: KindrelSave, foeTypes: readonly TypeId[]): number; // 0..0.30
function usableTechniques(k: KindrelSave): MoveId[]; function masteryRank(p: number): 0|1|2|3|4|5;
function createKindrel(form: FormId, level: number, capture: CaptureRecord): KindrelSave;
function createNpcKindrel(spec: NpcKindrelSpec): KindrelSave; // moves, talents, expertise filled
function levelMoveset(form: FormId, level: number, aiTier: AiTier): MoveId[];
function applyBattle(party: KindrelSave[], summary: BattleSummary, ctx: ProgressCtx): ProgressReport;
function applyExploration(party: KindrelSave[], e: WorldEvent): ProgressReport;
function eligibleEdges(k: KindrelSave, ctx: EvoCtx): EvolutionEdge[];
function evolve(k: KindrelSave, edge: EvolutionEdge, inv: Inventory): EvolveResult;
function allocateTalent(k, node): Result; function respec(k, lock: StageLock | null): Result;
function equip(k, loadout, lock: StageLock | null): Result; function createCombo(k, a, b, name, trigger?): Result;
function isHallEligible(k: KindrelSave, r: RegionId): boolean;
function migrateKindrel(raw: unknown): KindrelSave;
```

- `ProgressReport` lists the level-ups, moves that became ready, new evolution eligibility, mastery ranks gained and notable entries. The UI turns it into messages.

**Needed from others:**

- **combat:**
  - `MoveDef`, carrying `tier`, `staminaCost`, `requires: AnatomyTag[]`, `tags: MoveTag[]`, `comboRole`, `masteryTrack` and `variants`;
  - `TalentEffect` and `ComboDef` resolution;
  - `BattleSummary`, per Kindrel uid: participated, turns acted, damage pairs `(attackerUid, defenderUid)`, KOs, fainted, moves used with target levels, and the outcome and `BattleKind`;
  - combat calls `statsOf` and `expertiseBonus`, and uses `effectiveLevel` in damage.
- **world-regions:** `WorldEvents` `step` / `discover` / `enterRegion`; wild, gift and excavation tables for the obtainability check; and `EvoCtx`: current Habitat, biome, underground flag and weather.
- **trainers-competition:** `NpcKindrelSpec { form, level, aiTier, expertiseTier, talentPath? }` and `StageLock`.
- **architecture-tooling:** `TypeId`, `RegionId`, `ItemId`, the glob registry, seeded RNG and the save store.
- **creature-design:** brief paths and `anatomy` / `sizeClass` per form.

## 5. Code ownership

```
src/progression/   api.ts stats.ts xp.ts bands.ts ep.ts evolution.ts expertise.ts
                   talents.ts techniques.ts learnsets.ts combos.ts history.ts capture.ts
                   kindrel.ts migrate.ts pipeline.ts (applyBattle / applyExploration)
src/data/schema/progression.ts           (FormDef, FamilyDef, KindrelSave, ...)
src/data/families/<family>.ts            (one file per family; content tracks)
src/data/talents/archetypes/<id>.ts      src/data/combos/basic.ts   src/data/catalysts.ts
tools/learnset-gen.ts  tools/catalog-report.ts
tests/progression/*.test.ts  tests/data/{catalog,learnsets,stats,evolution}.test.ts
tests/campaign/pacing.test.ts            (XP/EP/expertise pacing per band)
```

## 6. Build tracks

- **CP1: Schema and validators** (Opus). Owns: `schema/progression.ts`, `bands.ts`, `tests/data/*`, `catalog-report.ts`. Depends on: shared `TypeId`/`RegionId`. Acceptance:
  - the catalog validator passes on a 16-form fixture that scales the 200/60/140 rules down;
  - it rejects every malformed case: a wrong exclusive count, a shared form in only 1 region, an unobtainable form, a cycle in the evolution graph, child total < parent total + 60, a stat outside the band.
- **CP2: Stats, XP, bands** (Sonnet). Owns: `stats.ts`, `xp.ts`. Acceptance:
  - every number in the tables in 3.2 and 3.3 is reproduced exactly;
  - `need` is monotonic;
  - the total at level 1000 is about 5.24 M.
- **CP3: Expertise, EP, evolution** (Opus). Owns: `expertise.ts`, `ep.ts`, `evolution.ts`. Depends on: the `BattleSummary` contract (stubbed). Acceptance:
  - the 3.6 worked examples (4 pts; 63.5 after 20 pairs; ≤100 always);
  - dual-type mean;
  - zero on capture;
  - 120 EP vs a 100 threshold leaves 20;
  - postponement keeps accruing;
  - no edge is offered without EP;
  - the branch choice is permanent;
  - incompatible moves are flagged but kept.
- **CP4: Techniques, learnsets, combos** (Opus). Owns: `techniques.ts`, `learnsets.ts`, `combos.ts`, `learnset-gen.ts`, `combos/basic.ts`. Acceptance:
  - the band-coverage and tier invariants pass for all forms;
  - mastery rank 5 needs ≈80 equal-level uses, and r = 0.5 gives 0.06 per use;
  - the combo tier gates are enforced;
  - equip is refused under a lock.
- **CP5: Talents** (Opus for the trees, Sonnet for the engine). Owns: `talents.ts`, `archetypes/*`. Acceptance:
  - the tier gates and costs follow 3.9;
  - at level 1000, owning all nodes is impossible;
  - respec is refused under a lock;
  - branch refunds are exact.
- **CP6: Instance, save, history, pipeline** (Sonnet). Owns: `kindrel.ts`, `migrate.ts`, `history.ts`, `capture.ts`, `pipeline.ts`, `api.ts`. Acceptance:
  - a save round-trip is lossless;
  - `migrateKindrel` handles v0 fixtures;
  - a scripted battle summary yields the expected XP, EP, Expertise, mastery and history deltas;
  - a bench Kindrel gets 0.3 of the XP and 0 EP or Expertise;
  - hall eligibility follows the capture region.
- **CP7: Pacing simulation** (Opus). Owns: `tests/campaign/pacing.test.ts`. Depends on: CP2–CP6 and the combat sim. Acceptance:
  - a simulated party reaches each band's top within ±10% of the planned battle count;
  - the starter's first evolution falls within region 1.
- **CP8.n: Family content batches** (Sonnet, many parallel; after the 12-family pilot of §4 v0.54). Owns: `families/<batch members>.ts`. Acceptance: all validators pass for the batch.

## 7. Decisions (minor; for `planning/DECISIONS.md`)

1. **`E(L) = 400L/(400+L)`**: a smooth, single-constant diminishing curve; its shape is close to §9's power index.
2. **XP scaled to the recipient's level (3 equal wins per level below 400)**: pace becomes independent of level, and M carries the "relative" part alone.
3. **Bench share 0.3; participation needs an action plus damage or effect**: this meets v0.12 and blocks switch-in farming.
4. **Stamina is a per-form constant, not level-scaled**: §16 calls stamina a tactical resource, not a grindable stat.
5. **Expertise uses level ratios, 100 points, a taper of 0.6, and doubles on first meeting a form**: ratios work at level 300; the cap comes after about 38 fair pairs; the first-meeting bonus restores some of the novelty value that species Expertise used to add.
6. **Evolution conditions exclude history counters**: v0.46.
7. **Missed post-evolution moves go to `readyToLearn`**: this honours "not automatically taught" (v0.27) without punishing late evolution.
8. **Shared 32-slot learn schedule up to level 400**: it guarantees band coverage by construction.
9. **Mastery is about 80 uses to rank 5, and training can reach rank 2**: "not hundreds of casts" (v0.32).
10. **Talent points = level, also for captures**: the simplest rule, consistent with "one per level".
11. **Store `xpInLevel`, not total XP**: saves survive curve retuning.
12. **Region bands adopted unchanged from §10**: world-regions already builds on them.

## 8. Questions for the owner

- **Q1. Equipped move slots** (core battle rule; §14 calls 6+2 illustrative). The options:
  - (a) 6 standard + 2 combo;
  - (b) 4 + 1, as in the MVP;
  - (c) 5 + 2.

  **Recommend (a).** With stamina replacing per-move uses, more choice per turn is the main way build differences show. Doubles UI cost is moderate.
- **Q2. Starter hall eligibility** (changes an eligibility rule). The options:
  - (a) the starter counts as caught in the first region the player enters;
  - (b) the starter is never hall-eligible;
  - (c) the starter is eligible in every standard region.

  **Recommend (a).** It keeps the approved "local creatures only" rule intact while letting the starter play the first halls.
- **Q3. Talent saturation.** With the limits above, points beyond about level 650 buy nothing. The options:
  - (a) accept it, since level 1000 is rarely reached;
  - (b) add repeatable minor "attunement" nodes that buy small non-stat utilities;
  - (c) raise the limits with level.

  **Recommend (a)** for now, revisiting with endgame facilities.

## 9. Risks

- **Content volume** (high likelihood). About 800 forms × 32 learnset slots, plus talents. Mitigation: the plan-to-schedule generator, shared archetypes, strict validators and batch tracks.
- **Stat curve too flat late** (medium). Level matters little within bands 6–8, and old Kindrels may dominate. Mitigation: `K` is one constant; the pacing simulation; local hall eligibility.
- **Expertise snowball** (medium; §11 RISK, 1.69× exchange at the cap). Mitigation: the taper, ratio gating, and NPC Expertise under the same rules; simulate hall fights at +0%, +15% and +30%.
- **EP pacing off** (medium). Mitigation: thresholds are per edge in data; CP7 checks the first evolution inside region 1.
- **Catalog constraints conflict with ecology** (medium). Mitigation: `catalog-report` runs from the first batch onward; evolution-only membership gives slack.
- **Save size** (low–medium). Mitigation: IndexedDB, a bitset for forms met, and derived fields kept out of the save.
- **Combat contract drift** (medium). `MoveDef` fields and `BattleSummary` must land early. Mitigation: freeze both in the first integration pull request, with stub fixtures.
