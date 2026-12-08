# Hall master strategy archetypes: how each tests skill, and the counter-play a trial can teach

Track GENRE-RESEARCH, 2026-12-08. For the LEADERS tracks. Evidence and per-generation detail are in `genre-reference.md` §1; source tags point into `SOURCES.md`. Labels: **[H]** high, **[M]** medium, **[L]** low confidence (definitions in `anti-grind.md`).

**Scope.** This is a catalogue of strategy patterns abstracted from the genre's mainline series and four other creature RPGs. It names no characters, creatures, teams or places, and proposes nothing to copy. Each archetype ends with a Kindrels adaptation that uses Kindrels' own systems: 19 types, stamina instead of per-move uses, Calls (trainer commands with Command Points), combos, doubles, eight-member parties, the voluntary-switch limit and settle lock (GDD §16 v0.64), and the two-item limit in halls (GDD §16 v0.56).

---

## 1. What made the series' remembered hard leaders hard

Synthesised from the leaders that press and community lists name most often as hard (see `genre-reference.md` §1.3 for each case). [M] for the pattern; individual cases are cited there.

1. **A mechanic the player cannot see coming, or cannot read.** The single most cited case (a Gen II third leader's bulky ace) used a rolling attack whose damage doubles on each consecutive hit; players do not know it escalates, so each of their creatures seems to take more damage than the last. Kotaku's account says exactly that this hidden escalation was "her whole strategy". [H] [S-P24]
2. **Healing that out-paces the player's damage.** The same ace healed half its HP; under-powered teams could not break it. [H]
3. **A type with few weaknesses at a point where the player has no answer.** A Gen II final leader's ace had a typing weak only to its own type, at a time when moves of that type were rare. [H] [S-RW4]
4. **Speed plus one strong move, early.** A Gen I second leader's fast ace with a strong mid-power move swept starters that were one stage behind. [M]
5. **Raw stat outliers with a drawback the player must exploit.** A Gen III fifth leader's ace had very high attack balanced by acting only every other turn; players who did not stall or set up during its idle turns lost. [M]
6. **Counter-punishment.** A Gen V second leader's creatures used a move that doubles in power if an ally fainted the previous turn, punishing the "faint one, then sweep" plan. [M]
7. **Early status pressure.** A Gen V sequel's second leader (poison) used poison plus a move that doubles against poisoned targets, far above the usual early difficulty. [M]
8. **Format change.** A Gen VIII final leader was the only doubles leader and used sandstorm plus a weather-dependent ace; players who had only played singles had to learn targeting and partner protection under time pressure. [M]
9. **Champions with a balanced, well-built team.** A Gen IV champion is the most frequently cited hardest boss in the series: six creatures with varied coverage, no exploitable single weakness, led by a fast, strong dragon. [M] [S-P25]

**What did not make leaders hard:** higher levels alone. The series' late-game leaders are rarely remembered as hard even though they are the highest-levelled, because the player is equally levelled and the teams have no mechanic beyond type. [M]

**Implication for Kindrels:** every hall master's ace should carry one readable but non-obvious mechanic, telegraphed in the hall's trial, so the battle tests whether the player learned it, not whether they out-levelled it.

---

## 2. Trial and battle: how the series related the puzzle to the fight

| Pattern | Series examples (by generation) | Effect | Confidence |
|---|---|---|---|
| Unrelated navigation puzzle | Most Gen I–VI halls: switches, teleport pads, sliding ice, invisible walls, quizzes | Flavour; no battle lesson. Players remember the puzzles, not what they taught. | [H] |
| Gauntlet of themed trainers | All generations | Previews the leader's type; teaches type matchups only. | [H] |
| Trial with a battle lesson | Gen VII island trials end with a boosted "totem" creature that calls allies and starts with a stat boost; Gen VIII's fairy-themed hall quiz changes the player's stats in the leader battle | The challenge is the lesson. Gen VII's totem fights are remembered as harder than its island leaders. Reviewers welcomed the change from gym ladders but found the base game rarely challenging. | [H] structure [S-P26]; [M] reception |
| Minigame unrelated to battle | Gen IX hall tests (rolling a large ball, hide-and-seek, a sliding course, a quiz) | Fun but disconnected; the hall battle that follows ignores it. | [M] |
| Boss with phases | Gen IX "titan" creatures (giant, two phases, the second after a power-up); Gen IX villain bases (a timed auto-battle phase, then a multi-phase vehicle boss) | Spectacle; the auto-battle tests team breadth more than decisions. | [M] [S-RW9] |
| Action-dodging boss | Gen VIII-era Legends title's "noble" fights (dodge and throw items; creatures barely involved) | Critics called them the game's weakest part: one button repeated, a different game inside the game. | [H] [S-P27] |

**Implication:** the strongest pattern is a trial whose rule is the master's mechanic in a smaller, safer form. The weakest is a minigame or action sequence unrelated to battle. GDD §21 already requires each hall to teach a meaningful concept.

---

## 3. Archetype catalogue

Each entry: **Pattern** (what the master does) · **Skill tested** · **Failure modes** seen in the genre · **Trial counter-play** (what a hall trial could teach, in a small form) · **Kindrels adaptation**.

### A1. Weather engine
- **Pattern.** One creature sets weather (sun, rain, sand, hail-type) for several turns; others gain speed, power or healing in it.
- **Skill tested.** Recognising the engine and removing or overwriting it; timing around the weather's duration.
- **Failure modes.** In the series the setter is often the lead, so killing it first trivialises the fight; or the weather boost is invisible to new players. [M]
- **Trial counter-play.** A room where the weather changes on a visible timer and trainers' creatures are only dangerous while it lasts: teach waiting, switching and overwriting.
- **Kindrels adaptation.** GDD §16 approves terrain and weather. Put the setter in the back, give it a Call or talent to re-set; let the player's Disrupt Call shorten the weather. Pair with a stamina rule (for example, heat raises stamina costs) so weather matters without extra damage.

### A2. Entry hazards and attrition
- **Pattern.** Lay field hazards that hurt every incoming creature; win by attrition, especially against teams that switch a lot.
- **Skill tested.** Valuing switches; removing hazards; leading with the right creature.
- **Failure modes.** Rarely used by leaders in the series' main campaigns; mostly a competitive and facility pattern, so players meet it first in the post-game. [M]
- **Trial counter-play.** A trial with a fixed number of switches and a hazard on the floor tile of each switch: count the cost before switching.
- **Kindrels adaptation.** Kindrels' voluntary-switch cap (3 per battle) and settle lock already make switches precious; hazards add a second cost. The Warden class ignores hazard damage (GDD §18 v0.68), so a hazard hall rewards that class and must still be beatable by others.

### A3. Set-up sweeper
- **Pattern.** One creature spends turns raising attack, speed or both, then sweeps.
- **Skill tested.** Spotting set-up and punishing it at once (status, forced switch, priority, heavy damage), rather than trading blows.
- **Failure modes.** The series' leader AI often sets up at the wrong time, or the player is so over-levelled that set-up never matters. The Gen III dragon-flyer leader's ace and several champions are the fair examples. [M]
- **Trial counter-play.** Trainers whose creatures grow stronger every turn they are left alone: teach "act on turn one".
- **Kindrels adaptation.** Interruption and Disrupt Calls (GDD §16, §18) are the natural answer; give the master a set-up combo with a visible charge so the player can interrupt it.

### A4. Stall and sustain
- **Pattern.** Bulky creatures with healing, status and protection that win by outlasting.
- **Skill tested.** Building damage that outruns healing; using status or set-up against walls.
- **Failure modes.** In the series stall often wins by exhausting the foe's move uses; in a casual campaign that is tedious, not tactical. [M]
- **Trial counter-play.** A trial with a "heal every N turns" target and a damage threshold: teach burst windows.
- **Kindrels adaptation.** No per-move uses exist, so stall must pressure **stamina** (moves or Calls that raise the foe's stamina costs, as Temtem's "exhausted" status does [S-RW8]) or out-heal. Cap the master's healing by its own stamina so the player can force it to choose between healing and attacking.

### A5. Escalating attacker (snowball)
- **Pattern.** A move or effect that grows each consecutive turn (damage that doubles, a counter that rises).
- **Skill tested.** Reading a growing threat and breaking the chain (switch, protect, status, slow it).
- **Failure modes.** The series' most cited hard leader used it without telling the player; difficulty came from confusion, not skill. [H] [S-P24]
- **Trial counter-play.** A trial where a visible counter climbs each turn and resets when the player blocks or switches: teach chain-breaking.
- **Kindrels adaptation.** Show the stack count in the battle UI (fairness, GDD §20). Let Brace or a defensive move reset it.

### A6. Revenge and punishment
- **Pattern.** Moves that grow stronger after an ally faints, after being hit, or against a switch-in.
- **Skill tested.** Order of knockouts; not over-committing.
- **Failure modes.** Feels arbitrary if the trigger is hidden. [M]
- **Trial counter-play.** A trial where knocking out trainers' creatures in the wrong order strengthens the last one: teach sequencing.
- **Kindrels adaptation.** The AI "counter specialist" profile (GDD §20). Pair with a visible "vengeful" status icon.

### A7. Status pressure
- **Pattern.** Poison, sleep, paralysis or burn spread early, then moves that hit status-affected targets harder.
- **Skill tested.** Cures, status immunity, leading with an immune type, item management.
- **Failure modes.** Sleep-heavy early leaders produce long, luck-driven fights. [M]
- **Trial counter-play.** A trial with no healing items and a status floor: teach immunity-based leads and cure moves.
- **Kindrels adaptation.** With only 2 items per hall battle (GDD §16 v0.56), status is a real tax. The Recover Call (status recovery) is the counter; the trial should show it.

### A8. Speed control and priority
- **Pattern.** Fast attackers, speed-lowering moves, or priority moves that strike first.
- **Skill tested.** Speed tiers, priority, slowing the foe.
- **Failure modes.** Unwinnable if the player's team is uniformly slower and has no answer. [M]
- **Trial counter-play.** A race trial: the player's creature must act before a fast foe twice by using a slowing move or priority.
- **Kindrels adaptation.** GDD §16 resolves by speed, priority, statuses and talents; the trial can teach priority moves and speed-lowering combos.

### A9. Doubles coordination
- **Pattern.** Two active creatures that cover each other: one redirects or protects, the other attacks; spread moves; weather plus abuser.
- **Skill tested.** Targeting, protection timing, partner synergy.
- **Failure modes.** In the series, doubles leaders are rare (one twin pair in Gen III, one weather leader in Gen VIII) and arrive late, so players meet the format cold. [M]
- **Trial counter-play.** A guard-the-ally trial (the endgame's Warden Ring cover rule already exists, `planning/DECISIONS.md` ENDGAME v2) or a "both foes must fall on the same turn" trial.
- **Kindrels adaptation.** Doubles are approved (GDD §17); the Coordinate Call gives cooperative combos. Introduce doubles in a hall's trial before any master uses it.

### A10. Rotating or dual type
- **Pattern.** A master whose team spans several types around one tactic, or who changes type mid-battle (in Gen IX a crystal-like transformation gives the final creature a new type).
- **Skill tested.** Coverage and adaptation rather than one counter.
- **Failure modes.** Single-type halls are solved by bringing one counter-type; the Gen IX last-creature type change usually switches to the hall's own type, so it changes little. [M]
- **Trial counter-play.** A trial with three doors whose foes rotate type: teach coverage.
- **Kindrels adaptation.** GDD §21 v0.41 already favours philosophy over type and v0.42 forbids a dominant regional type. Rotating-type halls fit naturally.

### A11. Information and scouting
- **Pattern.** Hidden team; or a fight where the player can learn the foe's plan beforehand (the Gen III facility tournament shows the opponent's team ahead of each match).
- **Skill tested.** Preparation, choosing which creatures to bring.
- **Failure modes.** None notable; under-used. [M]
- **Trial counter-play.** A scouting trial: observe the master's past battles in the lobby, then pick a sub-team.
- **Kindrels adaptation.** The Analyse Call and the Tactician's scouting (GDD §18; `planning/DECISIONS.md` GAP-CLASS v2) already exist; a hall can make them the lesson.

### A12. Resource management (no free healing)
- **Pattern.** A sequence of fights without full healing (the series' facilities, the Gen IV castle facility that spends points on healing and information, Gen III's dungeon facility with a small bag).
- **Skill tested.** Pacing, sacrificing creatures, knowing when to heal.
- **Failure modes.** Mostly absent from the main campaign. [M]
- **Trial counter-play.** A gauntlet where the trial's score buys heals or information before the master.
- **Kindrels adaptation.** Stamina carry-over between trial battles (stamina refills only at the end, GDD §16 recovery OPEN) and the championship endurance checkpoints (`planning/DECISIONS.md` CHAMP) are precedents.

### A13. Combo and charge
- **Pattern.** Moves that charge for a turn, or combinations that only work in sequence (set weather, then abuse it; lower defence, then strike).
- **Skill tested.** Interrupting charges; recognising sequences.
- **Failure modes.** Telegraphed charges are easy if the player has an answer, unfair if not. [M]
- **Trial counter-play.** An interruption drill: three charged attacks, three ways to stop them.
- **Kindrels adaptation.** Kindrels' combos (GDD §15) and the Disrupt Call exist; masters should use combos visibly so the player learns to interrupt and later to build their own.

### A14. Rule-change gimmick
- **Pattern.** A hall that changes the rules: the Gen III facility where the player's creatures choose their own moves; the Gen III arena judged on three criteria over three turns; the Gen IV roulette facility; a Gen VIII hall master whose quiz raises or lowers the player's stats.
- **Skill tested.** Adapting to a constraint.
- **Failure modes.** Randomness that removes control is remembered as unfair (the self-choosing facility; the roulette). [M]
- **Trial counter-play.** Restricted battles that remove one tool at a time (no Calls, no switching, a move-power cap), which the endgame already supports (`planning/DECISIONS.md` ENDGAME restrictions).
- **Kindrels adaptation.** Use restrictions, not randomness. One restricted hall per region at most.

### A15. Boss creature (totem or titan)
- **Pattern.** One oversized creature with boosted stats, allies it summons, or multiple health bars.
- **Skill tested.** Target priority (allies or boss), sustained damage, debuffs.
- **Failure modes.** Summoned allies that reset progress feel unfair; multi-bar bosses become damage races. [M]
- **Trial counter-play.** A boss-format trial before the hall battle: knock out the summoner first.
- **Kindrels adaptation.** Boss battles are approved (GDD §17 v0.35). Keep the boss's summons capped and visible.

### A16. Adaptive champion (balanced team)
- **Pattern.** A full, varied team with no shared weakness, built like a competitive team.
- **Skill tested.** Everything above together.
- **Failure modes.** None; it is the benchmark. [M] [S-P25]
- **Trial counter-play.** The championship itself.
- **Kindrels adaptation.** GDD §20 already proposes adaptive important trainers; reserve this archetype for council and champion fights and late-region halls.

---

## 4. Allocation guidance for the LEADERS tracks

1. **One readable mechanic per hall master's ace**, telegraphed by the trial. [M]
2. **Mix archetypes inside each region** (GDD §21 v0.42): suggest no archetype repeated within a region, and A9 (doubles) appearing in every region by its fourth hall.
3. **Scale the archetype's complexity with completed regions**, not with region identity (GDD §10 v0.51 rule 2; §21 v0.43). A first-visited region's weather hall uses one setter; a fifth-visited region's weather hall uses a setter, a re-setter and a Call.
4. **Avoid the series' known failures:** hidden escalation (show counters), randomness that removes control, action minigames unrelated to battle, single-type halls solved by one counter.
5. **Fairness (GDD §20):** the master's AI sees what the player sees; mechanics are visible in the UI.
