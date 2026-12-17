# Engineering Decisions

This document summarizes the key engineering decisions that shaped the application, explains how they relate to one another, and records the reasoning behind changes made during development.

The complete decision history, including alternatives considered and rejected, is documented in [DECISIONS.md](DECISIONS.md).

Claude Code implemented the application and proposed several technical options, often with a recommended approach. I reviewed those options and made the final decisions. Where a requirement or design direction originated from me, that distinction is stated explicitly. The development history and AI contributions are documented in [AI-LOG.md](AI-LOG.md).

## 1. How the Main Decisions Fit Together

The application's core design follows three principles: prevent invalid quote structures, maintain consistent pricing calculations, and preserve the integrity of saved records.

### One line per product

The project brief specifies a 10% discount for orders containing 100 or more units of a single product.

Allowing the same product to appear on multiple quote lines would make discount eligibility ambiguous. For example, two separate lines containing 60 units each could represent either one qualifying 120-unit order or two non-qualifying orders.

To eliminate this ambiguity, each product appears only once in the quotation interface, with its own quantity field. The server also rejects duplicate product entries.

This makes duplicate-line merging unnecessary and keeps discount calculations predictable.

### A single source of truth for pricing

The browser submits product IDs and quantities rather than a calculated monetary total. The server independently recalculates the quote before saving it, preventing client-submitted totals from being trusted.

Because the interface also needs to display a running total, both the browser and server use the same shared pricing module.

All monetary calculations use whole centavos rather than floating-point currency values. Discounts are rounded at the individual line level, ensuring that displayed line totals reconcile exactly with the final quotation total.

### Saved quotations are immutable snapshots

Once a quotation is saved, its product names and prices remain as they were at the time of saving. Subsequent changes to the product catalogue do not affect existing quotations.

Saved quotations are treated as complete, immutable records and are retrieved as whole documents rather than modified individually.

For this reason, quotation lines are stored as JSON within a single database row instead of being normalized into a separate relational table.

This is a deliberate simplicity trade-off. If the application later requires extensive reporting, filtering, or aggregation across individual quotation lines, moving to a normalized schema would become more appropriate.

## 2. Decisions That Changed During Development

### Product data moved from the database into the codebase

The initial implementation populated a products table when the application started. However, changing product prices in the source code did not update records that had already been inserted into the database.

Since the application does not provide product-management functionality, maintaining a separate product table introduced unnecessary complexity without providing a meaningful operational benefit.

After considering the available approaches, I selected a static product catalogue maintained directly in the codebase. I also requested simpler, more accessible wording for the implementation.

The resulting catalogue is maintained in [shared/products.ts](../shared/products.ts).

### Stress testing informed the quantity limit

I requested that the application be tested with extreme input values before establishing a maximum permitted quantity.

Following those tests, I retained a maximum of 100,000 units per quotation line. This is substantially higher than a realistic quantity for the demonstration application, including expected bulk orders.

Although this is an intentional application limit, it is enforced consistently: the interface displays an explanatory message and disables the Save action when the limit is exceeded, while the server independently rejects invalid submissions.

The stress tests also exposed three interface issues that I chose to address:

- **Mobile total visibility:** The quotation total was hidden on smaller screens. It was repositioned beside the Save button.
- **Quantity formatting:** Values containing thousands separators, such as `1,000`, were incorrectly rejected. The input now accepts them.
- **Discount formatting:** The minus sign in negative discount values could wrap onto a separate line. The formatting was corrected to keep the value together.

### VAT was excluded after reviewing the brief

The project brief does not specify VAT or any other tax calculation.

Rather than introduce an unsupported tax assumption, I decided not to include VAT in the quotation calculations. This exclusion is also documented in the README.

## 3. Known Limitations and Accepted Trade-offs

The following limitations are understood and intentionally accepted for the current demonstration scope.

| Area | Current limitation | Reason / future consideration |
|---|---|---|
| Authentication | No login or user accounts. | Accounts were not required by the brief. Anyone who can access the application can read saved quotations. The interface explicitly states: "Demo only. Saved quotes are public." I selected this shorter warning. Authentication is required before using real customer data. |
| Price consistency | An open page may display prices that differ from those used when a quotation is saved. | Prices change through application redeployment rather than live catalogue editing. The discrepancy should therefore be uncommon. |
| Input accuracy | The quantity limit prevents excessively large values but cannot detect plausible typing mistakes, such as entering 1,000 instead of 100. | More advanced input validation would be a possible future improvement. |
| Right-to-left text | Customer names written in right-to-left scripts can disrupt the layout of the saved quotation list. | This issue was identified during stress testing but was not addressed within the current scope. |
| Search and pagination | Saved quotations cannot currently be searched or paginated. | The brief only requires a basic quotation list. Both features remain potential future enhancements. |

## 4. Deployment Status and Infrastructure Decisions

The application is live at https://quote-calculator-rixl.onrender.com.

The deployment uses:

- **Render** for application hosting.
- **Turso** for persistent database storage.

This combination was selected because Render's free hosting tier does not provide persistent local disk storage across restarts. Keeping application data in an external database avoids relying on a filesystem that may be reset.

This was checked on December 17, 2026: quotations saved on the live site were still there after the application was redeployed.

## 5. Final Assessment

The current implementation prioritizes predictable pricing, consistent validation, immutable quotation records, and a deliberately limited feature set aligned with the project brief.

The accepted trade-offs are documented rather than presented as completed functionality. In particular, authentication, improved text-direction handling, search, and pagination remain outside the current implementation.

These decisions provide a manageable foundation for the demonstration application while identifying the changes that would be necessary before it could support real customer transactions.