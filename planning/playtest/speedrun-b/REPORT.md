# Speedrun B playtest report (FINAL)

Runner b, first region requested: Canopy. Build: `origin/main` e43980ef, `npm run build:e2e`, `?test=1&speed=8` (only test parameter). Chromium 1280x720, keyboard plus clicks on visible UI only. No source, docs or hooks read.
Screenshots: `shots/` (JPEG, 1280x720, about 400 frames, under 25 MB). Key ones are named in the text.

**Honest summary:** I ran for about 1 h 40 min of real time of the 3.5 h allowed and reached **1 crest out of 6** (Rootfall Hall). I never reached the second hall, a second region, the championship or the High Council. I stopped because progress had become a grind loop (see section 2) and I judged more hours of the same would add no new information. Team at stop: Brimbub L11 Fire/Poison, Nutgrub L10 Bug, Mulchip L10 Bug, Fieldbore L8 Terrain, Rushpip L7 Air, 730 marks.

Confidence labels: **[High]** I saw it directly and repeated it; **[Med]** seen once or inferred from one or two samples; **[Low]** guess.

## 1. Route and progress timeline (real time since New Game)

| Real time | Milestone |
|---|---|
| 0:00 | Title, New game, pick a look, Meridian hub intro (about 60 Enter presses), partner Brimbub |
| ~0:08 | Practice catch with Theo, travel desk |
| ~0:11 | Travel desk offered Canopy Ruins, so Canopy is first (see bug B2 about my first attempt) |
| ~0:12 | Mossgate (Canopy gate town), Fernroot Trail grass, first wild fights, caught Mulchip |
| ~0:20 | First hall attempt at 5 HP: whiteout, 120 marks |
| ~0:25 | Rootfall Hall: 3 trainers then leader Briony Marrow, **crest 1**, +1200 marks |
| ~0:35 | Trail trainers east (Hollis, Warden Effie Thorne etc.), caught Fieldbore and Rushpip |
| ~0:50 | Pyramid Hall: first trainer Anouk won, leader (5 Kindrels, L10 Rock-heavy) wiped me. Whiteout cost 1200 marks |
| 0:55-1:25 | Grinding Canopy grass, shopping, shop hunt, Highbough town reached (3 min walk, not gated) |
| 1:25-1:40 | Road trainer Jory (3 Kindrels L6-8, Rock/Psychic/Dark) beat my L10 team **twice** in a row (120 marks each). Stopped. |

Money: 2920 at peak, 730 at stop (850 bought salves, 1200+240 whiteout fees).

## 2. Core gameplay

**Is battling fun or a chore?** Chore after the first hour. [High]
- The type triangle display is genuinely good: every move card shows Strong/Even/Weak and a one-line description, and the enemy card shows what you have learned. Choosing the right move is a real decision for the first few fights.
- But every fight is 4-12 turns of "attack, wait about 3.5 s of animation/text at speed 8, press Enter twice". A routine trainer with 3 Kindrels is 8-10 minutes of real time. [High]
- No way to skip or speed the battle log beyond text speed. Text speed Instant exists; I used Fast/Instant.
- Stamina: each move costs 10 of 100 stamina (shown only in the info drawer), so stamina rarely matters in short fights. "Rest" exists. [Med]
- Status moves (Dig In, Mud Fling accuracy-down, Battle Cry) work but the stat stages are shown as small pills; ACC -3 was visible and useful.

**Is catching worth it?** Yes, cheap and it works. 3 of 3 attempts succeeded on the first or second Capture, "Captured after 3-4 turns". But capture quality is not explained and the only Field Orbs I had were the starter ones; Bag shows "None left" in wild battle after a couple of uses, which is a soft signal I should buy more. [Med]

**Do levels and the difficulty curve feel fair?** Not after Hall 1. [High]
- Hall 1 (Rootfall) was fair at L7-9 with a Fire starter vs Grass/Bug: Fire Strong, easy once I stopped mashing Enter and read the matchup.
- Hall 2 (Pyramid) leader fields 5 Kindrels around L10 and all Rock. My Fire/Poison starter is Weak with both moves, Bug is Weak, Air is Even. Only Terrain (Fieldbore L6-8) was Strong. I lost with a full team of L9-10. [High]
- Ordinary road trainers: Jory (Mythroll L8, Maltap L7, Outcrag L6) beat a **full-HP L10 team twice**. Outcrag (Fighting/Rock) is Weak/resisted to Bug, Fire and Air, and my fastest route to beat it was Terrain. Mixed-type enemies mean the player's team needs coverage the game never tells them to build. [High]
- Wild Kindrels in grass are L3-5, so they give almost no XP to a L10 team (one fight is about 10-15% of a level bar, and a L4 Onyxcoil still took Nutgrub from 22 to 2 HP). [High]

