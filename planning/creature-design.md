# Creature design: art direction, pipeline and catalog

Draft by the creature-design planning agent. Status: proposal for the integrator. Confidence is labelled where it matters.

## 1. Scope

This area covers how the 800 forms look and how they get made. That includes:
- the style guide;
- the art data format and the rig runtime that draws and animates a Kindrel;
- the Family brief;
- the catalog plan (families, region membership, type and stage mix, legendaries);
- naming;
- the review gates and review tooling;
- the pilot.

Left to other areas:
- **creatures-progression**: stats, EP thresholds, evolution conditions, moves, talents. This area supplies anatomy tags and stage structure.
- **combat**: battle rules and the event stream that drives animation clips.
- **ui-ux**: battle layout, slot boxes and menu sizes. This area supplies display heights.
- **world-regions**: habitats, encounter tables and rarity. This area supplies catalog membership.
- **story**: legendary roles and lore.
- **architecture-tooling**: the generic SVG-to-texture baker, atlas pages, the Playwright harness and CI.
- **trainers-competition**: NPC team composition. It uses this area's stage mix.

## 2. Binding inputs

- **§4 v0.50.** 800 distinct forms, with evolutionary stages counted separately. Each region has 200 forms: 60 exclusive and 140 shared. That gives 480 exclusive and 320 shared forms in total, with 1,120 shared entries (an average of 3.5 regions per shared form).
- **§4 v0.53 and v0.54, approved process.** The process has five parts:
  - a style guide before production, covering shape language, a parts/detail cap, line weight, 3–4 colours, a silhouette readable at icon size and proportions per size class;
  - one brief per family;
  - a pilot of about 12 families across body plans, reviewed by the owner;
  - per-batch gates: silhouette, same-scale line-up, type readability, and a look-alike check against the roster and well-known franchise designs;
  - all art by the assistant as simplified code-drawn vector art, with no illustrator.
- **§4 v0.53.** The MVP's creatures were judged too complex and sometimes odd.
- **§4 v0.42, v0.43.** Every region has diverse types and viable local teams, with no dominant type. Rare types may stay rare.
- **§4 v0.54.** The region line-up is approved. The underground layer is still a PROPOSAL, so it is used here only as a possible habitat.
- **§12 v0.21, v0.25–v0.27.**
  - Wild evolved forms are rarer.
  - Branching families exist, including four versatile multi-branch families: elemental, physical, mind/spirit and dragon-plus-secondary. Their appearance must be independent of the genre's well-known branching fox.
  - Evolution can specialise a form.
  - Moves are gated by anatomy.
- **§10 v0.51.** NPC evolution stage follows story position, so every region needs enough unevolved and middle forms.
- **§16 v0.51–v0.53.** The 19 types are final. Astra usually has high special defence.
- **§23 v0.45.** Legendaries are exceptionally rare and can be encountered and captured.
- **§26.** No recognisable copying. An asset provenance record is needed, along with AI-asset rights and a disclosure review at release.
- **CLAUDE.md.**
  - No franchise names in code, data or documents.
  - No riding, so there is no "rideable" anatomy tag.
  - No individual-value or effort-value stats.

## 3. Design

### 3.1 Why the MVP's creatures look busy or odd

I measured all 228 MVP arts by loading `src/creatures/registry.ts` and serialising every part with `partSvg`.

| Measure (per creature) | Min / median / max |
|---|---|
| SVG elements | 31 / 99 / 702 (Hemlockade); 97% have more than 40 |
| Distinct colours (fills and gradient stops) | 13 / 35 / 76 (Pyrowyrm); 100% have more than 6 |
| Gradients in `defs` | 3 / 11 / 25 |
| Opacity layers (glows, blush, highlights) | 3 / 34 / 305 |
| Hairline strokes (≤ 1.9 units) | 0 / 8 / 158 |
| Height in creature units | 74 / 188 / 470 |
| Outline as % of height | 0.8% / 1.9% / 4.5% |

What these numbers mean:
1. **Detail density.** At 48 px, a 188-unit creature has about 4 units per pixel. The median 36 detail shapes (whiskers, scute dots, veins, blush) and 8 hairlines collapse into speckle. That is the "busy" look.
2. **No palette.** Every mass has a radial volume gradient (`volumeGradient`: light, base and dark stops) plus glows. A creature reads as 35 colours instead of 3–4, so no single colour identifies it.
3. **Variety by accessory, not by mass.** Twenty shared builders draw the roster. `buildQuad` alone draws 60 forms from about 82 parameters: 5 ear styles, 8 tails, ruffs, 6 crowns, 5 horn styles, 6 dorsal styles, bracers, mantles, marks and forehead marks. Forms in a line differ mostly in add-ons too small to read, while the body masses converge.
   - Gennecho stacks eight features: dorsal bristles, throat glow, crescent forehead mark, spots, a 7-band tail, a wisp ruff, fangs and a brow.
   - Basaltbruin adds basalt columns, metal plating, rivets, fangs, a brow and glowing paws.
4. **"Odd" comes from accessories that ignore anatomy.** Examples:
   - glove bracers and a belt on a kangaroo line (3 forms);
   - forehead stickers (bolt, drop, crescent) used as type labels on 18 forms;
   - blush on 21 forms and whiskers on 19, applied regardless of the animal;
   - realistic animal proportions paired with mascot eyes and gradient volume, which mixes three rendering idioms;
   - only two eye styles (`round` and `keen`) for every quadruped, so faces look alike.
5. **No size system.**
   - Arts are authored at their own scale (74–470 units). The outline width, also authored in those units, is 2.1–5 units, so line weight varies about 5.8× across the roster.
   - Battle size needed a later patch (`battleFit.ts`: a power of 0.6 above 150 units) because big sprites filled the screen.
6. **Known-design echoes.** A fire newt starter ends as a winged fire drake. The boxing marsupial with gloves sits close to genre archetypes.

**Keep from the MVP:**
- the part hierarchy with tagged parts and procedural puppet animation (`rig.ts`, `puppet.ts`);
- the icon/full level of detail with lazy baking and LRU page budgets (`lazy.ts`);
- the `import.meta.glob` registry.

### 3.2 Style guide

