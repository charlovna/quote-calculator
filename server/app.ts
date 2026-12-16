import type { Client } from '@libsql/client';
import { Hono } from 'hono';
import { listQuotes, saveQuote } from './db.ts';
import { buildQuote, quoteRequestSchema } from './quote.ts';

export function createApp(db: Client) {
  const app = new Hono();

  app.get('/api/quotes', async (c) => c.json(await listQuotes(db)));

  app.post('/api/quotes', async (c) => {
    const body = await c.req.json().catch(() => null);
    const request = quoteRequestSchema.safeParse(body);
    if (!request.success) {
      return c.json({ error: request.error.issues[0].message }, 400);
    }
    return c.json(await saveQuote(db, buildQuote(request.data)));
  });

  return app;
}
