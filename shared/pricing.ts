// All amounts are integer centavos.

export const DISCOUNT_MIN_QUANTITY = 100;

export type LineInput = { unitPrice: number; quantity: number };
export type LinePrice = { subtotal: number; discount: number; total: number };
export type QuotePrice = { lines: LinePrice[]; total: number };

export function priceLine({ unitPrice, quantity }: LineInput): LinePrice {
  const subtotal = unitPrice * quantity;
  const discount = quantity >= DISCOUNT_MIN_QUANTITY ? tenPercentHalfUp(subtotal) : 0;
  return { subtotal, discount, total: subtotal - discount };
}

export function priceQuote(inputs: LineInput[]): QuotePrice {
  const lines = inputs.map(priceLine);
  const total = lines.reduce((sum, line) => sum + line.total, 0);
  return { lines, total };
}

// Adding 5 before dividing by 10 rounds half-up without fractional centavos.
function tenPercentHalfUp(centavos: number): number {
  return Math.floor((centavos + 5) / 10);
}