**Style v3 (track T1w).** The integrator, reviewing for the owner, judged v2 cleaner but still plainer than the MVP at card and battle size: outlines too heavy (forms read as stickers), little interior structure, and six toy-like designs. v3 keeps everything in v2 below and changes the following.

**Rendering (v3):**
- **Outline scales with height.** Icons keep the fixed 2 px outline (the 48 px floor is unchanged). On cards and the rig the outline is `OUTLINE_SHARE` = 1.9% of the art's drawn height, never under 1.5 px, capped at 2.2 px (card) and 3.5 px (rig). Measured on the MVP: 1.93% of creature height at battle size (median of 228 forms; p10 1.05%, p90 3.29%; the 14 forms the owner compared: 2.16%). v3 lands at 1.9% for xs–xl and 1.6% for colossal (the cap): within ±25%.
- **Interior lines** render at max(1 px, 0.5 × outline × `w`) on cards and the rig (v2: max(1.5 px, 0.6 × outline × w) everywhere); icons keep the 1.5 px floor. Authors vary `w` (0.5–1).
- **Sub-parts** (`inner` on a primitive, a fraction of the outline, 0.3–0.8): drawn over their piece's own fill and highlight, each with its own finer outline, so a piece can be built from overlapping parts (thigh and shin, a paw, toes, claws, tufts, a muzzle, layered feathers, plates). Where a sub-part reaches past its piece it still carries the full outer outline. At icon size sub-parts have no own outline and merge into the piece. They do not count for the piece's bounds, highlight or markings clip.
- **Plan kit helpers** (`content/art/plans/kit.ts`): `limb` (hip, knee, ankle; haunch; paw, hoof or sole; toes; claws), `claws`, `tuft`, `feathers`, `muzzle`, `earLeaf`, `scaleRows`, `tubeBelly`, `jointLeg`, `sub`. Each takes a handful of numbers; variety still comes from mass and anatomy. Yardsticks get a paw on every leg that reaches the ground (`dress` in `yard.ts`).
- **Size table:** display height = 88 × 1.2^k px for the foe in singles at the 720 px reference (xs 88, s 106, m 127, l 152, xl 182, colossal 219). v2 used 64 × 1.25^k (64, 80, 100, 125, 156, 195), too small for the finish. The MVP's median battle height is about 175 px.

**Caps v3 (lint v3).** Raised for layered parts; the render caps move from v2's values only where pilot A v3 needs it. §3.1's bans stay (no worn accessories, no stickers, no blush or whiskers off-anatomy).

| Per form | v2 cap | Pilot A v3 median / max | MVP median | v3 cap | Why |
|---|---|---|---|---|---|
| Authored primitives | 34 | 25 / 52 | — | 64 | sub-parts: thighs, paws, toes, claws, tufts, feathers |
| Interior lines | 6 | 7 / 19 | 8 (hairlines) | 24 | toe seams, feather and fin rays, wool curls, plate seams |
| Marks (patches) | 6 | 1 / 5 | — | 6 | unchanged |
| Rendered shapes (card) | 72 | 63 / 139 | 99 | 160 | sub-parts draw an outline copy each; median now below the MVP, max above |
| Distinct colours | 22 | 11 / 12 | 35 | 22 | unchanged |
| Gradients | 12 | 6 / 9 | 11 | 12 | unchanged |
| Opacity layers | 8 | 3 / 8 | 34 | 8 | unchanged |

The pilot A v2 medians were 11 primitives, 2 interior lines and 37 shapes; v3 lands at 25, 7 and 63, closer to the MVP's 99 shapes without its hairlines, glows or opacity stacking.

#### Superseded (v2)

**Style v2 (track T1v).** The owner judged pilot A "cartoonish" next to the MVP and the roster too repetitive. v2 adopts the MVP's *finish* (rendering techniques only, never its species designs) and grows the body plans from 14 to 32. Everything in the v1 text below that v2 does not replace still applies: the shape language and type-cue table, the canvas and minimum sizes, the size classes and proportions, the view, and the evolution rules.

**Rendering (v2):**
- **Volume shading, derived, never authored.** Each fill is drawn flat in its slot colour, then the same geometry again with an overlay gradient (white at low alpha in the upper back → clear → ink `#0B1020` at low alpha in the lower front). This equals the MVP's light/base/dark stops mixed from one colour. Pieces on far-side bones (`legFF`, `legBF`, `armF`, `wingF`, `earF`) get a darker overlay (+20%).
- **Surfaces** (`surface` on the form or a piece): `matte`, `fur`, `glossy`, `chitin`, `stone`, `gel`, `metal`. Each sets the overlay strength and its highlight: a soft spot (matte, fur), a streak (glossy, chitin), a top-lit linear ramp (stone), a bright spot (gel) or a band (metal).
- **Belly** (`belly: { fill, depth }`): a shallow-arched underside patch in a slot colour, clipped to the piece and shaded with it.
- **Markings as data** (`marking: { kind, fill, n, size, angle, seed, area }`): `stripes` (taper down from the back), `bands` (cross the piece), `spots`, `dapples` and `rings` (sunflower layout, deterministic). Clipped to the piece, shaded with it. One mark family per piece: a piece with a generated marking has no authored patches.
- **The house eye** in 14 styles: `round`, `oval`, `keen`, `sleepy`, `bead`, `visor`, `mono`, `wide`, `stern`, `gentle`, `slit`, `bar`, `compound`, `glow`. A glossy ball, the iris in the lower half with a lighter glow, a lid band where the style has one (keen, stern, sleepy upper lids; gentle lower lid), a large catchlight (never under 0.75 px radius) and a small second one. Brows exist only as lids or anatomy, never as floating lines.
- **Outline:** still fixed screen px by the outline-under technique (2 / 2.5 / 3 px for icon / card / rig). Interior lines carry a weight `w` and render at max(1.5 px, 0.6 × outline × w).
- **Ground shadow:** a soft ellipse under the form on card renders (not in the rig, where it would become an extra layer; the battle scene draws its own).
- **Icon level of detail (48–64 px):** markings, the iris glow, the eye ring and the second catchlight drop out below 7 px eye height; interior lines shorter than 6 px drop out. Nothing at 48 px is drawn thinner than 1.5 px (tested).
- **Palette identity:** see the batch checks in §3.7 v2.

