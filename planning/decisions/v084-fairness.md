# Battle AI fairness in v0.84

The engine builds both sides’ decision views before either side commits. These views show the AI its own full team and the opponent’s active and previously seen Kindrels. The opponent’s moves become visible through use or Analyse, and Analyse can reveal its talents. The AI forecasts with public observations and catalog-based guesses about what it has yet to see. Decision code uses its own random stream. Accuracy, critical hits, damage and ordering use separate streams.

The replay previously reached agents through a separate observation channel. That exposed the battle seed, exact HP and stamina, and roster positions even though decision views hid them. Agents now receive public events with those values removed. The battle driver receives the original log for animations and replay.

Master uses the same starting Command Point rules and standard Call unlocks as other opponents. Master also keeps only authored held items. Approved pre-battle difficulty changes still apply, including level scaling, different teams and moves, expertise and talent allocation. The same engine rules validate both sides’ actions. The AI now checks its live item counts and Call costs before considering a command, and considers only the required release action while charging.

Seven Tidewater authored moves had no path through the active form’s learnset, an earlier form or a compatible manual. The replacements are available at the levels the trainers field them, including first-region battles.

| Trainer | Family | Previous move | Authored move |
|---|---|---|---|
| Garrow | Bullfry | Mandible Nip | Frost Nip |
| Garrow | Bobspin | Battle Cry | Buffeting Wind |
| Quayle | Chimarrow | Venom Prick | Stare Down |
| Kerrow | Crysflit | Static Nip | Breeze Cut |
| Wickett | Oasthatch | Halo Strike | Cinder Flick |
| Sallow | Brawlkin | Current Ram | Snap Jab |
| Sallow | Boughkin | Battle Cry | Stare Down |

NPC authoring accepts anatomy-compatible moves outside the level learnset so trainers can field taught or retained moves. Anatomy compatibility alone leaves the acquisition path unverified for future authored kits. The audit checked these seven exceptions against family learnsets and manual eligibility.
