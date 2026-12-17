# Tiny Quote Calculator

A small quotation tool for salespeople. Select quantities for five sample office products, see line totals and a running total, apply the bulk discount automatically, and save quotations for later reference.

**Live demo:** https://quote-calculator-rixl.onrender.com  
**Source:** https://github.com/charlovna/quote-calculator

> **Demo only:** Saved quotations are visible to anyone who can access the page. Do not enter real customer details or confidential information. Persistence across a hosted service restart has been verified, but the application is not intended for real customer transactions.

## What it does

- Lists five sample products with prices maintained in `shared/products.ts`.
- Calculates a 10% discount on an individual product line when its quantity is 100 or more.
- Shows line totals and a running quotation total as quantities change.
- Accepts quantities with or without thousands separators, such as `1000` and `1,000`, up to 100,000 units per product.
- Saves an optional customer name and an immutable snapshot of product names, prices, quantities, discounts, and totals.
- Keeps an unfinished quotation in browser `localStorage`, so a refresh does not discard the draft.
- Shows saved quotations as expandable cards, with the newest first.
- Uses rolling line-total digits and small interface transitions to make price changes easier to follow.

VAT is not calculated because it is not part of the project brief.

## Run locally

**Requirements:** Node.js 22.18 or newer. The current test and type-check results were verified on Node.js 24.16.0.

