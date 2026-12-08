# Questions for the owner

Major decisions only. Each has options and a recommendation; tracks that wait on an answer are marked **Gate** in `TRACKS.md`. Minor questions were resolved by the assistant and are logged in `DECISIONS.md`.

## Owner answers, 2026-12-07 (asked one at a time)

These answers override `design/GDD.md` wherever they differ (notably GDD v0.33's "reduced component effectiveness" for combos).

- **M1a Equipped moves:** 4 moves + 2 combo slots. Learned moves stay in the permanent library, so an unequipped move can always be re-equipped ("relearned") outside battle.
- **M1b Combos:** a combo is one action in which both moves resolve at **full power** and the stamina cost is the **sum** of both. It takes the same number of turns as its moves (no windup). Properties carry over to the whole combo: the combo uses the higher priority of its two moves (a quick move makes the big hit go first). Support or status move plus attack is allowed. **Limits (owner chose the moderate set):**
  - any support or status move may pair with any attack;
  - two attacks may pair only if they share a type or a compatibility tag, and at most one may be a "powerful" tier move;
  - both moves need the mastery requirement first;
  - the same combo cannot be used two turns in a row.
- **M1c Items in battle:** capped (as recommended): unlimited in wild battles, at most 2 per hall or championship battle, and using one takes the action.
- **M1d Healing:** once any trainer battle ends, the player may heal freely with items, including between High Council battles and final-stage battles (owner's clarification). A loss restarts the current stage only.
- **M2a** see M2 above. **M2b** one pose, foe mirrored (default). **M2c UI look:** paper and ink with a per-region accent. **M2d** non-creature art follows the creature style.
- **M3 Story:** (a) Starfall; (b) 5 rivals; (c) one ending with flavour; (d) owner's own option: **each standard region has 1–2 local factions, and one of the two global factions is active there too**. That is the integrator's reading of "1-2 location factions + one of the global factions". Local factions need not be villains.
- **M4 Counts:** (a) 6 halls per standard region, 5/7/5 in the advanced ones (47 halls); (b) 40 legendaries, met in the story where linked but captured only in endgame rare expeditions.
- **M5 Competition:** (a) all six classes; (b) the global championship uses a **64-player format**.
- **M6 Economy:** (a) one currency, earned only from trainer, hall and championship wins and from selling finds; none from wild battles; it cannot be farmed. **Losing a trainer battle (hall and championship included) costs exactly the prize that battle would have paid.** If the player holds less, money drops to 0 and never goes negative; that floor is the integrator's assumption.
- **Hosting:** set up Cloudflare later, at the vertical slice.

## From the planning review

### Major

**M1. Core battle rules.**
- (a) Equipped slots (creatures-progression Q1): 6 + 2 / 4 + 1 / 5 + 2. **Recommend 6 + 2**: with stamina replacing per-move use counts, per-turn choice carries the build.
- (b) Combo resolution (combat Q2): one action with a visible windup, components at ×0.7 / two-turn chain / full power at very high cost. **Recommend the windup** (bounded at 1.4×, counterable).
- (c) Items in battle (combat Q3; §5 leaves in-battle healing open): capped / none in halls and championships / unrestricted. **Recommend capped**: unlimited wild, 2 per hall or championship battle, using the action.
- (d) Retrying a lost final-stage battle (trainers-competition Q1; v0.10 vs v0.51): that battle only, with full recovery / that battle, depleted (soft-lock risk) / recovery between all battles. **Recommend the first.**

**M2. Art direction, decided at the pilot review.**
- **Answered 2026-12-07 (a):** the owner judged pilot A "cartoonish" and the MVP's creatures better, and said there are too many repetitive ones. Approved: the MVP's finish (gradient shading, highlights, detailed eyes, markings); body plans from 14 to about 30, none above about 8% of families; a second pilot of about 20 families on different plans. The owner will not review the pilots ("if any changes are needed I'll let you know"); the integrator reviews, with a blind review. (b) and (d) proceed on the recommended defaults; (c), the UI look, is still open.
- (a) Rendering (creature-design Q1): flat + automatic cel shade / flat / two-stop gradients. **Recommend flat + cel shade.**
- (b) Battle facing (creature-design Q3 + ui-ux Q4, which disagree on which side is mirrored): one side-view pose, foe mirrored / drawn back views / back views for the player only. **Recommend one pose**, authored facing right, foe mirrored.
- (c) UI look (ui-ux Q3): paper and ink / dark glass / paper and ink with per-region accent. **Recommend per-region accent.**
- (d) Non-creature art (P9) follows the approved creature style.

**M3. Story direction** (story Q1–Q4), reviewed as one bible.
- (a) Arc: Starfall / The Shapers / The Ledger. **Recommend Starfall.**
- (b) Rivals: 3 / 5 / 7. **Recommend 5.**
- (c) Endings: one with flavour / two or three. **Recommend one.**
- (d) Standard-region factions: three local plots and two without villains / one each. **Recommend the first.**

**M4. Content counts.**
- (a) Halls per region (world-regions Q1): 8 everywhere / 6 standard, 5/7/5 advanced (47) / 5 and 6. **Recommend 6 and 5/7/5.**
- (b) Legendaries (creature-design Q2): 24 / 40 / 56, and placement. **Recommend 40**, in regional catalogs but met only through the approved endgame rare expeditions, so no revisit content is added; story anchors are fought in the story and captured in the endgame.

**M5. Competition scope.**
- (a) Class roster (trainers-competition Q4): all six / four / modular perks. **Recommend all six.**
- (b) Global championship (trainers-competition Q3; needed only by T27): 32 invited, knockout with third place, then a final stage / 64 format / round robin. **Recommend 32 invited.**

**M6. Economy (new; found while planning T14).** The design document has no money or shop design. It says only that progress is accomplishment-based (v0.37) and that currencies should be consolidated (§19 risks). Items are built without prices until this is answered.
- (a) One currency, earned only from trainer, hall and championship wins and from selling finds; no income from wild battles. Defeated trainers stay defeated, so it cannot be ground. Shops sell orbs, healing and held items.
- (b) No currency: items come from exploration, rewards, excavation and Artificer crafting, plus a supply desk in each town that restocks basics for free.
- (c) A currency for convenience and cosmetics only; all gameplay items come as in (b).
- **Recommend (a):** familiar to players, and it cannot be ground.

### Minor (resolved by the assistant, for information)

| # | Question | Resolution | Why minor |
|---|---|---|---|
| m1 | Starter hall eligibility (creatures-progression Q2; trainers-competition D12) | Counts as caught in the first region entered | Literal per-individual rule |
| m2 | Stamina across endurance battles (combat Q1) | Carries over | Literal v0.10 |
| m3 | Talent saturation above ≈ L650 (creatures-progression Q3) | Accept; revisit with endgame | v0.51 "rarely reached" |
| m4 | Revisit timing (world-regions Q2) | Only between expeditions | Forced by R06, v0.49 |
| m5 | Championship level normalisation (trainers-competition Q2) | None | v0.7, R12 |
| m6 | Casual level multiplier | Removed | Restores §10 |
| m7 | Empty final stage | Guarantee one rival | v0.8, v0.51 |
| m8 | Save slots (architecture Q1; ui-ux) | 3 manual + 1 autosave + export, no cloud | No scope change |
| m9 | Offline / install (architecture Q2) | After the slice | Technical |
| m10 | Preview access (architecture Q3) | Behind Cloudflare Access until IP clearance | Low cost; **owner must set up Access** |
| m11 | Foe information (ui-ux Q2) | HP and stamina bars, no numbers | Matches combat D8 |
| m12 | Effectiveness hints (ui-ux Q1) | Shown once learned; setting for always/never | UI default |
| m13 | Art review cadence (creature-design Q4) | Pilot + one sheet per region | Process |


### Also for the story bible (M3)

- REVIEW.md D8: in the story draft, the rival Nadia leaves competition for the Liberation Front, but §6 v0.39 says every rival keeps competing for world number one. Proposed fix: she argues with the Front but keeps competing.

### Combo strength (asked 2026-12-07, after T13c)
- **Answer:** keep the combo rules as they are and judge in playtest. T25 re-measures with combos on both sides; a per-battle combo cap is built as a switch, off by default.
- Context: with two combos per creature, combos-on beat combos-off 83–90% (target ≤ 65%).

### First partner on campus (asked 2026-12-08, STORY1)
- **Question:** confirm that the first partner is given on campus during the intro (within about two minutes), instead of on arrival in the first region (story bible §3). The integrator ruled this after your feedback that the intro was not intuitive; STORY1 built it. The partner still counts as caught in the first region you book (m1).
- **Recommended:** confirm. New players get the thing they are waiting for straight away, and the practice catch teaches battles and catching before any region.
- **Alternative:** go back to the bible's version (partner on arrival in the first region). The campus intro would then end without a partner, and the practice catch would move to the first region.

## Owner actions (not decisions)

- **Deployment.** Create a Cloudflare Workers project for this repository, linked to `main`, as for the prototype. Not needed until there is something playable (vertical slice, wave 4).
- **Preview access (m10).** If previews should stay private until the title and IP review, set up Cloudflare Access on that project.
- **Trademark clearance** for the title before any public release (design document §26 v0.55).
