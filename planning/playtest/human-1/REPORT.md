# Playtest report: human-1 (first-time player, blind)

Build: `npm run build:e2e`, `vite preview`, Chromium 1280x720 at `?test=1&speed=4`. No other URL parameters, no JS hooks, no source or design docs read.
Screenshots: `planning/playtest/human-1/shots/` (74 kept, 4.8 MB). The raw log is `planning/playtest/human-1/log.txt`.

## 0. How to read this report (limits and honesty notes)

- **Wall-clock play time was about 85 minutes, not 2 hours.** The session started at about 05:49 UTC and this report was written from about 07:15 UTC. I kept playing until I ran out of useful things to try; see "Not reached" below.
- **Input was scripted, not human-speed.** I sent keys and mouse clicks through Playwright and used shell loops for grinding (walk around in grass, press Fight, press Continue). Everything went through keyboard and mouse, but a real person is two to three times slower per action and would read more. Timings below are my wall-clock times, so a real new player would take longer. The pacing problems (gate hunt, grinding) would feel worse for a human, not better.
- **Some choices were made by my own Enter-mashing, not by judgment.** In two places I advanced dialogue with repeated Enter and the default option was taken: the **starter** (I got Brimbub, Fire/Poison) and the **first travel-desk booking** (Tidewater Delta). I did capture the starter-choice screen (`shots/n6.jpg`) and the travel-desk choice screen (`shots/w5b.jpg`) afterwards, so the UI criticisms of those screens are real. The consequences (a hard-countered starter) are partly my doing, though the game gave me no information to choose better.
- **`speed=4` hides battle text.** The per-hit messages ("Strong hit.", "It's super effective") scrolled past too fast to read, so I opened the Battle log to find out what happened. At normal speed a player would see them. Anything I say about unreadable battle messages applies mostly to speed 4.
- **Audio: I cannot judge.** I never verified any sound in this headless run.
- One run, one starter, one region. I did **not** reach: a shop, a second region, a hall battle, or the story beyond the intro. Details in "Not reached".

## 1. The first 10 minutes, minute by minute

Approximate wall-clock time from my first screenshot (05:49). Was it clear what to do? Short answer: the first 3 minutes are clear (the menus are labelled). Minutes 3 to 10 are not.

| Min | What happened | Clear? |
|---|---|---|
| 0:00 | Title screen: dark background, the title "Kindrels: Eight Horizons", one "New game" button (`shots/s000.jpg`). My Enter presses did not start the game; a mouse click did. | Mostly. No hint that Enter works on the button. |
| 0:30 | "Choose your look": four character looks, Back/Start (`shots/t003.jpg`). No name entry. | Yes. |
| 0:45 to 3:00 | Intro with Professor Margo Ashdown and five other students (Cassia, Theo, Nadia, Kasimir, Rafe). About 60 Enter presses; every line needs two (finish the typewriter, then advance). Four dialogue choices appear. They change only the next reply and do not seem to matter. | Readable, but long before I could move. |
| 3:00 | Control returns. No objective, no controls help, no mention of M or Escape. The screen shows Margo and a huge beige block (`shots/w1.jpg`). I read the block as a building wall. It is a walkable plaza (`shots/e2.jpg`). | **No.** |
| 3:00 to 4:30 | I opened every menu (Party, Bag, Catalog, Map, Sound, Save). Party is empty with no message (`shots/m02.jpg`). Map showed "Open" cards that I took for labels (see issue 11; I was wrong, they are clickable). | Menus themselves are clear. |
| 4:30 to 6:00 | Walked south because Margo said "Where will you start?". Signs on the gates say "South gate: The Canopy Ruins." Bumping the gate: "The south gate opens once the travel desk has booked a journey to the Canopy Ruins." (`shots/w4b.jpg`) | A sign names a "travel desk" that I had not seen. |
| 6:00 to 7:00 | Walked north and found the travel desk: a counter with a clerk at the top right of the plaza, with no sign or marker. Its choice list showed only "Tidewater Delta: expedition under way" and "Not now" (`shots/w5b.jpg`). Escape does not close this choice (see issue 8). | Partly. The desk is easy to miss. "expedition under way" reads as if I am already on one. |
| 7:00 to 10:00 | Walked back and tried six wrong gates or signs: Canopy, First Wilds, Starwell, Terrace, Fjord, Sky Shelf. Each sign names its region, and none says which gate is Tidewater (`shots/g6.jpg`, `shots/g18.jpg`, `shots/g22.jpg`, `shots/g30.jpg`, `shots/g39.jpg`). I found the east gate by elimination. | **No.** This is the worst stretch of the opening. |
| ~10:00 | First screen of Stiltmoor, the pier town (`shots/g45.jpg`). Starter choice, a first trainer fight, and the first loss followed within minutes. | The art is charming; the goals are not stated. |

