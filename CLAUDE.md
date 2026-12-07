# Working in this repository

- **Source of truth:** `design/GDD.md`. Approved requirements in it are binding. PROPOSAL and OPEN items may be refined, with the rationale recorded.
- **Decisions:** major decisions go to the owner. A decision is major if it changes player-facing scope, core rules, art direction or story direction, or reverses an approved decision. Take minor decisions yourself and record each one, with its rationale, in `planning/DECISIONS.md`.
- **No franchise names** (the well-known creature-collecting series, its creatures, items, places or league terms) in code, data, art or any document except `design/GDD.md`, which uses them only as functional references.
- **Not yet allowed:** creature riding (a patent review is pending, GDD section 26). No individual-value or effort-value stats (GDD R04).
- **Branches:** each work track uses its own `claude/<track>` branch and opens a pull request into `main`. Only the integrating session merges into `main`, one pull request at a time.
- **Every pull request** must pass the checks listed in `planning/TRACKS.md` once the code scaffold exists. Keep pull requests small.
- **Commits:** end commit messages and pull request bodies with the attribution lines your session's instructions give. Never put model identifiers in code, comments or documents.
- **Secrets:** never put keys, tokens or passwords in files, commits or chat.
