# STORY1 decisions

Track STORY1: the game intro, first-partner clarity, "what next" guidance, campus life and the dialogue standard. Minor decisions, with their rationale. Each is also listed in `planning/DECISIONS.md`.

## D0. Superseded 2026-12-08: the first partner now comes on campus, early (integrator ruling on owner feedback)

The owner played the intro and said it "is extremely poor and not intuitive. A new player will not figure out what to do." The integrator then ruled that the player gets the first partner within the first two minutes, on campus, followed by a guided practice battle and catch. This reverses D1 below and the story bible §3 ("no starter from the professor"). The owner should confirm it (planning/OWNER-QUESTIONS.md).

- **Chapter 0** (content/story/hub/chapter0.ts) gives the partner: Ashdown shows her own Kindrel, explains Kindrels, and three young ones from the campus garden come forward. The player picks one in the dialogue box, with their portraits on screen.
- **Practice:** Theo, west of the path near the flowerbeds, offers one easy wild battle (level 2) and a catch. A tip on the battle screen teaches it. The player may skip it, and the rest of chapter 0 follows either way.
- **Owner question m1** (the starter counts as caught in the first region entered): every Kindrel met on campus is recorded as caught in the first region the player books (`SliceGame.settleFirstRegion`, called by the travel desk).
- **For the ENTRY tracks:** every region's arrival offer (`starter-offer`, gated `story-count == 0 && !slice-starter-chosen`) is now skipped in a new game, because the partner is already chosen. It still fires for an old save that has no partner, and so does the D1 safety net. ENTRY-tidewater's gate-village offer is therefore a fallback only. A region's arrival should greet the player *and their partner*.

## D1. (Superseded by D0) First partner: offered in the first region, with a game-level safety net

**Problem.** A new player leaves campus with no Kindrel. Today every standard region's arrival scene offers the partner (`starter-offer` event, gated `story-count == 0 && !slice-starter-chosen`), but only when the player enters that region's hub town. The ENTRY-<region> tracks are adding entry towns in front of the hub towns, so a player could walk through a region's first areas with no partner and no idea how to get one.

**Options weighed.**

1. *Offer on campus.* Clearest for the player, but it reverses the story bible §3 ("no starter from the professor; the starter is given on arrival in the first region", enforced by the integrator after I4), and owner question m1 makes the starter count as caught in the first region entered, which a campus starter would break. Reversing approved story direction is the owner's call, so this track does not do it.
2. *Blocked arches*: book only Tidewater until a partner is chosen. Clear, but it removes "any standard region first" (bible §3, world-regions §3.6), which is player-facing scope.
3. **Chosen: keep the offer in the first region, add a safety net, and steer from campus.**

**What the game does now.**

- **Region offer (unchanged, primary).** Each region's own `starter-offer` event still makes the offer, wherever its region track puts it (the hub town today; the Tidewater gate village once ENTRY-tidewater lands). The game turns the event into `slice.starterOffer` as before.
- **Safety net (new, game code).** On entering any area outside the hub while the player has no partner, after that area's own entry scripts have run, the game runs `story.ensurePartner`. If there is still no partner, a short line from the local keeper is followed by the same three-way offer. Because scripts run one after another, a region's own offer always goes first and the safety net then does nothing. A partnerless player cannot leave the first area of any region without a partner.
- **Campus steer (new).** Chapter 0 ends with Professor Ashdown saying where the partner comes from. The travel desk says it again when a partnerless player books a first trip. The goal line says "Book your first trip at the travel desk. Your partner waits there."

**For the ENTRY-<region> tracks.** Nothing is required. To make the offer yours rather than the safety net's:

- emit the event named exactly `starter-offer` (`emit('starter-offer', { region })`);
- gate it with your region's existing starter gate (`story-count == 0`, which the region's story `world.ts` already widens with `&& !<starterChosenFlag>`);
- fire it on `enterArea` of the first area the campus arch leads to, or on talking to someone standing right by the entrance.

If your offer sits deeper in the region, the safety net makes the offer at the region's first area instead, and yours is then skipped.

## D2. Town services: `heal` and `shop` work (for the ENTRY tracks too)

