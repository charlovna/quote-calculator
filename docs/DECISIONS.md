# Decisions

Short record of the main choices and why. Brief: "Keep it simple: we care more about clear code and good decisions than about looks." The full text is in [BRIEF.md](BRIEF.md).

## 1. Store quotes in SQL (SQLite)
- **Decision:** SQLite database file.
- **Why:** The data is small and has a fixed structure. SQL gives constraints for free. It's one file with no setup, so anyone can clone and run it.
- **Rejected:** NoSQL document store (adds a dependency, solves nothing here) and hosted Postgres (needs setup and an account just to run locally).

## 2. Quote lines as a JSON column
- **Decision:** Each quote row holds its lines (product id, name, unit price, qty, discount, line total) as JSON.
- **Why:** A saved quote is locked and always read whole. No join needed, so the code stays simple.
- **Rejected:** A separate `quote_lines` table. Worth it only if we need reports across quotes. That's a next step.

## 3. The server decides the saved total
- **Decision:** The browser sends only product ids and quantities. The server recalculates the total with the shared pricing module.
- **Why:** Pricing is deterministic, so the server can always get the right number. Never trust a total sent by the browser. The browser's total is for display only.
- **Rejected:** Trusting the browser total (can be tampered with), and computing on both sides then rejecting mismatches (extra failure cases for no gain).
- **Known limit:** If prices change while a page is open, the saved total can differ from the one that was shown. Prices change only when the app is redeployed, so this should be rare.

## 4. One Node service
- **Decision:** One TypeScript Node app serves both the page and the API.
- **Why:** One origin (no CORS), one command to run, one thing to deploy.
- **Rejected:** A static page + separate API (CORS, two deploys) and a full-stack framework (more to learn and explain than the task needs).

## 5. Product table with a quantity box per product
- **Decision:** Show every product in a table, each with its own quantity input. Qty 0 means not in the quote.
- **Why:** Each product appears once, so duplicate lines can't happen. No "merge same product" logic is needed. There are fewer UI states and fewer bugs, and the salesperson sees the whole catalog and the running total at once. The total sits beside the Save button, outside the table, so it stays visible on a phone when the table scrolls sideways.
- **Rejected:** A dropdown + "Add" button. It needs merge or "already added" logic and gives more ways to get it wrong.
- **Limit:** This suits a small catalog. With hundreds of products we'd add search.

## 6. Saved quotes are locked
- **Decision:** Once saved, a quote can't be edited. It's a snapshot with prices copied in.
- **Why:** Old quotes keep showing what the customer was offered, even if prices change later. No edit endpoint, no versioning.
- **Rejected:** Editable quotes (needs history or versioning). Next step: "copy into a new quote".

## 7. Unsaved draft kept in the browser
- **Decision:** Mirror the current draft to localStorage. Clear it after a successful save. A stored draft that can't be read is discarded.
- **Why:** A refresh shouldn't wipe the salesperson's work. It's a few lines of code with no server state. Without the discard rule, one damaged draft would crash the page on every load.
- **Rejected:** Saving drafts on the server (needs draft records and cleanup) and not saving drafts at all (refresh loses work).

