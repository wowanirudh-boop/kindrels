# Dialogue standard

How every line of dialogue in Kindrels is written: story scenes, townsfolk, signs, services and system lines. Track STORY1 wrote it after the owner's playtest ("hard-to-follow dialogue and storyline", "needs proper intros"). It applies to all new text. Region text follows it as each region track revises its own files.

The story bible (`content/story/bible.md` §7) and the tone lint (`src/engine/story/tone.ts`) still apply. This guide is stricter about length and clarity.

## The rules

1. **Short boxes.** A box has one or two lines, and each line is at most 90 characters. Aim for one line. (The tone lint allows three lines; this standard asks for two.)
2. **One idea a box.** If a box says two things, split it, or cut one.
3. **Plain words.** Write what a 12-year-old reads at a glance. Use no jargon a new player has not met. Name things the way the game's screens name them: Kindrel, partner, hall, crest, championship, High Council, marks, orb, travel desk, catalog.
4. **Few boxes in a row.** At most six boxes before the player acts (a choice, a battle or walking off). Most scenes need three or four.
5. **Lead with what matters.** Put the useful part first. Flavour comes after, or it goes.
6. **End every story beat with a goal.** The last thing a scene leaves the player with is what to do next and where: "Book your trip at the travel desk", "The hall is in Lantern Market". The HUD's goal line (`src/game/story/goal.ts`) repeats it, so the player can always check it.
7. **Make lore optional.** Background, history and asides sit behind a choice ("Want to hear them?" / "Maybe later.") or with an NPC the player can choose to talk to. The main path never needs them.
8. **Characters don't teach controls.** No "press", "tap", "click", "button" or "menu" in a character's mouth (the tone lint bans them). Controls are taught by the HUD's key hints at the moment they are needed.
9. **Every NPC is useful or charming, ideally both.** A townsperson gives one tip (where something is, how something works) or one line of local colour that fits the region's story. Nobody says nothing.
10. **Services say what they do.** A healer greets the player, heals, and says the player will wake here after a loss. A shop says what it sells. A desk says where the gate is.
11. **Use names the player can see.** Say "the south gate", "Rootfall Hall" or "the healer by the south path", not "over there".
12. **No franchise words.** Use the game's own terms only (CLAUDE.md). `npm run namescan` checks this.

## Choices

- Two or three options, each at most about 30 characters, in the player's voice.
- Every option gets a short answer, even if it is one box. Tone choices may change regard; they never lock the player out of anything.
- A choice that asks a question ("Anything you want to know?") always has a way out ("That's all, thanks.").

## Before and after

| Before | After |
|---|---|
| "Wherever you land first, the local keepers will introduce you to a young Kindrel. / Let it choose you as much as you choose it. Would that be fair?" | "No Kindrel in it. Your first partner is waiting in the region you pick." Then the choice "How will I find it?" gets: "A keeper meets every new student at the region's gate. Let a young one choose you." |
| "Five regions, any order. Each has its halls, its championship, / and something none of us understands yet." | "Each region has halls. Beat a hall's master and you win its crest." / "Win every crest and the region's championship opens. The High Council waits at the end of it." |
| "Let me look after your Kindrels." / "All rested. Come back any time." | "Hello! Tired Kindrels? Let me look after them." / "All better! If a battle goes badly, you'll wake up here." |

## Where it is checked

- `tests/sim/story/story1.test.ts`: hub, intro, desk and safety-net boxes have at most two lines of at most 90 characters, and hub characters use none of the tone lint's banned words.
- `tests/sim/story/chapter0.test.ts`: at most six boxes before the player acts, the tone lint, and the name scan.
- The tone lint in `src/engine/story/tone.ts` runs on every region's story.