The script commands `{ cmd: 'heal' }` and `{ cmd: 'shop', shop: '<id>' }` now do their jobs in the game. Before this, `heal` only waited and `shop` printed a placeholder line. A town healer may use either `heal` or `slice.heal` (the TOWNS kit's `TOWN_HEAL_COMMAND`). Follow it with `{ cmd: 'setRespawn', area: '<area id>' }` so a beaten player wakes there. A shop clerk ends with `shop`; `townsfolkFor(region).shop(...)` already does this. The shop sells the economy's stock for the player's progress (tier `townTierFor(k, 0)`), in the dialogue box, 1 or 5 at a time.

## D3. Intro and controls

Chapter 0 is the intro: who you are, where you are, what Kindrels are, the eight regions in one box, the goal (halls and crests, then the championship and its High Council), the five rivals, an optional news board, and a closing goal. Controls are not taught in dialogue: the tone lint bans tutorial words in characters' mouths, and the keys differ by device. The HUD shows key hints that follow the last device used: "Next line" when chapter 0 starts, then Move, Run, Talk and Menu once the player first walks free (`hub-controls-taught`).

## D4. Goal line

Always on screen: a pill at the top left of the overworld (tap to fold), and the first thing in the menu. It is worked out from the save (`src/game/story/goal.ts`). Its second line is the region story's own next step (`nextObjective` over the region's objectives), phrased from the objective's area because the objective texts are string keys with no string table yet. When a string table exists, put its text there instead.

## D5. The goal interface, for UX1 (and any screen that shows the goal)

STORY1 owns the goal's text and where it comes from: story flags, hall crests, the expedition, and whether the player has a partner. A screen only displays it.

- **Call:** `gameGoal(g, gameGoalData(areaName), here)` in `src/game/story/goalData.ts`. It returns `Goal` from `src/game/story/goal.ts`: `{ key: string; text: string; detail?: string }`.
  - `text`: one sentence, at most 70 characters (a test checks this). Show it after a "Next:" or "Goal:" label.
  - `detail`: an optional second line, smaller: the region story's step or the crest count.
  - `key`: stable for a kind of goal. When it changes, the goal is new; that is when to highlight it.
- **Arguments:** `areaName(id)` gives an area's display name (the play loop passes `cache.get(id)?.meta.name`). `here` is the player's current region, or `'hub'` on campus.
- **How the slice wires it today:** `startPlay` passes `goal: () => gameGoal(...)` into the HUD (`MenuDeps.goal` in `src/game/slice/menu.ts`). The HUD reads it every half second for the goal box and when the menu opens. A new menu (UX1) should take the same `goal()` callback and show `text` and `detail` on the player card. The old menu block (`data-slice="goal"`) can then go.
- **Wording changes:** a new phrasing goes in `src/game/story/goal.ts` (STORY1's file), not in the screen.

## D6. Round 2, from the blind playtest (planning/playtest/human-1/REPORT.md)

- **Gates have one naming scheme.** Each campus gate is named after its region ("Tidewater gate", "Starwell gate"), on its sign, in its closed-gate message, at the desk and in the goal line. Before, two gates were both called "south-west". `HUB_GATE_WHERE` says where each one stands ("at the east end of the main path").
- **The goal points the way.** On campus the goal has a target tile (the desk, Theo, Ashdown, the booked gate), and the HUD's "Next" box shows an arrow and the step count ("↓ 17 steps south"). There is still no in-world marker on the open gate: the world renderer draws open and closed gates the same way, and that renderer is not STORY1's. Recommended for the world track: a visible open state for a booked gate.
- **The desk is easier to find:** a plaza sign facing the green points to it, its own sign is clearer, and the pointer leads to it.
- **The desk is honest about one-way trips.** Before the list it says the trip is one way until the region is finished. A booking asks "Book the …? You can't come back until it's done." with "Book it" or "Not yet", so Enter-mashing can't book by accident.
- **Desk options** carry a one-line flavour and the level band (the band is the same for every option at a given k, so it is no basis for choosing). A ★ marks the regions that suit the player's first partner. On a first trip, the desk says which regions suit that partner.
- **Partner tips.** After the choice, Ashdown says what the partner beats and what kind of region suits it for a first trip, without naming a region. The table is `HUB_PARTNER_TIPS` and `HUB_REGION_INFO`, from the regions' first trainers and first halls (genre-standard chart): Brimbub suits the Terrace Highlands and the Canopy Ruins, Dripseed the Tidewater Delta and the Fjord Isles, Puffwick the Starwell Desert.
- **No false affordance at the university.** The dirt path that ran into its wall is gone. A sign there says the lecture halls are shut while students are on expeditions. The building has no drawn doors.
- **The intro's first question** has three answers ("What kind of partner?" added). Every answer reads after "Would you like a partner of your own?".