**Grinding needed:** Yes. I fought about 12 wild battles plus 7 trainer battles between 0:55 and 1:40 and gained about 1 level per team member (L9-10 to L10-11). To fix the matchup problem the player needs 2-3 more levels on Terrain/Air and probably one Water or Grass member. At the rate I saw, that is 20-30 minutes of grinding per level band. [Med]

**Money and items:** Tight. Shop sells only Field Orb 100, Mending Salve 150, Clearwater Drops 150. Mending Salve heals about 7-10 HP (Nutgrub 2 -> 9) at level 9, i.e. about 25% of a bar for 150 marks, which is poor value compared with the free healer. Marks come only from trainers: 120-360 per trainer, 1200 for a hall leader. The whiteout fee takes **1200 after losing a hall leader, 120 after losing a trainer**, so one hall loss erases the previous hall's reward. [High]

**Are the halls a fair challenge?** Hall 1: yes. Hall 2: no, not for an unprepared player. Halls are fair only if you bring the right type; nothing in the game says "Pyramid Hall is Rock, bring Water/Grass/Terrain" before you walk in (the NPC outside says nothing on types). [High]

## 3. Progression and navigation

**Is it always clear where to go next?** Mostly yes for the story, no for everything else.
- The top-left "Next: ..." box is excellent and always present. It did show conflicting information after I reached Highbough: "Next: Win the crest at Pyramid Hall." with the sub-line "Story: head to Highbough." for the entire second half of the session even after I had visited Highbough. [High]
- Lost time: finding the shop in Rootfall took about 15 minutes (the long striped stall in the middle of town is decoration; the real shop is a building NE of the junction with the clerk standing in front). [High] Finding the Rootfall Hall entrance took 4-5 minutes (the elder says "north end of town" and the door is a small arch). [High]
- The in-game Map (Menu, Map) is a node graph, not a spatial map, so it tells you *which* areas connect but not how to walk there inside a town. A node-graph "Highbough, Unexplored hall / route / town to the east" is useful for planning but I could not tell how to reach the unexplored side from Highbough (there is a ladder per NPC dialog "Up the ladder", plus boardwalks, which I never found in 10 minutes). Stuck about 10 min. [High]
- The healer is the white-cap NPC beside each town's rest house; the whiteout teleports you to the *last* healer, which was always Mossgate even when I lost 3 minutes' walk away in Highbough. A healer in Highbough was never found by me. [Med]
- Trainers re-challenge after whiteout: Jory fought me on the same road after I had already beaten him (rematch with full HP). Defeated road trainers also stand in 1-tile-wide roads and block them (Mabry, Jory, etc.), so every trip needs detours. [High for blocking, Med for "rematch after whiteout resets"]
- Travel desk first-choice: my first run through the desk listed only "Tidewater Delta" as the first offered region (Canopy was not offered first) because Enter while mashing dialogue selected the first card. On the second run the desk listed five regions including Canopy Ruins. I took Canopy. This could be a state-dependent list or just my mashing; Confidence **Low** on the cause, **High** that it happened on the first run. See bug B2.

## 4. UI and UX

Press counts are for 1280x720 keyboard.

