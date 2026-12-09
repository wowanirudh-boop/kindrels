# PILOT-OBTAIN: how a player gets the 32 pilot families

Track PILOT-OBTAIN, branch `claude/pilot-obtain`, based on `main` at 14c071f3. Investigation first, then only the fixes that hold under every option below. Placement and `obtain` are unchanged until the owner decides.

## 1. Facts

### 1.1 What the data says

All 32 pilot families (`CATALOG_EXTRA_FAMILIES`, `content/catalog/regions.ts:158`) were dumped from the registered content: 74 forms, indexes 801–874.

- **32 roots** have `obtain: ['wild']`.
- **42 evolved forms** have `obtain: ['evolution']`.
- **None** is legendary.
- **None** of the 74 appears in any habitat slot. Habitats were collected as `worldData()` does (`src/game/ui/screens/map/regions.ts:76-88` → `allHabitats()` in `src/game/campaign/regions.ts:416`), which includes the EVO rare-evolved layer. That layer is built from each region's catalog (`src/game/campaign/regions.ts:296-305`, `evolvedCatalog(catalog)`), so it can never add a pilot form.

The `obtain` values come from the generator, not from hand edits. `tools/family-data/build.ts:718-724` gives every non-legendary stage-1 form `['wild']`, pilot or not. Hand-editing a pilot `data.ts` would therefore be undone by the next `npm run family:data`. Any data fix must go in the generator (or `tools/family-data/overrides.ts`).

Pilot finals already meet the v0.77 band: `validateStatTotals(CONTENT)` runs over every form, pilots included, in `tests/sim/families/data.test.ts:25` and passes. Every pilot root evolves, so none of them is among the "never-evolving finals" that `tests/sim/campaign/never-evolve-early.test.ts` restricts.

### 1.2 Every acquisition path, checked

| Path | Pilot forms involved | Player-reachable in a new game? | Evidence |
|---|---|---|---|
| Wild habitats (8 region packs + EVO layer) | none | — | dump above; new pin test `tests/sim/catalog/obtain.test.ts` |
| Region first partners (v0.63) | none (24 production forms) | — | `content/regions/*/starters.ts` `choices`; `allRegionStarterForms()` `src/game/campaign/regions.ts:491` |
| `STARTER_FORMS` (old campus trio) | brimbub, dripseed, puffwick | **No.** `chooseStarter` accepts them (`src/game/slice/game.ts:546-551`), but only the region's own three are offered in play (`welcome.ts` → `starterPicker(g, () => offered)`, `src/game/slice/play.ts:836`). The trio is reachable through `&partner=` (test-hook builds only, `src/game/boot/title.ts:114,179-185`), through old saves that already hold the partner, and on the title art (`src/game/boot/titleArt.ts:106`). | `src/game/slice/game.ts:149-154` (comment: "stays only for old saves … test starts … title art") |
| Generated late saves (`&chapter`, `&endgame`, veteran start) | brimbub, dripseed, puffwick as the stand-in party | Test hooks only | `src/game/story/lateSave.ts:1-7,85-88`; `src/game/campaign/veteranStart.ts:1-6` ("TEST BUILDS ONLY") |
| Welcome practice fallback | nutgrub | **No** with current content. The fallback is used only when no common stage-1 habitat slot is fair. Every region has one: tidewater lampip, terrace fodderpip, starwell gnashnip, fjord lazepup, canopy mulchip, sky-shelf rungkin, iron-capital impkin, first-wilds wardnub. | `src/game/slice/welcome.ts:41,129-137` |
| Stand-in campus trainers (Wren, Pell) | nutgrub, puffwick, raggard (foes, seen only) | **No.** Active only while Tidewater has no trainers, and it now has them. | `src/game/slice/world.ts:99,107,122,135` |
| Rival teams | forms of kiteray, glacinip, forgling families (**seen only**) | **Yes, seen.** A battle records each foe's form in the party's `formsMet` (`src/engine/progression/pipeline/applyBattle.ts:180`), and the Catalog's "seen" set is built from that. | `content/story/rivalTeams.ts:91,93,296` |
| Loan Ladder (Horizon Spire) | blarehorn, platefist (loaned, never kept) | Used, not owned | `content/endgame/rentals.ts:1-14,36,47` |
| Grandmaster trials | glaciwyrm (lent), forgewyrm (foe) | Used or seen, not owned | `content/endgame/trials.ts:1-10,44,80,138` |
| Gifts, excavation, legendary encounters, static encounters | none | — | no pilot id in `content/items/*`, `content/story/*` (except rivals), `content/endgame/*` (except the above) |
| Trading | none | Trading is not an acquisition path; evolutions have no trade gates (`src/contracts/form.ts:40`) | — |
| Evolution | all 42 evolved pilot forms | Only from a pilot root the player already has, which a new game never gives | evolution edges in the dump |

Stale but harmless: the travel desk's "★ suits <partner>" hint is still keyed to the old trio (`content/hub/world/scripts.ts:79-89`, `src/game/campaign/desk.ts:104,149`). It shows only for old-save partners. This is out of scope here.

