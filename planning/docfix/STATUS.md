# DOCFIX status

Branch `claude/docfix`, based on `claude/integ-w28` (828aa70). Docs only.

## Done

1. `design/GDD.md` header is v0.66 (8 December 2026); the opening uses the title "Kindrels: Eight Horizons" with a one-line note that "Lumari" and "Wildbound" are superseded.
2. v0.61, v0.62 and v0.64 moved out of §15 "Custom combos": towns, services, intros, early counters and v0.63 starters in §4; the P6 championship ruling in §5; switching in §16, with a pointer in §20; the whiteout fee in §19. Log rows for v0.59 to v0.64 point to the right sections.
3. Superseded rules marked in place: §5 v0.9 final-stage reset (v0.51), §5 v0.10 no between-battle healing (v0.56) and final stage (v0.51, v0.56), §5 v0.8 (v0.51 top 3), the v0.51 log row, v0.51 summary and §27 v0.51 register (doubles and Calls for the MVP, v0.54), §27 items 1, 4, 7, 8 and 12, §3 v0.49 and §4 v0.43 region identities (v0.54), §4 gym counts (v0.56), §11 species parts of R04, v0.14, v0.17, v0.19 and v0.20 (v0.51), §12 time credit (v0.51), §14 6 + 2 slots (v0.56), §15 v0.33 reduced component effectiveness and recovery (v0.56), §18 class candidates (v0.56), §19 v0.56 loss penalty (v0.62), §24 combo mitigations (v0.56), §26 open naming items (v0.52, v0.53, v0.55); Status column of the v0.9, v0.10, v0.36 and v0.56 economy rows.
4. New: v0.63 (starter paragraph in `claude/starters-core`'s words; cyclic triangle), v0.65 (party of eight, §17), v0.66 (gaps before playtests, §25), plus an administrative v0.66 audit row in §28. v0.64 checked complete against the brief (settle 2, cap 3, exemptions, AI gate, Wild and Basic never, offer on every difficulty, Options toggle default On, Keep going default, free switch).
5. `content/story/bible.md` chapter 0 aligned with v0.63.
6. Franchise terms reworded in `planning/decisions/N1.md`, `entry-fjord.md`, `entry-iron-capital.md` (paraphrase noted), and "PP", "dex", "IV/EV" in planning docs.
7. Five rows appended to `planning/decisions/integrator.md`.

## Owner question

1. **Champions' team size against the party of eight.** The v0.61 provisional P6 ruling (now §5) says regional champions field six Kindrels at most two levels above the player's expected ace. v0.65 says the party is eight everywhere and six was an implementation stand-in. NPCs may carry fewer than eight (v0.35), so the two can both stand, but the six may have come from the stand-in. Should regional champions field eight? Marked UNRESOLVED in §5.

## Left for other tracks

- `content/story/hub/chapter0.ts` still offers a starter on the campus; `claude/starters-core` removes it. The bible now says so.
- "dex" (a franchise-derived word) appears in comments and brief strings in `src/engine/art-render/batch.ts`, `src/game/art/boot.ts`, `content/families/bogwhelp/brief.ts` and `content/families/bellowpip/brief.ts`. Not changed here: this track is docs only. `namescan` does not flag it.
- Merge note: `claude/starters-core` adds the v0.63 paragraph inside §15 and a v0.63 log row; this branch has the same paragraph in §4 and the row with "sections 3 and 4". On merge keep this branch's placement and drop the §15 copy.
