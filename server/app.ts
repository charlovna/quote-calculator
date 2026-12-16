import type { Client } from '@libsql/client';
import { Hono } from 'hono';
import { listProducts, listQuotes, saveQuote } from './db.ts';
import { buildQuote, quoteRequestSchema } from './quote.ts';

export function createApp(db: Client) {
  const app = new Hono();

  app.get('/api/products', async (c) => c.json(await listProducts(db)));

  app.get('/api/quotes', async (c) => c.json(await listQuotes(db)));

  app.post('/api/quotes', async (c) => {
    const products = await listProducts(db);
    const body = await c.req.json().catch(() => null);
    const request = quoteRequestSchema(products).safeParse(body);
    if (!request.success) {
      return c.json({ error: request.error.issues[0].message }, 400);
    }
    return c.json(await saveQuote(db, buildQuote(request.data, products)));
  });

  return app;
}
