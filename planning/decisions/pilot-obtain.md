# PILOT-OBTAIN decisions (minor)

| Date | Decision | Rationale |
|---|---|---|
| 2026-12-09 | The national catalog total counts the 800 catalog forms plus outside forms the player has caught; a form outside the catalogs that was only seen stays listed in the national view (integrator ruling 3) but is not counted. Region "families x/N" counts only home families some regional catalog lists. | No wild table, gift or starter offers a pilot form, so a seen-only pilot form (a rival's Glacinip line) made the national total unreachable (x/801), and region family totals (42–45) exceeded the 40 a player can catch. Holds under every option in planning/pilot-obtain/REPORT.md; whether owned legacy forms should count is listed there as an owner question. |
| 2026-12-09 | `tests/sim/catalog/obtain.test.ts` pins the 32 pilot roots as the only forms whose `obtain` says wild without a habitat slot; the list may only shrink. | Nothing checked `obtain` against the habitats for forms outside the catalogs, so the gap went unnoticed; `obtain` and placement stay unchanged until the owner decides. |
