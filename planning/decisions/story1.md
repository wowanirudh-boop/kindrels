# STORY1 decisions

Track STORY1: the game intro, first-partner clarity, "what next" guidance, campus life and the dialogue standard. Minor decisions, with their rationale. Each is also listed in `planning/DECISIONS.md`.

## D1. First partner: offered in the first region, with a game-level safety net (written first, for the ENTRY tracks)

**Problem.** A new player leaves campus with no Kindrel. Today every standard region's arrival scene offers the partner (`starter-offer` event, gated `story-count == 0 && !slice-starter-chosen`), but only when the player enters that region's hub town. The ENTRY-<region> tracks are adding entry towns in front of the hub towns, so a player could walk through a region's first areas with no partner and no idea how to get one.

**Options weighed.**

1. *Offer on campus.* Clearest for the player, but it reverses the story bible §3 ("no starter from the professor; the starter is given on arrival in the first region", enforced by the integrator after I4), and owner question m1 makes the starter count as caught in the first region entered, which a campus starter would break. Reversing approved story direction is the owner's call, so this track does not do it.
2. *Blocked arches*: book only Tidewater until a partner is chosen. Clear, but it removes "any standard region first" (bible §3, world-regions §3.6), which is player-facing scope.
3. **Chosen: keep the offer in the first region, add a safety net, and steer from campus.**

**What the game does now.**

- **Region offer (unchanged, primary).** Each region's own `starter-offer` event still makes the offer, wherever its region track puts it (the hub town today; the Tidewater gate village once ENTRY-tidewater lands). The game turns the event into `slice.starterOffer` as before.
- **Safety net (new, game code).** On entering any area outside the hub while the player has no partner, after that area's own entry scripts have run, the game runs `story.ensurePartner`. If there is still no partner, a short line from the local keeper is followed by the same three-way offer. Because scripts run one after another, a region's own offer always goes first and the safety net then does nothing. A partnerless player cannot leave the first area of any region without a partner.
- **Campus steer (new).** Chapter 0 ends with Professor Ashdown saying where the partner comes from. The travel desk says it again when a partnerless player books a first trip. The goal line says "Book your first trip at the travel desk. Your partner waits there."

**For the ENTRY-<region> tracks.** Nothing is required. To make the offer yours rather than the safety net's:

- emit the event named exactly `starter-offer` (`emit('starter-offer', { region })`);
- gate it with your region's existing starter gate (`story-count == 0`, which the region's story `world.ts` already widens with `&& !<starterChosenFlag>`);
- fire it on `enterArea` of the first area the campus arch leads to, or on talking to someone standing right by the entrance.

If your offer sits deeper in the region, the safety net makes the offer at the region's first area instead, and yours is then skipped.

## D2. More decisions

Recorded below as the track goes.
