# AI log

One line per entry. Note when AI output was changed or rejected, or when a simpler option was picked.

| Date | Task | What AI produced | What I changed and why |
| --- | --- | --- | --- |
| 2026-12-15 | Step 1: pricing | `shared/pricing.ts` with `priceLine` and `priceQuote`. Simpler option picked: the discount amount is rounded half-up, then subtracted (not the discounted total), as the test outline says. | |
| 2026-12-17 | Pricing tests | Filled in the six outlined cases in `shared/pricing.test.ts`, at my request. Added a round-down check next to the half-up one. | |
| 2026-12-17 | Open decisions | Proposed decisions 12 to 16 (sample products, limits, saved list, customer name, no login). | |
| 2026-12-17 | Step 2: server | Three routes, zod validation, libSQL storage, API tests. Simpler option picked: Node runs the TypeScript directly, so the server has no build step. | |
| 2026-12-17 | Steps 3 and 4: page and draft | React page with a localStorage draft. The quote id changes on every edit, so a retry can't save twice and an edited quote isn't mistaken for the earlier one. | |
