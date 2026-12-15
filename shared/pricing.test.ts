// The spec for shared/pricing.ts. Written by me. Claude Code must not edit this file.
// Replace each test.todo with a real test before handing off.
import { describe, test } from 'vitest';

describe('priceLine', () => {
  test.todo('99 units: no discount');
  test.todo('100 units: 10% off the line');
  test.todo('101 units: 10% off the line');
  test.todo('rounding: discount rounds half-up to the centavo');
});

describe('priceQuote', () => {
  test.todo('mixed quote: only the line with 100+ units is discounted');
  test.todo('empty quote totals 0');
});
