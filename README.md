# Tiny Quote Calculator

A small web page where a salesperson enters quantities for products, sees a running total, saves the quote and sees saved quotes in a list. A line with 100 or more units of one product gets 10% off.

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

## How it works

- `shared/pricing.ts` holds all the pricing. The page uses it for the running total, and the server uses it again to work out the saved total.
- `server/` is one Node service that serves the page and three routes: list products, list quotes, save a quote.
- `web/` is the React page.

The main choices:

- Money is stored in whole centavos, so there are no floating-point errors.
- The browser sends only product ids and quantities. The server never trusts a total from the browser.
- A saved quote can't be edited, and it keeps the prices it was saved with.
- Sending the same quote twice, for example by double-clicking Save, stores it once.
- An unsaved quote survives a page refresh.

The reasons, and what was rejected, are in [docs/DECISIONS.md](docs/DECISIONS.md).

The brief doesn't name any products, so the five in the app are samples. There is no login: anyone who can open the page can see all saved quotes.

## What I would do next

1. Add login, before any real customer data goes in.
2. Copy a saved quote into a new one, so a salesperson can revise an offer.
3. Add a way to manage products and prices.
4. Add search and paging once there are many products or quotes.

## Where AI helped

I used Claude Code, with the rules in [CLAUDE.md](CLAUDE.md) and the decisions in [docs/DECISIONS.md](docs/DECISIONS.md) as its instructions. It wrote the application code, the tests and the first draft of this README. It also proposed decisions 12 to 16. The pricing test cases were outlined first, then filled in by Claude Code. [docs/AI-LOG.md](docs/AI-LOG.md) has the details.
