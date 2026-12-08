# Human playtest 2: first-time player report

Branch `claude/hplay-2`. Screenshots are in `shots/` (JPEG, 1280x720 desktop; `P###` files are phone, Pixel 7, 412x839). Running notes are in `LOG.md`.

## 0. What this report covers (read first)

I did not meet the brief's 2 hours.

- **Desktop:** about 30 minutes of wall-clock play. This is measured from my first keypress. Tool calls were fast, so game time is short.
- **Phone:** about 12 minutes of play, with touch input only. The brief asked for 30 or more.
- **Not reached:**
  - The Stiltmoor Hall leader fight. I walked into the hall (shot `200`) but did not fight anyone.
  - A second region. I saw four areas of one region, Tidewater Delta.
  - A phone battle.
  - Any real shop use on the phone.
- **Desktop session lost:** I accidentally killed my own desktop browser while restarting the phone driver. That save is gone. Everything below was seen before that point.
- **Input method:** all keyboard and mouse input came through Playwright. Keys were held about 90 ms, like a person's.
- **Rules followed:** I used only `speed` in the URL. I read no source, design docs, planning files, content or tests. I called no `__kindrels*` hooks.
- **Phone input:** the touch-drag for walking on the phone came from raw touch events sent through the browser's debugging protocol, not from any game hook.

Everything here is *observed* unless I mark it *inferred*.

## 1. The first 10 minutes, minute by minute

| ~Min | What happened | Clear? |
|---|---|---|
| 0:00 | Title screen shows "**Enter** to begin". I pressed Enter four times, with and without a click first. Nothing happened (`004b`, `004c`). Clicking "New game" worked. | **No.** On a keyboard-first game the primary prompt is dead. |
| 0:30 | Choose-your-look dialog with four looks (`002b`). Yellow focus ring and orange selected state are two different markers (`005`, `006`). | Mostly |
| 1:00 | Dropped on a campus lawn. The "Next: Talk to Professor Ashdown." tracker at top-left is good (`007`). The Enter/Tap hint bar covers the dialogue text while it types. | Yes |
| 1:30–3:00 | About 14 dialogue lines from Prof. Margo Ashdown. Mashing Enter, I skipped a line and landed on "I hoped you'd say that!" with no sign of what I'd said (`020-5`). | Yes, but easy to lose a beat |
| 3:00 | Starter choice: Brimbub (Fire/Poison), Dripseed (Grass), Puffwick (Water). Types are on the buttons, which is helpful (`022`). Pressing Right then Enter on the keyboard did nothing and the focus ring vanished (`023`). Clicking worked (`024`). | Types: yes. Keyboard: no. |
| 3:30 | New goal toast: "Talk to Theo by the garden for a practice catch. He stands west of the path, near the flowerbeds." Good hint. I still lost about 1.5 minutes. The camera scrolls, signs and trees block tiles, and Theo is one tile off the path (`028`–`032`). | Yes |
| 5:00 | Practice battle. The tip says "choose Fight and a move to weaken it. When its HP bar is low, choose Capture, then an orb." Clear in principle. | Yes |
| 5:30–7:30 | Two orb throws failed. The "Broke free!" banner is hidden behind the permanent tip box (`048`). The only explanation is in the Log (`044`). Dripseed fell from 20 to 5 HP in the *practice* fight. Third throw: "Captured!" (`050`), again half-hidden. | **No.** I could not tell why throws failed or what the odds were. |
| 8:00 | Four classmates introduce themselves by name tag only; none is visible on screen (`057`–`066`). Then the "eight regions, halls, crests, High Council" speech (`071`–`075`). | Story: yes. Who is who: no. |
| 9:30 | New goal: "Book your first trip at the travel desk." I walked the path to the clerk. | Yes |
| 10:00 | Travel desk offers five regions, all "levels 1–40" (`087`). I took the first. I walked east and arrived in Cradlewater with no loading screen (`090`). | Choice is blind. |

**Verdict:** the tracker and the practice-catch hint are the best parts of onboarding. Dead Enter on the title and the capture feedback are the worst.

## 2. Every point where I was stuck, lost or confused

