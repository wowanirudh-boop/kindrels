# T23b share c (P09–P12): redesign record

Track T23b, share c, 2026-12-07. Each family was redrawn by a sub-agent, rendered with `node tools/art-review/run.mjs preview <id>`, and looked at by the lead. Three families were sent back for another redraw after the lead's review: Maltap (the finger read as a ringed tail), Micaflit (stage 1 read as stacked cylinders) and Poxpuff (the stage 3 handstand read as a tangled loop). Sheets: `c.<id>-before.png` (catalog state) and `c.<id>-after.png` (final), in this folder. Stage IoU is silhouette overlap at 64 px (cap 85%). Lint v3 is ok on every form, and `family:data` passes for every family. Minor decisions are in `planning/decisions/T23b-c.md`.

## Problem 1–2: weakest 20 and concept repeats

| Family (batch) | Problem | Before → after | Stage IoU before → after | Weak spot left |
|---|---|---|---|---|
| **Meltbead** (P09) | weakest #2, lantern read | glass dome with a flame on legs → golden tortoise beetle: domed gold back with seam inside a clear rim, head and antennae under the shield; ember glow as colour only; Meltdome clamps down under a flat glass skirt; Meltlantern opens its elytra over red hindwings (take-off) | 60·71·61 → 65·41·43 | stage 1–2 still close (65%) |
| **Mushrime → Mimleaf** (P09, renamed) | weakest #5, mushroom repeat | frost mushroom with a face → frost leaf-tailed gecko (rimed skin fringes, leaf tail, lidless eyes); Mimfrost rears in a gaping threat display with fringes spread and tail curled; plan fungus → saurian | 48 → 34 | face a little frog-like |
| **Mittenbud → Mittenfold** (P09, renamed stage 1) | weakest #12, bud with a face | rosette plant with mittens → white tent-making bat: Mittenfold hangs wrapped in its wings, Mittenglow flies wide with a glowing gold nose-leaf; plan plant → chiropter | 53 → 41 | stage 1 is pod-shaped at 48 px |
| **Poxpuff** (P11) | weakest #3, mushroom repeat | puffball on legs → spotted skunk: kit with tail up; Poxbellow stamps with a bushy plume; Poxspire does the handstand display under an arched plume with a musk cloud; plan fungus → quadruped | 83·61·63 → 49·38·35 | dark coat at card size; Poxspire's hind legs merge into the plume base |
| **Pugstilt** (P11) | mantis-shrimp repeat | club-fisted mantis shrimp → skeleton shrimp: gaunt upright segmented body on a stone, hinged grasping claws in a guard; braced two-claw stance; low lunge with spiked segments | 60·65·63 → 56·31·21 | stage 3 claw partly covers the face; the perch stone is part of the art |
| **Pangroll** (P11) | rolling armadillo repeat | steel armadillo ball → drumming pewter grouse: round chick; Pangyron struts with brass throat sacs and a fanned steel tail; plan stays round (avian put its chick at IoU 0.81 to another family's stage 1) | 82 → 61 | stage 2 near a turkey silhouette |
| **Umbersnout** (P12) | weakest #17, star-nosed mole repeat | star-nosed mole → echidna: tubular beak, pale spines; Umberdelve digs nose-down with the rump high and spines flared | 65 → 58 | brown on brown, low contrast |
| **Ulubell** branch **Ulufrond** (P12) | weakest #14, jelly in a cairn | jelly sitting in stacked stones → upside-down jelly settled on the soil, rim lobes gripping, frilled arms raised holding pebbles | 40·42 → 36·38 | arms coral-like at icon size |
| **Oozeskip** (P10, stage 2 renamed) | weakest #19, mudskipper repeat | sail-finned mudskipper → capybara: skipping pup; Oozewade half-submerged; Oozebarrow lying in a mud wallow with a hump; Oozecrust sitting with sulphur crystals; plan pinniped → quadruped | 54–74 → 30–54 | the olive pup still leans toad-like (a recolour toward brown was not tried: palette-spread risk) |

## Problem 3: flat evolution lines (concepts and names kept)

| Family (batch) | After | Stage IoU before → after | Weak spot left |
|---|---|---|---|
| **Mulchip** (P09) | worker with a leaf sail → rearing soldier with a giant heart-shaped head and open jaws → long, winged matriarch carrying a fungus garden | 73·74·71 → 50·38·23 | soldier's mandibles small |
| **Mudlid** (P09) | level burrower → head-down at the burrow with the stone disc tipped up as a lid → rearing threat pose with raised legs and fangs | 77·66·74 → 54·39·31 | stage 3 legs busy |
| **Mesmit** (P09) | perched fledgling → horizontal display dive with a flared gorget → upright hovering display with a halo crest and racket streamers | 60·58·65 → 37·51·30 | stage 3 upper half busy at 64 px |
| **Maltap** (P09) | low creeping aye-aye tapping ahead → rearing upright with the finger raised overhead, tail plume, pale guard-hair mantle (contrast fix) | 69 → 28 | finger reads as a dark spike at 64 px |
| **Micaflit** (P09) | colugo clinging diagonally to a trunk with the membrane draped like a cloak → full belly-down glide; colugo face (no longer dog-like) | 43 → 38 | — |
| **Nimbdip** (P10) | forward-leaning perched chick, bill level and tail cocked → bill-first dive → hovering storm bird with raised wings and streamers; branch Nimbburrow crouched with digging feet | 49–67 → 28–60 | Nimbburrow's feet read as pads |

## Not done in this share

- Mantlegrip (P09, "plain legendary" in the catalog review) was not redrawn (timebox).
- Mythroll (P09, an armadillo ball) and Pagorime (P11, a walrus final) repeat concepts but are not in the review's repeats table; left for the integrator to rule on.
- The blind silhouette, type and franchise quizzes (§3.7) were not run. The new names (Mimleaf, Mimfrost, Mittenfold, Oozewade) pass `npm run namescan` and the §3.6 checks in the repository; the web and trademark searches were not run.
