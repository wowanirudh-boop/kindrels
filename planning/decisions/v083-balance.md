# Attack specialisation in v0.83

## Final team checks

- Kessel's support members stay close to his ace in level. The prepared team won all six battles and the attack-only team won three. [Graue](v083-old-quarter.md) and [Ilka](v083-updraft.md) also meet their existing targets.
- Aurelie fields Wynmote, a local night encounter, so her returning championship team stays in the First Wilds catalog on evolution.
- Stepvale uses Eonfern on Casual and Normal. Petra fields Frostbur to keep Eonfern within the trainer repetition limit. All four difficulty checks for repetition pass.
- The Casual and Normal trainer comparison was recorded again because the approved stats and evolution stages apply on every difficulty. The earlier audit below describes the sample taken before final trainer corrections.

## How roles were chosen

- Keep the existing attack preference wherever the early attacks support it. Use established moves, talent paths and neighbouring stages to resolve tied and near-tied attacks. Move surplus from the weaker attack into the other five stats, with the leading stat receiving a larger share.
- Keep status moves while making sure a newly caught form can use its stronger attack with its default moves at any level. If the same attack type is unavailable at an early level, use a suitable coverage attack.
- Match the casual and early trainer move slots to attacks available at their battle levels. Retain the utility moves that define each plan, such as Hold Fast for Vane and Shard Scatter for Bettany.
- Pask and Aldo use their normal stage selection in their halls. Their championship teams pin Tanglevolt and Humseer, respectively, to keep their teams in the regional catalog once the championship selects final forms.
- Select families for the balance samples from the region catalogs. The former field-index cutoff silently omitted converted families once they gained newly indexed stages.
- Keep Cinder Hall before the final evolution threshold used by hall masters. Its former story position gave the whole team final forms while the player team was still in its middle stage. Keep Icefall and Ropehang at their existing ace levels and let the supporting members fight at those levels so their hazard and speed-control plans survive the opening turns.
- Use Eonfern on Stepvale's Casual and Normal teams so the hall no longer shares Nookfern with Mirela's Cloudwood team. The Grass slot and held item stay in place, and Ryefawn still has a higher total on Hard and Master.

## Verification

The catalog comparison matched all 874 original form IDs. Exactly 139 first forms moved to 340, and the other 735 retained their totals. Every original status move remains in the form's learnset. The new default loadouts offer a matching attack at every learnset level across all 1,245 forms.

The battle comparison ran the same seeded sample against the tracked pre-v0.83 revision and the integrated changes. All 297 equal-level duels per revision completed without simulation errors. The results changed for 37 of the 297 form-and-band records.

The 32 opening-leg runs covered eight regions and four difficulties with one fixed seed and the first listed starter in each region. First-hall clears rose from 16 to 17 after a successful second attempt in First Wilds Hard. Sky Shelf Normal cleared on its second attempt instead of its first. Terrace Hard route losses rose from 10 to 14 and Sky Shelf Master route losses rose from 19 to 26. Neither of those two runs cleared its first hall on either revision. This sample measures opening legs. Later halls, other starters and sudden knockouts need separate measurement.

Trainer loadouts were sampled for authored teams at region positions 0, 3 and 6 across all difficulties with a fixed seed. The number of distinct trainer/form pairs missing a matching attack fell from 48 across 5,484 fielded members to 11 across 5,493. Seven pairs persisted. Four appeared in the new sample: Newtwraith at Pinecrest Hall, Newtshade with Corin, Rushwing at Updraft Hall, and Wetstride with Ines.

In all 13 affected loadouts, the trainer's initial kit and plan kept a matching attack. The trained-ahead upgrade then replaced it with a higher-ranked attack that used the form's weaker stat. Training now preserves the last matching attack when considering an upgrade for the weaker stat. It can still replace that attack with a higher-ranked move that uses the stronger stat.

Repeating the sample with seed 42 found zero gaps among 5,493 fielded members: 1,302 each on Casual and Normal, 1,416 on Hard, and 1,473 on Master. The Hard and Master upgrade-strength checks passed, as did the Casual and Normal trainer comparison. The regression test covers both one and two upgrades, preservation of a status move, and a stronger matching replacement.

The unchanged Terrace skill targets passed for Icefall, Ropehang and Cinder after tuning. Their sampled masher and counter-player win rates were 25% and 100%, 12.5% and 100%, and 0% and 100%, respectively. The four existing Terrace misses remain tracked. Tidewater's Vane met the original 70% prepared-player target in the fixed-seed checks.
