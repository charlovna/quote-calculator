import type { SavedQuote } from '../shared/quote.ts';
import { formatDate, formatMoney } from './format.ts';

type Props = { quotes: SavedQuote[]; newId?: string };

export function SavedQuotes({ quotes, newId }: Props) {
  return (
    <section>
      <h2>Saved quotes</h2>
      {quotes.length === 0 && <p>No saved quotes yet.</p>}
      <div className="quote-list">
        {quotes.map((quote) => (
          <details key={quote.id} className={quote.id === newId ? 'quote new' : 'quote'}>
            <summary>
              <span className="quote-main">
                <span className="quote-customer">{quote.customerName ?? 'No customer name'}</span>
                <span className="quote-meta">
                  {formatDate(quote.createdAt)} · {quote.lines.length}{' '}
                  {quote.lines.length === 1 ? 'product' : 'products'}
                </span>
              </span>
              <strong className="quote-total">{formatMoney(quote.total)}</strong>
            </summary>
            <ul className="quote-lines">
              {quote.lines.map((line) => (
                <li key={line.productId}>
                  <span className="line-name">
                    {line.name}
                    <span className="line-detail">
                      {line.quantity.toLocaleString('en-PH')} × {formatMoney(line.unitPrice)}
                      {line.discount > 0 && ` · ${formatMoney(line.discount)} discount`}
                    </span>
                  </span>
                  <span className="line-total">{formatMoney(line.total)}</span>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}