- **Title/New game:** The prompt says "Press Enter to begin" but the first Enter does nothing until the canvas has been clicked once (keyboard focus not on the game canvas). Then Enter works. [High, B1]
- **Look picker:** Enter selects a card but a separate Start button needs Right-Right-Enter or a click. 3 presses. [High]
- **Dialogue:** typewriter text needs 2 Enter presses per line (finish text, then advance). The Meridian intro is about 60 Enters at speed 8. Text speed Instant halves it. Reasonable, but no "skip all" for first-time-seen intros. [High]
- **Overworld:** Shift to run works (about 6 tiles/s) but is not mentioned anywhere I saw; I only knew to try it. [Med] Walking uses arrows with tap-to-turn then hold. NPCs block 1-tile roads.
- **Menu (Esc):** Excellent: Party, Bag, Catalog, Map, Type chart, Options, Save, Title screen, with a left sidebar showing marks, 6 crest slots, 8 horizon slots, caught count and the Next goal. Arrow navigation works. Escape both closes *and* reopens the menu (a second Esc in the overworld reopens it) so over-pressing Esc re-opens it. [High]
- **Party screen:** Shows level, types, HP bars. No move list, no stats, no reorder button that I found. After switching in battle the party order silently reshuffles. [Med]
- **Shop:** Choosing an item needs a mouse click; Enter after Arrow did nothing visible three times (arrow focus ring not shown on the second selection). With the mouse it was easy: item then "1 for 150" / "5 for 750" / Back. Good bulk option. [High]
- **Battle menu:** Fight / Switch / Bag / Capture / Run / Call + Log. Strengths: type pills and "Strong/Weak" tags; text-rich move description at the top. Weaknesses:
  - After intro text, keyboard focus often starts on **Log** (or on a Kindrel card at top-left) instead of Fight, so a blind Enter opens the Battle log drawer instead of attacking. This happened about 15 times. [High, B3]
  - Left/Right focus moves through the *enemy and player info cards* (the card outline turns yellow) before reaching the buttons, so "Left x4" is needed to reach Fight from Call. Enter on those cards opens an info drawer. Useful but surprising. [High]
  - Switch list: dashed card = fainted. Fine. Call menu: Analyse / Focus / Rally / Withdraw show only CP dots, no descriptions in the list. [Med]
  - "Send in a Kindrel for A." (a placeholder letter 'A' left in the string) appears every time a Kindrel faints. [High, B4]
  - Bag in battle: choose item, then choose target, then confirm = 3-4 presses. OK.
- **Options:** Type hints Always/Once seen/Never, text speed (Slow/Normal/Fast/Instant), music/SFX sliders, mute. **No difficulty setting.** I set text speed to Fast. [High]
- **Visuals:** Clear, readable, good-looking type pills and move cards. Overworld sprites are small but legible; the HUD "Next:" box overlaps the top-left tile area but not important content.

## 5. Bugs

| # | Severity | Bug | Repro |
|---|---|---|---|
| B1 | Med | Title screen: "Press Enter to begin" does nothing until the canvas is clicked once. | Load `/?test=1&speed=8`, press Enter immediately: nothing happens. Click the canvas, press Enter: it works. |
| B2 | Med | First New Game: while mashing Enter through the Meridian intro and the travel desk dialogue, I was sent to **Tidewater Delta** (the first listed card) instead of Canopy. A second playthrough listed 5 regions with Canopy Ruins as card 3 and let me pick it. Cause not clear (list order changes with state, or the first card is auto-confirmed by mashing). | Reach the travel desk in the Meridian building (south-east), press Enter 3-4 times without reading the list. |
| B3 | Med | Battle command focus starts on the Log button after the intro text if any arrow key was pressed during the animation; Enter then opens the Battle log. Also Left from the first button goes to the enemy/player info cards. | Start any trainer battle, press an arrow key during "wants to battle", then press Enter. |
| B4 | Low | Faint prompt reads "Send in a Kindrel for A." (placeholder letter A). | Let any of your Kindrels faint in a trainer or hall battle. |
| B5 | Low-Med | Next tracker contradicts itself: "Next: Win the crest at Pyramid Hall." with "Story: head to Highbough." shown for the whole time after I reached Highbough. | Reach Highbough (east of Pyramid Hall road) after crest 1 and open the menu. |
| B6 | Med | Trainers you beat re-fight at full HP after a whiteout (Jory); defeated trainers also keep blocking 1-tile roads. | Beat Jory, lose a later fight, walk back to Jory's junction. |
| B7 | Low | Shop: after pressing an arrow key the selected row focus ring is not shown, and Enter did nothing. Mouse works. | Talk to the Rootfall clerk, press Right then Enter. |
| B8 | Low | A stray extra Escape in the overworld re-opens the menu (toggle). | Press Escape twice in the overworld. |