## 2. Every point where I was stuck, lost or confused

1. **Plaza looks like a wall; nothing says where to go.** `shots/w1.jpg` then `shots/e2.jpg`. The intro ends and the game gives zero direction.
2. **Travel desk is unmarked and off-screen.** `shots/w4b.jpg`, `shots/w5b.jpg`. The only prompt is a gate sign that names it; the desk is about 25 tiles north.
3. **Which gate is mine?** `shots/g6.jpg`, `shots/g18.jpg`, `shots/g22.jpg`, `shots/g30.jpg`, `shots/g39.jpg`. About 7 gates, each with a sign. Naming is inconsistent: the lower west gate says "south-west gate ... Starwell Desert", while another sign says "South-west lawn gate: The First Wilds". Trees and signs make several gate approaches one tile wide and force detours. The dialogue box also covers the player sprite when I stand near the bottom of the screen (`shots/g11.jpg`).
4. **The first region is a lock-in.** Intro: "Five regions, any order." Reality: `shots/gt2.jpg`, "The way back stays shut until this expedition is complete." The message appears only if you walk back to the gate.
5. **Starter choice has no information.** `shots/n6.jpg` shows three text buttons: "Brimbub · Fire / Poison", "Dripseed · Grass", "Puffwick · Water". No sprite, stats, move list or confirmation. Margo's line before it, "Let it choose you as much as you choose it", makes it sound like a bond decision. It is a blind coin flip.
6. **Houses with doors that are not doors.** `shots/h3.jpg`, `shots/q10.jpg`. Planks lead to blank walls or roofs. Standing on the end and pressing Enter or Down does nothing and gives no feedback. I found no enterable building in Stiltmoor.
7. **Market-stall counters that are not shops.** `shots/s1.jpg` (Boatwright: "Take a skiff from the rack. Stand up, paddle slow...", with no rack and no prompt) and `shots/vd2.jpg` (Millwright: "Take a hooked line from the counter. The headwater cliffs are a short climb with one."). Both look like shops. Neither sells anything. I could not tell whether I received the line (the Bag shows none, `shots/bag2.jpg`).
8. **Choice lists ignore Escape and Down.** The travel-desk choice does not close on Escape, and ArrowDown does not move between its horizontal options. I used the mouse (`shots/w5b.jpg`).
9. **Where is the healer?** `shots/wr2.jpg`. The healer is a teal, white-haired NPC standing mid-pier with no sign or marker. She uses a sprite very close to Margo's. I only found her by bumping into her after two defeats.
10. **Whiteout order and destination.** `shots/d2.jpg`, `shots/d6.jpg`. After a loss: "You paid 120 marks." (I saw this line on several, but not all, whiteouts; see section 6) then "You hurry back to the healer." The first two times this sent me back to the academy lawn, about 50 tiles away, because I had not yet met Stiltmoor's healer. After I met her, I respawned beside her. The first time, Mudlark Hob's line "Better luck next time." played after I was teleported, from a speaker who was no longer there.
11. **Map: I first read it as a static list.** `shots/menu_map.jpg` shows the eight regions as cards with "Open" labels. I did not realise they were buttons until the end. Clicking a region opens a node graph with a "You are here" tag and a hall node (`shots/mp2.jpg`). That is the best orientation tool in the game, and I found it last (about 85 minutes in).
12. **No exit signage on the beach.** After the first trainer, the road dead-ends at water. The way on is a gap in a stone wall, found after about 5 minutes of scripted wandering (`shots/sd9.jpg`).
13. **Battle command focus.** `shots/b3.jpg`, `shots/b4.jpg`. On entering a battle the keyboard focus sits on "Log", so pressing Enter opens the Battle log instead of Fight. In trainer intros, Enter both advances text and selects commands; mashing it burned my turns.
14. **Capture failures are only in the log.** `shots/cx4.jpg`: "Flitglow broke free." There was no visible cue on the battle screen that I noticed, and no catch-chance information.
15. **Called a move "revealed" but showed nothing.** `shots/an3c.jpg`: "Clodskip's Moves were revealed." No UI I could find shows them.

