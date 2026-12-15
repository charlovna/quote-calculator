# Kickoff prompt for Claude Code

Before using it:
1. Fill in shared/pricing.test.ts (replace every test.todo).
2. Add the open items to docs/DECISIONS.md:
   - the product list
   - the maximum quantity
   - what the saved list shows
   - the optional customer name
   - no login, on purpose
3. Commit.

Paste this into Claude Code:

```
Read CLAUDE.md and docs/DECISIONS.md. Build in this order, one commit each,
and stop after each step for my review:
1. shared/pricing.ts until shared/pricing.test.ts passes (do not edit the test).
2. Server: seed products, the three routes, zod validation, idempotent save, libSQL client.
3. Page: product table with qty boxes, live total, Save, saved quotes list.
4. Draft kept in localStorage (only if steps 1-3 are done).
Do not add anything not in DECISIONS.md. If unsure, pick the simpler option
and note it in docs/AI-LOG.md.
```

Delete this file before submitting, or keep it as a record of how the build was run.
