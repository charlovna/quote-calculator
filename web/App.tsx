import { useEffect, useState } from 'react';
import type { SavedQuote } from '../shared/quote.ts';
import { getQuotes } from './api.ts';
import { QuoteForm } from './QuoteForm.tsx';
import { SavedQuotes } from './SavedQuotes.tsx';

export function App() {
  const [quotes, setQuotes] = useState<SavedQuote[]>();
  const [newId, setNewId] = useState<string>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getQuotes()
      .then(setQuotes)
      .catch(() => setFailed(true));
  }, []);

  function addSaved(quote: SavedQuote) {
    setNewId(quote.id);
    setQuotes((current = []) => [quote, ...current.filter(({ id }) => id !== quote.id)]);
  }

  return (
    <main>
      <h1>Quote calculator</h1>
      <p>Demo only. Saved quotes are public.</p>
      {failed && <p role="alert">Could not load the page data. Please refresh.</p>}
      {!failed && !quotes && <p>Loading…</p>}
      {quotes && (
        <>
          <QuoteForm onSaved={addSaved} />
          <SavedQuotes quotes={quotes} newId={newId} />
        </>
      )}
    </main>
  );
}
