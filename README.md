# Tiny Quote Calculator

A small web page where a salesperson enters quantities for products, sees a running total, saves the quote and sees saved quotes in a list. A line with 100 or more units of one product gets 10% off.

**Live demo:** https://quote-calculator-rixl.onrender.com

## Run it

You need Node 22.18 or newer. There is no database to set up.

```
npm install
npm run build
npm start
```

Open http://localhost:3000. Quotes are saved in `quotes.db`, which is created on first start.

- `npm run dev` starts the app with live reload. Open the address Vite prints (usually http://localhost:5173).
- `npm test` runs the tests.

Optional environment variables: `PORT`, `DATABASE_URL` and `DATABASE_AUTH_TOKEN` (the last two are for a hosted Turso database).

The [hosted version](https://quote-calculator-rixl.onrender.com) runs on a free plan, so the first load can take about a minute if nobody has used it for a while. Saved quotes are public, so please don't enter real customer details.

## How it works

- `shared/products.ts` is the list of products and prices. To change one, edit the list, then build and start the app again.
- `shared/pricing.ts` holds all the pricing. The page uses it for the running total, and the server uses it again to work out the saved total.
- `server/` is one Node service that serves the page and two routes: list quotes and save a quote.
- `web/` is the React page.

The main choices:

- Money is stored in whole centavos, so there are no floating-point errors.
- The browser sends only product ids and quantities. The server never trusts a total from the browser.
- A saved quote can't be edited, and it keeps the prices it was saved with.
- Sending the same quote twice, for example by double-clicking Save, stores it once.
- An unsaved quote survives a page refresh.

The reasons, and what was rejected, are in [docs/DECISIONS.md](docs/DECISIONS.md). [docs/ENGINEERING-DECISIONS.md](docs/ENGINEERING-DECISIONS.md) is a one-page summary of the ones that shaped the app.

The brief doesn't name any products, so the five in the app are samples. VAT is not calculated, because the brief doesn't mention tax. There is no login: anyone who can open the page can see all saved quotes, and a notice on the page says so.

The original brief is in [docs/BRIEF.md](docs/BRIEF.md).

## What I would do next

1. Add login, before any real customer data goes in.
2. Copy a saved quote into a new one, so a salesperson can revise an offer.
3. Add a way to manage products and prices.
4. Add search and paging once there are many products or quotes.

## Where AI helped

I used Claude Code, with the rules in [CLAUDE.md](CLAUDE.md) and the decisions in [docs/DECISIONS.md](docs/DECISIONS.md) as its instructions. It wrote the application code, the tests and the first draft of this README. It also proposed decisions 12 to 16, and the options for the tech stack, VAT, hosting and some smaller fixes. I chose between them. One result was moving the products from a database table to a plain list in the code. I also asked for a test of the page with worst-case data, which led to three fixes: the total stays visible on phones, quantities like `1,000` are accepted, and the minus sign no longer wraps. The pricing test cases were outlined first, then filled in by Claude Code. Later I did a UI visual pass. The table columns moved while I typed, so I applied a column fix and handed it to the agent. I then gave it a checklist to polish the page and add small animations of my choice, as a nod to my UI/UX focus. I tried the rolling line totals and the saved quote cards in separate sessions, and kept both. [docs/AI-LOG.md](docs/AI-LOG.md) has the details, and [KICKOFF.md](KICKOFF.md) is the prompt that started the build.
