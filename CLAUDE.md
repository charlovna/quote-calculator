# CLAUDE.md: Tiny Quote Calculator

Brief: "Keep it simple: we care more about clear code and good decisions than about looks." Time budget: 3-4 hours.
Decisions are in `docs/DECISIONS.md`. Follow them and don't reopen them.

## Stack
- TypeScript everywhere. One Node service serves the page and the API.
- Page: Vite + React, plain CSS. No state library, no UI kit.
- Server: Hono. Use `@libsql/client` with `DATABASE_URL`, which is `file:quotes.db` locally and Turso in production.
- Tests: Vitest.

## Commands
- `npm install`, `npm run dev`, `npm test`, `npm run build && npm start`

## Hard rules
- Products and prices live only in `shared/products.ts`. The page and the server both import it.
- Money is integer centavos everywhere. No floats for money. Format only for display.
- All pricing lives in `shared/pricing.ts`, as pure functions. The page and the server both import it.
- The server recalculates the total on save. It accepts only `{id, customerName?, lines: [{productId, quantity}]}`.
- The discount is 10% per line when qty >= 100, rounded half-up per line.
- Saved quotes are locked. Store the lines as JSON with prices copied in. No update or delete routes.
- Double save: unique quote id + `INSERT OR IGNORE`, and a disabled Save button. Nothing more.
- Validate the save body with one zod schema: known products, whole qty from 1 to 100000, at least 1 line, no duplicate products.
- Do NOT edit `shared/pricing.test.ts`. If it fails, fix the code.

## Do not add
- Auth, ORMs, state libraries, routers, Docker, CI, extra endpoints, a rules engine, or UI tests.
- Comments that restate the code.
- New dependencies without a one-line reason in the PR or commit.

## Style
- Small files and plain names. Readable beats clever.
- Commit one unit at a time, with a clear message.
- When unsure, pick the simpler option and note it in `docs/AI-LOG.md`.