```bash
npm install
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000). The local SQLite database, `quotes.db`, is created automatically on first start.

For development with live reload:

```bash
npm run dev
```

Vite prints the development page address, usually [http://localhost:5173](http://localhost:5173).

Run the automated tests with:

```bash
npm test
```

## Verification

The latest verification results are:

| Check | Result |
|---|---|
| Automated tests | **45 passing** on Node.js 24.16.0. |
| TypeScript | Type check completed cleanly on Node.js 24.16.0. |
| Hosted persistence | **Pass.** After a hosted service restart, a test quotation worth ₱1,941.75 and another saved quotation were still available. |

The hosted persistence check confirms that saved quotations survive a service restart. It does not change the demo's public-access limitation: anyone with the application link can view saved quotations.

Optional environment variables:

| Variable | Purpose |
|---|---|
| `PORT` | Server port; defaults to `3000`. |
| `DATABASE_URL` | Database connection; defaults to the local `file:quotes.db`. |
| `DATABASE_AUTH_TOKEN` | Authentication token when using a hosted Turso database. |

The hosted configuration is defined in `render.yaml`. Secrets belong in the hosting provider's environment settings, not in source control.

## How it is structured

| Location | Responsibility |
|---|---|
| `shared/products.ts` | The single catalogue of sample products and prices used by both client and server. |
| `shared/pricing.ts` | Pure pricing functions shared by the page and the server. |
| `shared/quote.ts` | Shared quote types and input limits. |
| `server/` | Hono API, request validation, quote construction, and SQLite/libSQL persistence. |
| `web/` | React interface, draft recovery, API calls, saved-quote cards, and styling. |
| `docs/BRIEF.md` | Original project requirements. |
| `docs/DECISIONS.md` | Decision register with rationale and alternatives considered. |
| `docs/ENGINEERING-DECISIONS.md` | Explanation of how the main engineering decisions fit together. |
| `docs/AI-LOG.md` | Record of AI-generated work and the changes, selections, and corrections made during review. |
| `CLAUDE.md` | Concise agent-facing instructions, constraints, and working commands. |
| `KICKOFF.md` | The initial prompt and staged build instructions used to start the project. |

## Engineering decisions

The implementation favors a small number of explicit rules over a larger framework or more elaborate data model.

- **One application:** A TypeScript Node.js service serves both the React page and the API. Hono keeps the API routes small and testable.
- **Shared pricing logic:** The browser uses `shared/pricing.ts` for immediate feedback; the server recalculates the amount before saving. The browser never supplies a trusted total.
- **Integer currency:** Amounts are stored and calculated as whole centavos, avoiding floating-point currency arithmetic. The 10% discount is rounded half-up per qualifying line.
- **Quote snapshots:** Saved lines retain the product names and prices used when the quote was created. Saved quotations cannot be edited or deleted.
- **Simple catalogue:** Products live in a plain TypeScript list rather than a database table. The brief does not require product administration, so a separate product-management path would add complexity without serving the current scope.
- **Validation on both sides:** The page gives immediate feedback, while the server validates product IDs, whole-number quantities, quantity limits, duplicate lines, and request shape independently.
- **Idempotent saves:** A quote ID and database uniqueness constraint prevent an unchanged repeat submission from creating a second copy.

The stack is TypeScript, Node.js, React, Vite, Hono, `@libsql/client`, Zod, Vitest, and plain CSS. SQLite is used locally; the hosted configuration is designed to connect to Turso through libSQL.

## Engineering ownership and AI-assisted development

I owned the product direction and final engineering decisions. Claude Code was my coding tool: it proposed options, translated the direction I selected into application code, helped complete tests from my test outline, and drafted project documentation. It did not have authority to decide what the application should become. I reviewed the alternatives and determined what to accept, change, or reject.

That distinction is recorded in the project files and reflected in the implementation. Examples include:

- **Architecture and scope:** I evaluated the proposed technology, hosting, VAT, and product-catalogue options and chose the final approach. One result was moving products out of a database table and into a plain code-based list because the application has no product-management feature.
- **Test design and edge cases:** I outlined the pricing test cases before Claude Code filled them in. I also requested a worst-case data test. I chose to address the issues it exposed: keeping the total visible on phones, accepting formatted quantities such as `1,000`, and preventing the discount minus sign from wrapping. The quantity ceiling was retained at 100,000.
- **Visual review:** I reviewed the page while interacting with it, identified table columns shifting as values were entered, applied a column-layout fix, and handed the change to the agent. I then supplied a UI polish checklist and selected the small animations to add. The rolling line totals and expandable saved-quote cards were explored in separate sessions; I chose to keep both.

The development record is more than a prompt transcript. It shows where the agent proposed an implementation, where I set or changed direction, and which trade-offs were retained. See [the AI log](docs/AI-LOG.md) and [the engineering decision record](docs/DECISIONS.md).

## Project context and agent portability

The project uses ordinary files in the repository as its persistent context layer. Requirements, accepted decisions, technical rationale, and the history of AI-assisted changes are written down instead of relying on one agent's hidden conversation memory. Git records changes to those files over time; the files themselves remain the readable source of project context.

`CLAUDE.md` is kept as a compact, enforceable instruction layer for Claude Code: it defines constraints, commands, and working rules. The more detailed and durable project state lives in separate documentation, especially `docs/DECISIONS.md`, `docs/ENGINEERING-DECISIONS.md`, and `docs/AI-LOG.md`. This separation avoids turning the agent instruction file into a long-running project diary.

The project knowledge is plain Markdown and is not inherently tied to Claude Code. Another coding agent can be given the same brief, decisions, and engineering context through its own instruction entrypoint. The current repository is configured for Claude Code; it does **not** yet implement `SKILL.md` files or model-triggered skill workflows. The separation is intended to make those agent- or framework-specific workflows easier to add later without relocating the project's source of truth into them.

## Known limitations and next steps

- There is no login or access control. Anyone with the link can read saved quotations and submit new ones.
- Products and prices are changed in code, not through an admin interface.
- Saved quotations are immutable; they cannot be edited or deleted, and the list has no search or pagination.
- VAT is outside the current scope.
- Right-to-left customer names can affect the saved-quote layout; this issue was identified during stress testing and remains unresolved.
- The hosted service uses Render's free tier and may take around a minute to respond after a period of inactivity.

Possible next steps are to add authentication before handling real customer information, allow an existing quote to be copied into a new draft, add product management, and introduce search or pagination if the saved list grows.
