import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { createApp } from './app.ts';
import { openDatabase } from './db.ts';

const db = await openDatabase(
  process.env.DATABASE_URL ?? 'file:quotes.db',
  process.env.DATABASE_AUTH_TOKEN,
);
const app = createApp(db);
app.use('*', serveStatic({ root: './dist' }));

serve({ fetch: app.fetch, port: Number(process.env.PORT ?? 3000) }, ({ port }) => {
  console.log(`Server running at http://localhost:${port}`);
});
