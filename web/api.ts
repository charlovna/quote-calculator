import type { Product, QuoteRequest, SavedQuote } from '../shared/quote.ts';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error ?? 'The server had a problem. Please try again.');
  }
  return response.json();
}

export const getProducts = () => request<Product[]>('/api/products');

export const getQuotes = () => request<SavedQuote[]>('/api/quotes');

export const postQuote = (quote: QuoteRequest) =>
  request<SavedQuote>('/api/quotes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(quote),
  });