**The 7 legacy obtainable forms** are brimbub → brimboil, dripseed → stiltsprout → mangrovern and puffwick → beaconbill: the `STARTER_FORMS` trio and the forms they evolve into. They are reachable only through an old save's campus partner or test hooks, which matches the integrator's GAP-CATALOG ruling (1).

**Net:** in a new game, a player can obtain none of the 74 pilot forms. They can see forms of three families, through rivals, plus the trial foe forgewyrm.

### 1.3 Who reads `FormDef.obtain`

Runtime game code never reads `obtain` for content forms. `src/game/slice/catalog.ts:116` and `src/game/ui/screens/catalog/source.ts:162` only *write* it, for synthetic stand-ins and fixtures. The readers are:

| Reader | What it does with `obtain` | Effect of changing the 32 roots' `obtain` |
|---|---|---|
| `tools/family-data/build.ts:718-724` | Writes it | The change must go here or into overrides, or a regeneration reverts it |
| `tools/catalog-report/main.ts:35-46` (`PLACED_OBTAIN_METHODS`) | Counts gift, excavation, starter or legendary as placed in every region whose catalog lists the form | None: pilot forms are in no catalog |
| `tests/sim/regions/*/wild.test.ts` (e.g. canopy:53-66, first-wilds:50-71, fjord:34-65, iron-capital:47-116) | Spawn only catalog forms whose `obtain` says wild; every wild catalog form spawns | None: they iterate catalog forms only, so they never saw the gap |
| `tests/sim/evolution/wildEvolved.test.ts:213-225` | Every non-stage-1, non-legendary form's `obtain` is exactly `['evolution']`, or `['evolution','wild']` if spawned | Constrains evolved pilot forms only. Roots are unaffected. |
| `tests/sim/endgame/legendaries.test.ts:72` | Legendaries are `['legendary']` | None |
| `validateObtainability` (`src/engine/progression/validators/obtainability.ts:56-99`) | Works on sources, not `obtain`, and only checks catalog forms | None |

No catalog or completion counter, national view, no-grind test or never-evolve test reads `obtain`. So `obtain` is documentation-grade data. That is how the gap survived: nothing checked `obtain: wild` against the habitats for forms outside the catalogs.

### 1.4 Completion targets: two real bugs (fixed)

Both are in `src/game/ui/screens/catalog/model.ts`:

1. **The national total counted forms that were seen but cannot be caught.** `overallTally` summed over `nationalForms`, which adds every seen form outside the catalogs. Example: a player who battles the rival's glacinip-line Kindrel sees "National catalog · x/801 caught". The 801st form cannot be obtained, so the total could never be completed. `tests/sim/catalog/screen.test.ts` pinned this as `toBe(801)`.
2. **Every region's "families x/N" counted the pilot families homed there.** `regionTally` counted every non-legendary family whose `homeRegion` is the region. The pilot families have home regions, so the totals were tidewater 44, terrace 44, starwell 45, fjord 45, canopy 45, sky-shelf 43, iron-capital 42 and first-wilds 44. In each region 2–5 of those families cannot be caught, and the region's own "forms x/200" already leaves their forms out. The reachable maximum is 40 in every region.

The player card's "Caught · Seen" (`src/game/slice/menu.ts:506,526`) is a plain count with no target, so it is not affected.

## 2. Fixes made (hold under every option)

**`model.ts`, new helper `catalogedForms(db)`:** returns the forms some regional catalog lists, or null when there are none.

**`overallTally`:** counts the catalog forms plus outside forms the player has *caught*. A form that was only seen stays listed in the national view (integrator ruling 3 is unchanged) but adds nothing to the total. A caught outside form, such as an old save's campus partner, sits in both the numerator and the denominator, so it can never block completion. The existing e2e campus test (`tests/e2e/screens/catalog-regional.spec.ts:77-86`: `partner=puffwick` → `8\d\d`, caught ≥ 1) still holds.

**`regionTally`:** when catalogs exist, it leaves out families none of them lists. Each region now reads x/40. Content without catalogs (fixtures, the T26 fallback) behaves as before.

**Tests** (stricter, not looser):
- `tests/sim/catalog/screen.test.ts`: the 801 pin becomes 800 (seen-only outside form: listed, not counted). New tests:
  - seeing all 74 outside forms keeps the total at 800 and each region at 200;
  - a caught outside form counts (801/801 reachable);
  - region family totals equal the home families the catalogs list;
  - catching every pilot form adds nothing to any region.
- `tests/sim/catalog/obtain.test.ts` (new):
  - every form whose `obtain` says wild spawns in some habitat, except an exact pinned list of the 32 pilot roots. The list may only shrink: a new unplaced wild form fails the test.
  - the pinned list equals the extra families' roots;
  - no outside form is in a habitat or a region's first partners.

The minor decision is recorded in `planning/decisions/pilot-obtain.md`. `obtain`, habitats and the GDD are untouched.

## 3. Options for the owner

The GDD binds this (§4, v0.50, approved): "Target 800 distinct obtainable creature forms". Any option that makes pilot forms obtainable in a new game raises the obtainable total above 800. That is a major decision, which only the owner can make.

