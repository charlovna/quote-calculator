# Engineering decisions

This page covers the few decisions that shaped the app, how they connect, and what changed along the way. The full list, with rejected options, is in [DECISIONS.md](DECISIONS.md).

Claude Code wrote the code. It also proposed options for many of the decisions, usually with a recommendation, and I chose between them. Where an idea or request was mine, I say so. [AI-LOG.md](AI-LOG.md) has the details.

## How the main decisions connect

**One line per product.** The brief gives 10% off for 100 units or more of one product. If a quote could hold two lines of 60 for the same product, the rule would be unclear. The page shows every product once, each with its own quantity box, so a duplicate line can't happen there. The server also rejects duplicate products. So no code is needed to merge lines.

**One set of pricing code.** The browser sends product ids and quantities, never a total. The server works out the total again before saving. The page still needs a running total, so both use the same pricing module. Money is in whole centavos, and the discount is rounded on each line, so the line totals always add up to the quote total.

**Saved quotes are locked.** A saved quote keeps the product names and prices it was saved with, so a later price change doesn't alter it. It is never edited and always read whole. That is why its lines are stored as JSON in one database row instead of in a second table. Reports across quotes would be a reason to change this.

## What changed along the way

**Products moved from the database to the code.** The first version filled a products table when the app started. Changing a price in the code then had no effect on rows already stored. The app can't edit products, so the table added no benefit. From the options, I picked a list in the code, and asked for plain wording. It is now [shared/products.ts](../shared/products.ts).

**A worst-case test came before the quantity limit.** I asked for the page to be tested with extreme data before I decided on the maximum quantity. I then kept the limit at 100,000 per line. That is already more than a realistic quote for a demo, and I don't expect even a bulk order to reach it. It is a known limit, but it is handled: if someone does go over it, the page explains the limit and turns off Save, and the server rejects the quote too. The test also found problems on the page, and I chose three to fix:

- The total was hidden on phones. It now sits beside the Save button.
- `1,000` was rejected as a quantity. It is now accepted.
- The minus sign on a discount could wrap. It no longer does.

**VAT stayed open until the brief was checked.** The brief doesn't mention tax, so the app doesn't calculate VAT, and the README says so.

## Limits accepted on purpose

- **No login.** The brief doesn't ask for accounts. Anyone who can open the page can read every saved quote, so the page says: "Demo only. Saved quotes are public." I asked for that shorter wording. Login comes before any real customer data.
- **Price changes while a page is open.** The saved total can differ from the one shown. Prices change only when the app is redeployed, so this should be rare.
- **Small typos.** The quantity limit blocks absurd values, but not 1,000 typed instead of 100.
- **Right-to-left customer names.** They jumble the line in the saved list. The worst-case test found this, and I left it unfixed.
- **No search or paging.** The brief asks only for a list. Both are next steps.

Nothing is deployed yet. Hosting is planned on Render, with the data in Turso, because Render's free plan wipes its disk on a restart.