## 3. Dialogue and story

- **Could I follow it?** The intro is easy to follow: a field-research programme (the "Atlas Project"), five fellow students, a dropped hint of unrest (Ministry notice, a lighthouse gone dark, world-ranking protests). After that the story **does not advance**. In about 85 minutes I got Stiltmoor's flood-gate subplot (a one-line mention) and nothing else.
- **Good lines:** "Found anything good in the mud? I found you." (Mudlark Hob). "Stuck fast. You can keep the mud." (his loss line). "The paddies feed the whole delta. They also toughen my Kindrels." (Rice farmer Yusuf). These have personality.
- **Unclear or awkward lines:**
  - Nadia: "Nadia Solis. We're glad you're here. We means me and these two. They haven't decided about you yet." The grammar reads like a typo, and "We means" is confusing.
  - Margo: "Five regions, any order. Each has its halls, its championship, and something none of us understands yet." That is contradicted by the one-way lock (issue 4).
  - Margo: "The travel desk books the crossings. Where will you start? No, don't tell me. Come back and tell me what you found." I did not test whether she talks again; the desk is not mentioned again.
  - Kasimir's habit of "Rule: X. Reason: Y." is charming twice and mechanical by the fourth time ("A Ministry notice. ... Rule: a notice says who and why. Reason: so people can plan. This one says neither.").
  - Theo's "I'm about seventy percent sure ..." joke recurs. It is fine once.
  - Wren Alder: "Ask at the Lantern Market if you want the long version." I never found a Lantern Market (see section 4). The lead goes nowhere.
  - Travel desk: "Booked: an expedition to the Tidewater Delta. The gate is open." It does not say which gate.
  - Gate: "The south gate opens once the travel desk has booked a journey to the Canopy Ruins." It never tells you the desk offers only one region.
- **Unanswered hooks:** the dark lighthouse, the Ministry's "voluntary service" notice, the world-ranking protests. None came back in the time I played. The rival characters never appear on the map.
- **Trainer text:** each trainer has a one-line intro and a defeat line. Good tone, but the defeat line from Hob plays after the teleport (see issue 10).

## 4. Missing things I expected from this kind of game

1. **A shop.** In about 85 minutes I never found one. My Field Orbs went 5 to 1 and Mending Salves 3 to 1 with no way to buy more. The two "stalls" are not shops (`shots/s1.jpg`, `shots/vd2.jpg`). I did not reach the mill town's other buildings or Stiltmoor's "Lantern Market".
2. **An objective or quest log.** At no point does the game say what the current goal is.
3. **A tutorial or help screen**, even one line for controls (M / Escape / Enter).
4. **Partner visible on the map.** No Kindrel follows or is shown on the overworld (`shots/g45.jpg`).
5. **Party screen with real info.** `shots/p2.jpg`, `shots/pt1.jpg`: only name, level and HP. No moves, stats, types, XP bar, held item or portrait. Rows are not clickable. Two creatures can have the same name ("Flitglow Lv 8", "Flitglow Lv 4", `shots/pp1.jpg`) and I cannot nickname or reorder them.
6. **XP and level progress.** There is no XP bar and no numeric XP anywhere. Level-ups arrive as separate dialogue boxes after the victory card (`shots/c2a.jpg`: "Brimbub grew to level 6.").
7. **Move descriptions and power.** The move list (`shots/b5.jpg`) shows only name, type chip and "10 stamina". Self-buffs like Battle Cry are not distinguishable from attacks until used.
8. **Type-matchup help.** I could not tell why Mud Fling did 18 damage ("Strong hit." in the log, `shots/b9.jpg`). The "+3% vs Air" chips on my creature are never explained.
9. **Item descriptions inside battle.** The battle Bag lists names and counts only (`shots/bg1.jpg`). The menu Bag screen does have good descriptions ("Restores a third of a Kindrel's HP.", `shots/us2.jpg`).
10. **A cost explanation for losing.** "You paid 120 marks" is shown but not explained.
11. **Warning before a trainer fight.** Trainers start a battle when I walk into their line of sight, with no "!" cue I noticed (`shots/f5.jpg`), Hob challenged me at 7 HP while I was walking to the healer.