1. **Title Enter does nothing.** `004b`, `004c`. It is also dead on the return trip to the title, even with the Continue button focused (`210`).
2. **Starter choice via keyboard.** Right then Enter on the choice buttons did nothing and the focus ring disappeared (`023`). Click or tap works.
3. **Failed orb throw with no message.** `048`, `050` show the banner hidden behind the practice tip. I only learned "Nutgrub broke free" from the Log (`044`).
4. **Keyboard focus lands on non-actions.** In battle, Right from the last button moves focus to the player's own info card (`045`, `046`). Enter on the foe card opens a "Known Moves" panel (`178`). It is useful, but I found it by accident.
5. **Forced trainer battle with no warning.** In Glasswater Flats, "Mudlark Hob" walks up, says "Found anything good in the mud?", and a battle starts straight away (`131`). I was walking to the grass and had no chance to heal first.
6. **Blackout and healer.** After losing: "You hurry back to the healer." appears over the Flats (`142`). The scene then cuts to Cradlewater, where the party is healed. Mudlark Hob's "Better luck next time." appears there too, with Hob nowhere on screen (`143`). I never found a healer NPC in about 25 minutes. Each of my two trainer losses cost 120 marks (`141`). A later wild-battle loss showed no mark loss.
7. **Skiff pickup.** The Boatwright says "Take a skiff from the rack beside me." (`152`). The "rack" is a small unlabeled yellow dot on a stall. Pressing Enter did nothing in several tries (`150`, `153`). It worked only when I stood exactly above the dot and faced down (`155`: "Found Reed Skiff."). The "Next:" tracker did not change.
8. **Water travel gives no feedback.** I stepped off the boardwalk and was on water with no message, boat sprite or animation (`158`). I paddled into an enclosed dead-end bay with a sandbar NPC (`161`–`163`).
9. **Finding Stiltmoor Hall.** I walked past it. The tracker said "Win the crest at Stiltmoor Hall", but nothing pointed to it. The hall is a teal-banner building on a second boardwalk row, north of the main one (`197`). The Map screen shows it branching from Stiltmoor, but only as a dashed "Unexplored hall" box (`146-map2`). The Lamplighter's "catacomb stair" hint is about something else (`193`–`195`).
10. **Save → Title screen → Continue = black screen.** See §7 issue 1 (`211`, `212`).
11. **Phone:** no visible stick. A "Controls" panel full of keyboard labels (Shift, Enter, Esc) sits over the playfield and hides the player (`P006`, `P007`). I only found movement by dragging in the bottom-left and later by tapping the panel away (`P011`).
12. **Phone: I tapped "Maybe later." by accident** (the Professor then said "Well done!"). See §3.

## 3. Dialogue and story

I could follow the premise: a new student at Meridian, an island university, studying creatures called Kindrels. Eight regions have halls, the halls give crests, and the High Council waits at the end of the championship. The speaker name-tags are good. The lines are short and varied, and the dialogue itself is clear.

Lines or beats that were unclear or inconsistent:

- "**Theo Brandt.** You've met me. I help the professor, when I'm not lost." Theo was introduced earlier as "the professor's assistant", then reappears in the classmates' roll call (`057`). I assume it is the same character, but nothing says so.
- "**Nadia Solis.** Ignore Cassia. We're glad you're here." Cassia has not been introduced yet (`061`). She turns up later in Cradlewater (`093`).
- "**Kasimir Volk.** Rule one: write down what you see. Memory bends." Theo repeats: "Write down what you see. Kasimir will ask." (`062`, `080`). I found no journal or notes feature. I assumed it refers to the Catalog, but nothing said so.
- "**Your partner counts as caught in your first region, so it may battle in its halls.**" (`086`). I read this as a rule about which creatures can enter a hall. Unclear.
- "**This is Pip, my partner.**" Pip is shown once on the lawn, and the Professor has no creature on screen at any other time (`020-1`).
- "**Stiltmoor floods twice a day. I train through both tides.**" (`093`). I never saw tides affect anything.
- "**Take a skiff from the rack beside me. Paddle slow.**" (`152`). See §2.7.
- **Lamplighter:** "The catacomb stair is up north, across the water. No li…" then "There's a glow lantern by the catacomb door in the mangrove." (`193`–`195`). I did not find a catacomb door.
- "**Stiltmoor Hall: water and grass.**" (`201`). This reads as a type hint but is cryptic. It does not say these are the hall's types.
- **Two goals:** "Next: Win the crest at Stiltmoor Hall. Story: head to Lantern Market." I could not tell which to do first. Lantern Market was not on my map.
- **Declining the practice catch.** On the phone, I tapped "Maybe later." by accident. The Professor then said "Well done! Ready to meet your classmates?" even though no catch had happened (`P020`–`P022`). Catching Nutgrub did not matter to the next step. *Inferred:* a "Maybe later" path leads to dialogue that assumes the catch happened.

