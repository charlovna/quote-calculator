import { z } from 'zod';
import { priceQuote } from '../shared/pricing.ts';
import {
  MAX_CUSTOMER_NAME_LENGTH,
  MAX_QUANTITY,
  type Product,
  type QuoteRequest,
  type SavedQuote,
} from '../shared/quote.ts';

export function quoteRequestSchema(products: Product[]) {
  const knownIds = new Set(products.map((product) => product.id));
  return z.strictObject({
    id: z.uuid(),
    customerName: z.string().trim().max(MAX_CUSTOMER_NAME_LENGTH).optional(),
    lines: z
      .array(
        z.strictObject({
          productId: z.string().refine((id) => knownIds.has(id), 'Unknown product'),
          quantity: z.int().min(1).max(MAX_QUANTITY),
        }),
      )
      .min(1, 'Add at least one product')
      .refine(
        (lines) => new Set(lines.map((line) => line.productId)).size === lines.length,
        'Each product can appear only once',
      ),
  });
}

export function buildQuote(request: QuoteRequest, products: Product[]): SavedQuote {
  const items = request.lines.map(({ productId, quantity }) => {
    const { name, unitPrice } = products.find((product) => product.id === productId)!;
    return { productId, name, unitPrice, quantity };
  });
  const price = priceQuote(items);
  return {
    id: request.id,
    customerName: request.customerName || null,
    lines: items.map((item, i) => ({
      ...item,
      discount: price.lines[i].discount,
      total: price.lines[i].total,
    })),
    total: price.total,
    createdAt: new Date().toISOString(),
  };
}
