import { beforeEach, describe, expect, test } from 'vitest';
import { createApp } from './app.ts';
import { openDatabase } from './db.ts';

let app: ReturnType<typeof createApp>;

beforeEach(async () => {
  app = createApp(await openDatabase(':memory:'));
});

function save(body: unknown) {
  return app.request('/api/quotes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

const id = '7d9f2c1e-3b4a-4c5d-8e6f-1a2b3c4d5e6f';
const ballpens = (quantity: number) => ({ id, lines: [{ productId: 'ballpen', quantity }] });

describe('saving a quote', () => {
  test.each([
    [99, 123750],
    [100, 112500],
    [101, 113625],
  ])('%i ballpens at 12.50 total %i centavos', async (quantity, total) => {
    const response = await save(ballpens(quantity));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ total });
  });

  test('discounts only the line with 100 or more units', async () => {
    const response = await save({
      id,
      lines: [
        { productId: 'ballpen', quantity: 100 },
        { productId: 'notebook', quantity: 2 },
      ],
    });
    expect(await response.json()).toMatchObject({
      total: 121500,
      lines: [
        { name: 'Ballpen', unitPrice: 1250, discount: 12500, total: 112500 },
        { name: 'Notebook', unitPrice: 4500, discount: 0, total: 9000 },
      ],
    });
  });

  test('saving the same id twice stores one quote', async () => {
    await save(ballpens(1));
    await save(ballpens(1));
    const quotes = await (await app.request('/api/quotes')).json();
    expect(quotes).toHaveLength(1);
  });
});

describe('rejected requests', () => {
  test.each([
    ['no lines', { id, lines: [] }],
    ['zero quantity', ballpens(0)],
    ['fractional quantity', ballpens(1.5)],
    ['quantity over the maximum', ballpens(100_001)],
    ['unknown product', { id, lines: [{ productId: 'car', quantity: 1 }] }],
    ['duplicate product', { id, lines: [...ballpens(60).lines, ...ballpens(60).lines] }],
    ['a total sent by the browser', { ...ballpens(1), total: 1 }],
    ['an empty body', null],
  ])('%s', async (_name, body) => {
    expect((await save(body)).status).toBe(400);
  });
});
