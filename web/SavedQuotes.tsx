import type { SavedQuote } from '../shared/quote.ts';
import { formatDate, formatMoney } from './format.ts';

export function SavedQuotes({ quotes }: { quotes: SavedQuote[] }) {
  return (
    <section>
      <h2>Saved quotes</h2>
      {quotes.length === 0 && <p>No saved quotes yet.</p>}
      {quotes.map((quote) => (
        <details key={quote.id}>
          <summary>
            {formatDate(quote.createdAt)} · {quote.customerName ?? 'No customer name'} ·{' '}
            {quote.lines.length} {quote.lines.length === 1 ? 'product' : 'products'} ·{' '}
            <strong>{formatMoney(quote.total)}</strong>
          </summary>
          <ul>
            {quote.lines.map((line) => (
              <li key={line.productId}>
                {line.name}: {line.quantity.toLocaleString('en-PH')} × {formatMoney(line.unitPrice)}
                {line.discount > 0 && ` − ${formatMoney(line.discount)} discount`} ={' '}
                {formatMoney(line.total)}
              </li>
            ))}
          </ul>
        </details>
      ))}
    </section>
  );
}
