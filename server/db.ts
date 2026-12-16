import { createClient, type Client, type Row } from '@libsql/client';
import type { Product, SavedQuote } from '../shared/quote.ts';

const SEED_PRODUCTS: Product[] = [
  { id: 'ballpen', name: 'Ballpen', unitPrice: 1250 },
  { id: 'notebook', name: 'Notebook', unitPrice: 4500 },
  { id: 'bond-paper', name: 'Bond paper (ream)', unitPrice: 24500 },
  { id: 'stapler', name: 'Stapler', unitPrice: 18975 },
  { id: 'folder', name: 'Folder', unitPrice: 825 },
];

export async function openDatabase(url: string, authToken?: string): Promise<Client> {
  const db = createClient({ url, authToken });
  await db.execute(`CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    unit_price INTEGER NOT NULL
  )`);
  await db.execute(`CREATE TABLE IF NOT EXISTS quotes (
    id TEXT PRIMARY KEY,
    customer_name TEXT,
    lines TEXT NOT NULL,
    total INTEGER NOT NULL,
    created_at TEXT NOT NULL
  )`);
  for (const { id, name, unitPrice } of SEED_PRODUCTS) {
    await db.execute({
      sql: 'INSERT OR IGNORE INTO products (id, name, unit_price) VALUES (?, ?, ?)',
      args: [id, name, unitPrice],
    });
  }
  return db;
}

export async function listProducts(db: Client): Promise<Product[]> {
  const { rows } = await db.execute('SELECT * FROM products ORDER BY name');
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    unitPrice: Number(row.unit_price),
  }));
}

export async function listQuotes(db: Client): Promise<SavedQuote[]> {
  const { rows } = await db.execute('SELECT * FROM quotes ORDER BY created_at DESC');
  return rows.map(toQuote);
}

// Saving the same id twice keeps the first quote and returns it.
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