## 5. UI and UX problems

Menus
- Main menu clips its own title at the top of the 720 px window (`shots/m01.jpg`). Both "Party" (filled) and "Close" (ring) look selected.
- Party menu with zero Kindrels is a blank panel with just a Back button (`shots/m02.jpg`).
- Map: "Open" on each region card does not look clickable (`shots/menu_map.jpg`).
- Escape on the overworld **opens** the menu, and inside a submenu it goes back one step. Because Escape toggles, my scripted double-Escapes kept reopening it. M also opens it.
- Rekindle Spark's "Use on Flitglow" button is enabled and styled the same though Flitglow is not fainted (`shots/rk2.jpg`).
- Catalog list opens at No. 001 with five empty rows out of 874 forms (`shots/cat1.jpg`). The filters (Region/Type/Stage/Show, `shots/cat2.jpg`) work well. The detail page (`shots/cat4.jpg`) is rich, but it uses "EP" ("From Flitglow: 100 EP") with no definition.

Overworld
- Movement works with arrow keys. Rapid presses were sometimes dropped at speed=4 (my scripts needed 70 to 200 ms spacing). This may be an artifact of my input method.
- The dialogue box covers the bottom of the screen, including the player when standing there (`shots/g11.jpg`).
- Dialogue: each line needs two Enter presses (finish typing, then advance). Standing facing an NPC after a dialogue re-opens the dialogue when you press Enter again.
- A black rectangle (outside the map) is visible beside the Glasswater pier and again at the north-west wall (`shots/gw3.jpg`, `shots/nw2.jpg`).

Battle
- Default focus on "Log", not "Fight" (issue 13).
- Unlabelled blue bar under HP (it appears to be stamina, because moves say "10 stamina"). "Team ●● CP ●●○○○" and "Call ●●○○○" are not explained. "CP" is never spelled out.
- The Call menu (`shots/call1.jpg`) lists Analyse / Focus / Rally / Withdraw with CP costs and no descriptions.
- The Battle log dialog repeats its heading ("Battle log / Battle log", `shots/b4.jpg`).
- **Log bug:** "You used Mending Salve on ." (target name missing, `shots/bg4.jpg`).
- At speed 4 the per-turn text goes by too fast to read. The log is the only reliable record.
- Enemy HP bar turns amber with a hatch pattern under 50%, which is a good colour-blind-safe cue (`shots/f2c.jpg`).
- Victory card is just "Victory / After N turns" then back to the map (`shots/v1.jpg`). Marks gained come later as a separate dialogue box.

Feedback
- Saving shows a "Saved." toast (`shots/sv1.jpg`). Item use shows "Used Mending Salve." These are good.
- There is no hint of autosave behaviour.

## 6. Fun: what worked, what was boring, where I would have quit

**Fun / delighted**
- **Creature art in battle** is the best thing in the game: Brimbub, Clodskip and Flitglow are expressive and distinct (`shots/b3.jpg`, `shots/wd1.jpg`).
- **The battle screen is clean** once you know it: type chips, HP bar, stamina, CP dots.
- **First level-ups** and then **beating Hob** and **beating Yusuf** felt earned after repeated losses (`shots/hb8.jpg`, `shots/hb5.jpg`).
- **The Catalog and the Map graph** are well made and would be a selling point if the player found them sooner.
- **Capture** is quick and the Field Orb success on the first throw felt great (`shots/cap2.jpg`).

**Boring / annoying**
- The **gate hunt** (about 4 to 5 minutes of my scripted wall time; a human would need considerably longer) and the repeated walks back after whiteouts.
- **Grinding in one grass patch.** About 40 to 50 wild fights for roughly 3 to 4 levels (trainer wins gave the rest). Wild fights are the same two or three species (Boughkin, Cirrip, Flitglow) at levels 3 to 6, so every fight looked the same.
- **Whiteouts.** About 8 of them. Most cost 120 marks and every one needed 4 to 9 Enter presses of post-defeat dialogue (`shots/d2.jpg`). Marks went 1000 to 520 over eight whiteouts and two +120 trainer wins, which does not add up to 120 per whiteout, so the fee rule is unclear to me.
- **Long straight walks** with nothing on them: the pier is 60-plus tiles of identical planks and houses with no doors.

