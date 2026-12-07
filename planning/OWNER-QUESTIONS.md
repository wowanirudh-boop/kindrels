# Questions for the owner

Major decisions only. Each has options and a recommendation; tracks that wait on an answer are marked **Gate** in `TRACKS.md`. Minor questions were resolved by the assistant and are logged in `DECISIONS.md`.

## From the planning review

### Major

**M1. Core battle rules.**
- (a) Equipped slots (creatures-progression Q1): 6 + 2 / 4 + 1 / 5 + 2. **Recommend 6 + 2**: with stamina replacing PP, per-turn choice carries the build.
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

## Owner actions (not decisions)

- **Deployment.** Create a Cloudflare Workers project for this repository, linked to `main`, as for the prototype. Not needed until there is something playable (vertical slice, wave 4).
- **Preview access (m10).** If previews should stay private until the title and IP review, set up Cloudflare Access on that project.
- **Trademark clearance** for the title before any public release (design document §26 v0.55).
