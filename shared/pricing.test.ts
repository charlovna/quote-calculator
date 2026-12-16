// The spec for shared/pricing.ts. I wrote the outline; Claude Code filled in the tests at my request.
// If a test fails, fix the code, not the test.
import { describe, expect, test } from 'vitest';
import { priceLine, priceQuote } from './pricing.ts';

describe('priceLine', () => {
  test('99 units: no discount', () => {
    expect(priceLine({ unitPrice: 1250, quantity: 99 })).toEqual({
      subtotal: 123750,
      discount: 0,
      total: 123750,
    });
  });

  test('100 units: 10% off the line', () => {
    expect(priceLine({ unitPrice: 1250, quantity: 100 })).toEqual({
      subtotal: 125000,
      discount: 12500,
      total: 112500,
    });
  });

  test('101 units: 10% off the line', () => {
    expect(priceLine({ unitPrice: 1250, quantity: 101 })).toEqual({
      subtotal: 126250,
      discount: 12625,
      total: 113625,
    });
  });

  test('rounding: discount rounds half-up to the centavo', () => {
    // 10% of 505 is 50.5, which rounds up to 51.
    expect(priceLine({ unitPrice: 5, quantity: 101 })).toEqual({
      subtotal: 505,
      discount: 51,
      total: 454,
    });
    // 10% of 404 is 40.4, which rounds down to 40.
    expect(priceLine({ unitPrice: 4, quantity: 101 })).toEqual({
      subtotal: 404,
      discount: 40,
      total: 364,
    });
  });
});

describe('priceQuote', () => {
  test('mixed quote: only the line with 100+ units is discounted', () => {
    const quote = priceQuote([
      { unitPrice: 1250, quantity: 100 },
      { unitPrice: 4500, quantity: 2 },
    ]);
    expect(quote.lines.map((line) => line.discount)).toEqual([12500, 0]);
    expect(quote.total).toBe(121500);
  });

  test('empty quote totals 0', () => {
    expect(priceQuote([])).toEqual({ lines: [], total: 0 });
  });
});
