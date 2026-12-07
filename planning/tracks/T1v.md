# T1v — Creature style v2: MVP finish and more body plans

**Model:** Opus. **Depends on:** T1, T11 (merged). **Drafts:** `creature-design.md` §3.1 (why the MVP looked busy), §3.2 (style guide v1, which this track replaces), §3.3 (rig and data format), §3.7 (review gates), §3.9 (pilot); `planning/art-review/pilot-a/pilot-a.md` (pilot A results and its "still weak" list).

## Owner decision (gate M2, 2026-12-07)

The owner compared pilot A with the MVP's creatures and said:
- "The creatures look cartoonish. The MVP version is better."
- "We need more families if we want 800 creatures. There are too many repetitive ones."

The owner approved this plan:
1. Switch rendering to the MVP's finish: gradient shading, highlights, detailed eyes, markings.
2. Grow body plans from 14 to about 30, with no plan above about 8% of families.
3. Run a second pilot of about 20 families, each on a different body plan. That pilot is the next track, not this one.

The owner will not review the result. The integrator reviews it, with a blind review by a fresh reviewer. Production starts when those pass.

**The integrator's reading, which this track follows:**
- Take the MVP's *finish*: volume, gloss, eyes, markings, believable animal anatomy.
- Keep the fixes for what §3.1 found wrong with the MVP:
  - accessories that ignore anatomy (bracers, belts, gloves, forehead stickers, blush and whiskers on every animal);
  - detail that turns to speckle at icon size;
  - variety by accessory instead of by body mass;
  - no size system.
- The owner earlier called the MVP creatures "too complex and sometimes odd" (`design/GDD.md` v0.53). The new rules must answer both comments: polished and believable, not busy and not odd.

## Reference: the MVP (read-only)
- **Repo:** the MVP repo at `/home/user/Catch-em-all` is frozen. Read it; never edit it. It has the same owner, so you may copy or adapt its *rendering code*. Do not copy its *species designs*: several carry look-alike risk, for example Zapwhisk's lightning-bolt tail.
- **Techniques to study:**
  - `src/art/svg.ts`: `volumeGradient`, `linearGradient`;
  - `src/creatures/kit-b.ts`: `eyeArt`, the house eye (glossy dark ball, coloured iris in the lower half, two highlights), plus volume and far-side gradients;
  - `src/creatures/kit-c.ts` and `kit-e.ts`: eye variants, glows, the paint-order builder;
  - `src/creatures/rig.ts`.
