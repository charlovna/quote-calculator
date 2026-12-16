import { createClient, type Client, type Row } from '@libsql/client';
import type { SavedQuote } from '../shared/quote.ts';

export async function openDatabase(url: string, authToken?: string): Promise<Client> {
  const db = createClient({ url, authToken });
  await db.execute(`CREATE TABLE IF NOT EXISTS quotes (
    id TEXT PRIMARY KEY,
    customer_name TEXT,
    lines TEXT NOT NULL,
    total INTEGER NOT NULL,
    created_at TEXT NOT NULL
  )`);
  return db;
}

export async function listQuotes(db: Client): Promise<SavedQuote[]> {
  const { rows } = await db.execute('SELECT * FROM quotes ORDER BY created_at DESC');
  return rows.map(toQuote);
}


export async function saveQuote(db: Client, quote: SavedQuote): Promise<SavedQuote> {
  await db.execute({
    sql: `INSERT OR IGNORE INTO quotes (id, customer_name, lines, total, created_at)
          VALUES (?, ?, ?, ?, ?)`,
    args: [quote.id, quote.customerName, JSON.stringify(quote.lines), quote.total, quote.createdAt],
  });
  const { rows } = await db.execute({ sql: 'SELECT * FROM quotes WHERE id = ?', args: [quote.id] });
  return toQuote(rows[0]);
}

function toQuote(row: Row): SavedQuote {
  return {
    id: String(row.id),
    customerName: row.customer_name === null ? null : String(row.customer_name),
    lines: JSON.parse(String(row.lines)),
    total: Number(row.total),
    createdAt: String(row.created_at),
  };
}