**Where I would have quit**
1. **Minute ~7 to 10 of the gate hunt.** I knew I was supposed to leave the lawn and could not tell which gate.
2. **After the third loss to the first trainer** (about minute 22 of my scripted wall time, so later for a human). The first fight is a one-turn knockout from a level 6 Mud Fling on a level 5 partner (`shots/b9.jpg`). I had no information to change the outcome.
3. **When the bag ran down** to Field Orb ×1, Salve ×1 (`shots/bag2.jpg`) with no shop in sight.

## 7. Top 15 issues, ranked by how likely they are to make a new player quit

1. **No direction after the intro.** No objective, no controls hint, and a plaza that looks like a wall (`shots/w1.jpg`).
2. **Gate / travel-desk confusion.** Unmarked desk, eight gates, signs that name regions but not "yours" (`shots/w5b.jpg`, `shots/g6.jpg`, `shots/g22.jpg`, `shots/g39.jpg`).
3. **First trainer is a wall for a blind starter.** A level 6 Mud Fling one-shots a level 5 Fire/Poison starter and drops its accuracy (`shots/b9.jpg`). Unlearnable without help, and you cannot leave.
4. **Starter choice is blind.** Names and types only (`shots/n6.jpg`).
5. **Whiteout loop is expensive and wordy.** Usually -120 marks, a teleport, 4 to 9 Enter presses, and an early respawn at the academy until you meet the healer (`shots/d2.jpg`, `shots/d6.jpg`).
6. **No shop found.** Consumables only go down; two stalls look like shops and are not (`shots/s1.jpg`, `shots/vd2.jpg`, `shots/bag2.jpg`).
7. **"Five regions, any order" vs a one-way lock.** `shots/gt2.jpg`.
8. **Level wall at levels 5 to 10 with no feedback.** No XP bar, no numbers, no advice. Level-ups only appear as dialogue after fights (`shots/c2a.jpg`).
9. **Battle information gaps.** No move descriptions or power, unlabelled stamina bar, CP unexplained, Analyse reveals nothing visible (`shots/b5.jpg`, `shots/call1.jpg`, `shots/an3c.jpg`).
10. **Default focus on Log; Enter doubles as advance and select.** Costs turns by accident (`shots/b4.jpg`).
11. **The Map graph is hidden behind an "Open" label** that does not look clickable, so the best navigation aid goes unused (`shots/menu_map.jpg`, `shots/mp2.jpg`).
12. **Party screen is nearly empty.** No moves, stats or XP; duplicate names; no reorder (`shots/p2.jpg`, `shots/pp1.jpg`).
13. **Pier town is mostly dead ends.** Doors that are not doors, no signage for the healer (`shots/h3.jpg`, `shots/wr2.jpg`).
14. **Trainer-intros and post-defeat sequencing.** Hob's line plays after the teleport, from a speaker who is no longer on screen; trainers start fights with no warning cue (`shots/d6.jpg`, `shots/f5.jpg`).
15. **Visual and text polish bugs.** Missing target in "You used Mending Salve on .", duplicated "Battle log" heading, menu title clipped, black void beside the pier, and "We means" in Nadia's line (`shots/bg4.jpg`, `shots/b4.jpg`, `shots/m01.jpg`, `shots/gw3.jpg`).

## Not reached

- **Hall battle:** not reached. The Map graph shows an "Unexplored hall" node linked to Stiltmoor (`shots/mp2.jpg`). I did not find its entrance in Stiltmoor (houses and planks are dead ends) and did not get past the mill town's apprentice trainer (Bertil, Beamwhelk Lv 10) before stopping.
- **Second region:** blocked by the lock-in (`shots/gt2.jpg`). I saw three areas of Tidewater Delta (Stiltmoor, Glasswater Flats, Ricegrass Floodplain, then Upriver Mill) plus the starting university lawn.
- **Shop:** not found.
- **Audio:** not assessed.
