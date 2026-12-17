# Engineering Decisions

This document lists the main decisions made while building the application and explains why each one was chosen.

The project brief says: "Keep it simple: we care more about clear code and good decisions than about looks."

The full requirements are in [BRIEF.md](BRIEF.md).

## 1. Database: SQLite

- **Decision:** Store quotations in an SQLite database file.
- **Why:** The application has a small amount of structured data. SQLite is simple to set up, needs no separate database server, and keeps the data in one file.
- **Not chosen:** NoSQL, because it adds complexity without solving a problem here. Hosted PostgreSQL, because it requires an account and extra setup just to run the application locally.

## 2. Quote lines stored as JSON

- **Decision:** Store all the lines of a quotation in one JSON column.
- **Why:** Saved quotations are not edited, and the application always loads them as a complete record. A separate table is not needed.
- **Not chosen:** A separate `quote_lines` table. This would be more useful if the application needed reports or searches across individual quote lines.

## 3. The server calculates the final price

- **Decision:** The browser sends product IDs and quantities. The server calculates the final total using the shared pricing module.
- **Why:** The server must not trust a total sent by the browser because it can be changed. The browser's calculation is only for showing the running total.
- **Not chosen:** Trusting the browser's total, or calculating everything twice and comparing the results. Both approaches add unnecessary risk or complexity.
- **Known limitation:** If prices change while a page is open, the saved total may differ from the total previously displayed. Prices only change when the application is redeployed, so this should be uncommon.

## 4. One Node.js application

- **Decision:** Use one TypeScript Node.js application for both the webpage and the API.
- **Why:** Everything runs from one place. There is no need to manage separate services or deal with cross-origin requests (CORS).
- **Not chosen:** A separate frontend and API, because that means more deployment work and CORS setup. A full-stack framework, because the project does not need that much structure.

## 5. One quantity field per product

- **Decision:** Show all products in a table, each with its own quantity field. A quantity of zero means the product is not included.
- **Why:** Each product appears only once, so duplicate quote lines cannot happen. The salesperson can also see the product list and running total without adding products one at a time.
- **Not chosen:** A product dropdown with an Add button. It would need extra checks for products that have already been added.
- **Limitation:** This works well for a small product list. If the catalogue grows to hundreds of products, search should be added.

## 6. Saved quotations cannot be edited

- **Decision:** Once saved, a quotation cannot be changed. It keeps the product names, prices, and quantities from the time it was created.
- **Why:** This preserves exactly what was offered to the customer, even if product prices change later.
- **Not chosen:** Editable quotations, because they would require a history or versioning system.
- **Possible improvement:** Allow users to copy an old quotation into a new one.

## 7. Unsaved work is saved in the browser

- **Decision:** Keep a copy of the current quotation in the browser's `localStorage`. Clear it after a successful save.
- **Why:** Refreshing the page should not erase the salesperson's work. This also avoids creating unfinished quotations in the database.
- **Additional protection:** If a saved draft cannot be read, the application discards it instead of crashing every time the page loads.
- **Not chosen:** Saving drafts on the server, because that would require additional database records and cleanup. Saving nothing, because a page refresh would erase the work.

## 8. Money is stored in centavos

- **Decision:** Store and calculate money as whole centavos. Convert amounts to pesos only when displaying them.
- **Why:** Decimal numbers in JavaScript can produce small rounding errors. Whole numbers avoid this problem.
- **Not chosen:** Floating-point calculations, because they can produce inaccurate totals. A separate decimal library, because it is unnecessary for this application.

## 9. Discount rules

- **Decision:** Give a 10% discount when a product's quantity reaches 100 units or more.
- **Why:** This follows the brief, which applies the discount to each qualifying product rather than the entire order.
- **Rounding:** Round the discount to the nearest centavo on each line. This ensures the displayed line totals add up exactly to the quotation total.
- **Not chosen:** Applying the discount to the entire order or rounding only the final total.
- **Tests:** Quantities of 99, 100, and 101, plus a rounding edge case.

## 10. Only one line per product

- **Decision:** A quotation can contain a product only once. The server rejects duplicate product IDs.
- **Why:** The discount is based on the quantity of each individual product. Two separate lines of 60 units should not be treated differently from one line of 120 units.
- **Not chosen:** Allowing duplicate lines and merging them automatically. That would add hidden behavior and make the discount rules harder to understand.

## 11. Hosting and database deployment

