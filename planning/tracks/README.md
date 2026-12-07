# Track briefs

One brief per track (`<id>.md`). A track agent reads this file, its brief, and the documents the brief names. `TRACKS.md` holds the plan and status; `REVIEW.md` §1–4 and `ARCHITECTURE.md` override the area drafts where they disagree; `design/GDD.md` is the source of truth for rules.

## How a track agent works

- **Worktree.** The integrator creates `/home/user/kt-<id>` on branch `claude/<id>` from `main`, with `node_modules` linked to the shared install. Work only there.
- **Owned paths only.** Edit only the paths in your brief. A contract change (`src/contracts/`) goes to the integrator: describe it in your report, or open a separate small pull request titled `contract: …` if the brief allows it. Never patch a contract locally.
- **Layers.** contracts ← content ← engine ← game (+ platform), enforced by dependency-cruiser. No `Math.random`, `Date.now`, `performance.now` or `crypto.getRandomValues` in `src/contracts`, `src/engine` or `content/`: use the seeded `Rng` contract and pass time in.
- **Names.** No franchise names or league terms anywhere except `design/GDD.md`: not in code, data, comments, file names, commit messages or pull request text. Working terms: "hall", "hall master", "High Council". The name scan runs in CI.
- **Game rules that never change without the owner.** No creature riding. No hidden per-creature stat systems. Nineteen types.
- **Decisions.** Do not take major decisions (scope, core rules, art direction, story). Pick the most reversible option, isolate it behind a named constant, and list it in your report. List the minor decisions you took; the integrator logs them in `DECISIONS.md` (do not edit it).
- **Dependencies.** No new npm packages without the integrator.
- **Shell.** Keep commands short and wrapped in `timeout`; stop any server you start. Browser checks: Chromium and Playwright are pre-installed (`require('playwright')` from any directory, `chromium.launch()` with no options); write those scripts as `.mjs`.
- **Checks.** Before each push: `npm run check` and `npm run build`. Format with `npx biome check --write <paths>`.
- **Commits.** `git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit`, each message ending with the session's attribution lines (the integrator gives them in your prompt). No model names anywhere else.
- **Push often**, so nothing is lost if a session restarts: `timeout 90 git -c push.negotiate=true push -q -u origin claude/<id>` (the "push negotiation failed" warning is harmless; retry network errors up to 4 times).
- **Pull request.** One pull request into `main` per milestone or at the end, via `gh api repos/wowanirudh-boop/kindrels/pulls -X POST`, using the headings of `.github/pull_request_template.md` and the closing lines the integrator gives. Do not merge. Wait for CI on the head commit and fix failures.
- **Report.** Your last message: pull request number and CI result; what was built; minor decisions; deferred major questions; anything left undone.
