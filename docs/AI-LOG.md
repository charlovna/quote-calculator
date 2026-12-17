# AI log

One line per entry. Note when AI output was changed or rejected, or when a simpler option was picked.

| Date | Task | What AI produced | What I changed and why |
| --- | --- | --- | --- |
| 2026-12-15 | Step 1: pricing | `shared/pricing.ts` with `priceLine` and `priceQuote`. Simpler option picked: the discount amount is rounded half-up, then subtracted (not the discounted total), as the test outline says. | |
| 2026-12-17 | Pricing tests | Filled in the six outlined cases in `shared/pricing.test.ts`, at my request. Added a round-down check next to the half-up one. | |
| 2026-12-17 | Open decisions | Proposed decisions 12 to 16 (sample products, limits, saved list, customer name, no login). | Changed 12: the products moved from a database table to a plainly worded list in the code, because the app can't edit products. Added a page notice to 16, in shorter wording than the AI suggested. Kept 13, 14 and 15. |
| 2026-12-17 | Step 2: server | Three routes, zod validation, libSQL storage, API tests. Simpler option picked: Node runs the TypeScript directly, so the server has no build step. | |
| 2026-12-17 | Steps 3 and 4: page and draft | React page with a localStorage draft. The quote id changes on every edit, so a retry can't save twice and an edited quote isn't mistaken for the earlier one. | |
| 2026-12-17 | Products in code | `shared/products.ts` replaced the products table. Also removed the `/api/products` route, because the page now imports the list directly. | |
| 2026-12-17 | Worst-case UI test | Tested the page with extreme data. Found that the total was hidden on phones, `1,000` was rejected, the minus sign wrapped, and right-to-left customer names jumble the saved list line. | I asked for this test before deciding on the maximum quantity. I kept 100,000, because it is already more than a realistic quote for a demo. I chose the first three fixes and left the right-to-left names as they are. |
| 2026-12-17 | Draft fix | An unreadable stored draft is now discarded. Before, it crashed the page on every load. | |
| 2026-12-17 | Docs | Updated the README, decisions and this log to match the code. Added decisions 17 (tech stack) and 18 (no VAT). | |
| 2026-12-17 | Rolling line total | `web/RollingNumber.tsx` rolls the digits of a line total when it changes, with tests of its markup that run in `npm test`. Simpler option picked: CSS transitions and no browser test tool. Also fixed the dev proxy, which caught `/api.ts` and left the dev page blank. | |
| 2026-12-17 | Steady table columns | Finished the fix for table columns that moved while typing: fixed column widths, wide enough for the largest amounts. | I noticed the columns moving, applied a column fix and handed it to the agent. |
| 2026-12-17 | Page polish and saved quote cards | Spacing, colors, small transitions for saving, errors and new quotes, and expandable cards for saved quotes. Motion is reduced for people who ask for that. | I gave the agent a checklist for the polish and chose the small animations. I tried the rolling totals and the cards in separate sessions, and kept both. |