No crashes, no black screens, no hard soft-locks. Several 15-minute navigation stalls but they were "lost", not stuck.

## 6. Pacing and fun

- **Fun:** Hall 1 as a matchup puzzle; seeing "Strong" on the right card; catching a Terrain Kindrel that suddenly made Hall 2 less hopeless; the Menu sidebar. The art and type pill system look good.
- **Dragged:** the Meridian intro (about 60 Enters), every trainer fight (8-10 min each at speed 8; at normal speed this is slower), the 1.5-minute walk from Pyramid Hall back to the healer after each whiteout, the 15-minute shop search, all grinding (wild Kindrels are too low-level to be worth fighting).
- **Frustrating:** road trainers (Jory) that a full-HP team loses to twice, with a flat 120-mark penalty and a 1200-mark penalty for halls. By the third loss I would quit as a real player.
- **Rough pace estimate:** Hall 1 in 25 min. Hall 2 was not beatable in the next 75 min of play.

## 7. Top 15 issues, ranked by impact on a real player

1. **Difficulty spike at Hall 2 with no preparation signal.** The leader fields 5 Rock Kindrels at L10+ and the player's starter line is Weak. Nothing tells the player to bring Water/Grass/Terrain/Fighting. (Section 2) [High]
2. **Grinding is ineffective.** Wild Kindrels at L3-5 give ~10% of a bar to a L10 team. The player cannot level the team in a sane time. Raise wild levels in later routes or add Exp scaling. [High]
3. **Road trainers out-level a full L10 team.** Jory (L6-8, three mixed-type Kindrels) beat me twice; there is no visible level hint on trainers before the fight. [High]
4. **Whiteout fee is invisible and scales to your money.** Hall-leader loss = 1200 marks, enough to wipe out the previous reward. Show the fee in the "Battle: Hall leader" intro or cap it. [High]
5. **Battle speed.** 8-10 minutes per trainer fight at 3.5 s per turn plus 2 Enters per message; no "fast battle" toggle that skips damage animations. [High]
6. **Battle focus lands on Log / info cards**, so blind Enter opens the Battle log, and Left from Fight moves onto the HP cards. Default focus should be Fight every turn. (B3) [High]
7. **Navigation inside towns.** The Map is a node graph only; shops, healers, halls are not marked. Shop search 15 min, hall entrance search 5 min, Highbough exits 10 min. Add a town map or NPC signposts. [High]
8. **Next tracker contradicts the story line** after Highbough. (B5) [High]
9. **Healer distance.** Whiteout teleports to the last healer (Mossgate), 3 minutes from Pyramid Hall and Highbough; there is no Highbough healer that I could find. [Med]
10. **Trainers block 1-tile roads and re-battle after a whiteout** (B6). [Med]
11. **Mending Salve heals only 7-10 HP for 150 marks**, worse than the free healer; the shop has no stronger heal and no Revive equivalent in stock. [Med]
12. **Faint prompt placeholder "Send in a Kindrel for A."** (B4). Easy fix, unprofessional. [High, low impact]
13. **Title screen first Enter ignored** (B1) and the look picker requires an extra mouse click or 3 arrow presses to start. [Med]
14. **Shop keyboard focus** (B7) and Esc toggling the menu (B8). [Low]
15. **No difficulty option** in Options, and no hint in the UI that Shift runs. [Low]

## Notes on methodology and limits

- I wrote helper scripts (Playwright) for: mashing Enter while the dialog box is on screen, walking with automatic detours, switching Kindrels, repeating a chosen move, and a grind loop that walks in grass and mashes battle prompts. They decide *nothing* about where to go; all routing was from what I saw on screen.
- Real time includes about 12 minutes of my own driver crashes and restarts (the first driver lost the browser every restart; I moved to a persistent browser profile so the in-game save survived).
- I did not reach: Hall 2 victory, Region 2+, the championship or the High Council. Anything about those parts of the game is outside what I saw.
- Screenshot names in `shots/`: `s7`/`s8` travel desk, `s107`-`s143` Hollis and Effie trainer fights, `s191`-`s214` Pyramid Hall, `s240`-`s244` shop, `s262` Map, `s221` Party, `s233`-`s235` Options, `s283`-`s290` battle log and info drawers, `s308` final whiteout.
