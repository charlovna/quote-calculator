import { useEffect, useState } from 'react';
import type { Product, SavedQuote } from '../shared/quote.ts';
import { getProducts, getQuotes } from './api.ts';
import { QuoteForm } from './QuoteForm.tsx';
import { SavedQuotes } from './SavedQuotes.tsx';

export function App() {
  const [products, setProducts] = useState<Product[]>();
  const [quotes, setQuotes] = useState<SavedQuote[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    Promise.all([getProducts(), getQuotes()])
      .then(([loadedProducts, loadedQuotes]) => {
        setProducts(loadedProducts);
        setQuotes(loadedQuotes);
      })
      .catch(() => setFailed(true));
  }, []);

  function addSaved(quote: SavedQuote) {
    setQuotes((current) => [quote, ...current.filter(({ id }) => id !== quote.id)]);
  }

  return (
    <main>
      <h1>Quote calculator</h1>
      {failed && <p role="alert">Could not load the page data. Please refresh.</p>}
      {!failed && !products && <p>Loading…</p>}
      {products && (
        <>
          <QuoteForm products={products} onSaved={addSaved} />
          <SavedQuotes quotes={quotes} />
        </>
      )}
    </main>
  );
}
