# STARTERS-CORE status

Owner direction v0.63 (2026-12-08): "a starter in every region". The university campus gives no Kindrel. Each of the eight regions offers its own three first partners (level 5) in a short welcome on the first arrival in its friendly first town. Branch `claude/starters-core`, based on main `b4b5da7`. It merges `claude/fix3b` (DONE), `claude/starters-data` (DONE) and `claude/fix3a` (DONE). The rulings are in GDD §15 ("OWNER DIRECTION (v0.63)"), with a changelog row for 0.63. The minor decisions are in `planning/decisions/starters-core.md`.

## What changed

**Campus** (`content/story/hub/chapter0.ts`, `content/hub/world/scripts.ts`, `src/game/slice/story.ts`)

- Chapter 0 plays its three scenes back to back. The professor introduces Kindrels (with Pip on screen), the halls, the crests and the goal, and says the first partner waits in the region the player picks. Then come the five classmates, and the plan ends at the travel desk.
- There is no starter pick and no practice catch on campus. `src/game/slice/tutorial.ts` is removed.
- The professor, the rivals, Theo (now one tip), the store, the news board and the travel desk all stay. Ashdown's and Ines's lines now say the partner waits in the region. The goal line no longer has a "practice with Theo" step.
- A player with an empty party can book a trip. Every battle path still refuses an empty party (`battleBlocked`, the trainers' "No partner yet" branch). There is no grass on the walk to the desk.
- Old saves are handled. A campus partner that an old save settled into its first region (`settleFirstRegion`, kept) skips that region's welcome. Completed regions skip it too.

**Regional welcome** (`src/game/slice/welcome.ts`, with the words in `content/story/welcome.ts`)

The welcome runs on the first arrival in the region's first town (`RegionDef.hubArea`), queued after the region's own intro, so the same greeter goes on talking. The eight guides are Wren Alder, Gatewarden Pell, the Starwell gate warden, Gatekeeper Brenna, Ranger Oriel Fenn, Warden Bryn, Greeter Wren and Gate warden Odile.

1. **The offer.** The three cards come from the region pack (`regionStarters`), with the "Bring … along?" confirm. FIX3b's burst guard holds a burst of Enter at both the cards and the confirm. The partner is recorded as caught in that region (`capture.regionId`, GDD §3), so it may battle in that region's halls. A seasoned player hears that the halls take only local Kindrels. A full party sends the partner to storage, with one line saying so.
2. **The practice catch.** It is offered as a choice. Every try refills the guide's five orbs and rests the partner, and the player's own orbs are set aside and restored afterwards. A lost practice is not a whiteout. The practice Kindrel is a local stage-1 species that every starter on offer can hurt at 1× or better and that hits none of them at 2× (`fairPractice`, tested for all eight regions).
3. **Five Field Orbs**, plus one line: "The store with the blue roof sells more."
4. **The mending house** (red roof).
5. **The first goal**: the crest at the region's first hall, and its type.

The welcome is at most 10 boxes plus one per practice retry; a test caps it at 12. Each step sets its own flag, so a game closed part way resumes without a second partner or a second gift. Later visits skip the welcome.

The region arrivals' own old first-partner blocks are removed game-side (`withoutStarterOffer`). The arrivals' other lines still play.

**Data interface.** `src/game/campaign/regions.ts` reads `content/regions/<r>/starters.ts` (`STARTERS`, matched by shape) into `RegionPack.starters`. The temporary fallback (Brimbub, Dripseed and Puffwick) was used until `claude/starters-data` landed, and is now deleted: a region without the file is a content error. The old trio survives only as `STARTER_FORMS`, which covers old saves, the `&partner=` test start and the title art.

**Merges**

- **FIX3b** (DONE): its picker takes a list or a getter. Its burst test now reaches the cards in Cradlewater.
- **STARTERS-DATA** (DONE): the early-counter test keeps only the regional run, as their status asked.
- **FIX3a** (DONE): its campus practice and its desk orb gift give way to the welcome, which gives five orbs. Its live goal line, hall directions, map marker and desk reasons are kept.

**Smaller fixes found on the way**

- The controls panel that chapter 0 ends with covered the middle card on arrival, so it is now hidden when the cards open.
- The first practice pick (Tidewater's Boughkin, a Grass type) beat a level-5 Dripseed in the browser. This led to the `fairPractice` rule.

## Screenshots

These are in `shots/`. Desktop is 1280×720. Pixel 7 is shown at 432 px wide, downscaled from the device size.

| | Desktop | Pixel 7 |
|---|---|---|
| Before: the campus offers the old trio | ![](shots/before-campus-pick-desktop.png) | ![](shots/before-campus-pick-pixel7.png) |
| Before: the campus after the pick | ![](shots/before-campus-after-desktop.png) | ![](shots/before-campus-after-pixel7.png) |
| Before: Cradlewater arrival, no offer | ![](shots/before-region-arrival-desktop.png) | ![](shots/before-region-arrival-pixel7.png) |
| After: the campus at the end of chapter 0, empty party, goal at the gate | ![](shots/after-campus-desktop.png) | ![](shots/after-campus-pixel7.png) |
| After: Cradlewater, the guide's welcome | ![](shots/after-region-welcome-desktop.png) | ![](shots/after-region-welcome-pixel7.png) |
| After: Tidewater's own three cards | ![](shots/after-region-pick-desktop.png) | ![](shots/after-region-pick-pixel7.png) |
| After: a burst of 6 Enters on the cards | ![](shots/after-region-confirm-desktop.png) | ![](shots/after-region-confirm-pixel7.png) |

RESULTS_PLACEHOLDER