**Caps v2 (lint v2).** v1 banned gradients and opacity; v2 measures the rendered card and caps it between pilot A and the MVP (§3.1):

| Per form | Pilot A median | MVP median | v2 cap | Why |
|---|---|---|---|---|
| Rendered shapes (card; volume overlays not counted) | 32 | 99 | 72 | room for bellies, markings and highlights; well under the MVP's busyness |
| Distinct colours (card) | 12 | 35 | 22 | derived shade stops add colours; authored slots stay at 4 |
| Gradients (card) | 0 | 11 | 12 | one overlay per surface plus the eye and shadow |
| Opacity layers (card) | 0 | 34 | 8 | highlights only; no glows or blush |
| Hairlines at 48 px | 0 | 8 | 0 | the MVP's main icon weakness |
| Authored primitives (eyes no longer counted) | 24 cap | — | 34 | v2 draws the eye itself; claws and toes need prims |
| Marks (authored patches) | 4 cap | — | 6 | belly and face patches |
| Marked pieces | — | — | 4 | keeps markings to the main masses |
| Interior lines | 4 cap | — | 6 | scale seams, wing struts, folds; short ones drop at icon size |
| Bones | 10 | — | 10 | unchanged |
| Features | 3 | — | 3 | unchanged: one `role: 'hook'` plus at most two `role: 'feature'` pieces |

Kept from v1: the size system, silhouette fill 35–75% at 48 px (25% floor for the open `wader`, `arachnid` and `mantid` plans), the hook visible in solid black (now measured: the `role: 'hook'` pieces must add ≥ 2% of the 64 px silhouette), stage IoU ≤ 0.85, the three-feature rule and anatomy agreement. Long, low plans (`serpent`, `swimmer`, `saurian`, `myriapod`, `ray`, `pinniped`) may be 2.2× wider than tall.

**Banned accessories (lint v2).** Piece ids naming worn items (bracer, belt, glove, collar, scarf, hat, ribbon, strap, harness and similar), type stickers or badges, and blush or whiskers on heads that are not fur. A lone small mark on a head piece (< 6% of the piece box) is flagged as a sticker.

**Body plans (32).** The 14 v1 plans plus `saurian`, `hopper`, `ungulate`, `heavy`, `longneck`, `theropod`, `climber`, `wader`, `chiropter`, `pinniped`, `ray`, `crustacean`, `arachnid`, `myriapod`, `mantid`, `moth`, `fungus`, `animate`. Each has a grey yardstick in `content/art/plans/<id>.ts` that passes lint v2. No plan may hold more than 8% of the 360 family slots (28 families); see §3.7 v2.

#### Superseded (v1)


**Rendering:**
- Flat fills.
- One automatic cel shade: the renderer clips the lower 30% of the body and head pieces and fills it with the base colour darkened by 18 L*. Nothing is authored for it.
- One coloured outline, drawn by the outline-under technique.
- No gradients, opacity, glows or blush.

**Shape language:**
- Every form has a mass hierarchy of one big, one medium and one small mass, usually body, head and hook feature.
- Unevolved forms are mostly round. Finals add angular accents, but at most 30% of the outline should be angular.
- Type cues are carried by shape (first) and colour (second):

| Type | Shape cue | Hue hint |
|---|---|---|
| normal | plain rounds, soft wedges | warm neutrals |
| fire | teardrop points, flame tips | red–orange |
| water | fins, drops, long curves | blue–teal |
| grass | leaf ovals, sprouts | green |
| electric | zigzags, sharp sparks | yellow, cyan |
| ice | hexagonal facets | pale cyan, white |
| poison | bulbs, drips, bubbles | violet, acid green |
| bug | segments, paired limbs | any, with banding |
| fighting | trapezoids, big fists or feet | red, tan |
| psychic | circles, symmetry | pink–violet |
| dark | crescents, hooks | near-black, plum |
| ghost | tapering wisps, no feet | lavender, grey |
| dragon | horns, triangular plates | deep saturated |
| terra | flat-bottomed mounds | ochre, umber |
| rock | angular polygons | grey, sand |
| air | swept crescents | sky, white |
| metal | straight edges, rings, bevels | steel, brass |
| light | radial star points | gold, white |
| astra | orbits, dot clusters, rings | indigo with pale dots |

**Caps (enforced by lint):**
- At most 10 bones and at most 24 primitives, eyes included.
- At most 4 surface marks, all from one mark family (all spots or all stripes).
- **Three-feature rule:** one hook feature plus at most two supporting features beyond the body plan's base anatomy.
- At most 4 interior lines.

**Line weight:**
- The outline is a render parameter in screen pixels, not authored: 2 px for icons up to 64 px, 3 px in battle at 1× DPR (scaled by DPR).
- Interior lines are 60% of the outline width.
- The outline colour is the base hue at L* 18, never pure black.

**Palette:**
- Three authored slots plus an optional fourth: `base` (≥ 50% of filled area), `second` (15–35%), `accent` (≤ 15%, usually the type cue) and `extra` (≤ 8%).
- Fixed system colours are not counted: eye ink `#1C1A24`, eye white, catchlight, the derived outline and the derived shade.
- `base` and `second` differ by ΔL* ≥ 15 or by a hue of ≥ 40°.
- Across a family, `base` hue stays within ±20°.

**Canvas and minimum sizes:**
- Every form is authored in a 256 × 256 canvas, with the ground at (0, 0), y up negative and the form facing right. The largest dimension is 200–240 units.
- At 48 px, 1 px is 5.3 units. So:
  - the minimum feature thickness is 10 units (about 2 px at icon size);
  - the minimum eye height is 18 units;
  - the minimum gap between masses is 8 units.

**Silhouette at 48 px:**
- Bounding-box fill is 35–75%.
- The hook is visible in solid black.
- No two stages of a family have a silhouette overlap (IoU) above 0.85.

