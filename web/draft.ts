import { MAX_QUANTITY } from '../shared/quote.ts';

// Quantities stay as typed text, so a half-typed or invalid value can be shown back.
export type Draft = { id: string; customerName: string; quantities: Record<string, string> };

const STORAGE_KEY = 'quote-draft';

export function newDraft(): Draft {
  return { id: crypto.randomUUID(), customerName: '', quantities: {} };
}

export function loadDraft(): Draft {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return isDraft(stored) ? stored : newDraft();
  } catch {
    return newDraft();
  }
}

function isDraft(value: any): value is Draft {
  return (
    typeof value?.id === 'string' &&
    typeof value.customerName === 'string' &&
    typeof value.quantities === 'object' &&
    value.quantities !== null &&
    Object.values(value.quantities).every((text) => typeof text === 'string')
  );
}

export function storeDraft(draft: Draft) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
}

// Accepts 1000 and 1,000. Returns null when the text is not a whole number from 0 to the maximum.
export function parseQuantity(text = ''): number | null {
  const trimmed = text.trim();
  if (!/^(\d*|\d{1,3}(,\d{3})+)$/.test(trimmed)) return null;
  const quantity = Number(trimmed.replaceAll(',', ''));
  return quantity <= MAX_QUANTITY ? quantity : null;
}
