import { MAX_QUANTITY } from '../shared/quote.ts';

// Quantities stay as typed text, so a half-typed or invalid value can be shown back.
export type Draft = { id: string; customerName: string; quantities: Record<string, string> };

const STORAGE_KEY = 'quote-draft';

export function newDraft(): Draft {
  return { id: crypto.randomUUID(), customerName: '', quantities: {} };
}

export function loadDraft(): Draft {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : newDraft();
}

export function storeDraft(draft: Draft) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
}

// Returns null when the text is not a whole number from 0 to the maximum.
export function parseQuantity(text = ''): number | null {
  const trimmed = text.trim();
  if (!/^\d*$/.test(trimmed)) return null;
  const quantity = Number(trimmed);
  return quantity <= MAX_QUANTITY ? quantity : null;
}