## 4. Missing things I expected

*(Meaning: I looked for them and did not find them in about 30 minutes. They may exist elsewhere.)*

- A **creature summary screen**: stats, moves, abilities. Clicking a party member does nothing (`099b`). I could not see Dripseed's moves outside a battle.
- **Shop item descriptions.** "Clearwater Drops – 150 marks" has no description (`115`), and the Bag lacked it.
- A **visible healer** or any message about how to heal. Marks drain on every loss.
- **Catch odds** or any hint about why a throw failed.
- **Battle help**: what Call, CP, Analyse, Focus, Rally and Withdraw do. None has a description (`134`, `135`). The blue bar under each HP bar is never labeled. "+1% vs Normal" badges appear on the player card with no explanation (`164`).
- An **in-world marker** for the next story location.
- A **nickname** option when catching.
- **Storage** for more than the party, or a Catalog with silhouettes. The Catalog opens on 001–005, all empty (`100`), though I have two creatures.

## 5. UI and UX problems

### Desktop

- The title "Enter to begin" is dead (above).
- Menu screens are clean and consistent. Colored icons and subtitles make it easy to find things (`095`). Bag, shop and Mending Salve target screens are clear (`123`, `124`).
- Dialogue box: the "Enter or Tap / Next line" hint covers the text while it types (`007`, `020-1`).
- Battle: the practice tip box covers the capture banner (`048`, `050`).
- Moves: the 4th slot on each creature has a different meaning, such as "Rest" on Nutgrub (`138`), and has no description. A click on that slot position meant different things for different creatures. I picked Rest by accident once and it cost a turn.
- **Keyboard focus in battle** can land on info cards (see §2.4).
- **Navigation:**
  - Signs block tiles, wandering NPCs block one-tile planks, and the town is a long boardwalk with no map beyond the node graph.
  - Walking is one tile per key press. I could hold a key but it only moved about one tile in 2 seconds.
  - I walked past the hall because nothing indicated where it was.
- The title screen **still shows the in-game HUD** (Next banner, marks, Menu button) after Save → Title screen (`207`–`210`).
- The Map is a clean node graph and fog-of-war names are nice. It is not a map of the world, so it does not help you walk anywhere.
- Type chart: very good; the whole 18x18 chart fits (`103`).
- Options are minimal: type hints, text speed, music, effects, mute (`104`). No battle-speed, no key help.

### Phone (Pixel 7 portrait, touch)

- **No visible stick.** The key hints say "Stick" but I only saw a hamburger menu, a run button, A and B (`P006`). Dragging from the bottom-left works (`P012`), but nothing tells you to.
- **Controls panel** with Shift/Enter/Esc keyboard labels sits over the playfield for as long as it is up, hiding the player (`P006`, `P007`). A tap on it dismisses it, but nothing says so.
- **Tiny scale:** the world is drawn smaller than on desktop. Sprites are legible but small. Dialogue text is fine.
- **Hit targets:** the starter and Theo choice buttons are about 40 px tall (`P005`, `P020`). "Sure!" and "Are they nice?" are close together. I mis-tapped "Maybe later." once.
- A and B buttons sit at the very bottom-right edge, partly over the hedge (`P006`). B is offset below A.
- Phone menu (`P023`) is good and scrolls. The text "Arrows move" is a keyboard hint on a touch device, and the "Next:" banner shows behind the menu.
- **Type chart** is clipped: it shows 9 of 18 columns with no scroll cue (`P024-typechart`).
- Title screen adapts: it says "Enter to begin" on the first screen and "Tap to begin" once the look dialog is open (`P001`, `P002`).
- **Not tested:** phone battle UI, shop, and long-session ergonomics.