*Decided December 15, 2026. Deployed December 17, 2026 at https://quote-calculator-rixl.onrender.com.*

- **Decision:** Host the application on Render's free plan and use Turso for the production database.
- **Why:** Render's free plan can erase local files when the application restarts or is redeployed. Turso keeps the database data separately, so saved quotations are not lost.
- **How it works:** Locally, the application uses `file:quotes.db`. In production, it connects to Turso through `@libsql/client`. The database connection is controlled by an environment variable.
- **Not chosen:** GitHub Pages with a separate Render API, because it requires two services and CORS setup. Cloudflare Workers with D1, because it would require changing the application's runtime.
- **Fallback:** If deployment time becomes limited, use Render with local SQLite and clearly state in the README that saved demo data may disappear after a restart.
- **Known limitation:** Render's free service sleeps after 15 minutes of inactivity. The first page load afterward may take around one minute.

## 12. Product list

- **Decision:** Keep five sample office products in `shared/products.ts`. Both the browser and server use this same list.
- **Why:** The brief does not specify which products to use. Five sample products are enough to demonstrate the quotation table and discount rules.
- **How to update:** Edit the product list, rebuild the application, and restart it.
- **Not chosen:** A database product table. The first version used one, but changing a price in the code did not update products already stored in the database. A product management page was also unnecessary because the brief does not require one.

## 13. Maximum quantity

- **Decision:** Allow whole-number quantities from 1 to 100,000 per product.
- **Why:** Even 100,000 units is far beyond a realistic demonstration quotation. The limit also keeps calculations within JavaScript's safe integer range.
- **When exceeded:** The page displays "Quantities must be whole numbers up to 100,000" and disables the Save button. The server also rejects quantities above the limit.
- **Why this limit was kept:** I requested extreme-value testing before setting the limit. The application was tested with unusually large inputs, and this limit was retained afterward.
- **Known limitation:** The validation cannot detect ordinary typing mistakes, such as entering 1,000 instead of 100.

## 14. Saved quotation list

- **Decision:** Show the newest quotations first, with their date, customer name, number of products, and total.
- **Why:** These details are enough to identify a quotation and check what was offered. Opening a quotation shows its individual lines.
- **Not chosen:** Search and pagination, because the current project only requires a basic quotation list.
- **Possible improvement:** Add both features if the number of saved quotations grows.

## 15. Customer name

- **Decision:** Include one optional customer name field with a maximum of 100 characters.
- **Why:** It makes saved quotations easier to identify.
- **Why optional:** The brief does not require a customer name.

## 16. No login or user accounts

- **Decision:** Anyone who can access the application can create and view saved quotations.
- **Why:** User accounts are not required by the brief, and adding login would increase the project's scope.
- **User notice:** The page displays: "Demo only. Saved quotes are public."
- **Important limitation:** Login and access control must be added before storing real customer information.

## 17. Technology choices

The brief allows any programming language or framework. The following tools were chosen because they keep the application simple while covering its requirements.

| Technology | Why it was chosen |
|---|---|
| **TypeScript + Node.js** | Allows the browser and server to share types and pricing code. The server can run TypeScript directly. |
| **React + Vite** | Makes it easier to update totals, validation messages, and saved quotations as the user interacts with the page. |
| **Plain CSS** | Provides styling without adding another UI framework. |
| **Hono** | A lightweight framework that makes API routes easy to test without starting a server. |
| **Zod** | Checks incoming data using one shared validation schema. |
| **Vitest** | Provides a simple way to test the application and works well with Vite and TypeScript. |

**Other options considered:**

- Plain JavaScript instead of TypeScript, but it catches fewer mistakes during development.
- Plain HTML and TypeScript instead of React, but updating the page would require more manual code.
- Express instead of Hono, but it requires more setup for the testing approach used here.
- Handwritten validation instead of Zod, but it would require more code.
- Node.js's built-in test runner instead of Vitest, but Vitest fits the existing Vite setup.

## 18. No VAT calculation

- **Decision:** The application does not calculate or display VAT.
- **Why:** Out of scope.
- **Documentation:** This exclusion is also stated in the README.

---

## Summary

The decisions above follow one main goal: keep the application simple, predictable, and easy to maintain.

Features were included only when they supported the project requirements. More complex options were left out when they offered little benefit at the current scale.

Known limitations and possible improvements are documented so that future changes can be made without losing the reasoning behind the original design.