## 8. Money in integer centavos
- **Decision:** Store and calculate all amounts as whole centavos (PHP). Format to pesos only for display.
- **Why:** Floating-point numbers cause rounding errors (0.1 + 0.2 != 0.3). Integers are exact.
- **Rejected:** Floats (rounding bugs) and a decimal library (an extra dependency we don't need).

## 9. Discount per line, inclusive at 100
- **Decision:** If one product's qty is 100 or more, that line gets 10% off. Round half-up to the centavo, per line.
- **Why:** This matches the brief ("100 units or more of one product... that line"). Rounding per line means each line total on screen adds up exactly to the quote total.
- **Rejected:** Discounting the whole order, or rounding only at the end (line totals wouldn't add up on screen).
- **Tests:** qty 99 (no discount), 100 (discount), 101 (discount), a rounding edge case.

## 10. One line per product
- **Decision:** A quote has at most one line per product. The server rejects duplicate product ids.
- **Why:** The discount is per product. Two lines of 60 shouldn't dodge (or game) the 100-unit rule. This also matches the table UI (decision 5).
- **Rejected:** Allowing duplicates and merging on the server (hidden behavior, harder to explain).

## 11. Hosting (chosen 2026-12-15, not deployed yet)
- **Decision:** Deploy the one Node service to Render free. In production, store data in Turso free (hosted SQLite) via `@libsql/client`. Locally the same code uses a plain `file:quotes.db`.
- **Why:** Render free wipes its disk on restart and redeploy, so local SQLite there would lose saved quotes. Turso keeps the data and stays SQLite. It's one env var, and the code doesn't change.
- **Rejected:** GitHub Pages + Render API (two origins, CORS, breaks decision 4, and data still lost) and Cloudflare Workers + D1 (a different runtime, which means more rework).
- **Fallback:** If time runs short, use Render with local SQLite and state in the README that demo data resets on restart.
- **Note:** Render free sleeps after 15 min idle, so the first load can take about 1 min.

## 12. Product list
- **Decision:** Five sample office products in a plain list in `shared/products.ts`. The page and the server both import it. To change a product or a price, edit the list, then rebuild and restart the app.
- **Why:** The brief doesn't name any products. Five is enough to show the table and the discount. The app can't edit products, so a database table added code for no benefit.
- **Rejected:** A `products` table filled on startup. This was the first version, but changing a price in the code had no effect on rows already stored. Also a product admin screen (not in the brief).

## 13. Maximum quantity
- **Decision:** Whole numbers from 1 to 100,000 per line.
- **Why:** 100,000 units of one product is already more than a realistic quote for a demo, even for a bulk order. It also keeps totals far below the largest integer JavaScript can hold exactly.
- **Above the limit:** This is a known limit, kept on purpose after a worst-case test of the page. If someone does go over it, the page shows "Quantities must be whole numbers up to 100,000" and turns off Save. The server rejects it too.
- **Limit:** It doesn't catch small typos, such as 1,000 typed instead of 100.

## 14. What the saved list shows
- **Decision:** Newest first, with date, customer, number of products and total. Opening a quote shows its lines.
- **Why:** That is enough to find a quote and see what was offered.
- **Rejected:** Search and paging. Next step once there are many quotes.

## 15. Optional customer name
- **Decision:** One optional text field, up to 100 characters.
- **Why:** Without it, saved quotes are hard to tell apart. Optional, because the brief doesn't ask for it.

## 16. No login, on purpose
- **Decision:** Anyone who can open the page can save quotes and see all of them. The page says so: "Demo only. Saved quotes are public."
- **Why:** The brief doesn't ask for accounts. Login is needed before real customer data goes in.

## 17. Tech stack
The brief allows any language or framework. Storage and hosting are in decisions 1 and 11.
- **TypeScript, run directly by Node:** The page and the server share the same types and pricing code, and the server has no build step. Rejected: plain JavaScript (catches fewer mistakes).
- **React + Vite, plain CSS:** The total, the errors and the saved list all update as the salesperson types. Rejected: plain HTML and TypeScript (possible at this size, but every page update is written by hand).
- **Hono:** Small, and tests can call the routes without starting a server. Rejected: Express (better known, but needs more setup to test).
- **Zod:** One schema checks everything the browser sends. Rejected: hand-written checks (one less dependency, but more code).
- **Vitest:** Works with Vite and TypeScript with almost no setup. Rejected: Node's built-in test runner (would also work, but is separate from the Vite setup).

## 18. No VAT
- **Decision:** The app doesn't calculate VAT or mention it on the page. The README says so.
- **Why:** The brief doesn't mention tax.