## 6. Fun: what worked, what was dull, where I would quit

**Fun / delight:**
- Starter choice with type labels (`022`).
- **Strong-hit feedback:** damage numbers, "Strong hit!" banner, and the white-out flash when a creature is KO'd (`171`). Frostbite status as FRB.
- **Close fight:** the second Mudlark Hob fight. I took Frost Nip into Clodskip and won with Nutgrub at 1/17 HP (`186`). That was the most fun moment. I did it only after I stopped mashing and read the type hints.
- **Type hints on move buttons** (Even / Strong / Weak) make the strategy readable without prior knowledge.
- The **battle log** gives enough detail to learn from (`183b`).
- Cradlewater and Stiltmoor look charming. The harbor and stilt houses are distinct.
- Seamless area changes (no loading), and the menu is fast.

**Boring or irritating:**
- Walking long boardwalks with blocking signs and NPCs.
- Dialogue dumps with no visuals: the four classmates on a bare lawn (`057`–`066`).
- Losing 120 marks per trainer defeat.

**Where I would have quit:**
1. At the black screen after Continue (§7.1), if I had not known to reload.
2. After the second trainer loss, at about minute 20. By then I'd lost 740 of 1000 marks, the party was hurt, and I still hadn't found a healer.
3. At the dead Enter on the title screen, if I had been on a keyboard-only setup.

## 7. Top 15 issues, ranked by likelihood a new player quits

1. **Save → "Title screen" → Continue gives a permanent black screen** (`211`, `212`). The page logged `Cannot read properties of undefined (reading 'x')`. A browser reload then Continue works (`214`). I saved while paddling on water, so that may matter (*inferred*). Players who save-and-quit lose trust.
2. **Early trainer fights are unavoidable and unwinnable at starter level.** Mudlark Hob (`131`) and Ada (`164`, `168`) both start without warning and beat a Lv 5 starter. Two losses in a row. The first real trainer outclasses the practice-catch level.
3. **No visible or explained way to heal.** I found only free healing after a loss, which also costs 120 marks (`141`).
4. **Marks drain fast.** I started with 1000. I spent 500 on orbs (an early, reasonable buy) and lost 120 per trainer defeat (260 left after two losses; a win paid back 120).
5. **Title "Enter to begin" is dead** (`004b`, `004c`, `210`). Keyboard users think the game is frozen.
6. **Capture feedback is hidden** behind the practice tip and only fully explained in the Log (`048`, `050`). No odds shown.
7. **Finding the hall is a puzzle.** The tracker, the NPC hints (`193`–`195`) and the map (`146-map2`) do not agree. I walked past it. The skiff pickup (`150`–`155`) is a facing-sensitive tiny yellow dot with a vague NPC hint.
8. **No way to inspect creatures outside battle.** Clicking a party member does nothing (`099b`). I cannot see moves or stats.
9. **Call / CP / Analyse / Focus / Rally / Withdraw have no explanation.** The blue bars and "+1% vs Normal" badges are not explained either (`134`, `135`, `164`).
10. **Phone controls are hidden or confusing**: no visible stick, keyboard hint panel over the playfield (`P006`, `P007`), small buttons.
11. **Forced trainer battle with no warning or option to decline.** It happens as you walk past.
12. **Speaker not on screen / inconsistent dialogue** ("Mudlark Hob" speaking in Cradlewater, `143`; four classmates as bare name tags, `057`–`066`; "Ignore Cassia" before Cassia exists).
13. **Declining the practice catch** still gets "Well done!" and moves the story on (`P020`–`P022`).
14. **Five regions all labeled "levels 1–40"** (`087`). No guidance on difficulty or order.
15. **Navigation friction:** signs and wandering NPCs block planks, one tile per key press, no auto-walk, hall easy to miss, title screen shows the in-game HUD (`207`–`210`).

## 8. Things I'd like checked by someone else

- Whether the black screen needs a save made on water, or happens from any save (I tested once).
- Whether healing exists in a place I did not visit (Cradlewater north buildings, Stiltmoor south huts).
- Whether the title Enter works with a first keypress on a real keyboard (Playwright held keys 90 ms; focus is `document.activeElement`-based, I assume).
- The phone battle UI.