**Eyes and face:**
- **Count:** two visible eyes by default. One eye is allowed for constructs and ghosts, and up to four for bugs and Astra forms.
- **Style:** one of `round`, `oval`, `keen`, `sleepy`, `bead`, `visor` or `mono`, with one catchlight at the upper front.
- **Placement:** eyes sit in the front third of the head, at least one eye width apart.
- **Iris:** dark ink, or the `accent` slot.
- **Mouth:** none or a short line at rest. Open mouths appear only in clip frames.
- **Not allowed:** eyebrows (except the `keen` lid), blush, whiskers and forehead stickers. Type is never a sticker.

**View:**
- Three-quarter side view facing right.
- The player's side is drawn mirrored (see owner question Q3).

**Proportions per size class:**
- Display height (foe, singles, 720 px reference) = 64 × 1.25^k px. Doubles use × 0.85.
- `scale` within a class varies by 0.9–1.1.

| Class (k) | Real height | Display height | Head ÷ height | Eye ÷ head | Leg ÷ height |
|---|---|---|---|---|---|
| xs (0) | < 0.4 m | 64 px | 45–60% | 22–30% | ≤ 15% |
| s (1) | 0.4–1 m | 80 px | 35–48% | 18–24% | ≤ 25% |
| m (2) | 1–2 m | 100 px | 28–38% | 14–20% | ≤ 35% |
| l (3) | 2–4 m | 125 px | 22–30% | 11–16% | ≤ 40% |
| xl (4) | 4–10 m | 157 px | 16–26% | 8–13% | ≤ 45% |
| colossal (5) | legendary only | 196 px | free | ≥ 8% | free |

The largest Kindrel is 27% of a 720 px screen. Width is at most 1.6× height, or 2.2× for the serpent and swimmer plans.

**Evolution rules:**
- A stage never shrinks a class, and a final is at least one class above stage 1 (singles excepted).
- Each stage adds at most one feature, keeps the hook and keeps two anchor features.

**Body plans (14):** quadruped, biped, avian, serpent, swimmer, insect, blob, floater, plant, mineral, drake, round, shelled, tentacled. A plan defines bones, sockets and motion defaults only, never surface parts. Shapes are authored per family, so plans cannot become 82-parameter kits.

### 3.3 Rig and art data format

**One file per family:** `families/<familyId>/art.ts` exports `FormArt[]`. Primitives reference palette slots, not hex values.

**Idle animation:**
- Clips are procedural on bones, as in the MVP puppet.
- The `breathe` idle scales the body on Y by 1 ± 0.03 at 0.4 Hz.
- The head lags the body by 120 ms.
- Tails and ears sway ±6° at 0.6 Hz.
- Blinks set the eye piece's Y scale to 0.1 for 90 ms, at random 2.5–5 s intervals.
- `hover` bobs 4% of display height.

**Battle clips:** `enter`, `attackPhysical` (style `lunge`, `pounce`, `swoop`, `strike` or `slam`), `attackSpecial` (rear, then cast from the `cast` socket), `status`, `hit` (8% recoil and a 60 ms white flash), `hitCritical`, `faint` (sink and fade), `switchOut`, `evolveGlow` and `capture`. Each clip lasts 300–900 ms and is built only from bone transforms and eye variants (open, closed, squint), so all 800 forms animate with no per-form keyframes.

**Lazy loading:**
- A build step generates an eager manifest of about 40 bytes per form: family, class, bounding box and base colour. It is used for layout and placeholders.
- Art modules load through a non-eager `import.meta.glob`, grouped into about 40 chunks by home region.
- There are three levels of detail:
  - `icon`: one composite raster at 48–64 px;
  - `card`: one composite raster at about 160 px;
  - `rig`: per-piece rasters at the battle DPR.
- LRU page budgets follow the MVP (eight 2048² pages on desktop). Pinned while live.
- Budget: a family `art.ts` of at most 6 KB of source.

**Provenance:** every `FormArt` carries `{ author: 'assistant', briefVersion, reviewedBatch, date }` for the §26 register.

### 3.4 Family brief template

```md
## <FamilyId> — <Stage names>
- Concept (1 line); real-world inspiration (≥ 2 sources blended, e.g. animal + object/culture)
- Catalog: exclusive <Region> | shared tier <8/6/4/3/2> home <Region>; regions list
- Habitat(s), including any underground layer (if approved)
- Body plan; size class + scale per stage; motion profile
- Types per stage, with the type logic (why this concept is these types)
- Palette: base / second / accent / extra (hex); which slot carries the type cue
- Hook feature (the 48 px read); anchor features kept at every stage
- Stage changes (≤ 1 new feature per stage); branch conditions noted for progression
- Eye style; face notes
- Anatomy tags per stage (for move compatibility)
- Look-alike watch: nearest roster forms; franchise archetypes to steer away from (described, never named)
- Names (per naming rules) and alternates; one-line lore for story
```

### 3.5 Catalog plan

Membership is per family, so every stage of a family is in the same catalogs. Without that, a form could evolve into a form outside its region's catalog. The exception is **regional branch forms**: an extra final form of a shared family, reached only with that region's local condition and exclusive to that region.

**Per region (× 8):**
- Exclusive, 60 forms:
  - 5 legendaries;
  - 7 three-stage families (21 forms);
  - 12 two-stage families (24 forms);
  - 4 singles;
  - 6 regional branch forms.
- Shared: 140 forms.

**Shared pool (320 forms):**
- 4 multi-branch families of 7 forms each (28 forms; base plus 6 branches);
- 50 three-stage families (150 forms);
- 60 two-stage families (120 forms);
- 22 singles.

**Totals:** 106 three-stage families (318 forms), 156 two-stage families (312), 54 singles, 40 legendaries, 28 multi-branch forms and 48 regional branch forms, for **800 forms in 360 families**.

**Stage mix:** stage-1 forms 266 (33%: 106 + 156 lines + 4 multi-branch bases), middle 106 (13%), finals 334 (42%: 262 line finals + 48 regional branches + 24 multi-branch branches), singles 54 (7%), legendaries 40 (5%); total 800. Each region has about 70 stage-1 forms, enough for early NPCs (§10 v0.51).

**Shared distribution:**

| Regions per form | Forms | Entries |
|---|---|---|
| 8 | 16 | 128 |
| 6 | 32 | 192 |
| 4 | 80 | 320 |
| 3 | 96 | 288 |
| 2 | 96 | 192 |
| **Total** | **320** | **1,120 (average 3.5)** |

