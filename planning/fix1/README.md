# FIX1: playtest human-1 fixes

Base: `claude/integ-w20` (PR #114). Each playtest bug was first checked on the w20 build (`npm run build:e2e`, 1280×720, `?test=1`). "Before" shots are from w20; "after" shots are from this branch.

| # | Bug | On w20? | Change | Shots |
|---|---|---|---|---|
| 1 | Save and quit → Continue / New game: black world | Yes (plus a page error in the world warm-up) | World scene resets per-run state; quitting stops the world | `1-save-quit-continue-*.png` |
| 2 | Whiteout: trainer line after the teleport; penalty unexplained; campus respawn; many boxes | Yes | Trainer line first, then one box with the cost, then the healer; respawn at last healer town reached, arrival town mid-expedition | `2-whiteout-*.png` |
| 3 | Battle: focus on Log; Enter advances text and picks a command | Yes (mashing Enter at speed 4 opened the Log) | No focus while text plays; 350 ms keyboard guard on fresh commands after Enter during text | `3-battle-enter-mash-*.png` |
| 4 | No "!" when a trainer spots the player | Yes (an invisible 400 ms wait) | "!" bubble over the trainer, held 800 ms before the challenge | `4-sight-cue-*.png` |
| 5 | Failed capture only in the log | No: UX1 added a "Broke free!" banner and capture orb | None | — |
| 6 | "Moves were revealed" shows nothing | Yes | The line names the Moves (ticker and log) | unit test only |
| 7 | "Used Mending Salve on ." | Yes | Target named | unit test |
| 7 | "Send in a Kindrel for A." | Yes | "Choose a Kindrel to send in." for one slot | — |
| 7 | "Battle log" heading twice | Yes | Opening group headed "Start of battle" | — |
| 7 | Clipped menu title | No: UX1's tile menu | None | `7-menu-title-w20.png` |
| 7 | Black void beside the pier | Yes | Camera keeps uncovered space out of view (no region data changed) | `7-pier-void-*.png` |
| 7 | Nadia's "We means" | No: chapter 0 rewritten (STORY1) | None | — |

Decisions are recorded in `planning/DECISIONS.md` (rows marked FIX1).
