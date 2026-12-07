# T23c-arach: arachnid plan and families, review record

Track T23c-arach, 2026-12-07. The source is blind review B1 (§5, gate 4): about 17 dark arachnid families collapsed into the same stilt-leg arch at icon size.

## Method

- **Plan helpers:** `content/art/plans/arachnid.ts` gained `aLeg` (a bent, banded leg with a sharp knee), `carapace` and `fangs`. The yardstick uses them (`arach.yardstick-before.png`, `arach.yardstick-after.png`).
- **Redraws:** each family got a different real arachnid.
  - The lead drew jawdash, spindot and tenebrit. The integrator reviewed these three at 6205854.
  - Sub-agents drew the other 13. The lead opened every sheet, sent back 6 families for another pass (riftspin, zodiweb, brookskip, mudlid, voidhatch, plus the lead's own tenebrit and spindot after the integrator's notes), and accepted the rest.
- **Sheets in this folder:**
  - `arach.<family>-before.png` and `arach.<family>-after.png`: the official preview, `node tools/art-review/run.mjs preview <id>`.
  - `arach.cluster-before.png` and `arach.cluster-after.png`: every form of the 16 families at 48 px and 64 px.
  - `arach.cluster-sil-before.png` and `arach.cluster-sil-after.png`: the same, with 48 px silhouettes.
  - All are PNG and each is under 1 MB.
- **Checks:**
  - Lint is clean on every form. The exceptions are two Spinorbit warnings: four eyes (allowed for bug/astra) and a base share of 36%, because the pale web is the stage change. The integrator accepted both.
  - `npm run check`, `npm run build` and `npm run family:data -- --catalog` pass.
- **Out of scope:** the crabs fossipinch and pebclaw moved to T23d.
- **Stats:** stats, types and learnsets match main 5145e1c (pinned generator inputs; see the decision log, item 9).

## Before and after, at a glance

- **Before:** 16 families were nearly all dark purple, navy or maroon stilt arches, with heads hidden.
- **After:** 16 different animals. Hues spread across red, orange, ochre, green, teal, slate, steel, pink, indigo, plum and brown. Silhouettes include:
  - a curled tail (scorpion);
  - a web disc (Spinorbit);
  - an X of sticks (net-caster);
  - a dome tent (spider mite);
  - pincer arms (pseudoscorpion);
  - a whip tail (vinegaroon);
  - a hanging cage (Kavelurk);
  - a raised lid (trapdoor);
  - an egg sac (wolf spider).
- **Every evolution stage** changes posture or silhouette. Within each family, the highest silhouette overlap (IoU) between any two stages is 61%.

## One judgment per family

| Family | Reading | Stage IoU | Judgment (what is still weak at 48 px) |
|---|---|---|---|
| brookskip | raft spider on the water film | 40 | Low and star-spread now, columns gone. The striped head and abdomen look alike at card size, and Brookweaver is a low mound plus the raised drumming legs. |
| cowlwhip | whip scorpion (vinegaroon) | 26 | Distinct whip tail and raised spiny palps. Stage 1 can read as a cat with its tail up, and the hood crescent is small. |
| dartmite | jumping spider | 41–57 | The big front eyes and boxy head read. Dartmite and Dartlunge differ mainly by tilt and the raised hind knee, and the steel cap is close to a helmet. |
| gnashnip | sun spider | 37 | Huge forward jaws read; legs fan from one thorax. The lime palp tips can read as antennae, and Gnashfang's crossed jaws read as one big gape. |
| itchspin | velvet mite, spider-mite branch, questing branch | 52–60 | The red plush mite with no waist is clearly not a spider. Itchweaver's silk tent can read a little like a skirt. |
| jawdash | sand scorpion | – | Reads at 48 px. The integrator accepted it. |
| kavespin | cave spider | 38 | Glossy tide-lined abdomen. Kavelurk hangs face-on from a silk line, a strong change, though its anchor knob looks a bit like a lamp fitting. |
| lycespin | flower crab spider | 32 | Pink, with open crab arms. The lace pattern is barely visible, and Lyceweaver's arm-and-thread arc can read as a loop. |
| mudlid | trapdoor spider (concept kept) | 33–44 | The lid now reads as a lid at every stage: a drum, then held open, then upright behind. Mudlid is "a mound with a spider on it", and Mudvault's upright lid can read as a shield. |
| noxfuzz | tarantula (four forms) | 34–61 | The hairy purple tarantula reads, and all four forms share one hue. Noxcinder versus Noxfuzz is the closest pair (61%). Noxdread's hair cloud reads as tufts rather than flying hairs. |
| riftspin | bolas spider | 42–50 | Crystal knobs and glowing bolas are unique. Riftloom hangs from a bridge (hover idle), and its swinging bolas can still pass for limbs at a glance. |
| sablepinch | pseudoscorpion | 39 | Long pincer arms and no tail; steel-blue, not black. The stage 1 pincers point up like crane arms (an aspect-cap effect) and look a little mechanical. |
| spindot | spiny orb-weaver | 27 | The star plate and the head-down web hub are the strongest change in the cluster. The face now sits in front of the plate. |
| tenebrit | harvestman | 42 | The tiny plum body is slung high, feet are spread in depth, and Tenebrach is a big body bobbed low. The legs stay at the lint's 10-unit floor, so they cannot go hair-thin, and the stage 1 legs still form a loose column set. |
| voidhatch | wolf spider mother | 40 | The egg sac, then the spiderlings on its back, carry the identity. The low wide stance replaced the arch. The brown stays near mudlid's, but posture and props differ. |
| zodiweb | net-casting spider | 19–28 | The X stick pose, huge gold eyes and the held net are all distinct. At 48 px the net's openings fill in, so it reads as a tilted mesh by angle and beads. |

## Remaining risks for the integrator

- **Brown cluster:** brookskip is now olive. Mudlid (warm ochre) and voidhatch (rust umber) stay brown, but their posture and props differ (a stone lid, an egg sac).
- **Thick legs:** the 10-unit minimum feature thickness (`CAPS.minThickness`) keeps every leg about as thick as the old ones. That limits how thin a harvestman or net-caster leg can look.
- **Names to review with N1, not renamed here:**
  - cowlwhip: a whip scorpion does not spin; Cowlwhip was suggested.
  - sablepinch: loose fit; Sablepinch was suggested.
  - voidcradle (N1's new id): "lidder" belongs to the old trapdoor concept; Voidbrood or Voidmother were suggested.
  - lycespin: the "lyce" (wolf-spider) root fits a crab spider loosely; Heathcrab was suggested.
- **B1's blind quizzes were not re-run.** These judgments are the lead's own, made with knowledge of the intent.