A solver assigns regions so that each region gets exactly 140 shared entries. Every shared family has one home region, which decides which production track draws it.

**Types:**
- About 55% of forms are dual-typed.
- Primary-type targets (sum 800): water 66, normal 60, grass 60, bug 56, fire 48, terra 44, rock 42, air 42, electric 42, poison 38, fighting 38, psychic 38, metal 36, ice 34, dark 34, ghost 34, light 34, astra 28, dragon 26.
- Per-region rules:
  - each type appears (primary or secondary) on at least 6 forms in at least 2 families (Astra at least 4);
  - each type has a non-legendary final;
  - no type exceeds 14% of a regional catalog.
- Astra leans towards Starwell Desert, Sky Shelf and First Wilds, and Ice towards Terrace Highlands and Fjord Isles, while staying within the caps.
- Confidence: medium. These are targets that ecology may bend by ±15%.

**Legendaries:**
- 40 in total, 5 per region, all exclusive, size class `l` to `colossal`.
- Per region: one story anchor (shared with story), a related pair or trio, and one wanderer.
- They are exempt from the three-feature rule (allowed 4 features) but not from the palette or silhouette rules.
- The 4 multi-branch families may not be small furry canid or feline quadrupeds with a neck ruff.

### 3.6 Naming rules

- **Length and letters:** 5–11 letters, 2–3 syllables, ASCII letters only, and pronounceable when read aloud cold.
- **Roots:** compound or blend at least two roots (creature or object plus type or feel). No bare dictionary word, real brand, deity or sacred term.
- **Families:** stages share a morpheme or a sound so a line reads as one (legendaries excepted).
- **Distance from other names:**
  - the edit distance to every existing name (MVP roster and approved forms) is at least 3;
  - no shared 5-letter prefix with another family;
  - no two families in one region share a first syllable.
- **Diminutives:** at most 1 in 5 stage-1 names may use a diminutive suffix (-let, -ling, -kit, -pip). The MVP has 36 of 229 (16%) overall, but clustered.
- **Franchise check:** no endings strongly associated with one franchise's naming. Each batch's names are web-searched as "<name> creature game" and trademark databases are spot-checked. Results are recorded in the batch review record without naming any franchise.
- **IDs:** a `FormId` is a stable slug fixed at brief approval. Display names may change, IDs never do (the MVP kept `pyrowyrm` after a rename).

### 3.7 Review gates (per batch of about 10 families and 25 forms)

**Gates v3 (track T1w).** Gates v2 below apply, with the caps of §3.2 v3 in gate 3. Gate 4 (review) adds: at 160 px and at 180 px tall, each form is viewed beside an MVP form at the same pixel size (`mvp-compare.png`), and beside its previous version (`v2-v3.png`). An "object with a face" (a flag, a brick, a seed) is a gate 4 failure: the concept must survive as a living thing with anatomy.

**Gates v2 (track T1v).** Gates 0–4 below are unchanged except as follows.

