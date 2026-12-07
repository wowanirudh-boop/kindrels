# B1 blind-review scripts (record only)

Not part of the build. These are the scratch scripts that produced the B1 sheets. The scratch directory is written as `$B1_SCRATCH`; replace it with a real path before running.

| Script | What it does | How to run |
|---|---|---|
| `dump.ts` + `dump.mjs` | Renders every form to SVG (48, 64 and 120 px, 48 px silhouette, battle rig). Writes the answer key (names, types) to a separate file. | From the repo root: `node dump.mjs dump.ts` |
| `sheets.mjs` | Builds the coded quiz sheets A (type and animal), B (shuffled lines) and C (48 px icons and silhouettes), and the per-batch sheets D. | |
| `dsplit.mjs` | Builds the per-batch sheets D in chunks of 7 families. | |
| `famsheet.mjs` | Builds the verification sheets. | |
| `seven.mjs` | Builds wrapped sheets for the 7-form families. | |
| `iou.ts` + `iou.mjs` | Computes cross-family silhouette IoU over all forms. | |
| `score.py` | Joins the graders' answers to the key after the freeze. | |