- **Live preview:** `cd /home/user/Catch-em-all/dist && timeout 1800 python3 -m http.server 4312`, then open `http://localhost:4312/?scene=art&ids=a,b,c`. Wait about 20 s for the bake. Stop the server when done.
- **Creatures the owner's comparison was based on:** zapwhisk, stormine, banditail, settmaul, voltvesp, dynamadillo, furnaxel, pendulord, rimeplume, dawnokapi, twigstride, crucibeetle, loamcoil, prickit.
- **Screenshots** (in the integrator's scratchpad folder `/tmp/claude-0/s/884946398312/scratchpad/`):
  - `mvp-art12.png` and `mvp-art.png`: MVP creatures;
  - `pilot-shot.png` and `pilot-shot-2.png`: pilot A.

**Integrator's comparison, to start from:**

| | MVP | Pilot A |
|---|---|---|
| Shading | Soft volume gradients and gloss | Flat colour plus one crescent |
| Eyes | Coloured irises, catchlights, expressive lids and brows | Dot eyes |
| Anatomy | Believable animal anatomy | Blob bodies with stubby legs; the hook looks pasted on |
| Line | Varied interior lines | One heavy outline |
| Colour | Varied palettes | Many brown and tan families |

## Owned paths
- `src/engine/art-render/`, `tools/art-review/`, `content/art/`, `content/families/<the 12 pilot families>`, `planning/art-review/`.
- `planning/creature-design.md` §3.2 and §3.7 only. Keep v1's text under a "Superseded (v1)" heading; never delete a superseded decision.
- **`src/contracts/art.ts`**, allowed for this track only:
  - `BODY_PLAN_IDS`, `BONE_IDS`, `SOCKET_IDS` and `ANATOMY_TAGS` if new plans need them;
  - `EyeSpec`;
  - new optional rendering fields on `Prim`, `ArtPiece` and `FormArt`.
  - Do not touch `FormArtManifestEntry` or anything the battle view (T17, running) reads, beyond adding union members.
- Small hook points in `src/game/art/` (T11's runtime) only if gradients or new fields need them to bake. Keep every T11 test passing.

## Goal
1. **Rendering v2** (`src/engine/art-render`). The renderer derives the finish from the palette. Authors do not hand-place gradient stops.
   - **Volume shading per piece.** Light, base and dark stops come from the slot colour. Far-side limbs and pieces are darker, as in the MVP's `far` gradients. Add a per-piece surface option (for example matte, fur, glossy, chitin, stone, gel) that sets gloss and highlight.
   - **Eyes.** The house eye with a coloured iris from a palette slot and catchlights. Offer about 10 or more styles (lid shapes such as keen, sleepy, stern, wide, slit; bead and visor for small or construct forms), so faces differ across 360 families. Brows only as anatomy (a brow ridge), never as stickers.
   - **Markings.** Stripes, spots, bands, masks, patches and dapples, as data, clipped to their parent piece. One mark family per piece.
   - **Line.** Keep the derived coloured outline at a fixed screen-pixel width. Interior lines are thinner, and their weight may vary.
   - **Ground shadow.** A soft ellipse under each form, shared by every form.
   - **Icon level of detail.** At 48–64 px, drop markings and fine lines below a pixel threshold and keep the silhouette and eyes. Check every form at 48, 64, card and battle size.
   - **Palette identity.** A form still has 3–4 authored slots, and the lint counts slots, not gradient stops. Fix pilot A's brown-and-tan sameness: the hue-spread check across a batch must pass with real variety.
2. **Lint v2.**
   - Replace the v1 bans (gradients, opacity, glows) with caps measured between pilot A and the MVP medians (§3.1 table). Report the numbers you chose and why.
   - Keep: the size system, silhouette fill, the hook visible in solid black, stage IoU ≤ 0.85, the three-feature rule (markings may count separately), and anatomy agreement.
   - Add a banned-accessory list: worn items (bracers, belts, gloves), type stickers, and blush or whiskers on non-mammals.
3. **Body plans: from 14 to about 30.** Choose between 26 and 34 and give the reasons.
   - A plan is anatomy: bones, sockets, stance and motion. Never surface parts or accessories.
   - Each new plan must read differently from every existing plan in silhouette at 48 px.
   - Candidate ideas, to keep or reject on merit: sprawling lizard, hopper (frog or toad), long-necked grazer, wader bird, flightless runner bird, bat-winged mammal, primate or arboreal climber, upright rodent, pinniped, flat ray, eel, crustacean, arachnid (eight legs), centipede or segmented crawler, worm or larva, mantis-like, moth or butterfly, jelly, snail or slug, mushroom, cactus or succulent, coral or colony, golem or construct, object-animate (the MVP's clock idea), wisp or ghost, cloud.
   - Add one yardstick per new plan, like T1's 14, and make every yardstick pass lint v2.
4. **Plan-share cap.**
   - A content validator: no body plan may hold more than 8% of the 360 family slots, which is at most 28 families (`tools/catalog-solver` has the 360). Put both numbers behind named constants.
   - Once there are at least 50 families, warn when a plan holds more than 8% of the current families.
   - Add a same-plan look-alike warning: two families' finals on one plan whose silhouette IoU is above a threshold you choose.
5. **Display size.**
   - Kindrels battle heights are 64–196 px at the 720 px reference (m = 100 px).
   - The MVP drew a median creature at roughly 150–180 px. That is the integrator's estimate from `src/ui/battleFit.ts`: `battleScale` with foe cap `h * 0.25`. Measure it.
   - Judge whether the v2 finish reads at the current heights. If it does not, *propose* a size table in your report with screenshots. Do not change `SIZE_TABLE`: the battle view (T17) is laying out against it.
6. **Redraw pilot A's 12 families (30 forms) in v2.**
   - Keep their concepts and briefs.
   - Fix the weaknesses listed in `pilot-a.md`: Vaultmanta reads as a seal, Raydrake's wings are busy at icon size, Kiteray's feet vanish, Echolet is generic, and Stiltsprout and Mangrovern share a stance.
   - Where an existing family suits a new plan better, you may move it to that plan.
7. **Review packet.** Regenerate the review page under `planning/art-review/pilot-a-v2/`, with:
   - each family at 48, 64, card and battle size;
   - v1 beside v2;
   - four MVP creatures beside four v2 creatures at the same pixel sizes;
   - all yardsticks on one sheet;
   - the silhouette and type quiz.
   The integrator publishes it and runs the blind review.

## Out of scope
- Pilot B's new families (the next track).
- Production families.
- Every contract file except `art.ts`.
- `src/game/battle/` (T17).
- The size table (proposal only).

## Acceptance
- `npm run check`, `npm run build` and the e2e suite pass. If the art-render snapshot changes, explain why in the pull request.
- Lint v2 fixtures: a set it must accept and a set it must reject, including each banned accessory and each cap.
- About 30 plans, each with a yardstick that passes lint v2. The plan-cap validator fails a fixture with 29 families on one plan.
- The 12 redrawn families pass gates 0–4 under v2, including the batch hue-spread check.
- At 48 px no drawn stroke or detail shape is thinner than 1.5 px (a level-of-detail test).
- **Speed (T11's acceptance):** `ensureFormArt` for the 12 pilot families at `rig` takes under 250 ms in Chromium. If gradients break that, report the numbers.
- **Size:** report art code size per family against the 8–20 KB budget (`architecture-tooling.md`). Propose a new budget if needed.

## Report
Include:
- the pull request number and CI result;
- the MVP techniques you adopted;
- the caps and why;
- the final plan list with one line each;
- the size proposal, if any;
- contract changes in `art.ts`;
- minor decisions for `DECISIONS.md`;
- weak spots you see in your own redraws.