### (a) Keep them unobtainable and make the data honest. **Recommended.**

**What:**
- Give the outside families' roots an `obtain` that matches reality, made in the generator so a rerun keeps it. Two ways:
  - an empty list, which needs the contract to allow `[]`; or
  - a new method such as `'legacy'`, which changes `OBTAIN_METHODS` (an additive contract change).
- Then drop the pinned exception list in `obtain.test.ts`, so the rule becomes absolute: `obtain` says wild ⇔ it spawns.

**Already done under this option:** the counters exclude them (§2).

**Cost:** one generator rule, one contract value and regenerating 32 data files. No balance, habitat, trainer or test-baseline impact.

**Trade-offs:**
- 74 designed forms sit unused, except on rival teams, the Loan Ladder and trials, where players meet them but can never own them.
- A player can see a Glacinip on a rival's team and find no way to catch it. The Catalog lists it as seen, with no habitat. This is a small, honest frustration; a catalog line such as "not found in the wild" could address it.

### (b) Make them catchable as extra families outside the 800

**What:** rare slots, at most 5% of a habitat's weight like the v0.78 rule, for each root in its home region's habitats of a climate its brief names. Place them past the first hall, as the EVO layer does. That would be 32 roots, 2–5 per region.

**Impacts:**
- **GDD §4 target:** 800 → 874 obtainable forms (or 832 roots and evolutions reachable). This is a major owner decision. Alternatively the owner amends §4 so that "extras" do not count.
- **Catalog membership rules:**
  - `tests/sim/catalog/regional.test.ts:77` ("every habitat spawn is in its region's catalog") fails, and so do the per-region wild tests ("spawn only catalog forms").
  - Fixing them means either an "outside" exemption, which relaxes a membership rule and so needs owner or integrator approval, or adding the forms to the regional catalogs, which breaks the 200/60/140 and 800/480/320/1,120 counts (`FULL_CATALOG_RULES`).
  - A caught pilot form would not appear in its region's catalog view (`regionForms`), which players will find odd.
- **Region caps and repetition:** trainer rosters come from the catalogs (`catalogRosterFamilies`, `src/game/campaign/regions.ts:283-285`). The repetition baseline and family-cap tests (`tests/sim/trainers/repetition.test.ts:25`, `tests/sim/regions/tidewater/difficulty.test.ts:183`, `tests/sim/regions/fjord/difficulty.test.ts:143`) therefore do not move unless rosters start drawing pilots. The rival teams already field three pilot families.
- **Habitat checks:** per-habitat diversity checks (e.g. canopy "at least four forms and no repeated form", `tests/sim/regions/canopy/wild.test.ts:102`) gain entries. That is low risk.
- **The v0.77 500–549 band:** already met by the pilot finals. No change.
- **Never-evolve-early:** not affected, since every pilot root evolves. If an EVO-style evolved pilot spawn were ever added, `wildEvolved.test.ts:213-225` and the early-leg rule would apply.
- **Practice encounter:** picks common slots only (`welcome.ts:120`), so rare slots leave it unchanged.
- **Quality:** pilot A learnsets were made for the slice tests (`tools/family-data/build.ts:556-560`) and predate the production pipeline. A review pass is likely needed before they become catchable.

**Cost:** high. A rule change, a GDD change, a placement in 8 regions, a quality pass and test updates in at least 10 files.

### (c) Retire them from a new game's world, keeping the data for old saves

**What:** keep the 74 forms registered, so old saves and the legacy partner load. Replace the pilot families on the three rival teams (`content/story/rivalTeams.ts:91,93,296` and win conditions at 128, 314, 323) and in the Loan Ladder and trials (`rentals.ts:36,47`; `trials.ts:44,80,138`) with production families of matching types, so a new game never shows a form it cannot give.

**Effect:** combined with (a), this closes the "seen but never obtainable" frustration entirely.

**Trade-offs:**
- It touches story content and the balance of three rival battles and four endgame scenarios. Rival win conditions and T25c balance would need rechecking.
- The integrator's ruling (3) ("pilot families on rival teams appear in the national view") becomes moot.

A heavier variant deletes the families and migrates old saves. That reverses the 2026-12-07 keep and is not recommended.

### Recommendation

**(a) now, with (c) as an optional follow-up.**

- **Confidence high** that (a) is correct and safe. It changes no player-facing rule, keeps the GDD's 800, and turns the pinned exception into an absolute rule.
- **Confidence medium** that (c) is worth its cost. It is the only option that removes the player-visible "seen, never catchable" case, but it touches rival balance.
- (b) is not recommended unless the owner wants more than 800 obtainable forms. It conflicts with the approved §4 target and needs a membership-rule exemption.

**Assumption:** the owner wants §4's 800 to stay the obtainable total.

**Owner question for the integrator:** should a caught outside form (an old save's campus partner) count in the national total? The fix in §2 counts it, so the total can reach 801/801 for such a save. The alternative is a fixed 800 that ignores it, which would show "0/800" while the player owns one.