- **Gate 1:** the hook check is automatic (`role: 'hook'` pieces add ≥ 2% of the 64 px silhouette), and the bounding-box floor is 25% for the open plans.
- **Gate 3:** add the 48 px level-of-detail rule (no stroke or detail under 1.5 px) and the render caps of §3.2 v2.
- **Gate 5 (batch checks, new, automatic, `src/engine/art-render/batch.ts`):**
  - **Palette spread.** Each family's identity colour is its stage-1 `base`. Brown/tan (CIELAB L* 30–80, chroma 8–50, hue 40–100°) may be at most 17% of a batch; at most 25% of families (never fewer than 3) in one 30° hue sector; at least min(7, n/2 + 1) sectors used. Pilot A v1 fails all three; v2 passes.
  - **Plan share.** No plan above 8% of the 360 family slots (`PLAN_FAMILY_CAP` = 28): an error. Once the catalog has 50 families, a plan above 8% of the current families warns.
  - **Same-plan look-alikes.** Stage-1 forms of different families on one plan warn above silhouette IoU 0.80 (pilot A v2: forms against their own plan's yardstick 0.31–0.72; distinct cross-plan pairs up to 0.75; the closest yardstick pair 0.80).

#### Superseded (v1)

0. **Brief review.** Concept look-alike check, catalog and type slots, and name checks. Done before any drawing.
1. **Silhouette test.**
   - Automatic checks:
     - solid black render at 48 px;
     - minimum feature thickness of 10 units;
     - bounding-box fill of 35–75%;
     - stage-to-stage IoU ≤ 0.85;
     - nearest-neighbour IoU against all forms after scale normalisation, flagged at ≥ 0.80.
   - Blind check: a fresh reviewer session that sees only the silhouettes names each body plan and matches stages into families.
   - Pass: at least 90% correct, and every flag is resolved.
2. **Same-scale line-up.** The batch is drawn at battle scale on one ground line, next to one yardstick form per size class, with horizontal guides at the class heights.
   - Each height is within ±10% of its class target.
   - Stages increase in height.
   - Nothing exceeds the battle box.
3. **Type-readability test.** A blind session gets 64 px colour icons with shuffled codes and guesses the primary type.
   - At least 80% must be correct.
   - At most 1 in 10 may be a documented deliberate exception.
   - Lint also checks that each brief declares at least one shape cue from §3.2 for the primary type.
4. **Look-alike check.**
   - **Roster:** the 5 nearest neighbours by silhouette IoU and palette ΔE are shown side by side. A flag is raised when IoU ≥ 0.80 and ΔE < 15, against the approved roster and the 228 MVP forms.
   - **Franchise:** a blind session answers whether each form resembles a well-known commercial creature design, listing features only. It is also given an in-document "danger list", described by features and never by names:
     - a small yellow electric rodent with red cheek circles and a zigzag tail;
     - an orange bipedal fire lizard with a flame-tipped tail;
     - a blue turtle with back cannons;
     - a quadruped with a plant bulb on its back;
     - a pink round balloon singer;
     - a small brown fox with a cream ruff;
     - a round purple gas ghost with a grin;
     - a purple sludge blob;
     - a fish that becomes a sea serpent;
     - a dung beetle rolling a mud ball;
     - a manta with a remora;
     - a desert snake with a sand funnel.
   - Any "yes" triggers a redesign of the named features.

Failures get at most two revision loops. After that, the family goes back to brief review. The owner reviews the pilot, then one contact sheet per region before it merges (Q4).

### 3.8 Review tooling (`tools/art-review/`)

A Vite review page renders `FormArt` directly. A Playwright script writes PNGs, which the assistant reviews as images, plus a Markdown record:
- **Contact sheet:** an 8 × 6 grid. Each cell shows the 48 px silhouette, the 48 px colour icon and a 160 px card, with ID and types; a blind mode shows codes only.
- **Line-up page:** described in gate 2.
- **Family strip:** stages left to right, with the hook and anchors outlined.
- **Type quiz:** a blind sheet plus a separate answer-key JSON.
- **Look-alike report:** the five nearest neighbours per form, with IoU and ΔE.
- **Clip strips:** 6 frames each of `idle`, `attackPhysical`, `attackSpecial`, `hit` and `faint`, so motion can be reviewed in still images.
- **Lint report:** parts, primitives, palette, minimum thickness, file size.

Outputs go to CI artefacts. Only the review record (`planning/art-review/<batch>.md`) is committed.

### 3.9 Pilot: 12 families, 30 forms, one per body plan, all 19 types

Each entry lists the stages and size classes, the types, the home region and habitat, the hook, and the palette (base / second / accent / extra), followed by the concept and look-alike notes.

**1. Shagling → Ledgehorn → Tierback** (quadruped)
- **Stages:** s, m, l
- **Types:** normal → normal/rock → normal/rock
- **Home:** Terrace Highlands, terraced valleys and the high pass
- **Hook:** a stepped back profile that gains one terrace per stage
- **Palette:** `#8A6A4F` / `#D9C7A3` / `#6F7C85`
- Concept: a shaggy pack-yak whose wool sets into stone ledges.

**2. Curlguard → Platefist** (biped)
- **Stages:** s, m
- **Types:** fighting/metal
- **Home:** Iron Capital, foundry yards
- **Hook:** a curled ball at stage 1; huge plated fists at stage 2
- **Palette:** `#5B6770` / `#D8B48A` / `#E0A23A`
- Concept: a pangolin dockworker with forged-plate scales.
- Watch: steer away from jackal heads.

**3. Puffwick → Beaconbill** (avian)
- **Stages:** xs, m
- **Types:** water → water/light
- **Home:** Fjord Isles, sea cliffs and the lighthouse
- **Hook:** an oversized beak striped like a lighthouse
- **Palette:** `#2B3440` / `#F2EFE6` / `#F2B731` / `#D9452B`
- Concept: a puffin whose beak glows at dusk.

**4. Sandsift → Duneloop → Starwinder** (serpent)
- **Stages:** s, m, l
- **Types:** terra → terra → terra/astra
- **Home:** Starwell Desert, dunes and the observatory
- **Hook:** a sidewinder S-curve whose dots link into constellations at the final
- **Palette:** `#D8B27A` / `#8C5A3C` / `#4E5BA6` / `#F3E9C6`
- Watch: no sand-funnel head.

**5. Narwee → Spirewhal** (swimmer)
- **Stages:** s, xl
- **Types:** water/ice
- **Home:** Fjord Isles, kelp forests and sea caves
- **Hook:** a spiral tusk that becomes an ice spire
- **Palette:** `#7FA7B8` / `#E9F1F2` / `#6CC7E0`

**6. Nutgrub → Seedroller → Grovescarab** (insect)
- **Stages:** xs, s, m
- **Types:** bug → bug/grass → bug/grass
- **Home:** Canopy Ruins, sinkholes
- **Hook:** the seed ball, which sprouts a sapling at the final
- **Palette:** `#3F5E3A` / `#A9773F` / `#9CCB4F`
- Watch: on the danger list (mud-ball beetle). Keep a leafy seed, a green shell and no psychic cues.

**7. Brimbub → Brimboil** (blob)
- **Stages:** xs, m
- **Types:** fire/poison
- **Home:** Starwell Desert, crater pools (underground, if approved)
- **Hook:** a cluster of three bubbles that becomes a boiling dome
- **Palette:** `#E8C93A` / `#C4562B` / `#6E3D7A`
- Concept: sulphur yellow, with violet kept to the accent so it does not read as a purple sludge.

**8. Raggard → Pennantom** (floater)
- **Stages:** s, m
- **Types:** ghost → ghost/air
- **Home:** Terrace Highlands, rope bridges and the high pass
- **Hook:** a rectangular flag body with a streamer tail and hollow eyes
- **Palette:** `#E6DCC8` / `#4F6E8C` / `#C9453A`
- Concept: a lost weathered pennant.

**9. Dropod → Stiltsprout → Mangrovern** (plant)
- **Stages:** xs, m, l
- **Types:** grass → grass/water → grass/water
- **Home:** Tidewater Delta, mangroves
- **Hook:** a pointed propagule pod that walks on stilt roots
- **Palette:** `#6E8F3A` / `#7A5A3A` / `#E5D36A`

**10. Zapsand → Glasstorm** (mineral)
- **Stages:** s, l
- **Types:** rock/electric
- **Home:** Starwell Desert, salt lake
- **Hook:** branching fulgurite glass tubes with no limbs
- **Palette:** `#C9A46A` / `#3A3F52` / `#7FE0F0`
- Concept: a living lightning-glass.

**11. Kiteray → Raydrake → Vaultmanta** (drake)
- **Stages:** s, l, xl
- **Types:** dragon → dragon/air → dragon/air
- **Home:** Sky Shelf, island edges
- **Hook:** a diamond wing outline with swept horns
- **Palette:** `#6B4E8C` / `#E8D8B8` / `#F08A3C`
- Concept: a sky manta.
- Watch: no remora, and not blue.

**12. Echolet → Choirwing (psychic) | Hushfang (dark)** (round)
- **Stages:** xs, then m for both branches
- **Types:** normal base
- **Home:** shared tier 4, with home First Wilds caverns; also Canopy Ruins river caves and Fjord Isles sea caves
- **Hook:** huge ears with cream inner ears, kept on every branch
- **Palette:** `#8C7A6A` / `#F0D9C0` / branch accent `#B07AD8` or `#2A2233`
- Concept: the mind/spirit multi-branch family (§12 v0.25). Wailwing (ghost) and Dawnchime (light) follow after the pilot.
- Watch: not purple-blue, and it keeps its eyes.

All names pass the roster distance check (edit distance ≥ 3, no shared 5-letter prefix). The web check is pending.

The shelled and tentacled plans, and the `colossal` class, are not piloted. They follow in a small pilot-B before their first production batch.

## 4. Contracts

```ts
// Provided by creature-design (src/creature-art/schema.ts)
export type SizeClass = 'xs' | 's' | 'm' | 'l' | 'xl' | 'colossal';
export type BodyPlanId = 'quadruped'|'biped'|'avian'|'serpent'|'swimmer'|'insect'|'blob'|'floater'|'plant'|'mineral'|'drake'|'round'|'shelled'|'tentacled';
export type PaletteSlot = 'base' | 'second' | 'accent' | 'extra';
export type BoneId = 'root'|'body'|'head'|'jaw'|'eyes'|'earN'|'earF'|'tail1'|'tail2'|'tail3'|'legFN'|'legFF'|'legBN'|'legBF'|'armN'|'armF'|'wingN'|'wingF'|'crest';
export type SocketId = 'ground' | 'center' | 'head' | 'mouth' | 'cast' | 'status';
export type AnatomyTag = 'hands'|'claws'|'jaws'|'beak'|'horns'|'tail'|'wings'|'fins'|'legs'|'noLegs'|'shell'|'roots'|'tentacles'|'stinger'|'floating';
export interface Prim { k: 'ellipse'|'circle'|'capsule'|'rrect'|'poly'|'leaf'|'path'; d: number[] | string; fill: PaletteSlot; noOutline?: boolean; mark?: boolean }
export interface ArtPiece { id: string; bone: BoneId; z: number; prims: Prim[] }
export interface EyeSpec { style: 'round'|'oval'|'keen'|'sleepy'|'bead'|'visor'|'mono'; at: [number, number][]; size: number; iris?: PaletteSlot }
export interface MotionProfile { idle: 'breathe'|'bob'|'hover'|'sway'|'slither'|'swim'|'pulse'; tempo: number; amp: number; attack: 'lunge'|'pounce'|'swoop'|'strike'|'slam' }
export interface FormArt {
  formId: FormId; familyId: FamilyId; plan: BodyPlanId;
  size: { cls: SizeClass; scale: number };
  palette: Record<'base'|'second'|'accent', string> & { extra?: string };
  pieces: ArtPiece[]; eyes: EyeSpec; sockets: Record<SocketId, [number, number]>;
  motion: MotionProfile; anatomy: AnatomyTag[]; hook: string;
  provenance: { author: 'assistant'; briefVersion: number; reviewedBatch: string; date: string };
}
export type ArtLod = 'icon' | 'card' | 'rig';
export type ClipId = 'enter'|'attackPhysical'|'attackSpecial'|'status'|'hit'|'hitCritical'|'faint'|'switchOut'|'evolveGlow'|'capture';
export interface KindrelSprite { play(clip: ClipId, o?: { type?: TypeId; target?: [number, number] }): Promise<void>; setIdle(on: boolean): void; setStatusLook(s: 'none'|'poisoned'|'burned'|'frozen'|'asleep'|'paralyzed'|'confused'): void; destroy(): void }
export function formArtManifest(): Record<FormId, { familyId: FamilyId; cls: SizeClass; bbox: [number, number]; colour: string }>;
export function ensureFormArt(textures: TextureManager, ids: Iterable<FormId>, lod: ArtLod): Promise<void>;
export function prefetchFormArt(ids: Iterable<FormId>, lod: ArtLod): void;
export function createKindrelSprite(scene: Scene, id: FormId, o: { facing: 1 | -1; box: { w: number; h: number }; format: 'singles' | 'doubles' }): KindrelSprite;
export function displayHeightPx(id: FormId, ctx: 'singles' | 'doubles' | 'menu', refH?: number): number;
export function anatomyOf(id: FormId): AnatomyTag[];          // consumed by creatures-progression (§12 v0.27)
export function formArtToSvg(art: FormArt, lod: ArtLod, outlinePx: number): string; // pure, used by tools and tests
export interface RegionCatalog { region: RegionId; exclusive: FormId[]; shared: FormId[] } // membership only
```

**Needed from others:**
- **creatures-progression:** `FormId`, `FamilyId`, `FormDef { id, familyId, types: [TypeId, TypeId?], stage, evolvesTo[], legendary }` and branch conditions for regional branches.
- **combat:** a presentation event stream: `{ kind: 'move'; user: SlotRef; category: 'physical'|'special'|'status'; type: TypeId; targets: SlotRef[] }`, plus `hit` (with crit), `faint`, `switchIn`, `switchOut`, `status`, `capture` and `evolve`.
- **ui-ux:** slot boxes and ground anchors for singles and doubles, the reference screen height, and icon sizes (48 and 64 px).
- **world-regions:** `RegionId`, `Habitat` ids and confirmation of the underground layer. It consumes `RegionCatalog` for encounter tables.
- **architecture-tooling:** a generic `bakeSvg(textures, arts, group)` with LRU page eviction and pinning, the Playwright harness and a manifest-generation build step.

## 5. Code ownership

```
src/creature-art/schema.ts, style.ts (size table, caps, type cues)
src/creature-art/plans/<plan>.ts          bones, sockets, motion defaults, yardstick form
src/creature-art/render/                   FormArt → SVG (outline, shade, eyes), LOD bake calls
src/creature-art/anim/                     clips, idle, blink, status looks
src/creature-art/runtime/                  manifest, lazy loading, KindrelSprite
src/creature-art/lint/                     caps, palette, thickness, silhouette metrics (+ tests)
src/creature-art/families/<familyId>/brief.ts, art.ts   one folder per family
src/data/catalog/regions.ts, names.ts      membership, name registry (+ count tests)
tools/art-review/                          review page, Playwright sheet scripts, metrics
planning/art-review/<batch>.md             review records
```

## 6. Build tracks

**CD-1 Schema, style constants and lint** (Opus)
- Goal: build `schema.ts`, `style.ts`, `lint/` and `formArtToSvg`.
- Depends on: no other track.
- Done when:
  - lint rejects a fixture that has more than 24 primitives, more than 4 palette slots, a gradient, or a feature thinner than 10 units;
  - an example form produces deterministic SVG (snapshot);
  - outline width equals `outlinePx` at each level of detail.

**CD-2 Runtime: renderer, bake, clips, lazy loading** (Opus)
- Depends on: the CD-1 contracts and the architecture-tooling baker.
- Done when:
  - with 800 stub forms, boot loads only the manifest, under 40 KB gzipped;
  - `ensureFormArt` for 12 forms at `rig` takes under 250 ms on the CI machine;
  - every clip resolves within 900 ms;
  - LRU eviction never removes a pinned form (unit test);
  - a Playwright battle screenshot shows the `xl` foe at 157 ± 5 px on a 720 px reference.

**CD-3 Review tooling** (Sonnet)
- Depends on: `formArtToSvg` only.
- Done when:
  - the tooling generates a contact sheet, line-up, family strip, blind quiz and answer key, look-alike report and clip strips for the pilot;
  - an IoU self-test returns 1.0 for identical forms and less than 0.5 for a quadruped against a serpent yardstick.

**CD-4 Body plans and yardsticks** (Opus)
- Goal: the 14 plans, each with a neutral yardstick form.
- Depends on: CD-1.
- Done when: every yardstick passes lint and gate 1, and the clip strips show plausible motion for each plan.

**CD-5 Pilot: 12 families** (Opus)
- Goal: briefs and art as in §3.9, gates 0–4, and the owner review packet.
- Depends on: CD-1, CD-3 and CD-4.
- Done when: all gates are recorded as passing, and the owner approves or gives notes. **Production does not start before the owner approves.**

**CD-6 Catalog and names** (Sonnet)
- Goal: `regions.ts` with family slots (placeholders until briefs exist), a region allocation solver, `names.ts` and the name checker.
- Depends on: creatures-progression IDs.
- Done when tests show:
  - 800 forms;
  - 60 exclusive and 140 shared forms per region;
  - 1,120 shared entries;
  - the tier counts from §3.5;
  - the per-region type floor and 14% cap;
  - the stage mix within ±3%;
  - family-level membership;
  - name rules enforced.

**CD-7 to CD-14 Regional production, one track per region** (Opus)
- Goal: each region's 28 exclusive families, 6 regional branches and about 17 shared families whose home is that region, in batches of about 10 families.
- Depends on: CD-5 approval and CD-6 slots.
- Done when every batch has a passing review record and its region's owner contact sheet is approved.
- No shared files: each track writes only its own `families/*` folders and review records.

**CD-15 Pilot-B** (Opus): the shelled and tentacled plans, plus one colossal legendary, before those plans enter production.

## 7. Decisions (minor, for DECISIONS.md)

1. **Flat fills with auto cel shade, no gradients or opacity.** The measured busyness comes from 35-colour gradient renders; Q1 confirms this with the owner.
2. **Outline in screen pixels, not authored units.** This removes the MVP's 5.8× line-weight spread.
3. **A fixed 256-unit canvas, with display size set by size class.** Detail density stays uniform, and scale follows a table, not a patch.
4. **Body plans carry bones only; shapes are per family.** This prevents accessory-kit convergence.
5. **Catalog membership per family, with regional branch forms as the only exception.** Evolution never leaves a catalog.
6. **The shared-tier distribution in §3.5.** It is the simplest integer split that hits exactly 320 forms and 1,120 entries.
7. **40 legendaries, 5 per region.** This is genre-typical at 5% and gives every region endgame content (Q2 asks the owner).
8. **No franchise name list stored in the repo.** CLAUDE.md forbids it, so the danger list is written as features and the franchise checks are blind reviews plus web searches.
9. **Stable slug `FormId`s, separate from display names.** This is the MVP lesson.
10. **Review sheets as CI artefacts, with only the Markdown record committed.** This avoids bloating the repo.

## 8. Questions for the owner

**Q1. Rendering look** (art direction)
- (a) Flat colours with one automatic cel shade and a coloured outline.
- (b) Flat colours with no shading.
- (c) Restrained two-stop gradients.
- **Recommendation:** (a). It reads at 48 px and keeps volume. Decide from the pilot sheets.

**Q2. Legendary count**
- (a) 24 (3 per region).
- (b) 40 (5 per region).
- (c) 56 (7 per region).
- **Recommendation:** (b).

**Q3. Player-side view**
- (a) The same three-quarter front view, mirrored (as in the MVP).
- (b) Separately drawn back views, which doubles art work and rig sockets.
- (c) Back views for player-side battle only, with a simplified rig.
- **Recommendation:** (a). The genre convention favours (b), but the cost and consistency risk are high.

**Q4. Owner review cadence after the pilot**
- (a) Pilot only.
- (b) The pilot plus one contact sheet per region.
- (c) Every batch.
- **Recommendation:** (b).

## 9. Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| The quality ceiling of code-drawn art disappoints | Medium | Pilot gate with owner approval; rendering choice (Q1); no production before approval |
| Silhouettes converge within a plan across 800 forms | High | Nearest-neighbour IoU gate; a hook-feature register in `names.ts`; plans are bones only |
| Franchise look-alikes are missed | Medium | Blind reviewer sessions, the danger list, web name searches; §26 counsel review before release |
| Style drifts across 8 parallel tracks | Medium | Lint caps, yardsticks in every line-up, the same review tooling |
| Ecology conflicts with the type targets | Medium | ±15% tolerance; solver reports; world-regions signs off the catalog |
| Motion is reviewed only as still frames | Medium | 6-frame clip strips; owner spot-checks a live build at the pilot |
| 360 lazy modules hurt load time | Low | Grouped into about 40 chunks; manifest-first boot; CD-2 timing tests |
| Catalog ownership overlaps with world-regions | Medium | This area owns membership only; encounter tables and rarity stay with world-regions |
