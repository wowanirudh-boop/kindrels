# T23 round 3: B1 blind-review fixes in the anatomy scope

2026-12-07, on `claude/T23c-arach` (main 3d5f9c00 merged).

**Source:** B1 round 3 (`claude/B1c` 45b32e5, `planning/art-review/blind/after-t23c/pass-fail.tsv`) failed seven families in this track's anatomy scope. Each fix keeps the pinned gameplay anatomy visible and keeps detailed eyes.

**Checks:**
- `npm run check`: 219 files, 3122 tests.
- `npm run build`.
- `npm run family:data -- --catalog`.
- Lint is clean on every changed form.

## Fixes

| Family | B1 | Fix | Pinned cues |
|---|---|---|---|
| cogwhorl | object (acorn cup, glass dome, gears); stages alike; illegible | A clockwork land snail. Gear teeth only on the shell rim, plus a cog boss at the coil centre; eyes on the eye-stalks. Stages: creeping low, then stretched out with stalks raised, then reared up with a three-whorl shell. IoU 59 / 52 / 38. | shell: the coiled shell; tentacles: two eye-stalks and two feelers |
| crinoplume | object; fossil sea-lily resemblance (medium) | A free-swimming feather star mid-stroke: no stalk, holdfast or roots; lighter periwinkle arms with pale tips; a large face on the plated cup; swim idle. Art plan: tentacled. | shell: the plated cup; tentacles: five feathery arms; floating: off the ground with swim idle |
| rheokit | the final breaks the line (soot black) | Rheoblaze keeps the line's green base; fire shows only in accents (ember scute tips, red-hot snout bulb and shoulder flaps). Other forms unchanged. | wings and horns kept on all four forms |
| cowlwhip | finish 2/5; stages alike; dark purple | Mid mahogany with an ivory hood and teal accents; 6 clear walking legs plus feelers; a big head and spiny palps; one clean whip. Cowlfang rears with its palps flung open, the whip arched, and a mist puff. IoU 23. | jaws: umber chelicerae |
| sablepinch | stages alike | Bigger head and eyes on both forms. Sabletrap gains a domed steel shell with crimson plates and a raised pincer guard. IoU 43. | jaws: steel chelicerae |
| tenebrit | finish 2/5; stages alike; long-legged | Soot black with sulphur-yellow chevrons and bands; a bigger body; shorter splayed legs; bigger eyes. Tenebrach raises its front legs and gains a toothed yellow saddle and bared fangs. IoU 61. | stinger: barbed thorn; jaws: fangs |
| voidhatch | 48 px look-alike of mudlid | Mid grey with cream wolf-spider banding and a sand belly; shapes unchanged. | shell: rim plates on voidcradle |

**Look-alike groups after the fixes** (`round3/lookalike-groups-after.png`):
- voidhatch is grey, against mudlid's ochre.
- Plum group: tenebrit is black with yellow, cowlwhip is mahogany, and lycespin (pink) and zodiweb (mauve-brown) are unchanged.

**Still weak at 48 px:**
- Cogwhorl and Cogchamber share the round-shell half (59%).
- Crinoplume's arms overlap into a compact mass.
- Tenebrit's yellow on black risks a bee or wasp reading (noted in its brief).
- Cowlwhip's legs and palps tangle near the face.

## Pins: 0 diffs

Every family was regenerated. Compared with main 3d5f9c00 over base, types, learnset, movePlan, teachable, talentPaths, talentExtras, evolutions, anatomy and habitats, there are 0 differences. Only catalog text and brief versions changed, in the seven families.

**Fix found on the way (`tools/family-data/overrides.ts`):** integ-w17's rename wave (7e43389) left seven families without a `SEED_IDS` entry. Regenerating them changed their stats and learnsets. They now seed from their old ids: conewraith, cowlwhip, crinoplume, muckdrift, oasthatch, sablepinch, spurbrawl.

**Correction to the previous round's record:** `family:data -- <ids> --check` only validates. It does not compare with the committed `data.ts`. The pins proof is the regenerate-and-compare done here.

**Other sessions' families, left untouched, for their owners:** their committed data does not regenerate as-is.
- bloomote, bristlepig, delfkid, dimnook, dipotter, impkin: one form's base stats each differ from the generator (hand edits without a `FORM_OVERRIDES` entry?).
- bullfry, cirrip, dunlurk: their catalog text is stale against the brief.

## Rebake

Bake hash against the round's start (06d509b2): 13 of 874 forms changed, all in the seven families. The list is in `round3/rebaked-forms.txt`.
- cogwhorl ×3, cowlwhip ×2, crinoplume, rheoblaze, sablepinch ×2, tenebrit ×2, voidhatch ×2.

**Sheets:** `round3/<family>-before.png` and `round3/<family>-after.png`.
